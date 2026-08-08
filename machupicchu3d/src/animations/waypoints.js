/**
 * Guion cinematográfico del scroll: cinco encuadres por los que viaja la
 * cámara. El texto de cada parada lo consume la UI, así que escena y UI
 * comparten una sola fuente de verdad.
 */
export const WAYPOINTS = [
  {
    id: "overview",
    position: [0, 95, 300],
    target: [0, 10, 0],
    title: "Vista general",
    text: "La ciudadela sobre la montaña, entre el Huayna Picchu y el valle del Urubamba.",
  },
  {
    id: "ruins",
    position: [46, 28, 96],
    target: [0, -2, 12],
    title: "Las ruinas de cerca",
    text: "Recintos de piedra encajada en seco: sin mortero y resistentes a los sismos.",
  },
  {
    id: "panorama",
    position: [-150, 120, -110],
    target: [0, 30, -60],
    title: "Panorama andino",
    text: "Cumbres de más de 2 400 m rodeando el santuario histórico.",
  },
  {
    id: "terraces",
    position: [-70, 6, 130],
    target: [-10, -18, 40],
    title: "Andenes y arquitectura",
    text: "Terrazas agrícolas que sostienen la ladera y drenan la lluvia de la sierra.",
  },
  {
    id: "final",
    position: [180, 150, 330],
    target: [0, 0, -20],
    title: "Plano final",
    text: "Construido con Three.js, en vivo, para el Devin Meetup Lima.",
  },
];
