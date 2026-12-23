// Disegni originali degli animali, fatti con forme SVG
const AVATAR = (() => {
  const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const e = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const occhi = (y = 50) => c(38, y, 4, '#222') + c(62, y, 4, '#222');
  const bocca = y => `<path d="M42 ${y} Q50 ${y + 7} 58 ${y}" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const naso = y => e(50, y, 5, 3.5, '#222');
  const testa = f => c(50, 56, 34, f);
  return {
    gatto: p('M18 50L22 10L48 28Z M82 50L78 10L52 28Z', '#f0a04b') + testa('#f0a04b') + occhi() + naso(62) + bocca(69) +
      '<path d="M8 60L28 63M8 72L28 69M92 60L72 63M92 72L72 69" stroke="#222" stroke-width="2"/>',
    cane: testa('#d9a86c') + e(18, 46, 11, 23, '#8a5a34') + e(82, 46, 11, 23, '#8a5a34') + e(50, 70, 18, 13, '#f7e6cc') + occhi() + naso(64) + bocca(72),
    coniglio: e(36, 24, 10, 23, '#e6e1dc') + e(64, 24, 10, 23, '#e6e1dc') + e(36, 24, 4, 16, '#f4a9b0') + e(64, 24, 4, 16, '#f4a9b0') + testa('#e6e1dc') + occhi() + e(50, 62, 5, 4, '#e57f8c') + bocca(68),
    volpe: p('M14 52L18 10L48 30Z M86 52L82 10L52 30Z', '#e4672c') + testa('#e4672c') + p('M17 62Q35 58 50 75Q65 58 83 62Q76 90 50 90Q24 90 17 62Z', '#fff') + occhi() + naso(72) + bocca(78),
    panda: c(24, 27, 13, '#2b2b2b') + c(76, 27, 13, '#2b2b2b') + testa('#f4f4f4') + e(37, 50, 10, 12, '#2b2b2b') + e(63, 50, 10, 12, '#2b2b2b') + c(38, 50, 4, '#fff') + c(62, 50, 4, '#fff') + naso(65) + bocca(71),
    rana: c(30, 28, 15, '#6cbf4b') + c(70, 28, 15, '#6cbf4b') + testa('#6cbf4b') + c(30, 27, 9, '#fff') + c(70, 27, 9, '#fff') + c(30, 27, 4, '#222') + c(70, 27, 4, '#222') +
      '<path d="M28 62Q50 82 72 62" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>',
    orso: c(23, 28, 13, '#8b5e3c') + c(77, 28, 13, '#8b5e3c') + c(23, 28, 6, '#d2a679') + c(77, 28, 6, '#d2a679') + testa('#8b5e3c') + e(50, 68, 17, 13, '#d2a679') + occhi() + naso(63) + bocca(70),
    koala: c(17, 40, 17, '#9aa3ab') + c(83, 40, 17, '#9aa3ab') + c(17, 40, 9, '#f1d7dc') + c(83, 40, 9, '#f1d7dc') + testa('#9aa3ab') + occhi() + e(50, 62, 9, 12, '#333') + bocca(78),
    maiale: p('M18 40L22 14L44 25Z M82 40L78 14L56 25Z', '#ee97a5') + testa('#f6b3bd') + occhi() + e(50, 67, 15, 11, '#ee8797') + c(45, 67, 3, '#8a3b48') + c(55, 67, 3, '#8a3b48') + bocca(80),
    leone: c(50, 54, 45, '#b96a22') + testa('#f4bd4f') + occhi() + e(50, 68, 15, 11, '#fbe3b0') + naso(63) + bocca(70),
    gufo: p('M18 40L20 12L42 28Z M82 40L80 12L58 28Z', '#7a5a48') + testa('#7a5a48') + c(36, 49, 14, '#fff') + c(64, 49, 14, '#fff') + c(36, 49, 6, '#222') + c(64, 49, 6, '#222') + p('M43 62L57 62L50 75Z', '#f0a830'),
    pinguino: testa('#2d3a4a') + e(38, 55, 15, 19, '#fff') + e(62, 55, 15, 19, '#fff') + e(50, 72, 22, 15, '#fff') + occhi() + p('M41 62L59 62L50 73Z', '#f0a830'),
    tigre: c(22, 27, 12, '#f28c28') + c(78, 27, 12, '#f28c28') + testa('#f28c28') + p('M44 23L50 40L56 23Z M16 50L31 56L16 61Z M84 50L69 56L84 61Z', '#3a2618') + e(50, 70, 17, 13, '#fff') + occhi() + naso(64) + bocca(71),
    scimmia: c(14, 55, 13, '#8a5a3b') + c(86, 55, 13, '#8a5a3b') + c(14, 55, 7, '#f0c9a0') + c(86, 55, 7, '#f0c9a0') + testa('#8a5a3b') + c(38, 50, 14, '#f0c9a0') + c(62, 50, 14, '#f0c9a0') + e(50, 68, 23, 18, '#f0c9a0') + occhi() + naso(62) + bocca(72),
    pecora: [[24, 36], [38, 24], [55, 21], [71, 29], [81, 45], [81, 66], [68, 82], [50, 87], [32, 82], [19, 66], [19, 48]].map(([x, y]) => c(x, y, 14, '#ddd3bf')).join('') + e(17, 52, 12, 6, '#5a4a42') + e(83, 52, 12, 6, '#5a4a42') + e(50, 57, 24, 28, '#5a4a42') + c(41, 50, 6, '#fff') + c(59, 50, 6, '#fff') + c(41, 50, 3, '#222') + c(59, 50, 3, '#222') + e(50, 68, 5, 3.5, '#f4a9b0'),
    mucca: p('M26 30Q18 10 34 20Z M74 30Q82 10 66 20Z', '#d9b36c') + e(15, 43, 14, 8, '#333') + e(85, 43, 14, 8, '#333') + testa('#e9e4da') + e(32, 40, 13, 15, '#333') + e(50, 73, 24, 15, '#f4a9b0') + c(38, 50, 4, '#fff') + c(62, 50, 4, '#222') + c(42, 72, 3, '#8a3b48') + c(58, 72, 3, '#8a3b48'),
    pulcino: p('M50 25Q38 6 49 12Q52 2 56 13Q66 8 52 25Z', '#f7b32b') + testa('#ffd84d') + occhi() + p('M39 60L50 54L61 60L50 70Z', '#f28c28') + c(27, 64, 6, '#ffab66') + c(73, 64, 6, '#ffab66'),
    elefante: e(17, 47, 17, 26, '#8fa3b8') + e(83, 47, 17, 26, '#8fa3b8') + e(17, 47, 9, 17, '#f1c5cc') + e(83, 47, 9, 17, '#f1c5cc') + c(50, 48, 28, '#a9bbcd') + p('M41 58Q40 88 55 93Q66 94 66 84Q59 87 55 82Q58 70 59 58Z', '#a9bbcd') + occhi(46),
    topo: c(23, 30, 19, '#b7b2ad') + c(77, 30, 19, '#b7b2ad') + c(23, 30, 11, '#f4b6bd') + c(77, 30, 11, '#f4b6bd') + testa('#b7b2ad') + occhi() + naso(64) + bocca(70) + '<path d="M12 62L30 65M14 76L31 71M88 62L70 65M86 76L69 71" stroke="#555" stroke-width="2"/>',
    riccio: p('M10 74L4 58L14 52L6 36L22 34L20 16L36 22L42 6L52 18L64 6L68 22L84 18L80 35L95 38L86 52L96 60L86 74Z', '#7a5638') + e(50, 63, 29, 27, '#f2d5ad') + occhi(56) + naso(70) + bocca(76)
  };
})();

function avatar(nome) {
  const disegno = Object.prototype.hasOwnProperty.call(AVATAR, nome) ? AVATAR[nome] : AVATAR.gatto;
  return `<span class="avatar"><svg viewBox="0 0 100 100">${disegno}</svg></span>`;
}
