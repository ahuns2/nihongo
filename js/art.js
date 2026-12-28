// Flat illustrations, one per lesson. 390 x 210, light from the upper right.
const Y = '#FFC21A', P = '#FFE08A', D = '#F2A900', K = '#141414', C = '#FFF3CF', W = '#FFFFFF', G = '#8A8A8F';
const r = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const line = (d, w = 2.5, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const t = (x, y, s, text, f = W, e = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${f}" ${e}>${text}</text>`;
const c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const sky = r(0, 0, 390, 210, Y) + c(300, 58, 34, P);
const town = p('M0 182V126h34v-22h34v30h44v-42h42v34h62v-26h46v34h48v-40h40v30h40v58z', D);
const wires = line('M0 40C40 58 90 60 140 44S300 20 390 46M0 52C40 70 90 72 140 56S300 34 390 60', 1.3);
const pole = p('M50 14h6v170h-6zM34 38h38v4H34zM38 52h30v4H38z', K);
const ground = r(0, 182, 390, 28, K);
const cat = (x, y = 184) => `<g transform="translate(${x} ${y})">${p('M0 0c-3-12 1-20 7-23l-1-13 6 5h6l6-5-1 14c6 6 8 15 6 22z', K)}${line('M28-4c10 1 12-8 7-13', 3)}</g>`;
// A person: round head, simple coat. dir 1 faces right, -1 faces left. bow tilts from the feet.
const person = (x, coat, dir = 1, bow = 0, hair = K) => `<g transform="translate(${x} 184) scale(${dir} 1)">
${p('M-9 0v-34h7V0zM2 0v-34h7V0z', K)}<g transform="rotate(${bow} 0 -34)">${p('M-15-30c0-32 4-46 15-46s15 14 15 46z', coat)}${p('M4-76c8 3 11 16 11 46H6z', K, 'opacity=".14"')}${line('M2-64L13-46', 5, coat === K ? D : K)}
${c(1, -89, 12, '#F6C99B')}${p('M-12-88c-2-15 24-20 25-4-7 1-11-1-14-4-1 6-4 9-6 12z', hair)}</g></g>`;

const scenes = [
  // Neighbor at the gate with a bag of oranges
  sky + town + wires + p('M196 92l84-42 84 42v12H196z', K) + r(208, 100, 146, 84, W) + r(208, 100, 146, 8, '#D9D9DC') + r(262, 124, 38, 60, K) + r(266, 128, 30, 56, D) + c(290, 158, 2.5, K) + r(220, 124, 30, 28, C) + line('M235 124v28M220 138h30', 2) + r(312, 124, 30, 28, C) + line('M327 124v28M312 138h30', 2)
    + ground + person(98, W, 1, 0) + person(168, K, -1, 0, '#6B6B70') + p('M140 136h18l4 26h-26z', C) + line('M143 136c0-9 12-9 12 0', 2) + c(144, 153, 5, '#F08A00') + c(154, 153, 5, '#F08A00') + c(149, 145, 5, '#F08A00') + cat(330),
  // Dropped glove on a station platform
  sky + town + r(0, 34, 390, 12, K) + r(0, 46, 390, 4, D) + r(60, 46, 8, 138, K) + r(318, 46, 8, 138, K) + r(130, 62, 130, 34, W) + r(130, 90, 130, 6, D) + t(195, 84, 18, 'えき', K, 'letter-spacing="3"') + line('M150 46v16M240 46v16', 2)
    + ground + r(0, 186, 390, 5, Y) + person(110, W, 1, 0) + person(280, D, 1, 0) + p('M182 182c0-8 2-14 4-14s3 3 3 6c0-5 1-8 3-8s3 3 3 8c1-4 2-6 4-6s3 4 2 9c3-1 5 0 4 3l-5 4v4h-18z', W),
  // Coffee, cake and a menu on a table
  r(0, 0, 390, 210, Y) + r(34, 20, 120, 84, P) + line('M94 20v84M34 62h120', 4) + r(34, 20, 120, 84, 'none', `stroke="${K}" stroke-width="5"`) + line('M292 0v34', 3) + p('M262 60c0-18 12-28 30-28s30 10 30 28z', K) + p('M262 60h60l34 98H228z', P, 'opacity=".7"')
    + r(0, 158, 390, 52, K) + p('M70 122h64v14c0 16-10 24-32 24s-32-8-32-24z', W) + p('M120 122h14v14c0 16-10 24-32 24 12-4 18-14 18-38z', '#D9D9DC') + line('M134 128c18-3 18 20 0 18', 5, W) + r(58, 158, 88, 6, C) + `<ellipse cx="102" cy="122" rx="32" ry="5" fill="#5A3413"/>` + line('M92 110c-6-8 6-12 0-20M110 110c-6-8 6-12 0-20', 3, W)
    + p('M186 132l54-16v40h-54z', C) + p('M186 132l54-16v8l-54 16z', W) + r(186, 146, 54, 4, D) + c(226, 112, 7, '#D92B1C') + r(172, 156, 84, 6, W) + p('M286 78h58v82h-58z', W) + p('M286 78h8v82h-8z', K) + t(319, 100, 10, 'メニュー', K) + line('M304 114h30M304 126h30M304 138h20', 2.5, G),
  // Shop signs
  sky + wires + r(0, 60, 92, 124, W) + r(92, 34, 106, 150, C) + r(198, 74, 98, 110, W) + r(296, 48, 94, 136, C) + r(0, 60, 92, 26, K) + t(46, 79, 13, 'レストラン') + r(104, 50, 26, 92, K) + ['カ', 'フ', 'ェ'].map((k, i) => t(117, 76 + i * 26, 20, k, Y)).join('') + r(198, 74, 98, 26, D) + t(247, 93, 15, 'コンビニ', K) + r(318, 60, 26, 84, W, `stroke="${K}" stroke-width="3"`) + ['パ', 'ン'].map((k, i) => t(331, 92 + i * 30, 20, k, K)).join('')
    + r(12, 100, 66, 52, P) + r(142, 60, 44, 40, W) + r(142, 112, 44, 72, K) + r(208, 112, 40, 72, P) + r(254, 112, 34, 40, P) + r(352, 116, 28, 68, K) + p('M8 86h78l6 14H2z', D) + ground + person(86, D, 1, 0) + cat(300),
  // Snack aisle
  r(0, 0, 390, 210, Y) + [18, 74, 130].map((y, j) => r(0, y + 44, 390, 6, K) + Array.from({ length: 11 }, (_, i) => { const x = 8 + i * 35, f = [W, K, D, C, '#D92B1C'][(i * 2 + j * 3) % 5], h = [34, 28, 38][(i + j) % 3]; return i % 4 === 3 ? p(`M${x + 6} ${y + 44}v-26l4-6v-6h8v6l4 6v26z`, f) + r(x + 6, y + 26, 16, 10, f === W ? D : W) : r(x, y + 44 - h, 26, h, f) + r(x + 5, y + 50 - h, 16, 9, f === W || f === C ? D : W); }).join('')).join('')
    + r(0, 182, 390, 28, K) + person(132, W, 1, 0) + person(252, K, -1, 0) + p('M172 146h40l-6 26h-28z', D) + line('M176 146c2-20 30-20 32 0', 3),
  // Introductions
  sky + town + wires + p('M0 182V92c20-20 50-16 62 8 14 0 24 14 20 30v52z', '#C98A00') + r(32, 130, 8, 54, K) + ground + person(116, W, 1, 16) + person(196, D, 1, 0) + person(292, K, -1, 16, '#6B4A2B'),
  // Bench conversation
  sky + town + p('M286 184V96c0-30 74-34 78 2v86z', '#C98A00') + r(322, 124, 7, 60, K) + ground + person(136, W, 1, 0) + person(236, D, -1, 0) + p('M160 38h58a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10h-36l-14 12v-12h-8a10 10 0 0 1-10-10V48a10 10 0 0 1 10-10z', W, `stroke="${K}" stroke-width="3"`) + t(189, 70, 26, 'か？', K) + r(20, 146, 64, 7, K) + r(26, 153, 5, 31, K) + r(72, 153, 5, 31, K) + cat(40, 146),
];
export const illustration = (day, alt) => `<svg class="art" role="img" aria-label="${alt}" viewBox="0 0 390 210" preserveAspectRatio="xMidYMax slice">${scenes[day % scenes.length]}</svg>`;
