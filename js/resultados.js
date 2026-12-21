// =============================================
// RESULTADOS: tabla, carrera x carrera, pelea por el título, equipos, compañeros y circuitos
// =============================================
{
const { $, esc } = DTM;
const COLORS = ["#e10600", "#f5c400", "#3b82f6", "#a78bfa", "#14b8a6", "#f472b6", "#fb923c", "#94a3b8"];
const makerColor = m => /Merc/i.test(m) ? "#aeb4bb" : /Opel/i.test(m) ? "#f5c400" : /Audi/i.test(m) ? "#e10600" : /BMW/i.test(m) ? "#3b82f6" : "#6b7280";
let db, S, hi = new Set(), ronda = 0;

function render() {
  const main = $("main");
  const champ = S.complete ? S.standings[0] : null;
  let html = `<section class="band" style="padding-top:0"><div class="wrap">
    <p>${DTM.status(S)}${champ ? ` &nbsp;Campeón: <b>${esc(champ.name)}</b>, ${champ.points} puntos` : ""}</p>`;

  if (!S.started) {
    html += `<h2>Inscriptos ${S.year}</h2><div class="scroll"><table><thead><tr><th>N.º</th><th style="text-align:left">Piloto</th><th style="text-align:left">Equipo</th><th style="text-align:left">Auto</th></tr></thead><tbody>
      ${S.entries.map(e => `<tr><td>${esc(e.number)}</td><td class="dr">${DTM.driverLink(db, e.id)}</td><td style="text-align:left">${esc(e.team)}</td><td style="text-align:left">${esc(e.car)}</td></tr>`).join("")}
      </tbody></table></div></div></section>`;
    main.innerHTML = html + raceSection() + circuitsSection();
    raceEvents();
    return;
  }

  html += `<div class="scroll"><table><thead><tr><th>Pos</th><th style="text-align:left">Piloto</th>
      ${S.rounds.map(r => `<th title="${esc(DTM.trackName(r.code))}">${esc(r.code)}${DTM.flag(r.country)}</th>`).join("")}<th>Pts</th></tr></thead><tbody>
      ${S.standings.map(d => `<tr class="${d.pos === 1 ? "lead" : ""}"><td class="pos">${d.pos}</td>
        <td class="dr">${DTM.driverLink(db, d.id, DTM.teamOf(S, d.id))}</td>
        ${d.results.map(r => `<td class="r ${DTM.cls(r)}">${DTM.cell(r)}</td>`).join("")}
        <td class="pts">${esc(d.points)}</td></tr>`).join("")}
      </tbody></table></div>
    <div class="legend"><span><i class="p1"></i>Ganador</span><span><i class="p2"></i>2.º</span><span><i class="p3"></i>3.º</span><span><i class="pt"></i>En los puntos</span><span class="ret">Ret = abandono</span><span>– = no corrió</span></div>
  </div></section>
  ${raceSection()}

  <section class="band alt"><div class="wrap">
    <h2>La pelea por el título ${S.year}</h2>
    <p class="note">Puntos acumulados después de cada fecha. Tocá un nombre para resaltarlo.</p>
    <div class="chips" id="chips"></div>
    <svg class="chart" id="chart" role="img" aria-label="Puntos acumulados por fecha"></svg>
  </div></section>

  <section class="band"><div class="wrap">
    <h2>Equipos y marcas ${S.year}</h2>
    <p class="note">Suma de los puntos de los pilotos de cada equipo y de cada marca.</p>
    <div class="grid2"><div><h3>Equipos</h3><div id="teams"></div></div><div><h3>Marcas</h3><div id="makers"></div></div></div>
  </div></section>

  <section class="band alt"><div class="wrap">
    <h2>Compañeros cara a cara ${S.year}</h2>
    <p class="note">Carreras en las que cada uno terminó delante del otro. Un abandono cuenta como derrota si el compañero terminó.</p>
    <div class="grid2" id="duels"></div>
  </div></section>`;

  main.innerHTML = html + circuitsSection();
  hi = new Set(S.standings.slice(0, 4).map(d => d.id));
  raceEvents(); chips(); draw(); teams(); duels();
}

// ---------- Carrera x Carrera ----------
// Parrilla (sale de la hoja Parrillas de la planilla) y resultado de cada fecha
const gridOf = i => S.grids?.[i] || [];
const raced = i => S.standings.some(d => d.results[i] !== "" && d.results[i] != null);
const hasRace = i => gridOf(i).length > 0 || raced(i);

function raceResult(i) {
  const ran = S.standings.filter(d => d.results[i] !== "" && d.results[i] != null);
  const fin = ran.filter(d => DTM.isNum(d.results[i])).sort((a, b) => a.results[i] - b.results[i]);
  const out = ran.filter(d => !DTM.isNum(d.results[i]));
  return [...fin, ...out].map(d => ({ pos: d.results[i], id: d.id, team: DTM.teamAtRound(S, d.id, i + 1) || DTM.teamOf(S, d.id) }));
}

function raceList(rows, colors) {
  return `<ol class="lst">${rows.map(r => `<li>
    <span class="ps ${!DTM.isNum(r.pos) ? "ret" : colors ? (["", "oro", "plata", "bronce"][r.pos] || "") : ""}">${esc(r.pos)}</span>
    <img class="h" src="${DTM.helmet(r.id)}" alt="" loading="lazy">
    <span><a href="pilot.html?id=${encodeURIComponent(r.id)}">${esc(db.name(r.id))}</a>${r.team ? ` <small>- ${esc(r.team)}</small>` : ""}</span>
  </li>`).join("")}</ol>`;
}

function raceSection() {
  const idx = S.rounds.map((_, i) => i).filter(hasRace);
  if (!idx.length) return "";
  if (!hasRace(ronda)) ronda = idx[idx.length - 1];
  return `<section class="band alt" id="carrera"><div class="wrap">
    <h2>Carrera x Carrera ${S.year}</h2>
    <div class="years rounds" id="rounds" role="group" aria-label="Fecha">
      ${S.rounds.map((r, i) => `<button data-i="${i}" ${hasRace(i) ? "" : "disabled"} aria-pressed="${i === ronda}">${i + 1}. ${esc(r.code)}</button>`).join("")}
    </div>
    <div id="race"></div>
  </div></section>`;
}

function raceEvents() {
  const el = $("rounds"); if (!el) return;
  el.onclick = e => {
    const b = e.target.closest("button[data-i]");
    if (!b || b.disabled) return;
    ronda = +b.dataset.i;
    el.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    drawRace();
  };
  drawRace();
}

function drawRace() {
  const i = ronda, r = S.rounds[i], name = DTM.trackName(r.code), map = DTM.circuitMap(db, r.code, S.year);
  const grid = gridOf(i).map(g => ({ pos: g.pos, id: g.id, team: DTM.teamAtRound(S, g.id, i + 1) || g.team }));
  const res = raceResult(i);
  $("race").innerHTML = `<h3 class="race-t">${DTM.flag(r.country)} ${esc(name)} <small>Fecha ${i + 1} de ${S.rounds.length}</small></h3>
    <div class="race">
      <figure class="map">${map ? `<img src="${esc(map)}" alt="Mapa del circuito de ${esc(name)}">` : `<figcaption>${esc(name)}<small>Sin mapa cargado</small></figcaption>`}</figure>
      <div><h3>Parrilla de salida</h3>${grid.length ? raceList(grid, false) : `<p class="note">No hay parrilla guardada para esta fecha.</p>`}</div>
      <div><h3>Resultado</h3>${res.length ? raceList(res, true) : `<p class="note">Todavía no se corrió.</p>`}</div>
    </div>`;
}

function chips() {
  $("chips").innerHTML = S.standings.slice(0, 10).map((d, i) =>
    `<button data-id="${esc(d.id)}" style="--c:${COLORS[i % COLORS.length]}" aria-pressed="${hi.has(d.id)}">${esc(DTM.surname(d.name))}</button>`).join("");
  $("chips").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const id = b.dataset.id;
    hi.has(id) ? hi.delete(id) : hi.add(id);
    b.setAttribute("aria-pressed", hi.has(id));
    draw();
  };
}

