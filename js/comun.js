// =============================================
// NEO-FISA DTM · Funciones compartidas
// Todas las páginas cargan este archivo primero.
// =============================================

var DTM = {};

// Puntos por posición (1.º a 10.º)
DTM.PTS = [0, 20, 15, 12, 10, 8, 6, 4, 3, 2, 1];

// Temporadas previstas del campeonato (las que tengan archivo se muestran)
DTM.PLANNED = [2000, 2001, 2002, 2003, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020];

DTM.TRACK = {
  HOC: "Hockenheim", OSC: "Oschersleben", A1R: "A1-Ring", SAC: "Sachsenring",
  NUR: "Nürburgring", LAU: "Lausitzring", DON: "Donington", ZAN: "Zandvoort",
  ZOL: "Zolder", NOR: "Norisring", EST: "Estoril", BRN: "Brno", BRH: "Brands Hatch",
  MUG: "Mugello", LEM: "Le Mans", CAT: "Barcelona", VAL: "Valencia", ADR: "Adria",
  SHA: "Shanghái", RBR: "Red Bull Ring", MOS: "Moscú", HUN: "Hungaroring",
  SPA: "Spa", MIS: "Misano", ASS: "Assen", JAR: "Jarama"
};

DTM.MENU = [
  ["index.html", "Inicio"],
  ["seasons.html", "Temporadas"],
  ["results.html", "Resultados"],
  ["drivers.html", "Pilotos"],
  ["history.html", "Historia"],
  ["stats.html", "Estadísticas"]
];

// ---------- Utilidades ----------
DTM.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
DTM.$ = id => document.getElementById(id);
DTM.param = k => new URLSearchParams(location.search).get(k);
DTM.asciiId = id => String(id).normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
DTM.helmet = (id, big) => `assets/cascos/${big ? "grande/" : ""}${DTM.asciiId(id)}.webp`;
DTM.flag = cc => cc ? `<img class="fl" src="https://flagcdn.com/w40/${DTM.esc(cc.toLowerCase())}.png" alt="${DTM.esc(cc)}" loading="lazy">` : "";
DTM.trackName = code => DTM.TRACK[code] || code;
DTM.isNum = r => typeof r === "number";
DTM.ptsOf = r => DTM.isNum(r) ? (DTM.PTS[r] || 0) : 0;
DTM.cls = r =>
  r === 1 ? "p1" : r === 2 ? "p2" : r === 3 ? "p3" :
  DTM.isNum(r) && r <= 10 ? "pt" :
  r === "Ret" || r === "DNS" || r === "DSQ" ? "ret" : r === "" ? "np" : "";
DTM.cell = r => r === "" ? "–" : DTM.esc(r);
DTM.surname = name => String(name).split(" ").slice(-1)[0];
DTM.plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Si falta un casco, se muestra uno genérico (una sola vez, sin reintentar)
document.addEventListener("error", e => {
  const img = e.target;
  if (img.tagName === "IMG" && img.classList.contains("h") && !img.dataset.fb) {
    img.dataset.fb = "1";
    img.src = "assets/cascos/sin-casco.svg";
  } else if (img.tagName === "IMG" && img.classList.contains("fl")) {
    img.remove();
  }
}, true);

