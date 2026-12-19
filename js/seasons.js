// =============================
// NEO-FISA DTM – SEASONS PAGE
// =============================

const AVAILABLE_SEASONS = [
  2000, 2001, 2002, 2003,
  2011, 2012, 2013, 2014, 2015,
  2016, 2017, 2018, 2019, 2020
];

const seasonButtons = document.getElementById("seasonButtons");
const seasonContent = document.getElementById("seasonContent");

let driversMap = {};

// -----------------------------
// INIT
// -----------------------------
init();

async function init() {
  await loadDrivers();
  renderSeasonButtons();
}

// -----------------------------
// LOAD DRIVERS
// -----------------------------
async function loadDrivers() {
  const res = await fetch("data/drivers.json");
  const data = await res.json();

  driversMap = Object.fromEntries(
    data.drivers.map(d => [d.id, d])
  );
}

// -----------------------------
// SEASON BUTTONS
// -----------------------------
function renderSeasonButtons(activeYear) {
  seasonButtons.innerHTML = "";

  AVAILABLE_SEASONS.forEach(year => {
    const btn = document.createElement("button");
    btn.textContent = year;
    btn.className = "season-btn";

    if (year === activeYear) btn.classList.add("active");

    btn.onclick = () => {
      renderSeasonButtons(year);
      loadSeason(year);
    };

    seasonButtons.appendChild(btn);
  });
}

// -----------------------------
// LOAD SEASON DATA
// -----------------------------
async function loadSeason(year) {
  seasonContent.innerHTML = `<p class="loading">Cargando temporada ${year}...</p>`;

  try {
    const res = await fetch(`data/seasons/${year}.json`);
    const season = await res.json();
    renderTeams(season);
  } catch (e) {
    seasonContent.innerHTML = `<p class="placeholder">No hay datos para la temporada ${year}</p>`;
  }
}

// -----------------------------
// RENDER TEAMS
// -----------------------------
function renderTeams(season) {
  seasonContent.innerHTML = season.teams.map(team => `
    <section class="team-card fade-in">

      <div class="team-header">
        <img src="${team.logo}" class="team-logo" alt="${team.name}">
        <img src="${team.carImage}" class="team-car" alt="${team.name} car">
        <div class="team-divider"></div>
      </div>

      <h2 class="team-name">${team.name}</h2>
      <div class="team-divider"></div>

      <div class="team-drivers">
        ${team.drivers.map(driverId => {
          const d = driversMap[driverId];
          if (!d) return "";

          return `
            <a href="pilot.html?id=${d.id}" class="team-driver">
              <img src="${d.helmet}" alt="${d.name}">
              <span>${d.name}</span>
            </a>
          `;
        }).join("")}
      </div>
      <div class="team-divider"></div>

    </section>
  `).join("");
}