function draw() {
  const svg = $("chart"); if (!svg) return;
  const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
  const n = S.roundsPlayed, L = 40, R = Math.min(140, W * .26), T = 14, B = 34;
  const cum = S.standings.map(d => { let s = 0; return [0, ...d.results.slice(0, n).map(r => s += DTM.ptsOf(r))]; });
  const max = Math.max(20, ...cum.map(c => c[n])) * 1.05;
  const x = i => L + i * (W - L - R) / n, y = v => H - B - v * (H - T - B) / max;
  const step = max > 200 ? 50 : max > 100 ? 40 : 20;
  let g = "";
  for (let v = 0; v <= max; v += step)
    g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#2a2f35"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="#9aa1a9">${v}</text>`;
  S.rounds.slice(0, n).forEach((r, i) => g += `<text x="${x(i + 1)}" y="${H - 12}" text-anchor="middle" font-size="12" fill="#9aa1a9">${esc(r.code)}</text>`);
  const order = S.standings.map((d, i) => [d, i]).sort((a, b) => hi.has(a[0].id) - hi.has(b[0].id));
  const labels = [];
  for (const [d, i] of order) {
    const on = hi.has(d.id), c = on ? COLORS[i % COLORS.length] : "#2f343a";
    g += `<polyline points="${cum[i].map((v, k) => `${x(k)},${y(v)}`).join(" ")}" fill="none" stroke="${c}" stroke-width="${on ? 3 : 1.5}" stroke-linejoin="round"/>`;
    if (on) labels.push({ y: y(cum[i][n]), t: `${DTM.surname(d.name)} ${cum[i][n]}`, c });
  }
  labels.sort((a, b) => a.y - b.y);
  for (let k = 1; k < labels.length; k++) if (labels[k].y - labels[k - 1].y < 16) labels[k].y = labels[k - 1].y + 16;
  labels.forEach(l => g += `<text x="${W - R + 8}" y="${l.y + 4}" font-size="14" font-weight="600" fill="${l.c}">${esc(l.t)}</text>`);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = g;
}

