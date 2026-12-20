// =============================================
// TEMPORADAS: relato, autos, equipos y pilotos de cada año
// =============================================
{
const { $, esc } = DTM;
let db;

function render(S) {
  const t = S.text || {};
  const makers = [...new Set(S.entries.map(e => e.manufacturer).filter(Boolean))];
  const champ = S.complete ? S.standings[0] : null;
  const leader = S.started && !S.complete ? S.standings[0] : null;

  let html = `<section class="band fade" style="padding-top:0"><div class="wrap">
    <h2>${esc(t.title || `Temporada ${S.year}`)}</h2>
    <p class="note">${DTM.status(S)} ${makers.length ? `&nbsp;Marcas: ${makers.map(esc).join(" · ")}` : ""}</p>
    <div class="cols"><div class="text">
      ${t.intro ? `<p>${esc(t.intro)}</p>` : ""}
      ${(t.paragraphs || []).map(p => `<p>${esc(p)}</p>`).join("")}
      ${!t.intro && !(t.paragraphs || []).length ? `<p class="note">Todavía no hay relato escrito para esta temporada.</p>` : ""}
    </div><div>
      ${champ ? `<div class="card"><header><img class="h" src="${DTM.helmet(champ.id)}" alt=""><div><small>Campeón ${S.year}</small><b>${esc(champ.name)}</b><small>${esc(DTM.teamOf(S, champ.id))}</small></div><span class="pos">${champ.points}</span></header></div>` : ""}
      ${leader ? `<div class="card"><header><img class="h" src="${DTM.helmet(leader.id)}" alt=""><div><small>Puntero después de la fecha ${S.roundsPlayed}</small><b>${esc(leader.name)}</b></div><span class="pos">${leader.points}</span></header></div>` : ""}
      ${S.started ? `<div class="kpis">${kpis(S)}</div><a class="btn" href="results.html?y=${S.year}">Ver la tabla completa</a>` : ""}
    </div></div>
  </div></section>`;

  if (t.regulations) {
    html += `<section class="band alt"><div class="wrap"><h2>Los autos de ${S.year}</h2><div class="text">
      ${Object.values(t.regulations).map(p => `<p>${esc(p)}</p>`).join("")}</div></div></section>`;
  }

  html += `<section class="band"><div class="wrap"><h2>Equipos</h2><div class="teams">${teams(S)}</div></div></section>`;

  const rows = S.started ? S.standings : S.entries;
  html += `<section class="band alt"><div class="wrap"><h2>Pilotos ${S.year}</h2><div class="cards">
    ${rows.map(d => driverCard(S, d)).join("")}</div></div></section>`;

  $("main").innerHTML = html;
}

function kpis(S) {
  const winners = new Set();
  S.standings.forEach(d => d.results.forEach(r => { if (r === 1) winners.add(d.id); }));
  const rets = S.standings.reduce((a, d) => a + d.results.filter(r => r === "Ret").length, 0);
  return [[S.roundsPlayed, "carreras"], [winners.size, "ganadores distintos"], [S.standings.filter(d => DTM.lineStats(d.results).races).length, "pilotos"], [rets, "abandonos"]]
    .map(([v, l]) => `<div><strong>${v}</strong><span>${l}</span></div>`).join("");
}

function teams(S) {
  const listed = new Set();
  const cards = (S.text?.teams || []).map(tm => {
    tm.drivers.forEach(id => listed.add(id));
    return `<article class="team">
      ${tm.carImage ? `<img class="car" src="${esc(tm.carImage)}" alt="Auto de ${esc(tm.name)}" loading="lazy">` : ""}
      <div><h3>${tm.logo ? `<img src="${esc(tm.logo)}" alt="">` : ""}${esc(tm.name)}</h3>
      <ul>${tm.drivers.map(id => {
        const row = S.standings.find(d => d.id === id);
        return `<li><a href="pilot.html?id=${encodeURIComponent(id)}"><img class="h" src="${DTM.helmet(id)}" alt="">${esc(db.name(id))}${row && S.started ? `<small>P${row.pos} · ${esc(row.points)} pts</small>` : ""}</a></li>`;
      }).join("")}</ul></div></article>`;
  });
  // Pilotos que corrieron pero no figuran en ningún equipo de la lista escrita a mano
  const others = [...new Set([...S.entries, ...S.standings].map(d => d.id))].filter(id => !listed.has(id) && S.byId[id]);
  if (others.length) {
    cards.push(`<article class="team"><div><h3>También corrieron</h3><ul>${others.map(id =>
      `<li><a href="pilot.html?id=${encodeURIComponent(id)}"><img class="h" src="${DTM.helmet(id)}" alt="">${esc(db.name(id))}<small>${esc(DTM.teamOf(S, id))}</small></a></li>`).join("")}</ul></div></article>`);
  }
  return cards.join("") || `<p class="note">Sin equipos cargados.</p>`;
}

function driverCard(S, d) {
  const st = DTM.lineStats(d.results || []);
  const summary = S.text?.driverSummaries?.[d.id];
  return `<a class="card" href="pilot.html?id=${encodeURIComponent(d.id)}">
    <header><img class="h" src="${DTM.helmet(d.id)}" alt=""><div><b>${esc(db.name(d.id))} ${DTM.flag(db.country(d.id))}</b><small>${esc(DTM.teamOf(S, d.id))}</small></div>
    ${S.started ? `<span class="pos">P${d.pos}</span>` : ""}</header>
    ${S.started ? `<div class="nums"><span><b>${esc(d.points)}</b> pts</span><span><b>${st.wins}</b> victorias</span><span><b>${st.podiums}</b> podios</span><span><b>${st.races}</b> carreras</span></div>` : `<div class="nums"><span>N.º <b>${esc(d.number)}</b></span><span>${esc(d.car)}</span></div>`}
    ${summary ? `<p>${esc(summary)}</p>` : ""}
  </a>`;
}

DTM.load().then(data => {
  db = data;
  const wanted = db.season(DTM.param("y"));
  const S = wanted || [...db.seasons].reverse().find(s => s.started) || db.seasons[0];
  DTM.yearButtons($("years"), db, S.year, y => render(db.season(y)));
  render(S);
}).catch(() => DTM.fail($("main")));
}
