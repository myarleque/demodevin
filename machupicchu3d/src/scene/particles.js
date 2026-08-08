import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  Points,
  PointsMaterial,
} from "three";
import { createRandom } from "../utils/math.js";

/** Punto con bordes suaves: evita el sprite cuadrado por defecto. */
function createDotTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.35)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

/**
 * Partículas ambientales (polvo/humedad en suspensión). Un solo Points con
 * las posiciones actualizadas en CPU: barato y suficiente para el volumen
 * de partículas que usamos.
 */
export function createParticles(count) {
  const random = createRandom(90210);
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (random() - 0.5) * 420;
    positions[i * 3 + 1] = -60 + random() * 190;
    positions[i * 3 + 2] = (random() - 0.5) * 420;
    speeds[i] = 1.5 + random() * 4;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));

  const map = createDotTexture();
  const material = new PointsMaterial({
    color: 0xffffff,
    map,
    alphaMap: map,
    size: 1.4,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  const points = new Points(geometry, material);
  points.name = "particles";
  points.frustumCulled = false;

  let elapsed = 0;

  return {
    points,
    update(delta) {
      elapsed += delta;
      const array = geometry.attributes.position.array;
      for (let i = 0; i < count; i += 1) {
        const index = i * 3;
        array[index + 1] += speeds[i] * delta * 0.6;
        array[index] += Math.sin(elapsed * 0.3 + i) * delta * 0.8;
        if (array[index + 1] > 140) array[index + 1] = -70;
      }
      geometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      map.dispose();
    },
  };
}