// ---------- Encabezado y pie ----------
DTM.shell = () => {
  const page = location.pathname.split("/").pop() || "index.html";
  const top = document.createElement("header");
  top.className = "top";
  top.innerHTML = `<a class="logo" href="index.html">Neo-FISA <i>DTM</i></a>
    <nav aria-label="Secciones">${DTM.MENU.map(([href, label]) =>
      `<a href="${href}"${href === page ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>`;
  document.body.prepend(top);
  const pie = document.createElement("footer");
  pie.className = "pie band";
  pie.innerHTML = `<div class="wrap"><span>Neo-FISA DTM · Archivo histórico</span><span>Simulación del DTM en Assetto Corsa</span></div>`;
  document.body.append(pie);
};
DTM.shell();

// ---------- Carga de datos ----------
// Devuelve { seasons: [...], drivers: { id: ficha } }
DTM.load = async () => {
  const getJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); });
  const years = await getJSON("data/seasons/index.json");
  const [seasons, texts, ficha, maps] = await Promise.all([
    Promise.all(years.map(y => getJSON(`data/seasons/${y}.json`))),
    Promise.all(years.map(y => getJSON(`data/textos/${y}.json`).catch(() => ({})))),
    getJSON("data/drivers.json"),
    getJSON("data/circuitos.json").catch(() => ({}))
  ]);
  const drivers = {};
  for (const d of ficha.drivers) drivers[d.id] = d;
  seasons.forEach((s, i) => {
    s.text = texts[i];
    s.complete = s.rounds.length > 0 && s.roundsPlayed === s.rounds.length;
    s.started = s.roundsPlayed > 0;
    s.byId = {};
    for (const e of s.entries) s.byId[e.id] = { ...e };
    for (const d of s.standings) s.byId[d.id] = { ...s.byId[d.id], ...d };
    // Los pilotos que figuran en la tabla o en los inscriptos y no tienen ficha
    for (const d of [...s.entries, ...s.standings]) {
      if (!drivers[d.id]) drivers[d.id] = { id: d.id, name: d.name, country: d.country, career: [] };
      if (!drivers[d.id].country && d.country) drivers[d.id].country = d.country;
    }
  });
  seasons.sort((a, b) => a.year - b.year);
  const db = { seasons, drivers, maps };
  db.season = y => seasons.find(s => s.year == y);
  db.name = id => drivers[id]?.name || id;
  db.country = id => drivers[id]?.country;
  return db;
};

// Mapa de un circuito: primero el del año (HOC-2000), si no el general (HOC)
DTM.circuitMap = (db, code, year) => db.maps?.[`${code}-${year}`] || db.maps?.[code] || "";

// ¿El piloto corrió la fecha n según la columna Rounds? ("All", "1-3", "1, 4-6")
DTM.runsRound = (rounds, n) => {
  if (!rounds || /all|todas/i.test(rounds)) return true;
  return String(rounds).split(/[,;]/).some(p => {
    const [a, b] = p.split("-").map(x => parseInt(x, 10));
    return !isNaN(a) && n >= a && n <= (isNaN(b) ? a : b);
  });
};

// Equipo de un piloto en una fecha (n empieza en 1)
DTM.teamAtRound = (s, id, n) => s.entries.find(e => e.id === id && DTM.runsRound(e.rounds, n))?.team || "";

// Equipo de un piloto en una temporada
DTM.teamOf = (s, id) => s.byId[id]?.team || "";
DTM.makerOf = (s, id) => s.byId[id]?.manufacturer || "";

// Resumen de una fila de la tabla
DTM.lineStats = results => {
  const ran = results.filter(r => r !== "");
  return {
    races: ran.length,
    wins: ran.filter(r => r === 1).length,
    podiums: ran.filter(r => DTM.isNum(r) && r <= 3).length,
    best: ran.filter(DTM.isNum).reduce((a, b) => Math.min(a, b), Infinity)
  };
};

// Trayectoria de un piloto calculada desde las tablas
DTM.career = (db, id) => {
  const ficha = db.drivers[id] || {};
  return db.seasons
    .filter(s => s.byId[id])
    .map(s => {
      const row = s.standings.find(d => d.id === id);
      const results = row ? row.results : [];
      const extra = (ficha.career || []).find(c => c.year === s.year) || {};
      return {
        year: s.year, season: s, results,
        pos: row && s.started ? row.pos : null,
        points: row && s.started ? row.points : 0,
        team: DTM.teamOf(s, id), car: s.byId[id]?.car || extra.car || "",
        poles: extra.poles || 0, fastestLaps: extra.fastestLaps || 0,
        summary: s.text?.driverSummaries?.[id] || extra.summary || "",
        champion: !!(row && s.complete && row.pos === 1),
        ...DTM.lineStats(results)
      };
    });
};

DTM.totals = rows => rows.reduce((t, r) => ({
  races: t.races + r.races, wins: t.wins + r.wins, podiums: t.podiums + r.podiums,
  points: t.points + r.points, poles: t.poles + r.poles, fastestLaps: t.fastestLaps + r.fastestLaps,
  titles: t.titles + (r.champion ? 1 : 0), seasons: t.seasons + (r.races > 0 ? 1 : 0),
  best: Math.min(t.best, r.best)
}), { races: 0, wins: 0, podiums: 0, points: 0, poles: 0, fastestLaps: 0, titles: 0, seasons: 0, best: Infinity });

// Selector de temporadas (botones). onPick recibe el año.
DTM.yearButtons = (el, db, current, onPick, filter = () => true) => {
  el.innerHTML = db.seasons.map(s =>
    `<button data-y="${s.year}" ${filter(s) ? "" : "disabled"} aria-pressed="${s.year == current}">${s.year}</button>`).join("");
  el.onclick = e => {
    const b = e.target.closest("button[data-y]");
    if (!b || b.disabled) return;
    el.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    history.replaceState(null, "", `?y=${b.dataset.y}`);
    onPick(+b.dataset.y);
  };
};

// Estado de una temporada en palabras
DTM.status = s => !s.started ? `<span class="chip">Sin carreras todavía</span>`
  : !s.complete ? `<span class="chip live">En curso · fecha ${s.roundsPlayed} de ${s.rounds.length}</span>`
  : `<span class="chip">${s.rounds.length} carreras</span>`;

// Enlace a un piloto con casco
DTM.driverLink = (db, id, sub = "") =>
  `<a class="drv" href="pilot.html?id=${encodeURIComponent(id)}"><img class="h" src="${DTM.helmet(id)}" alt="" loading="lazy"><span>${DTM.esc(db.name(id))}${sub ? `<small>${DTM.esc(sub)}</small>` : ""}</span></a>`;

DTM.fail = (el, msg = "No se pudieron cargar los datos.") => { el.innerHTML = `<p class="empty">${msg}</p>`; };
