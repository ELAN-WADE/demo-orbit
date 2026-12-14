export type NormalizedSeed = readonly [number, number];

function isNeutralNearWhite(
  r: number,
  g: number,
  b: number,
  minChannel: number,
  maxSpread: number
): boolean {
  const min = r < g ? (r < b ? r : b) : g < b ? g : b;
  if (min < minChannel) return false;
  const max = r > g ? (r > b ? r : b) : g > b ? g : b;
  return max - min <= maxSpread;
}

/**
 * Flood-fills pure/near-white background pixels starting from image edges
 * and optional normalized interior cutout seeds (such as inside a ring/pin),
 * then softens 1px bright fringe pixels to eliminate white halos.
 */
export function removeWhiteCutoutBackdrop(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  extraSeeds: readonly NormalizedSeed[] = []
): void {
  const total = width * height;
  if (total === 0) return;

  const cleared = new Uint8Array(total);
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (x: number, y: number, strictMin = 240, strictSpread = 14) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (data[p + 3] === 0) {
      visited[idx] = 1;
      cleared[idx] = 1;
      queue[tail++] = idx;
      return;
    }
    if (isNeutralNearWhite(data[p], data[p + 1], data[p + 2], strictMin, strictSpread)) {
      visited[idx] = 1;
      cleared[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    tryEnqueue(0, y);
    tryEnqueue(width - 1, y);
  }
  for (const [rx, ry] of extraSeeds) {
    tryEnqueue(Math.round(rx * (width - 1)), Math.round(ry * (height - 1)), 246, 10);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) tryEnqueue(x - 1, y);
    if (x + 1 < width) tryEnqueue(x + 1, y);
    if (y > 0) tryEnqueue(x, y - 1);
    if (y + 1 < height) tryEnqueue(x, y + 1);
  }

  // Apply cleared background transparency
  for (let i = 0; i < total; i++) {
    if (cleared[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Soften 1px bright edge fringe adjacent to cleared pixels
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (cleared[idx]) continue;

      const hasClearedNeighbor =
        cleared[idx - 1] || cleared[idx + 1] || cleared[idx - width] || cleared[idx + width];
      if (!hasClearedNeighbor) continue;

      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      if (isNeutralNearWhite(r, g, b, 195, 24)) {
        const min = r < g ? (r < b ? r : b) : g < b ? g : b;
        const factor = Math.max(0, Math.min(1, (246 - min) / 52));
        data[p + 3] = Math.round(data[p + 3] * factor);
      }
    }
  }
}
