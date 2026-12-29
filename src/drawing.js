// ============================================================
// 手書きモード (Tinkercad の手書きにならう)
// 真上から見た紙のような描く場所 (50mm 角、1マス 5mm) に、ペン・けしゴムで描く。
// 「かんせい」で、描いたものを1つの図形にしてプレートに置く。
// ============================================================
import { ICONS } from './icons.js';
import { buildDrawing } from './geometry.js';

/** 描く場所の大きさ (mm) と方眼の間隔 (mm) */
export const DRAW_AREA = 50;
const GRID = 5;
/** ペン・けしゴムの太さ (mm) */
const WIDTHS = [
  { id: 'normal', name: 'ふつう', mm: 3 },
  { id: 'thick', name: 'ふとい', mm: 5 },
];
const INK = '#1E88E5';

/**
 * 手書きモードを開く
 * onDone(drawing): かんせい で呼ぶ (drawing は buildDrawing の結果、プレートの座標系)
 */
export function openDrawing({ onDone, toast }) {
  let tool = 'pen';
  let width = WIDTHS[0].mm;
  const strokes = []; // [{ tool, width, pts }] / { tool: 'clear' }
  let current = null;
  let hover = null; // カーソルの位置 (mm)。描く場所の外なら null

  const back = document.createElement('div');
  back.className = 'draw-back';
  back.innerHTML = `
    <div class="draw-panel">
      <div class="draw-tools">
        <div class="group tools"></div>
        <div class="group widths"></div>
        <div class="group edits"></div>
        <div class="spacer"></div>
        <div class="group finish"></div>
      </div>
      <div class="draw-area"><canvas></canvas></div>
      <div class="draw-hint">1マス 5mm（ぜんぶで 5cm × 5cm）。かいた おおきさの まま おかれるよ</div>
    </div>`;
  document.body.append(back);

  const btn = (cls, icon, label, title, onClick) => {
    const b = document.createElement('button');
    b.className = 'dbtn ' + cls;
    b.title = title;
    b.innerHTML = (icon ? ICONS[icon] : '') + `<span>${label}</span>`;
    b.addEventListener('click', onClick);
    return b;
  };
  const toolBtns = {
    pen: btn('tool', 'penTool', 'ペン', 'ペン (なぞった とおりに せんを かく)', () => setTool('pen')),
    erase: btn('tool', 'eraser', 'けしゴム', 'けしゴム (なぞった ところを けす)', () => setTool('erase')),
  };
  back.querySelector('.tools').append(...Object.values(toolBtns));
  const widthBtns = WIDTHS.map((w) => {
    const b = btn('width', null, w.name, `ふとさ: ${w.name}`, () => setWidth(w.mm));
    b.insertAdjacentHTML('afterbegin', `<i class="dot" style="width:${w.mm * 3}px;height:${w.mm * 3}px"></i>`);
    b.dataset.mm = w.mm;
    return b;
  });
  back.querySelector('.widths').append(...widthBtns);
  const undoBtn = btn('', 'undo', 'もどす', 'ひとつ もどす', () => { strokes.pop(); renderLayer(); refresh(); });
  const clearBtn = btn('', 'trash', 'ぜんぶ けす', 'ぜんぶ けす', () => { if (hasInk()) { strokes.push({ tool: 'clear' }); renderLayer(); refresh(); } });
  back.querySelector('.edits').append(undoBtn, clearBtn);
  const cancelBtn = btn('cancel', 'close', 'やめる', 'やめる (なにも おかない)', close);
  const doneBtn = btn('done', 'check', 'かんせい', 'かんせい (プレートに おく)', finish);
  back.querySelector('.finish').append(cancelBtn, doneBtn);

  function setTool(t) { tool = t; refresh(); render(); }
  function setWidth(mm) { width = mm; refresh(); render(); }
  /** 「ぜんぶ けす」より後に、何か描いてあるか */
  function hasInk() {
    for (let i = strokes.length - 1; i >= 0; i--) {
      if (strokes[i].tool === 'clear') return false;
      if (strokes[i].tool !== 'erase') return true;
    }
    return false;
  }
  function refresh() {
    for (const [k, b] of Object.entries(toolBtns)) b.classList.toggle('on', k === tool);
    widthBtns.forEach((b) => b.classList.toggle('on', +b.dataset.mm === width));
    undoBtn.disabled = strokes.length === 0;
    clearBtn.disabled = !hasInk();
    doneBtn.classList.toggle('ready', hasInk());
  }

  // ---------- 描く場所 ----------
  const canvas = back.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas'); // 線だけの層 (けしゴムで方眼まで消さないように)
  const lctx = layer.getContext('2d');
  const paper = document.createElement('canvas'); // 方眼の層
  const pctx = paper.getContext('2d');
  let px = 1; // 1mm あたりの画面の点の数 (高解像度の画面を考えた実際の点)
  let cssSize = 0;

  function resize() {
    const area = back.querySelector('.draw-area');
    cssSize = Math.max(200, Math.floor(Math.min(area.clientWidth, area.clientHeight)));
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = canvas.style.height = cssSize + 'px';
    canvas.width = canvas.height = layer.width = layer.height = paper.width = paper.height = Math.round(cssSize * dpr);
    px = canvas.width / DRAW_AREA;
    renderPaper();
    renderLayer();
  }

  function pathOf(c, pts) {
    c.beginPath();
    c.moveTo(pts[0][0] * px, pts[0][1] * px);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0] * px, pts[i][1] * px);
    if (pts.length === 1) c.lineTo(pts[0][0] * px + 0.01, pts[0][1] * px);
  }
  function paint(c, s) {
    if (s.tool === 'clear') { c.clearRect(0, 0, layer.width, layer.height); return; }
    if (!s.pts.length) return;
    c.save();
    c.lineCap = c.lineJoin = 'round';
    pathOf(c, s.pts);
    c.lineWidth = s.width * px;
    if (s.tool === 'erase') { c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000'; } else { c.strokeStyle = INK; }
    c.stroke();
    c.restore();
  }
  function renderPaper() {
    const W = paper.width;
    pctx.fillStyle = '#fff';
    pctx.fillRect(0, 0, W, W);
    // 方眼 (1マス 5mm、まん中の線は少しこく)
    for (let mm = 0; mm <= DRAW_AREA; mm += GRID) {
      const v = Math.round(mm * px) + 0.5;
      pctx.strokeStyle = mm === DRAW_AREA / 2 ? '#90caf9' : '#e3f2fd';
      pctx.lineWidth = 1;
      pctx.beginPath(); pctx.moveTo(v, 0); pctx.lineTo(v, W); pctx.moveTo(0, v); pctx.lineTo(W, v); pctx.stroke();
    }
  }
  /** 線の層を描きなおす (線が増えた・消えたときだけ) */
  function renderLayer() {
    lctx.clearRect(0, 0, layer.width, layer.height);
    for (const s of strokes) paint(lctx, s);
    if (current) paint(lctx, current);
    render();
  }
  /** 画面に出す: 方眼 + 線 + カーソル (太さの円) */
  function render() {
    ctx.drawImage(paper, 0, 0);
    ctx.drawImage(layer, 0, 0);
    if (hover) {
      // カーソル: 今の太さの円。ペン = 青、けしゴム = 灰色の点線
      const r = Math.max(2, (width / 2) * px);
      ctx.save();
      ctx.beginPath();
      ctx.arc(hover[0] * px, hover[1] * px, r, 0, Math.PI * 2);
      const lw = Math.max(1.5, px * 0.25);
      ctx.lineWidth = lw;
      if (tool === 'erase') {
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
        ctx.setLineDash([lw * 2.5, lw * 2]); ctx.strokeStyle = '#78909c'; ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(30,136,229,.18)'; ctx.fill();
        ctx.strokeStyle = INK; ctx.stroke();
      }
      ctx.restore();
    }
  }

  const toMM = (e) => {
    const r = canvas.getBoundingClientRect();
    const k = DRAW_AREA / r.width;
    return [Math.min(DRAW_AREA, Math.max(0, (e.clientX - r.left) * k)), Math.min(DRAW_AREA, Math.max(0, (e.clientY - r.top) * k))];
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    current = { tool, width, pts: [toMM(e)], pointerId: e.pointerId };
    hover = toMM(e);
    renderLayer();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = toMM(e);
    // タッチでは指の下に円を出さない (指で見えないため)
    hover = e.pointerType === 'touch' ? null : p;
    if (!current || e.pointerId !== current.pointerId) { render(); return; }
    const last = current.pts[current.pts.length - 1];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.3) { render(); return; }
    current.pts.push(p);
    renderLayer();
  });
  canvas.addEventListener('pointerleave', () => { hover = null; render(); });
  const endStroke = (e) => {
    if (!current || e.pointerId !== current.pointerId) return;
    strokes.push({ tool: current.tool, width: current.width, pts: current.pts });
    current = null;
    if (e.pointerType === 'touch') hover = null;
    renderLayer();
    refresh();
  };
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  // ---------- かんせい・やめる ----------
  function finish() {
    if (!hasInk()) { toast('なにか かいてから かんせい を おしてね'); return; }
    // 描く場所の座標 (左上が原点、下向き) → プレートの座標 (まん中が原点、上向き)
    const plateStrokes = strokes.map((s) => (s.tool === 'clear' ? s
      : { ...s, pts: s.pts.map(([x, y]) => [x - DRAW_AREA / 2, DRAW_AREA / 2 - y]) }));
    const drawing = buildDrawing(plateStrokes);
    if (!drawing) { toast('ぜんぶ きえて しまったよ。なにか かいてね'); return; }
    close();
    onDone(drawing);
  }
  function close() {
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKey, true);
    back.remove();
  }
  // 手書きモードの中のキー操作 (もとの画面には伝えない)
  function onKey(e) {
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key.toLowerCase() === 'z') { e.preventDefault(); undoBtn.click(); }
    e.stopPropagation();
  }
  window.addEventListener('resize', resize);
  window.addEventListener('keydown', onKey, true);
  refresh();
  requestAnimationFrame(resize);
}
