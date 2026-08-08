/**
 * Ruido de valor 2D determinista (sin dependencias): suficiente para dar
 * rugosidad al terreno sin cargar texturas ni modelos externos.
 */

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function fade(t) {
  return t * t * (3 - 2 * t);
}

export function valueNoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = fade(x - xi);
  const yf = fade(y - yi);

  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);

  return (
    a * (1 - xf) * (1 - yf) +
    b * xf * (1 - yf) +
    c * (1 - xf) * yf +
    d * xf * yf
  );
}

/** Suma de octavas: detalle grande + detalle fino, normalizado a [0, 1]. */
export function fbm(x, y, octaves = 4) {
  let value = 0;
  let amplitude = 0.5;
  let total = 0;
  let fx = x;
  let fy = y;

  for (let i = 0; i < octaves; i += 1) {
    value += valueNoise(fx, fy) * amplitude;
    total += amplitude;
    amplitude *= 0.5;
    fx *= 2.03;
    fy *= 2.01;
  }

  return value / total;
}
