// =============================================
// FICHA DE PILOTO
// =============================================
{
const { $, esc } = DTM;

function teammate(r, id) {
  const S = r.season, team = r.team;
  if (!team || !S.started) return "";
  const mates = S.standings.filter(d => d.id !== id && DTM.teamOf(S, d.id) === team);
  if (!mates.length) return "";
  return mates.map(m => {
    let a = 0, b = 0;
    r.results.forEach((x, i) => {
      const y = m.results[i];
      if (x === "" || y === "") return;
      const nx = DTM.isNum(x), ny = DTM.isNum(y);
      if (nx && (!ny || x < y)) a++; else if (ny && (!nx || y < x)) b++;
    });
    return `Compañero: <a href="pilot.html?id=${encodeURIComponent(m.id)}">${esc(m.name)}</a>, le ganó ${a} a ${b} en carrera`;
  }).join(" · ");
}

DTM.load().then(db => {
  const id = DTM.param("id");
  const d = db.drivers[id];
  if (!d) { DTM.fail($("main"), `No encontré ese piloto. <a href="drivers.html">Ver todos los pilotos</a>`); return; }
  const rows = DTM.career(db, id);
  const t = DTM.totals(rows);
  document.title = `${d.name} · Neo-FISA DTM`;
  const hl = [d.careerHighlight1, d.careerHighlight2, d.careerHighlight3].filter(Boolean);
  const k = [["Temporadas", t.seasons], ["Carreras", t.races], ["Títulos", t.titles], ["Victorias", t.wins], ["Podios", t.podiums], ["Poles", t.poles], ["V. rápidas", t.fastestLaps], ["Puntos", t.points]];
  const last = rows[rows.length - 1];

  $("main").innerHTML = `
  <section class="band fade"><div class="wrap prof">
    <div class="hel"><img class="h" src="${DTM.helmet(id, true)}" alt="Casco de ${esc(d.name)}"></div>
    <div>
      <h1>${esc(d.name)} ${DTM.flag(d.country)}</h1>
      <p class="note">Debut ${(rows.find(r => r.races > 0) || rows[0])?.year || d.debut || "–"}${last ? ` · ${esc(last.team)} (${last.year})` : ""}</p>
      ${hl.length ? `<ul>${hl.map(h => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}
      <div class="kpis">${k.map(([l, v]) => `<div><strong>${v}</strong><span>${l}</span></div>`).join("")}</div>
    </div>
  </div></section>
  <section class="band alt"><div class="wrap">
    <h2>Trayectoria en el DTM</h2>
    ${rows.map(r => `<div class="yr">
      <strong>${r.year}</strong>
      <div>
        <h3>${r.pos ? `P${r.pos} · ${r.points} pts` : "Inscripto, temporada sin empezar"} <span>${esc(r.team)}${r.car ? ` · ${esc(r.car)}` : ""}</span></h3>
        ${r.results.length && r.season.started ? `<div class="strip">${r.results.map((x, i) => `<i class="${DTM.cls(x)}" title="${esc(DTM.trackName(r.season.rounds[i].code))}">${x === "" ? "–" : x === "Ret" ? "R" : esc(x)}</i>`).join("")}</div>` : ""}
        <p class="mate">${teammate(r, id)}</p>
        ${r.summary ? `<p>${esc(r.summary)}</p>` : ""}
        ${r.season.started ? `<p class="note"><a href="results.html?y=${r.year}">Ver la tabla de ${r.year}</a></p>` : ""}
      </div>
    </div>`).join("")}
  </div></section>`;
}).catch(() => DTM.fail($("main")));
}
