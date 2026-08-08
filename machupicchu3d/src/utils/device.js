/**
 * Detección de dispositivo y perfil de calidad. Todo el resto de la escena
 * consulta este objeto para decidir cuánta complejidad visual permitirse.
 */

export function isTouchDevice() {
  return window.matchMedia("(pointer: coarse)").matches;
}

export function isMobileViewport() {
  return window.matchMedia("(max-width: 820px)").matches;
}

/**
 * Perfil único de calidad. Se calcula una sola vez al arrancar: cambiar de
 * perfil en caliente obligaría a reconstruir geometrías y no aporta al demo.
 */
export function getQualityProfile() {
  const mobile = isMobileViewport() || isTouchDevice();
  const lowCores = (navigator.hardwareConcurrency || 4) <= 4;

  // Permite forzar el perfil en la demo en vivo: ?calidad=alta | ?calidad=baja
  const forced = new URLSearchParams(window.location.search).get("calidad");
  const low =
    forced === "alta" ? false : forced === "baja" || mobile || lowCores;

  return {
    mobile,
    low,
    // El pixel ratio es el mayor coste de fill-rate en móviles.
    maxPixelRatio: low ? 1.5 : 2,
    terrainSegments: low ? 120 : 220,
    shadows: !low,
    shadowMapSize: low ? 1024 : 2048,
    particleCount: low ? 260 : 900,
    cloudCount: low ? 10 : 22,
    antialias: !low,
  };
}
