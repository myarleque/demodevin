import { clamp } from "../utils/math.js";

/**
 * Traduce el scroll de la página a un progreso normalizado 0→1 y lo entrega
 * como mucho una vez por frame (los eventos de scroll llegan mucho más rápido
 * de lo que hace falta para animar la cámara).
 */
export function observeScroll(onProgress) {
  let ticking = false;

  const read = () => {
    const scrollable = document.body.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    onProgress(clamp(progress, 0, 1));
    ticking = false;
  };

  const request = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(read);
  };

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  read();

  return () => {
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", request);
  };
}
