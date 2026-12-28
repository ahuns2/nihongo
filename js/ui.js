// Small helpers for building screens. Text always goes in as text, never as markup.
export function h(tag, props = {}, ...children) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; // only for our own SVG strings
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  if (name === 'button' && !el.hasAttribute('type')) el.type = 'button';
  el.append(...children.flat(9).filter((c) => c != null && c !== false));
  return el;
}
const paths = {
  today: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',
  read: '<path d="M12 6.500C10 5 7 4.500 3.500 5v13.500C7 18 10 18.500 12 20c2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500z"/><path d="M12 6.500V20"/>',
  words: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500l5 5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>', next: '<path d="M9 5l7 7-7 7"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  slow: '<path d="M3 18h15.500c1.500 0 2.500-1 2.500-2.500V10M21 10l-1.500-3M21 10l1-3"/><circle cx="10" cy="12" r="6"/><path d="M10 14.500a2.500 2.500 0 1 1 2.500-2.500"/>',
  compare: '<path d="M4 8h14M14.500 4.500L18 8l-3.500 3.500M20 16H6M9.500 12.500L6 16l3.500 3.500"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
};
export const icon = (name, size = 24) => h('span.icon', { 'aria-hidden': 'true', html: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>` });
export const ja = (tag, text, props = {}) => h(tag, { lang: 'ja', ...props }, text);
export function marked(text, hit, tag = 'p.jp') {
  const i = hit ? text.indexOf(hit) : -1;
  return h(tag, { lang: 'ja' }, ...(i < 0 ? [text] : [text.slice(0, i), h('mark', {}, hit), text.slice(i + hit.length)]));
}
