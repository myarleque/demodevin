import {
  BoxGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Object3D,
  Vector3,
} from "three";
import { createRandom } from "../utils/math.js";
import { heightAt, plateauMask } from "./terrain.js";

/**
 * Ruinas estilizadas: recintos rectangulares de muros de piedra sobre la
 * meseta. Todo se dibuja con dos InstancedMesh (muros y plataformas), así que
 * el sector urbano completo cuesta apenas dos draw calls.
 */

const WALL_GEOMETRY = new BoxGeometry(1, 1, 1);

/** Plaza central: se deja libre de construcciones, como en el sitio real. */
const PLAZA = { x: 2, z: 16, rx: 20, rz: 15 };

function insidePlaza(x, z) {
  return Math.hypot((x - PLAZA.x) / PLAZA.rx, (z - PLAZA.z) / PLAZA.rz) < 1;
}

/** Reparte recintos sobre la meseta evitando la plaza y los solapamientos. */
function layoutBuildings(random) {
  const buildings = [];
  const placed = [];

  for (let attempt = 0; attempt < 900 && buildings.length < 46; attempt += 1) {
    const x = (random() - 0.5) * 112;
    const z = (random() - 0.5) * 88 + 8;

    if (plateauMask(x, z) < 0.92) continue;
    if (insidePlaza(x, z)) continue;

    const width = 6 + random() * 7;
    const depth = 5 + random() * 6;
    const radius = Math.max(width, depth) * 0.75;

    const collides = placed.some(
      (other) => Math.hypot(other.x - x, other.z - z) < radius + other.radius
    );
    if (collides) continue;

    placed.push({ x, z, radius });
    buildings.push({
      x,
      z,
      width,
      depth,
      height: 3.2 + random() * 2.4,
      // Los recintos se alinean en dos orientaciones dominantes, como el
      // trazado inca, con una ligera variación por edificio.
      rotation:
        (random() < 0.65 ? 0 : Math.PI / 2) + (random() - 0.5) * 0.22,
    });
  }

  return buildings;
}

/** Cada recinto son cuatro muros; devuelve las cajas listas para instanciar. */
function wallsForBuilding(building) {
  const { width, depth, height } = building;
  const t = 0.85;
  return [
    { dx: 0, dz: -depth / 2, sx: width, sz: t },
    { dx: 0, dz: depth / 2, sx: width, sz: t },
    { dx: -width / 2, dz: 0, sx: t, sz: depth },
    { dx: width / 2, dz: 0, sx: t, sz: depth },
  ].map((wall) => ({ ...wall, sy: height }));
}

export function createRuins({ stoneMaterial, warmMaterial, castShadows }) {
  const group = new Group();
  group.name = "ruins";

  const random = createRandom(20260808);
  const buildings = layoutBuildings(random);

  const walls = [];
  const platforms = [];

  for (const building of buildings) {
    const cos = Math.cos(building.rotation);
    const sin = Math.sin(building.rotation);
    const baseY = heightAt(building.x, building.z);

    for (const wall of wallsForBuilding(building)) {
      walls.push({
        x: building.x + wall.dx * cos - wall.dz * sin,
        z: building.z + wall.dx * sin + wall.dz * cos,
        y: baseY + wall.sy / 2,
        sx: wall.sx,
        sy: wall.sy,
        sz: wall.sz,
        rotation: building.rotation,
      });
    }

    platforms.push({
      x: building.x,
      z: building.z,
      y: baseY + 0.25,
      sx: building.width + 1.6,
      sy: 0.5,
      sz: building.depth + 1.6,
      rotation: building.rotation,
    });
  }

  // Hitos reconocibles: el Intihuatana y dos plataformas ceremoniales.
  const landmarks = [
    { x: -26, z: -8, sx: 3.2, sy: 2.6, sz: 3.2 },
    { x: -26, z: -8, sx: 12, sy: 1.4, sz: 12 },
    { x: 30, z: 34, sx: 16, sy: 1.2, sz: 14 },
  ];
  for (const landmark of landmarks) {
    platforms.push({
      ...landmark,
      y: heightAt(landmark.x, landmark.z) + landmark.sy / 2,
      rotation: 0,
    });
  }

  group.add(buildInstances(walls, stoneMaterial, castShadows));
  group.add(buildInstances(platforms, warmMaterial, castShadows));

  return group;
}

function buildInstances(items, material, castShadows) {
  const mesh = new InstancedMesh(WALL_GEOMETRY, material, items.length);
  const dummy = new Object3D();
  const matrix = new Matrix4();
  const scale = new Vector3();

  items.forEach((item, index) => {
    dummy.position.set(item.x, item.y, item.z);
    dummy.rotation.set(0, item.rotation, 0);
    scale.set(item.sx, item.sy, item.sz);
    dummy.scale.copy(scale);
    dummy.updateMatrix();
    matrix.copy(dummy.matrix);
    mesh.setMatrixAt(index, matrix);
  });

  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = castShadows;
  mesh.receiveShadow = true;
  return mesh;
}
