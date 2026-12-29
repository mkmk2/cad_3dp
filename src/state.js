// ============================================================
// 作品データと 元に戻す / やり直し
// ============================================================
import { SHAPES, TEMPLATES, PALETTE_SIZE, TEXT_DEFAULT, MIN_THICKNESS, MAX_THICKNESS, MIN_SIZE } from './config.js';
import { getPlateColor } from './colors.js';
import { textNaturalSize, combine, groupHeight, itemThickness, thinnestSolid, computeCarve, computeHole, overlappingItems } from './geometry.js';

let nextId = 1;
const newId = () => 'i' + nextId++ + '_' + Math.random().toString(36).slice(2, 6);

export const state = {
  items: [],        // 一番上の階層の部品
  selected: [],     // 選択中の id
  snap: true,
  multi: false,     // タッチ用: 複数選択モード
};

const past = [];
const future = [];
const listeners = new Set();

export function onChange(fn) { listeners.add(fn); }
export function emit(kind = 'items') { listeners.forEach((fn) => fn(kind)); }

const snapshot = () => JSON.stringify(state.items);

/** 変更の直前に呼ぶ (Undo の記録) */
export function checkpoint() {
  past.push(snapshot());
  if (past.length > 100) past.shift();
  future.length = 0;
}

export function undo() {
  if (!past.length) return;
  future.push(snapshot());
  state.items = JSON.parse(past.pop());
  cleanSelection();
  emit();
}

export function redo() {
  if (!future.length) return;
  past.push(snapshot());
  state.items = JSON.parse(future.pop());
  cleanSelection();
  emit();
}

export const canUndo = () => past.length > 0;
export const canRedo = () => future.length > 0;

function cleanSelection() {
  state.selected = state.selected.filter((id) => state.items.some((i) => i.id === id));
}

export const getItem = (id) => state.items.find((i) => i.id === id);
export const selectedItems = () => state.selected.map(getItem).filter(Boolean);

let colorCursor = 0;
function placeOffset() {
  // 同じ場所に重ならないよう少しずらす
  const n = state.items.length % 6;
  return [n * 4 - 10, 10 - n * 4];
}

export function addShape(shapeId, size) {
  const def = SHAPES.find((s) => s.id === shapeId);
  const [w, d, h] = size ?? def.size;
  const [x, y] = size ? [0, 0] : placeOffset();
  checkpoint();
  const item = { id: newId(), type: 'shape', shape: shapeId, x, y, rot: 0, w, d, h, color: colorCursor++ % PALETTE_SIZE };
  state.items.push(item);
  state.selected = [item.id];
  emit();
  return item;
}

export function addTemplate(tplId) {
  const t = TEMPLATES.find((x) => x.id === tplId);
  // テンプレートは、カド丸とストラップ穴が入った1つの図形として置く
  return addShape(t.id, t.size);
}

export function addText(text = TEXT_DEFAULT) {
  const [w, d] = textNaturalSize(text);
  const [x, y] = placeOffset();
  checkpoint();
  const item = { id: newId(), type: 'text', text, x, y, rot: 0, w, d, h: 3, color: colorCursor++ % PALETTE_SIZE };
  state.items.push(item);
  state.selected = [item.id];
  emit();
  return item;
}

/**
 * 手書きの図形を置く。drawing: buildDrawing() の結果
 * 描く場所 (50mm 角) での大きさのまま、プレートの真ん中に置く
 */
export function addDrawing(drawing) {
  checkpoint();
  const item = {
    id: newId(), type: 'draw', polys: drawing.polys, dkey: 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    x: 0, y: 0, rot: 0, w: drawing.w, d: drawing.d, h: 2, color: colorCursor++ % PALETTE_SIZE,
  };
  state.items.push(item);
  state.selected = [item.id];
  emit();
  return item;
}

/** 文字の内容を変えたときは、文字の高さを保ったまま幅を合わせ直す */
export function setText(item, text) {
  const [w0, d0] = textNaturalSize(item.text);
  const [w1, d1] = textNaturalSize(text);
  const sx = item.w / w0, sy = item.d / d0;
  item.text = text;
  item.w = Math.max(MIN_SIZE, w1 * sx);
  item.d = Math.max(MIN_SIZE, d1 * sy);
}

