// =============================================
// PILOTOS: todos los que corrieron en el campeonato
// =============================================
{
const { $, esc } = DTM;
let list = [];

function render() {
  const q = $("q").value.trim().toLowerCase();
  const by = $("sort").value;
  const rows = list
    .filter(d => !q || d.name.toLowerCase().includes(q))
    .sort((a, b) => by === "name" ? a.name.localeCompare(b.name)
      : by === "debut" ? a.debut - b.debut || a.name.localeCompare(b.name)
      : b.t[by] - a.t[by] || b.t.points - a.t.points);
  $("grid").innerHTML = rows.map(d => `<a class="dcard" href="pilot.html?id=${encodeURIComponent(d.id)}">
      <img class="h" src="${DTM.helmet(d.id)}" alt="" loading="lazy">
      <b>${esc(d.name)} ${DTM.flag(d.country)}</b>
      <small>${d.t.seasons ? `Debut ${d.debut} · ${DTM.plural(d.t.seasons, "temporada", "temporadas")}` : `Debuta en ${d.debut}`}</small>
      <span class="t">${d.t.titles ? DTM.plural(d.t.titles, "título", "títulos") + " · " : ""}${DTM.plural(d.t.wins, "victoria", "victorias")} · ${d.t.points} pts</span>
    </a>`).join("") || `<p class="empty">No hay pilotos con ese nombre.</p>`;
}

DTM.load().then(db => {
  list = Object.keys(db.drivers).map(id => {
    const rows = DTM.career(db, id);
    const ran = rows.find(r => r.races > 0) || rows[0];
    return { id, name: db.name(id), country: db.country(id), debut: ran?.year, rows: rows.length, t: DTM.totals(rows) };
  }).filter(d => d.rows > 0);
  $("q").addEventListener("input", render);
  $("sort").addEventListener("change", render);
  render();
}).catch(() => DTM.fail($("grid")));
}
