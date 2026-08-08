# demodevin

Sitio estático (HTML + CSS) publicado en GitHub Pages:

- Landing de introducción a Devin: https://myarleque.github.io/demodevin/
- Guía de Lima para devs de conferencia: https://myarleque.github.io/demodevin/lima.html
- Algoritmos y estructuras de datos para secundaria: https://myarleque.github.io/demodevin/algoritmos.html
- Machu Picchu 3D (Three.js): https://myarleque.github.io/demodevin/machupicchu/

## Uso

Abre `index.html` en el navegador, o sirve el directorio:

```bash
python3 -m http.server 8000
```

Luego visita http://localhost:8000

## Machu Picchu 3D

Experiencia interactiva con Three.js + Vite (`machupicchu3d/`). El build se
commitea en `machupicchu/` porque Pages sirve `main` desde la raíz.

```bash
cd machupicchu3d
nvm use          # Node 22 (Vite 8)
npm install
npm run dev      # desarrollo
npm run build    # genera ../machupicchu/
```

Parámetro útil en la demo en vivo: `?calidad=alta` o `?calidad=baja` fuerza el
perfil de calidad (sombras, partículas, resolución del terreno).
