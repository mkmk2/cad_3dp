// 画面で使うアイコン (SVG, 24×24)
const s = (body) => `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  new: s('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M12 12v6M9 15h6"/>'),
  open: s('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 16v-6M9 13l3-3 3 3"/>'),
  // ほぞん: 下向きの矢印が受け皿に入る (ダウンロード)
  save: s('<path d="M12 3v11"/><path d="M7.5 9.5L12 14l4.5-4.5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>'),
  print: s('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/><path d="M12 16v3M10.5 17.5 12 19l1.5-1.5"/>'),
  undo: s('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  redo: s('<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'),
  copy: s('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a2 2 0 0 1 2-2h11"/>'),
  trash: s('<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/><path d="M10 11v6M14 11v6"/>'),
  group: s('<rect x="3" y="3" width="11" height="11" rx="2"/><circle cx="15" cy="15" r="6"/><path d="M14 9h0"/>'),
  magnet: s('<path d="M6 3v8a6 6 0 0 0 12 0V3"/><path d="M6 7h4M14 7h4"/><path d="M10 3v8a2 2 0 0 0 4 0V3"/>'),
  multi: s('<path d="M4 12l3 3 6-6"/><rect x="2" y="3" width="14" height="14" rx="2"/><path d="M19 7v12a2 2 0 0 1-2 2H7"/>'),
  home: s('<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/>'),
  top: s('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3"/>'),
  zoomIn: s('<circle cx="11" cy="11" r="7"/><path d="m21 21-5-5M11 8v6M8 11h6"/>'),
  zoomOut: s('<circle cx="11" cy="11" r="7"/><path d="m21 21-5-5M8 11h6"/>'),
  width: s('<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>'),
  depth: s('<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>'),
  thick: s('<path d="M4 16l8 4 8-4M4 12l8 4 8-4"/><path d="M12 3v7M9 6l3-3 3 3"/>'),
  rotate: s('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>'),
  text: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><text x="12" y="19" text-anchor="middle" font-size="18" font-weight="700" fill="currentColor">あ</text></svg>',
  plate: s('<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M3 12h18" opacity=".4"/>'),
  warn: s('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h0"/>'),
  cloud: s('<path d="M7 18a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/><path d="M12 15V10M9.5 12.5 12 10l2.5 2.5"/>'),
  check: s('<path d="M4 12l5 5L20 6"/>'),
  close: s('<path d="M6 6l12 12M18 6 6 18"/>'),
  gear: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  strap: s('<circle cx="12" cy="8" r="4"/><path d="M12 12c0 4-4 5-4 9M12 12c0 4 4 5 4 9"/>'),
  carve: s('<path d="M3 7h6v6h6V7h6v12H3z" fill="currentColor" stroke-width="1.5"/>'),
  holeThrough: s('<path d="M3 7h7v12H3zM14 7h7v12h-7z" fill="currentColor" stroke-width="1.5"/>'),
  raise: s('<path d="M9 5h6v6h6v8H3v-8h6z" fill="currentColor" stroke-width="1.5"/>'),
  // てがき (図形パネル): ペンの先から くにゃくにゃの線
  pen: s('<g transform="translate(5 -2) scale(0.8)"><path d="M4 20l4.5-1L19 8.5 15.5 5 5 15.5z"/><path d="M13.5 7l3.5 3.5"/></g><path d="M8 14.4c-2 1.6-4 3-3.2 4.6s3.2-1.4 4.6.2 2.6 1.6 4.2-.2 2.8-1.8 4 0 2 1.2 3.4-.2"/>'),
  // ペン (手書きモードの道具)
  penTool: s('<path d="M4 20l4.5-1L19 8.5 15.5 5 5 15.5z"/><path d="M13.5 7l3.5 3.5"/>'),
  eraser: s('<path d="M8 20h12"/><path d="M3.5 14.5l9-9 7 7-7.5 7.5H8.5z"/><path d="M8 10l7 7"/>'),
  minus: s('<path d="M5 12h14"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'),
};
