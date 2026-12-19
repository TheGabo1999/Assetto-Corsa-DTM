// =============================================
// INICIO
// =============================================
{
const { $, esc } = DTM;

DTM.load().then(db => {
  const done = db.seasons.filter(s => s.complete);
  const last = [...db.seasons].reverse().find(s => s.started);
  const next = db.seasons.find(s => !s.started);

  // Campeones dentro de la portada
  const champs = document.createElement("div");
  champs.className = "champs";
  champs.innerHTML = done.map(s => {
    const c = s.standings[0];
    return `<a class="champ" href="results.html?y=${s.year}"><img class="h" src="${DTM.helmet(c.id)}" alt=""><div><small>Campeón ${s.year}</small><b>${esc(c.name)}</b></div></a>`;
  }).join("");
  document.querySelector(".hero .wrap").append(champs);
  champs.style.marginTop = "22px";

  const races = db.seasons.reduce((a, s) => a + s.roundsPlayed, 0);
  const drivers = new Set(db.seasons.flatMap(s => s.standings.filter(d => DTM.lineStats(d.results).races).map(d => d.id)));
  const winners = new Set(db.seasons.flatMap(s => s.standings.filter(d => d.results.includes(1)).map(d => d.id)));

  let html = `<section class="band"><div class="wrap">
    <div class="kpis">${[[done.length, "temporadas completas"], [races, "carreras"], [drivers.size, "pilotos"], [winners.size, "ganadores distintos"]]
      .map(([v, l]) => `<div><strong>${v}</strong><span>${l}</span></div>`).join("")}</div>
  </div></section>`;

  if (last) {
    const top = last.standings.slice(0, 5);
    html += `<section class="band alt"><div class="wrap">
      <h2>${last.complete ? `Así terminó ${last.year}` : `${last.year} en curso`}</h2>
      <p class="note">${DTM.status(last)}</p>
      <div class="scroll" style="margin-top:16px"><table><tbody>${top.map(d => {
        const st = DTM.lineStats(d.results);
        return `<tr class="${d.pos === 1 ? "lead" : ""}"><td class="pos">${d.pos}</td><td class="dr">${DTM.driverLink(db, d.id, DTM.teamOf(last, d.id))}</td><td>${DTM.plural(st.wins, "victoria", "victorias")}</td><td>${DTM.plural(st.podiums, "podio", "podios")}</td><td class="pts">${d.points}</td></tr>`;
      }).join("")}</tbody></table></div>
      <p style="margin-top:16px"><a class="btn" href="results.html?y=${last.year}">Ver la tabla completa</a></p>
    </div></section>`;
  }
  if (next) {
    html += `<section class="band"><div class="wrap">
      <h2>Próxima temporada: ${next.year}</h2>
      <p class="note">${next.entries.length} pilotos inscriptos en ${new Set(next.entries.map(e => e.team)).size} equipos.</p>
      <p style="margin-top:16px"><a class="btn sec" href="seasons.html?y=${next.year}">Ver equipos y pilotos</a></p>
    </div></section>`;
  }
  $("main").innerHTML = html;
}).catch(() => DTM.fail($("main")));
}
