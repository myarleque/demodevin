import { defineConfig } from "vite";

// El sitio se publica en GitHub Pages bajo /demodevin/machupicchu/, y el build
// se commitea en esa carpeta para que Pages (rama main, raíz) lo sirva tal cual.
export default defineConfig({
  base: "./",
  build: {
    outDir: "../machupicchu",
    emptyOutDir: true,
  },
});
