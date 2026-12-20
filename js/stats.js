const statsContent = document.getElementById("statsContent");

const STATS_CONFIG = [
  { key: "wins", label: "Victorias" },
  { key: "podiums", label: "Podios" },
  { key: "poles", label: "Poles Position" },
  { key: "fastestLaps", label: "Vueltas Rápidas" },
  { key: "points", label: "Puntos" },
  { key: "races", label: "Carreras" }
];


let drivers = [];

// -----------------------------
// INIT
// -----------------------------
document.addEventListener("DOMContentLoaded", async () => {
  await loadDrivers();
  // Solo renderizar si hay datos
  if (drivers && drivers.length > 0) {
    renderAllStats();
  }
});

async function loadDrivers() {
  try {
    // Los números salen de las tablas de resultados (data/seasons) y las poles y
    // vueltas rápidas de data/drivers.json. Ver js/comun.js.
    const db = await DTM.load();
    drivers = Object.keys(db.drivers).map(id => ({
      id,
      name: db.name(id),
      helmet: DTM.helmet(id),
      career: DTM.career(db, id)
    }));
  } catch (e) {
    console.error("Error al cargar los datos:", e);
    statsContent.innerHTML = "<p>Error cargando estadísticas. Revisa la consola.</p>";
  }
}

function getTotalStat(driver, field) {
  if (!driver.career) return 0;

  return driver.career.reduce((sum, season) => {
    // Convertimos a int por seguridad, aunque en el JSON ya son números
    const val = season[field] || 0;
    return sum + val;
  }, 0);
}

function renderAllStats() {
  statsContent.innerHTML = "";

  STATS_CONFIG.forEach(stat => {
    renderStatSection(stat);
  });

  if (!statsContent.children.length) {
    statsContent.innerHTML = "<p>Las estadísticas aparecen cuando se corra la primera carrera.</p>";
  }
}

function renderStatSection({ key, label }) {
  const sorted = [...drivers]
    .map(d => ({
      ...d,
      total: getTotalStat(d, key)
    }))
    .filter(d => d.total > 0)
    .sort((a, b) => b.total - a.total);

  if (sorted.length === 0) return;

  const sectionId = `stat-${key}`;
  const initialExpanded = false;

  const visible = initialExpanded ? sorted : sorted.slice(0, 10);

  const html = `
    <section 
      class="stat-section fade-in" 
      id="${sectionId}" 
      data-stat="${key}" 
      data-expanded="false"
    >
      <div class="stat-header">
        <h2>${label}</h2>
        ${
          sorted.length > 10
            ? `<button class="expand-btn" onclick="toggleStat('${key}')">Ver más</button>`
            : ``
        }
      </div>

      <div class="stat-list">
        ${visible.map((d, i) => statItem(d, i, d.total)).join("")}
      </div>
    </section>
  `;

    statsContent.insertAdjacentHTML("beforeend", html);

    // Animar valores
    const section = document.getElementById(sectionId);
    section.querySelectorAll(".stat-value").forEach(el => {
        animateCount(el);
    });

}

function toggleStat(key) {
  const section = document.getElementById(`stat-${key}`);
  const list = section.querySelector(".stat-list");
  const button = section.querySelector(".expand-btn");

  const expanded = section.dataset.expanded === "true";

  const sorted = [...drivers]
    .map(d => ({
      ...d,
      total: getTotalStat(d, key)
    }))
    .filter(d => d.total > 0)
    .sort((a, b) => b.total - a.total);

  const visible = expanded ? sorted.slice(0, 10) : sorted;

  list.innerHTML = visible
    .map((d, i) => statItem(d, i, d.total))
    .join("");  

  list.querySelectorAll(".stat-value").forEach(el => {
    animateCount(el);
  });
    
  section.dataset.expanded = (!expanded).toString();
  button.textContent = expanded ? "Ver más" : "Ver menos";
}

function statItem(driver, index, value) {
  let rankClass = "";
  if (index === 0) rankClass = "top-1";
  if (index === 1) rankClass = "top-2";
  if (index === 2) rankClass = "top-3";

  return `
    <div class="stat-item ${rankClass}"
      onclick="openDriver('${driver.id}')"
      >
      <img class="h"
        src="${driver.helmet}" 
        alt="${driver.name}"
      >
      <span class="driver-name">${driver.name}</span>
      <span 
        class="stat-value" 
        data-value="${value}"
       >0</span>
    </div>
  `;
}

function animateCount(el, duration = 700) {
  const target = parseInt(el.dataset.value, 10);
  if (isNaN(target)) return;

  const start = 0;
  const startTime = performance.now();

  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);

    const current = Math.floor(progress * target);
    el.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target;
    }
  }

  requestAnimationFrame(update);
}

function openDriver(id) {
  window.location.href = `pilot.html?id=${encodeURIComponent(id)}`;
}