export function removeSelected() {
  if (!state.selected.length) return;
  checkpoint();
  state.items = state.items.filter((i) => !state.selected.includes(i.id));
  state.selected = [];
  emit();
}

function cloneWithNewIds(item) {
  const c = JSON.parse(JSON.stringify(item));
  const renew = (it) => { it.id = newId(); it.children?.forEach(renew); };
  renew(c);
  return c;
}

export function duplicateSelected() {
  const src = selectedItems();
  if (!src.length) return;
  checkpoint();
  const copies = src.map((it) => {
    const c = cloneWithNewIds(it);
    c.x += 5; c.y -= 5;
    return c;
  });
  state.items.push(...copies);
  state.selected = copies.map((c) => c.id);
  emit();
}

// ---------- ほる・もる・あな ----------
// どれも「図形を1つだけ選んでいて、プレート上のほかの図形と重なっている」ときにできる。
// できないときは、その理由 (子ども向けの短いことば) を返す。

/** ほる・もる の両方に共通の確認。できなければ理由、できれば null */
function editCommonReason(sel) {
  if (!sel.length) return 'かたちを えらんでね';
  if (sel.length > 1) return 'ひとつだけ えらんでね';
  return null;
}

/**
 * 「ほる」ができるか。{ ok: true, targets } または { ok: false, reason }
 * targets: くぼませる図形と、その形 (computeCarve の結果)
 */
export function carveStatus() {
  const sel = selectedItems();
  const r = editCommonReason(sel);
  if (r) return { ok: false, reason: r };
  const c = sel[0];
  if (c.type === 'group') return { ok: false, reason: 'グループは ほれないよ' };
  const targets = computeCarve(c, state.items);
  if (!targets.length) return { ok: false, reason: 'したに かさなっている かたちが ないよ' };
  return { ok: true, targets };
}

/**
 * 「ほる」: 選んだ図形の形で、下にある作品の表面を 1mm くぼませる。
 * 選んだ図形そのものは消え、くぼみだけが残る (やめたいときは「もとにもどす」)。
 * @returns carveStatus() と同じ形
 */
export function carveSelected() {
  const st = carveStatus();
  if (st.ok) bakeCut(st.targets);
  return st;
}

/** ほる・あな の結果を、相手の図形に記録し、選んでいた図形を消す */
function bakeCut(targets) {
  const c = selectedItems()[0];
  checkpoint();
  for (const t of targets) {
    const S = getItem(t.id);
    const rec = { polys: t.polys };
    if (t.through) rec.through = true;
    S.carves = [...(S.carves ?? []), rec];
  }
  state.items = state.items.filter((i) => i !== c);
  state.selected = [];
  emit();
}

/**
 * 「あな」ができるか。{ ok: true, targets } または { ok: false, reason }
 * targets: 穴をあける図形と、その形 (computeHole の結果)
 */
export function holeStatus() {
  const sel = selectedItems();
  const r = editCommonReason(sel);
  if (r) return { ok: false, reason: r };
  const c = sel[0];
  if (c.type === 'group') return { ok: false, reason: 'グループでは あなを あけられないよ' };
  const targets = computeHole(c, state.items);
  if (!targets.length) return { ok: false, reason: 'したに かさなっている かたちが ないよ' };
  return { ok: true, targets };
}

/**
 * 「あな」: 選んだ図形の形で、重なっている図形すべてに 底までつきぬける穴をあける。
 * 選んだ図形そのものは消える (やめたいときは「もとにもどす」)
 */
export function holeSelected() {
  const st = holeStatus();
  if (st.ok) bakeCut(st.targets);
  return st;
}

/**
 * 「もる」ができるか。{ ok: true, target } または { ok: false, reason }
 * target: もったあとの厚さ = 重なっている図形の いちばん厚い部分 ＋1mm
 */