function bars(el, map, color) {
  const rows = [...map].sort((a, b) => b[1] - a[1]), max = rows[0]?.[1] || 1;
  $(el).innerHTML = rows.map(([k, v]) => `<div class="bar" style="--c:${color(k)}"><span>${esc(k)}</span><div><i style="width:${v / max * 100}%"></i></div><b>${v}</b></div>`).join("");
}

function teams() {
  const t = new Map(), m = new Map(), tm = new Map();
  for (const d of S.standings) {
    const team = DTM.teamOf(S, d.id) || "Sin equipo", maker = DTM.makerOf(S, d.id) || "Otra";
    const p = DTM.isNum(d.points) ? d.points : 0;
    t.set(team, (t.get(team) || 0) + p);
    m.set(maker, (m.get(maker) || 0) + p);
    tm.set(team, maker);
  }
  bars("teams", t, k => makerColor(tm.get(k)));
  bars("makers", m, makerColor);
}

function duels() {
  const by = new Map();
  for (const d of S.standings) {
    const team = DTM.teamOf(S, d.id);
    if (!team) continue;
    if (!by.has(team)) by.set(team, []);
    by.get(team).push(d);
  }
  const out = [];
  for (const [team, ds] of by) {
    if (ds.length < 2) continue;
    // Los dos pilotos con más carreras en el equipo
    const [a, b] = ds.sort((p, q) => DTM.lineStats(q.results).races - DTM.lineStats(p.results).races);
    let wa = 0, wb = 0;
    a.results.forEach((r, i) => {
      const s = b.results[i];
      if (r === "" || s === "") return;
      const na = DTM.isNum(r), nb = DTM.isNum(s);
      if (na && (!nb || r < s)) wa++; else if (nb && (!na || s < r)) wb++;
    });
    const tot = wa + wb || 1;
    const link = d => `<a href="pilot.html?id=${encodeURIComponent(d.id)}">${esc(d.name)}</a>`;
    out.push(`<div class="duel"><p>${esc(team)}</p><div class="row"><img class="h" src="${DTM.helmet(a.id)}" alt="">${link(a)}<span><i style="width:${wa / tot * 100}%">${wa || ""}</i><i style="width:${wb / tot * 100}%">${wb || ""}</i></span>${link(b)}<img class="h" src="${DTM.helmet(b.id)}" alt=""></div></div>`);
  }
  const half = Math.ceil(out.length / 2);
  $("duels").innerHTML = `<div>${out.slice(0, half).join("")}</div><div>${out.slice(half).join("")}</div>`;
}

// Ganadores por circuito, de todas las temporadas
function circuitsSection() {
  const t = new Map();
  for (const s of db.seasons) s.rounds.forEach((r, i) => {
    const w = s.standings.find(d => d.results[i] === 1);
    if (!w) return;
    if (!t.has(r.code)) t.set(r.code, []);
    const n = s.rounds.slice(0, i + 1).filter(x => x.code === r.code).length;
    t.get(r.code).push({ y: s.year, n, w });
  });
  if (!t.size) return "";
  const cards = [...t].map(([code, list]) => {
    const c = {};
    list.forEach(e => c[e.w.id] = (c[e.w.id] || 0) + 1);
    const [topId, topN] = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
    return `<div class="trk"><h3>${esc(DTM.trackName(code))}<small>${list.length} carrera${list.length > 1 ? "s" : ""}</small></h3>
      <ul>${list.map(e => `<li><em>${e.y}${list.filter(x => x.y === e.y).length > 1 ? ` (${e.n}.ª)` : ""}</em><img class="h" src="${DTM.helmet(e.w.id)}" alt=""><a href="pilot.html?id=${encodeURIComponent(e.w.id)}">${esc(e.w.name)}</a></li>`).join("")}</ul>
      ${topN > 1 ? `<p class="note">Más ganador: ${esc(db.name(topId))}, ${topN} victorias</p>` : ""}</div>`;
  }).join("");
  return `<section class="band"><div class="wrap"><h2>Ganadores por circuito</h2><p class="note">Todas las temporadas cargadas.</p><div class="tracks">${cards}</div></div></section>`;
}

DTM.load().then(data => {
  db = data;
  const withData = db.seasons.filter(s => s.started);
  const wanted = db.season(DTM.param("y"));
  S = wanted || withData[withData.length - 1] || db.seasons[0];
  ronda = -1;
  DTM.yearButtons($("years"), db, S.year, y => { S = db.season(y); ronda = -1; render(); });
  render();
  const ro = new ResizeObserver(() => draw());
  ro.observe(document.body);
}).catch(() => DTM.fail($("main")));
}
