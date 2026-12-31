const GRAD = [
  [1, 1, 0],
  [-1, 1, 0],
  [1, -1, 0],
  [-1, -1, 0],
  [1, 0, 1],
  [-1, 0, 1],
  [1, 0, -1],
  [-1, 0, -1],
  [0, 1, 1],
  [0, -1, 1],
  [0, 1, -1],
  [0, -1, -1],
];

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

function dot(hash: number, x: number, y: number, z: number): number {
  const g = GRAD[hash % 12];
  return g[0] * x + g[1] * y + g[2] * z;
}

export class Perlin {
  private perm = new Uint8Array(512);

  constructor(seed = 0) {
    this.seed(seed);
  }

  seed(seed: number): void {
    const base = new Uint8Array(256);
    for (let i = 0; i < 256; i++) base[i] = i;
    let state = (Math.floor(seed) * 1664525 + 1013904223) >>> 0;
    for (let i = 255; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = state % (i + 1);
      const tmp = base[i];
      base[i] = base[j];
      base[j] = tmp;
    }
    for (let i = 0; i < 512; i++) this.perm[i] = base[i & 255];
  }

  noise(x: number, y: number, z = 0): number {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const Z = Math.floor(z) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const zf = z - Math.floor(z);
    const u = fade(xf);
    const v = fade(yf);
    const w = fade(zf);
    const p = this.perm;

    const A = p[X] + Y;
    const AA = p[A] + Z;
    const AB = p[A + 1] + Z;
    const B = p[X + 1] + Y;
    const BA = p[B] + Z;
    const BB = p[B + 1] + Z;

    const n = lerp(
      lerp(
        lerp(dot(p[AA], xf, yf, zf), dot(p[BA], xf - 1, yf, zf), u),
        lerp(dot(p[AB], xf, yf - 1, zf), dot(p[BB], xf - 1, yf - 1, zf), u),
        v,
      ),
      lerp(
        lerp(dot(p[AA + 1], xf, yf, zf - 1), dot(p[BA + 1], xf - 1, yf, zf - 1), u),
        lerp(dot(p[AB + 1], xf, yf - 1, zf - 1), dot(p[BB + 1], xf - 1, yf - 1, zf - 1), u),
        v,
      ),
      w,
    );

    return Math.min(1, Math.max(0, n * 0.5 + 0.5));
  }
}