export function raiseStatus() {
  const sel = selectedItems();
  const r = editCommonReason(sel);
  if (r) return { ok: false, reason: r };
  const it = sel[0];
  if (isThicknessLocked(it)) return { ok: false, reason: 'この かたちは あつさを かえられないよ' };
  const under = overlappingItems(it, state.items);
  if (!under.length) return { ok: false, reason: 'したに かさなっている かたちが ないよ' };
  const target = Math.round(Math.max(...under.map(itemThickness))) + 1;
  if (target > MAX_THICKNESS) return { ok: false, reason: 'これより あつく できないよ' };
  const [min] = thicknessRange(it);
  if (target < min) return { ok: false, reason: 'これより うすく できないよ' };
  // すでに 下より 1mm 以上 厚いときは、もる必要がない (うすくは しない)
  if (Math.round(itemThickness(it)) >= target) return { ok: false, reason: 'もう もってあるよ' };
  return { ok: true, target };
}

/**
 * 「もる」: 選んだ図形の厚さを、重なっている図形より 1mm 厚くする (図形はそのまま残る)
 * @returns raiseStatus() と同じ形
 */
export function raiseSelected() {
  const st = raiseStatus();
  if (!st.ok) return st;
  checkpoint();
  setThickness(selectedItems()[0], st.target);
  emit();
  return st;
}

export function setColor(idx) {
  // 色が決まっている図形 (ストラップホール・どだい) の色は変えない
  const sel = selectedItems().filter((i) => !fixedColorOf(i));
  if (!sel.length) return;
  checkpoint();
  sel.forEach((i) => { i.color = idx; });
  emit();
}

/**
 * 色が決まっている図形なら、その色 (子どもは変えられない)。
 * ストラップホール = こいグレー、どだい (と どだいを含むグループ) = 設定画面で決めたプレートの色
 */
export function fixedColorOf(item) {
  if (item.type === 'group') return item.children.some(isTemplate) ? getPlateColor() : null;
  if (isTemplate(item)) return getPlateColor();
  return defOf(item)?.color ?? null;
}

const isTemplate = (item) => item.type === 'shape' && TEMPLATES.some((t) => t.id === item.shape);

/** グループに入れられない図形か (ストラップホールは後から位置を変えられるよう、グループに入れない) */
export const isUngroupable = (item) => !!defOf(item)?.noGroup;

/** グループにできる図形 (選んだ中から、グループに入れられない図形を除いたもの) */
export const groupableSelection = () => selectedItems().filter((i) => !isUngroupable(i));

export function groupSelected() {
  const sel = groupableSelection();
  if (sel.length < 2) return;
  const merged = combine(sel);
  if (merged.isEmpty()) return;
  const b = merged.boundingBox();
  const cx = (b.min[0] + b.max[0]) / 2;
  const cy = (b.min[1] + b.max[1]) / 2;
  checkpoint();
  const children = sel.map((i) => ({ ...JSON.parse(JSON.stringify(i)), x: i.x - cx, y: i.y - cy }));
  const first = sel[0];
  const w0 = b.max[0] - b.min[0], d0 = b.max[1] - b.min[1];
  const group = { id: newId(), type: 'group', children, x: cx, y: cy, rot: 0, w: w0, d: d0, w0, d0, sz: 1, color: first.color };
  // 元の並び順で、最初の要素の位置に入れる
  const firstIdx = state.items.findIndex((i) => sel.includes(i));
  state.items = state.items.filter((i) => !sel.includes(i));
  state.items.splice(Math.min(firstIdx, state.items.length), 0, group);
  state.selected = [group.id];
  emit();
}

export function clampThickness(h) {
  return Math.min(MAX_THICKNESS, Math.max(MIN_THICKNESS, Math.round(h)));
}

/** 厚さとして選べる範囲 [最小, 最大] (1mm刻み)。
 *  グループは比率を保って伸び縮みするので、一番うすい部分が1mmを下回らない厚さが最小になる */
