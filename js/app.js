// =============================
// NEO-FISA DTM – APP PRINCIPAL
// =============================

const AVAILABLE_SEASONS = [
  2000, 2001, 2002, 2003, 2008,
  2009, 2010, 2011, 2012, 2013, 
  2014, 2015, 2016, 2017, 2018,
  2019, 2020
];

const seasonButtonsContainer = document.getElementById("seasonButtons");

function renderSeasonButtons(activeYear) {
  seasonButtonsContainer.innerHTML = "";

  AVAILABLE_SEASONS.forEach(year => {
    const btn = document.createElement("button");
    btn.textContent = year;
    btn.classList.add("season-btn");

    if (year === activeYear) {
      btn.classList.add("active");
    }

    btn.addEventListener("click", () => {
      loadSeason(year);
      renderSeasonButtons(year);
    });

    seasonButtonsContainer.appendChild(btn);
  });
}


// -----------------------------
// CARGAR TEMPORADA
// -----------------------------
async function loadSeason(year) {
  try {
    const response = await fetch(`data/seasons/${year}.json`);
    const data = await response.json();
    renderSeason(data);
  } catch (error) {
    mainContent.innerHTML = `<p class="placeholder">No hay datos disponibles para ${year}</p>`;
  }
}


function getResultClass(result) {
  if (result === 1) return "pos-1";
  if (result === 2) return "pos-2";
  if (result === 3) return "pos-3";
  if (typeof result === "number" && result <= 10) return "pos-points";
  if (typeof result === "number" && result > 10) return "pos-nopoints";
  if (result === "Ret" || result === "DNS") return "pos-ret";
  if (result === "DSQ") return "pos-dsq";
  return "";
}


function flag(country) {
  return `<img 
    src="https://flagcdn.com/w20/${country.toLowerCase()}.png"
    alt="${country}"
    class="flag"
  >`;
}

// -----------------------------
// RENDERIZAR TEMPORADA
// -----------------------------
function renderSeason(data) {
  let html = `
    <section class="section hero-season">
      <h3>${data.title}</h3>
      <p class="muted">Fabricantes: ${data.manufacturers.join(" · ")}</p>
    </section>

    <section class="section">
      <h3>Introducción</h3>
      <p>${data.intro}</p>
    </section>

    <section class="section">
      <h3>Resumen de la temporada</h3>
      <p>${data.preseason}</p>
      <p>${data.preseason2}</p>
      <p>${data.preseason3}</p>
  `;

  /* =============================
     TABLA DE POSICIONES
     ============================= */
  if (data.standings) {
    html += `
      <section class="section">
        <h3>Clasificación final</h3>
        <div class="table-wrapper">
          <table class="wikitable">
            <thead>
              <tr>
                <th>Pos</th>
                <th>Piloto</th>
                ${data.standings.rounds.map(r => `
                    <th>
                      ${r.code}
                      <div class="flag-wrap">
                        ${flag(r.country)}
                      </div>
                    </th>
                  `).join("")}
                <th>Puntos</th>
              </tr>
            </thead>
            <tbody>
              ${data.standings.drivers.map(d => `
                <tr>
                  <td>${d.pos}</td>
                  <td class="driver-cell">
                    ${flag(d.country)}
                    <span>${d.name}</span>
                  </td>
                  ${d.results.map(r => `
                    <td class="${getResultClass(r)}">${r}</td>
                  `).join("")}
                  <td><strong>${d.points}</strong></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  /* =============================
   PILOTOS
   ============================= */
if (data.drivers) {
  html += `
    <section class="section">
      <h3>Pilotos</h3>

      <div class="drivers-grid">
        ${data.drivers.map(driver => `
          <div class="driver-card"
            onclick="openDriver('${driver.id}')">
            <div class="driver-photo">
              <img 
                src="${driver.image}" 
                alt="${driver.name}"
                onerror="this.src='assets/drivers/placeholder.webp'"
              >
            </div>

            <h4>${driver.name}</h4>
            <p class="driver-team">${driver.team}</p>
            <p class="driver-car">${driver.car}</p>

            <div class="driver-stats">
              <div><strong>Victorias</strong><span>${driver.wins}</span></div>
              <div><strong>Podios</strong><span>${driver.podiums}</span></div>
              <div><strong>Mejor Pos.</strong><span>${driver.bestResult}</span></div>
              <div><strong>Puntos</strong><span>${driver.points}</span></div>
              <div><strong>Posicion</strong><span>${driver.championshipPosition}</span></div>         
            </div>

            <p class="driver-summary">${driver.summary}</p>
          </div>
        `).join("")}
      </div>

    </section>
  `;
}

  mainContent.classList.remove("fade-in");
  mainContent.innerHTML = html;

  // Forzar reflow para reiniciar animación
  void mainContent.offsetWidth;

  mainContent.classList.add("fade-in");
}

function openDriver(driverId) {
  window.location.href = `pilot.html?id=${driverId}`;
}



// INIT
const DEFAULT_SEASON = 2000;
renderSeasonButtons(DEFAULT_SEASON);
loadSeason(DEFAULT_SEASON);

