import "./styles.css";

import { observeChapters, renderChapters } from "./components/ChapterSections.js";
import { Experience } from "./scene/Experience.js";
import { setupHud } from "./ui/hud.js";
import { createLoader } from "./ui/loader.js";
import { observeScroll } from "./ui/scroll.js";

/**
 * Punto de entrada: monta la UI, carga la escena 3D y conecta ambas.
 * La lógica 3D vive en `scene/` y la de interfaz en `ui/` + `components/`;
 * este archivo es el único que las conoce a las dos.
 */
async function bootstrap() {
  const loader = createLoader();

  const sections = renderChapters(document.getElementById("chapters"));
  observeChapters(sections);

  const experience = new Experience(document.getElementById("webgl"));

  setupHud({ onResetCamera: () => experience.resetCamera() });
  observeScroll((progress) => experience.setScrollProgress(progress));

  await experience.load((progress, message) => loader.set(progress, message));

  experience.start();
  loader.hide();
}

bootstrap().catch((error) => {
  console.error("No se pudo iniciar la experiencia 3D", error);
  const status = document.getElementById("loader-status");
  if (status) {
    status.textContent = "Tu navegador no pudo iniciar WebGL";
  }
});
