import {
  AmbientLight,
  DirectionalLight,
  FogExp2,
  HemisphereLight,
  Vector3,
} from "three";
import { palette } from "../materials/palette.js";

/** Dirección del sol: media mañana, entrando por el noreste del santuario. */
export const SUN_DIRECTION = new Vector3(-0.55, 0.62, 0.56).normalize();

/**
 * Iluminación y atmósfera. La niebla exponencial usa el mismo color que el
 * horizonte del cielo para que las montañas lejanas se desvanezcan sin corte.
 */
export function setupEnvironment(scene, quality) {
  scene.fog = new FogExp2(palette.fog, 0.00085);

  const sun = new DirectionalLight(palette.sun, 2.6);
  sun.position.copy(SUN_DIRECTION).multiplyScalar(420);
  sun.castShadow = quality.shadows;

  if (quality.shadows) {
    sun.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    // El volumen de sombra se ajusta a la ciudadela: el resto del valle no
    // necesita sombras nítidas y ampliarlo solo degrada la resolución.
    const camera = sun.shadow.camera;
    camera.left = -170;
    camera.right = 170;
    camera.top = 170;
    camera.bottom = -170;
    camera.near = 120;
    camera.far = 780;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.15;
    camera.updateProjectionMatrix();
  }

  const hemisphere = new HemisphereLight(palette.sky, palette.ground, 1.1);
  const ambient = new AmbientLight(palette.skyHorizon, 0.55);

  scene.add(sun, sun.target, hemisphere, ambient);
  return { sun, hemisphere, ambient };
}
