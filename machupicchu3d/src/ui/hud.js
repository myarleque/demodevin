/** Panel flotante: por ahora solo el botón de reinicio de cámara. */
export function setupHud({ onResetCamera }) {
  const resetButton = document.getElementById("reset-camera");
  resetButton.addEventListener("click", () => {
    onResetCamera();
    resetButton.blur();
  });
}
