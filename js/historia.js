// =============================================
// HISTORIA: campeones y récords
// =============================================
{
const { $, esc } = DTM;
const link = (db, id) => `<a href="pilot.html?id=${encodeURIComponent(id)}">${esc(db.name(id))}</a>`;

function records(db) {
  const done = db.seasons.filter(s => s.complete);
  const rows = db.seasons.filter(s => s.started).flatMap(s => s.standings.map(d => ({ ...d, y: s.year, ...DTM.lineStats(d.results) })));
  if (!rows.length) return [];
  const tot = {};
  rows.forEach(d => {
    const t = tot[d.id] = tot[d.id] || { id: d.id, wins: 0, podiums: 0, points: 0, races: 0 };
    t.wins += d.wins; t.podiums += d.podiums; t.races += d.races;
    t.points += DTM.isNum(d.points) ? d.points : 0;
  });
  const T = Object.values(tot);
  const top = (arr, k) => arr.reduce((a, b) => b[k] > a[k] ? b : a);

  // Racha de victorias seguidas, en orden cronológico
  let streak = { n: 0 }, cur = { id: null, n: 0 };
  for (const s of db.seasons) for (let i = 0; i < s.roundsPlayed; i++) {
    const w = s.standings.find(d => d.results[i] === 1);
    if (!w) continue;
    cur = w.id === cur.id ? { id: w.id, n: cur.n + 1, y: s.year } : { id: w.id, n: 1, y: s.year };
    if (cur.n > streak.n) streak = { ...cur };
  }

  const out = [];
  const bw = top(rows, "wins");
  out.push([bw.wins, `victorias en una temporada: ${link(db, bw.id)}, ${bw.y}`]);
  const mw = top(T, "wins"); out.push([mw.wins, `victorias en total: ${link(db, mw.id)}`]);
  const mp = top(T, "podiums"); out.push([mp.podiums, `podios en total: ${link(db, mp.id)}`]);
  const mpts = top(T, "points"); out.push([mpts.points, `puntos en total: ${link(db, mpts.id)}`]);
  if (streak.n > 1) out.push([streak.n, `victorias seguidas: ${link(db, streak.id)}`]);
  if (done.length) {
    const m = done.map(s => ({ y: s.year, id: s.standings[0].id, gap: s.standings[0].points - s.standings[1].points }));
    const big = m.reduce((a, b) => b.gap > a.gap ? b : a), close = m.reduce((a, b) => b.gap < a.gap ? b : a);
    out.push([big.gap, `puntos de ventaja, el título más holgado: ${link(db, big.id)}, ${big.y}`]);
    if (done.length > 1) out.push([close.gap, `puntos de diferencia, el título más ajustado: ${link(db, close.id)}, ${close.y}`]);
  }
  return out;
}

DTM.load().then(db => {
  const tl = DTM.PLANNED.map(y => {
    const s = db.season(y);
    if (s?.complete) {
      const c = s.standings[0], gap = c.points - (s.standings[1]?.points || 0);
      return `<a href="results.html?y=${y}"><strong>${y}</strong><img class="h" src="${DTM.helmet(c.id)}" alt=""><p><b>${esc(c.name)}</b></p><p>${c.points} pts, ${gap} de ventaja</p><p class="note">${esc(DTM.teamOf(s, c.id))}</p></a>`;
    }
    if (s?.started) {
      const c = s.standings[0];
      return `<a class="live" href="results.html?y=${y}"><strong>${y}</strong><p>En curso, fecha ${s.roundsPlayed} de ${s.rounds.length}</p><p>Puntero: <b>${esc(c.name)}</b></p></a>`;
    }
    return `<div class="fut"><strong>${y}</strong><p>${s ? "Inscriptos listos" : "Por correr"}</p></div>`;
  }).join("");

  // Títulos por piloto y por marca
  const titles = {}, makers = {};
  db.seasons.filter(s => s.complete).forEach(s => {
    const id = s.standings[0].id, m = DTM.makerOf(s, id) || "Otra";
    titles[id] = (titles[id] || 0) + 1;
    makers[m] = (makers[m] || 0) + 1;
  });
  const list = (obj, f) => Object.entries(obj).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="bar" style="--c:var(--yel)"><span>${f(k)}</span><div><i style="width:${v / Math.max(...Object.values(obj)) * 100}%"></i></div><b>${v}</b></div>`).join("");

  $("main").innerHTML = `
  <section class="band" style="padding-top:0"><div class="wrap">
    <h2>Campeones</h2>
    <div class="tl">${tl}</div>
  </div></section>
  <section class="band alt"><div class="wrap">
    <h2>Récords</h2>
    ${(r => r.length ? `<div class="recs">${r.map(([v, t]) => `<div class="rec"><strong>${v}</strong><span>${t}</span></div>`).join("")}</div>` : `<p class="note">Los récords aparecen cuando se corra la primera carrera.</p>`)(records(db))}
  </div></section>
  ${Object.keys(titles).length ? `<section class="band"><div class="wrap">
    <h2>Títulos</h2>
    <div class="grid2"><div><h3>Por piloto</h3>${list(titles, id => link(db, id))}</div><div><h3>Por marca</h3>${list(makers, esc)}</div></div>
  </div></section>` : ""}`;
}).catch(() => DTM.fail($("main")));
}
