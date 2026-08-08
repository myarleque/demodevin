import { CanvasTexture, Group, Sprite, SpriteMaterial } from "three";
import { createRandom } from "../utils/math.js";

/**
 * Nubes bajas que se arrastran por el valle. Son sprites con una textura
 * generada en canvas: cero descargas y siempre encaran a la cámara.
 */

function createCloudTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, "rgba(255,255,255,0.85)");
  gradient.addColorStop(0.45, "rgba(255,255,255,0.35)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function createClouds(count) {
  const group = new Group();
  group.name = "clouds";

  const texture = createCloudTexture();
  const material = new SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    opacity: 0.9,
  });

  const random = createRandom(4242);
  const drift = [];

  for (let i = 0; i < count; i += 1) {
    const sprite = new Sprite(material);
    const scale = 180 + random() * 320;
    sprite.scale.set(scale, scale * (0.32 + random() * 0.2), 1);
    sprite.position.set(
      (random() - 0.5) * 1500,
      -95 + random() * 130,
      (random() - 0.5) * 1500
    );
    sprite.renderOrder = 2;
    group.add(sprite);
    drift.push(1.4 + random() * 2.6);
  }

  return {
    group,
    update(delta) {
      group.children.forEach((sprite, index) => {
        sprite.position.x += drift[index] * delta;
        if (sprite.position.x > 800) sprite.position.x = -800;
      });
    },
    dispose() {
      material.dispose();
      texture.dispose();
    },
  };
}
