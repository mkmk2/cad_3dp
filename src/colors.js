// ============================================================
// 色の設定 (先生用の設定画面で決める)
// - 子どもが選べる色 4色
// - プレート (どだい) の色 1色 (どのプレートもこの色。子どもは変えられない)
// 実際のプリントの色はプリンターにセットしたフィラメントで決まるので、
// ワークショップ当日のフィラメントの色に合わせて設定しておく。
// 設定はこの端末 (ブラウザ) に保存する
// ============================================================
import { COLOR_CHOICES, DEFAULT_PALETTE, DEFAULT_PLATE_COLOR, PALETTE_SIZE } from './config.js';

const KEY = 'cad_3dp.colors';
const isHex = (v) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && Array.isArray(v.palette) && v.palette.length === PALETTE_SIZE && v.palette.every(isHex) && isHex(v.plate)) return v;
  } catch { /* 読めないときは初期値 */ }
  return null;
}

let current = load() ?? { palette: [...DEFAULT_PALETTE], plate: DEFAULT_PLATE_COLOR };

/** 色の名前 (候補にない色はカラーコードのまま) */
export const colorName = (hex) => COLOR_CHOICES.find((c) => c.hex.toLowerCase() === hex.toLowerCase())?.name ?? hex;

/** 子どもが選べる色 [{ name, hex }] × 4 */
export const getPalette = () => current.palette.map((hex) => ({ name: colorName(hex), hex }));

/** プレート (どだい) の色 */
export const getPlateColor = () => current.plate;

/** 色の設定を保存する */
export function setColors(palette, plate) {
  current = { palette: [...palette], plate };
  try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* 保存できなくても今回は使える */ }
}
