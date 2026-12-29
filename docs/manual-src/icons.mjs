// src/icons.js のアイコンを JSON で出力する (build.py から使う)
import { ICONS } from '../../src/icons.js';
const out = {};
for (const k of ['undo','redo','copy','trash','group','home','top','zoomIn','zoomOut','print','carve','raise','holeThrough','text','pen']) out[k] = ICONS[k].replace('width="28" height="28"', '');
console.log(JSON.stringify(out));
