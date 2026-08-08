import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { palette } from "../materials/palette.js";

/**
 * Cielo por shader: un degradado vertical con un halo cálido alrededor del
 * sol. Es más barato que una cubemap y encaja exactamente con el color de la
 * niebla, así que el horizonte se funde sin costuras.
 */

const vertexShader = /* glsl */ `
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 topColor;
  uniform vec3 horizonColor;
  uniform vec3 sunColor;
  uniform vec3 sunDirection;
  varying vec3 vWorldPosition;

  void main() {
    vec3 direction = normalize(vWorldPosition);
    float h = clamp(direction.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 color = mix(horizonColor, topColor, pow(h, 0.85));

    // Halo solar suave, sin disco definido: mantiene el look cinematográfico.
    float sun = max(dot(direction, normalize(sunDirection)), 0.0);
    color += sunColor * pow(sun, 12.0) * 0.55;
    color += sunColor * pow(sun, 3.0) * 0.12;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createSky(sunDirection) {
  const material = new ShaderMaterial({
    uniforms: {
      topColor: { value: palette.skyTop.clone() },
      horizonColor: { value: palette.skyHorizon.clone() },
      sunColor: { value: palette.sun.clone() },
      sunDirection: { value: sunDirection.clone().normalize() },
    },
    vertexShader,
    fragmentShader,
    side: BackSide,
    depthWrite: false,
    fog: false,
  });

  const mesh = new Mesh(new SphereGeometry(2400, 32, 20), material);
  mesh.name = "sky";
  mesh.frustumCulled = false;
  return mesh;
}
