import { BoxGeometry, Group, InstancedMesh, Object3D } from "three";
import { PLATEAU, heightAt } from "./terrain.js";

/**
 * Andenes agrícolas: anillos concéntricos que bajan por la ladera sur y este
 * de la meseta. Cada anillo son segmentos rectos tangentes a la elipse, lo que
 * da la silueta escalonada característica sin geometría cara.
 */

const BOX = new BoxGeometry(1, 1, 1);

// Se detienen antes de que la falda se funda con el valle (ver SKIRT).
const RINGS = 7;
const SEGMENTS = 34;
const STEP_HEIGHT = 2.6;
const RING_SPACING = 0.075;
// Solo el flanco sur de la elipse: es la ladera con pendiente andenable.
const ANGLE_START = 0.13 * Math.PI;
const ANGLE_END = 0.87 * Math.PI;

export function createTerraces({ stoneMaterial, grassMaterial, castShadows }) {
  const group = new Group();
  group.name = "terraces";

  const walls = [];
  const fields = [];

  for (let ring = 0; ring < RINGS; ring += 1) {
    const scale = 1 + RING_SPACING * (ring + 1);

    for (let i = 0; i < SEGMENTS; i += 1) {
      const t0 = i / SEGMENTS;
      const t1 = (i + 1) / SEGMENTS;
      const a0 = ANGLE_START + (ANGLE_END - ANGLE_START) * t0;
      const a1 = ANGLE_START + (ANGLE_END - ANGLE_START) * t1;

      const x0 = PLATEAU.x + PLATEAU.rx * scale * Math.cos(a0);
      const z0 = PLATEAU.z + PLATEAU.rz * scale * Math.sin(a0);
      const x1 = PLATEAU.x + PLATEAU.rx * scale * Math.cos(a1);
      const z1 = PLATEAU.z + PLATEAU.rz * scale * Math.sin(a1);

      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;

      // El andén se apoya en el terreno: así sigue la ladera real en vez de
      // flotar cuando la pendiente cambia de inclinación.
      const ground = heightAt(cx, cz);
      if (ground < -70) continue; // demasiado abajo: ya es el valle

      const length = Math.hypot(x1 - x0, z1 - z0) * 1.08;
      const rotation = -Math.atan2(z1 - z0, x1 - x0);

      // Vector hacia el interior de la meseta, para apoyar la franja verde
      // justo detrás del muro de contención.
      const angle = (a0 + a1) / 2;
      const inwardX = -Math.cos(angle);
      const inwardZ = -Math.sin(angle);

      walls.push({
        x: cx,
        y: ground + STEP_HEIGHT / 2 - 0.6,
        z: cz,
        sx: length,
        sy: STEP_HEIGHT + 2.4,
        sz: 1.2,
        rotation,
      });

      fields.push({
        x: cx + inwardX * 2.4,
        y: ground + STEP_HEIGHT - 1,
        z: cz + inwardZ * 2.4,
        sx: length,
        sy: 0.8,
        sz: 4.4,
        rotation,
      });
    }
  }

  group.add(buildInstances(walls, stoneMaterial, castShadows));
  group.add(buildInstances(fields, grassMaterial, castShadows));
  return group;
}

function buildInstances(items, material, castShadows) {
  const mesh = new InstancedMesh(BOX, material, items.length);
  const dummy = new Object3D();

  items.forEach((item, index) => {
    dummy.position.set(item.x, item.y, item.z);
    dummy.rotation.set(0, item.rotation, 0);
    dummy.scale.set(item.sx, item.sy, item.sz);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  });

  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = castShadows;
  mesh.receiveShadow = true;
  return mesh;
}
