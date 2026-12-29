// Numbers and prices. さん, よん, なな and ひゃく use the usual NHK-style pitch, the rest come from Kanjium.
export const numbers = [[1, 'いち', 2], [2, 'に', 1], [3, 'さん', 0], [4, 'よん', 1], [5, 'ご', 1], [6, 'ろく', 2], [7, 'なな', 1], [8, 'はち', 2], [9, 'きゅう', 1], [10, 'じゅう', 1]];
export const bigNumbers = [[100, 'ひゃく', 2], [1000, 'せん', 1], [10000, 'いちまん', 3]];
export const prices = [[100, 'ひゃく'], [200, 'にひゃく'], [300, 'さんびゃく'], [400, 'よんひゃく'], [500, 'ごひゃく'], [600, 'ろっぴゃく'], [800, 'はっぴゃく'], [900, 'きゅうひゃく'], [1000, 'せん'], [1200, 'せんにひゃく'], [1500, 'せんごひゃく'], [2000, 'にせん'], [3000, 'さんぜん'], [5000, 'ごせん'], [8000, 'はっせん'], [10000, 'いちまん']];
export const show = (n) => n.toLocaleString('en-US');
// Four prices that are easy to mix up: the closest ones on the list, in random order.
export function priceChoices(n, random = Math.random) {
  const at = prices.findIndex(([x]) => x === n);
  const near = prices.map(([x], i) => [Math.abs(i - at) + random() * 2.5, x]).filter(([, x]) => x !== n).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]);
  return [n, ...near].map((x) => [random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