export function thicknessRange(item) {
  if (item.type !== 'group') return [MIN_THICKNESS, MAX_THICKNESS];
  const t = itemThickness(item);
  const thin = thinnestSolid(item);
  const min = Math.ceil((t * MIN_THICKNESS) / thin - 1e-6);
  return [Math.min(Math.max(MIN_THICKNESS, min), MAX_THICKNESS), MAX_THICKNESS];
}

/** 厚さを変える。範囲外なら範囲内に収め、収めたかどうかを返す */
/** 図形の定義 (基本図形のみ) */
const defOf = (item) => (item.type === 'shape'
  ? SHAPES.find((s) => s.id === item.shape) ?? TEMPLATES.find((t) => t.id === item.shape)
  : null);

/**
 * グループの中にあるストラップホールなど「小さくできない図形」について、
 * 今の大きさが下限の何倍あるか (1 未満にはできない)。対象がなければ Infinity
 */
function shrinkRoom(item, scaleX = 1, scaleY = 1) {
  if (item.type === 'group') {
    const sx = scaleX * item.w / item.w0, sy = scaleY * item.d / item.d0;
    return Math.min(Infinity, ...item.children.map((c) => shrinkRoom(c, sx, sy)));
  }
  const min = defOf(item)?.minSize;
  if (!min) return Infinity;
  // グループの中で回っていることもあるので、縦横どちらの縮みにも耐えられるよう小さい方で見る
  const s = Math.min(scaleX, scaleY);
  return Math.min((item.w * s) / min[0], (item.d * s) / min[1]);
}

/** 大きさの下限 [幅, 奥行] (mm)。ストラップホールは決まった大きさより小さくできない */
export function minSizeFor(item) {
  const min = defOf(item)?.minSize;
  if (min) return [Math.max(MIN_SIZE, min[0]), Math.max(MIN_SIZE, min[1])];
  if (item.type === 'group') {
    const room = shrinkRoom(item);
    if (room !== Infinity) return [Math.max(MIN_SIZE, item.w / room), Math.max(MIN_SIZE, item.d / room)];
  }
  return [MIN_SIZE, MIN_SIZE];
}

/** 大きさを変えられない図形か (どだい、どだいを含むグループ) */
export function isSizeLocked(item) {
  if (item.type === 'group') return item.children.some(isSizeLocked);
  return !!defOf(item)?.lockSize;
}

/** 厚さを変えられない図形か (ストラップホール・どだい、それらを含むグループ) */
export function isThicknessLocked(item) {
  if (item.type === 'group') return item.children.some(isThicknessLocked);
  return !!defOf(item)?.lockThickness;
}

export function setThickness(item, value) {
  if (isThicknessLocked(item)) return false;
  const [min, max] = thicknessRange(item);
  const want = Math.round(value);
  const t = Math.min(max, Math.max(min, want));
  if (item.type === 'group') {
    const h0 = groupHeight(item);
    if (h0 > 0) item.sz = t / h0;
  } else {
    item.h = t;
  }
  return t !== want;
}

export function newDocument() {
  if (!state.items.length) return;
  checkpoint();
  state.items = [];
  state.selected = [];
  emit();
}

export function loadDocument(items) {
  checkpoint();
  state.items = items.map(fitToRules);
  state.selected = [];
  emit();
}

/**
 * 前の決まりで作った作品を、今の決まりに合わせる
 * - 色: 選べる色の数より後ろの色 (8色だったころの 5〜8番目など) は、前から順に置きかえる
 * - 厚さ: 上限より厚いものは上限にそろえる
 */
function fitToRules(item) {
  const fixColor = (i) => {
    if (Number.isInteger(i.color)) i.color = ((i.color % PALETTE_SIZE) + PALETTE_SIZE) % PALETTE_SIZE;
    i.children?.forEach(fixColor);
  };
  fixColor(item);
  if (item.type === 'group') {
    const h = groupHeight(item) * (item.sz ?? 1);
    if (h > MAX_THICKNESS) item.sz = MAX_THICKNESS / groupHeight(item);
  } else if (item.h > MAX_THICKNESS) {
    item.h = MAX_THICKNESS;
  }
  return item;
}

export function select(ids) {
  state.selected = ids;
  emit('selection');
}
