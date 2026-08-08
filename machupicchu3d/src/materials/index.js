import { MeshStandardMaterial } from "three";
import { palette } from "./palette.js";

/**
 * Materiales compartidos: se crean una sola vez y se reutilizan en todas las
 * mallas (terreno, ruinas, terrazas). Menos materiales = menos compilaciones
 * de shader y menos cambios de estado por frame.
 */
export function createMaterials() {
  const terrain = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    metalness: 0,
    flatShading: true,
  });

  const stone = new MeshStandardMaterial({
    color: palette.stone,
    roughness: 0.92,
    metalness: 0,
    flatShading: true,
  });

  const stoneWarm = new MeshStandardMaterial({
    color: palette.stoneWarm,
    roughness: 0.88,
    metalness: 0,
    flatShading: true,
  });

  const terrace = new MeshStandardMaterial({
    color: palette.grassHigh,
    roughness: 1,
    metalness: 0,
    flatShading: true,
  });

  return {
    terrain,
    stone,
    stoneWarm,
    terrace,
    dispose() {
      [terrain, stone, stoneWarm, terrace].forEach((material) =>
        material.dispose()
      );
    },
  };
}
