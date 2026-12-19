const params = new URLSearchParams(window.location.search);
const driverId = params.get("id");

const pilotContent = document.getElementById("pilotContent");

fetch("data/drivers.json")
  .then(res => res.json())
  .then(data => {
    const driver = data.drivers.find(d => d.id === driverId);
    renderPilot(driver);
  });

function renderPilot(driver) {
  const totalWins = driver.career.reduce((s, y) => s + y.wins, 0);
  const totalPodiums = driver.career.reduce((s, y) => s + y.podiums, 0);
  const totalPoints = driver.career.reduce((s, y) => s + y.points, 0);
  const totalRaces = driver.career.reduce((s, y) => s + y.races, 0);
  const totalPoles = driver.career.reduce((s, y) => s + (y.poles || 0), 0);
  const totalFastest = driver.career.reduce((s, y) => s + (y.fastestLaps || 0), 0);

  pilotContent.innerHTML = `
    <!-- HERO -->
    <div class="pilot-container">
      <section class="pilot-hero fade-in">
        <div class="pilot-helmet"
          style="background-image:url('${driver.helmet}')">
        </div>

        <div class="pilot-hero-info">
          <h1>
            ${driver.name}
            <img class="flag"
                src="https://flagcdn.com/w20/${driver.country.toLowerCase()}.png"
                alt="${driver.country}">
          </h1>
          <div class="pilot-career-highlights">
            <p class="pilot-meta">${driver.careerHighlight1}</p>
            <p class="pilot-meta">${driver.careerHighlight2}</p>
            <p class="pilot-meta">${driver.careerHighlight3}</p>
          </div>
        </div>
      </section>

      <!-- STATS -->
      <section class="pilot-stats fade-in">
        <div><strong>Debut</strong><span>${driver.debut}</span></div>
        <div><strong>Carreras</strong><span>${totalRaces}</span></div>
        <div><strong>Poles</strong><span>${totalPoles}</span></div>
        <div><strong>Victorias</strong><span>${totalWins}</span></div>
        <div><strong>Podios</strong><span>${totalPodiums}</span></div>
        <div><strong>V. Rápidas</strong><span>${totalFastest}</span></div>
        <div><strong>Puntos</strong><span>${totalPoints}</span></div>
      </section>

      <!-- TRAYECTORIA -->
      <section class="pilot-career fade-in">
          <h2>Trayectoria en el DTM</h2>

          <div class="career-timeline">
              ${driver.career.map(y => `
              <div class="career-item">
                  <div class="career-year">${y.year}</div>

                  <div class="career-content">
                  <h3>
                      ${y.team}
                      <span class="career-pos">P${y.championshipPosition}</span>
                  </h3>

                  <p class="career-meta">
                      ${y.car} · ${y.points} pts · ${y.wins} victorias
                  </p>

                  <p class="career-text">${y.summary}</p>
                  </div>
              </div>
              `).join("")}
          </div>
      </section>
    </div>  
  `;
}


