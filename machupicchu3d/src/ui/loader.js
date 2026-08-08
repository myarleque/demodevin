/** Pantalla de carga: barra de progreso + mensaje del paso actual. */
export function createLoader() {
  const root = document.getElementById("loader");
  const fill = document.getElementById("loader-fill");
  const status = document.getElementById("loader-status");

  return {
    set(progress, message) {
      fill.style.width = `${Math.round(progress * 100)}%`;
      if (message) status.textContent = message;
    },
    hide() {
      root.classList.add("is-hidden");
      // Se retira del árbol tras la transición para no dejar una capa
      // fullscreen capturando eventos.
      window.setTimeout(() => {
        root.style.display = "none";
      }, 900);
    },
  };
}
