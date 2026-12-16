// A repeatable value from 0 to 1, so a pattern stays put between renders. Integer maths,
// because Math.sin can differ between the server and the browser.
export function getNoise(index: number, seed: number): number {
  let hash = Math.imul(index + 1, 374761393) ^ Math.imul(seed + 1, 668265263);

  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);

  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}
