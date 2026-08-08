import { WAYPOINTS } from "../animations/waypoints.js";

/**
 * Genera una sección de scroll por cada waypoint (menos el primero, que es el
 * hero). El texto sale del mismo guion que mueve la cámara, así que nunca se
 * desincronizan la narración y el encuadre.
 */
export function renderChapters(container) {
  const chapters = WAYPOINTS.slice(1);

  container.innerHTML = chapters
    .map((waypoint, index) => {
      const side = index % 2 === 0 ? "chapter--right" : "";
      const number = String(index + 1).padStart(2, "0");
      return `
        <section class="chapter ${side}" id="capitulo-${waypoint.id}">
          <article class="chapter__card panel">
            <p class="chapter__index">${number} — ${waypoint.id.toUpperCase()}</p>
            <h2 class="chapter__title">${waypoint.title}</h2>
            <p class="chapter__text">${waypoint.text}</p>
          </article>
        </section>
      `;
    })
    .join("");

  return Array.from(container.querySelectorAll(".chapter"));
}

/** Aparición progresiva de cada tarjeta al entrar en pantalla. */
export function observeChapters(sections) {
  if (!("IntersectionObserver" in window)) {
    sections.forEach((section) => section.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    { threshold: 0.35 }
  );

  sections.forEach((section) => observer.observe(section));
}
