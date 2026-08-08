import { BufferAttribute, Color, Mesh, PlaneGeometry } from "three";
import { fbm } from "../utils/noise.js";
import { clamp, lerp, smoothstep } from "../utils/math.js";
import { palette } from "../materials/palette.js";

/**
 * El relieve se genera proceduralmente (sin modelos externos) combinando
 * "cerros" suaves con ruido fractal. La meseta de la ciudadela se aplana para
 * poder apoyar las ruinas encima.
 */

export const VALLEY_FLOOR = -150;

/** Meseta donde se asienta la ciudadela (elipse centrada delante del pico). */
export const PLATEAU = { x: 0, z: 10, rx: 62, rz: 42, feather: 0.45 };

/** Falda escalonada al sur/este de la meseta: soporte de los andenes. */
export const SKIRT = { top: -3, slope: 35, outer: 2.1 };

/** Cerros principales + anillo de montañas de fondo. */
const HILLS = [
  { x: 0, z: -120, r: 105, h: 215 }, // Huayna Picchu
  { x: -46, z: 165, r: 135, h: 190 }, // Cerro Machu Picchu
  { x: 150, z: -60, r: 140, h: 150 },
  { x: -170, z: -40, r: 150, h: 160 },
  { x: 120, z: 170, r: 150, h: 140 },
  { x: -260, z: 220, r: 220, h: 185 },
  { x: 300, z: 120, r: 230, h: 175 },
  { x: -320, z: -180, r: 240, h: 210 },
  { x: 260, z: -260, r: 250, h: 225 },
  { x: 40, z: -400, r: 300, h: 260 },
  { x: -120, z: 420, r: 300, h: 240 },
  { x: 480, z: -60, r: 320, h: 250 },
  { x: -520, z: 60, r: 320, h: 245 },
];

function hillHeight(x, z, hill) {
  const d = Math.hypot(x - hill.x, z - hill.z);
  if (d >= hill.r) return VALLEY_FLOOR;
  const t = 1 - d / hill.r;
  return VALLEY_FLOOR + hill.h * t * t * (3 - 2 * t);
}

/** Distancia normalizada a la elipse de la meseta (1 = borde). */
function plateauDistance(x, z) {
  const dx = (x - PLATEAU.x) / PLATEAU.rx;
  const dz = (z - PLATEAU.z) / PLATEAU.rz;
  return Math.hypot(dx, dz);
}

export function plateauMask(x, z) {
  return 1 - smoothstep(1 - PLATEAU.feather, 1.05, plateauDistance(x, z));
}

/** Altura del terreno en cualquier punto del mundo. */
export function heightAt(x, z) {
  let h = VALLEY_FLOOR;
  for (const hill of HILLS) {
    h = Math.max(h, hillHeight(x, z, hill));
  }

  // Rugosidad: más marcada en las laderas altas, casi nula en la meseta.
  const detail = (fbm(x * 0.012, z * 0.012, 4) - 0.5) * 26;
  const ridges = (fbm(x * 0.05, z * 0.05, 3) - 0.5) * 7;
  h += detail + ridges;

  // Falda escalonable: al sur y al este la ladera baja con una pendiente
  // suave y regular, que es donde se apoyan los andenes. Sin esto el terreno
  // cae a plomo al valle y las terrazas no tendrían dónde asentarse.
  const dx = (x - PLATEAU.x) / PLATEAU.rx;
  const dz = (z - PLATEAU.z) / PLATEAU.rz;
  const d = Math.hypot(dx, dz);
  if (d > 0.8 && d < SKIRT.outer) {
    const angular = smoothstep(-0.45, 0.15, dz / d);
    const radial =
      smoothstep(0.8, 1.05, d) * (1 - smoothstep(SKIRT.outer - 0.6, SKIRT.outer, d));
    const skirtY = SKIRT.top - SKIRT.slope * (d - 1);
    h = lerp(h, Math.max(h, skirtY), angular * radial);
  }

  const mask = plateauMask(x, z);
  if (mask > 0) {
    // La ciudadela real no es plana: cae suavemente hacia el sur.
    const plateauY = -1.5 - (z - PLATEAU.z) * 0.05;
    h = lerp(h, plateauY, mask);
  }

  return h;
}

/** Color por altura y pendiente: valle húmedo → pastos → roca desnuda. */
function colorAt(height, slope, target) {
  const t = clamp((height - VALLEY_FLOOR) / 240, 0, 1);
  target.copy(palette.grassLow).lerp(palette.grassHigh, smoothstep(0.1, 0.6, t));
  target.lerp(palette.rock, smoothstep(0.62, 0.95, t));
  // Las paredes verticales se ven como roca aunque estén bajas.
  target.lerp(palette.rockDark, smoothstep(0.55, 1.15, slope) * 0.7);
  return target;
}

export function createTerrain({ size = 1500, segments = 200, material }) {
  const geometry = new PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI / 2);

  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const color = new Color();
  const step = size / segments;

  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const z = position.getZ(i);
    const y = heightAt(x, z);
    position.setY(i, y);

    // Pendiente aproximada por diferencias finitas (barata y suficiente).
    const slope =
      (Math.abs(heightAt(x + step, z) - y) + Math.abs(heightAt(x, z + step) - y)) /
      (2 * step);

    colorAt(y, slope, color);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  geometry.computeVertexNormals();

  const mesh = new Mesh(geometry, material);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.name = "terrain";
  return mesh;
}
