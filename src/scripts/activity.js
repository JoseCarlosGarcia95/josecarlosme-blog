import { api, personal, owner } from './github.js';
const $ = (s) => document.querySelector(s);
const today = new Date().toISOString().slice(0, 10),
  year = today.slice(0, 4);
const q = encodeURIComponent(`author:${owner} author-date:${year}-01-01..${today} is:public`);
const box = $('#commits');
box.textContent = 'Consultando GitHub…';
api(`search/commits?q=${q}&per_page=1`)
  .then((data) => {
    if (data.incomplete_results || !Number.isInteger(data.total_count)) throw Error();
    box.innerHTML = `<a href="https://github.com/search?type=commits&q=${q}"><strong>${data.total_count.toLocaleString('es-ES')}</strong> ↗</a><small>Commits públicos indexados · ${year}</small>`;
    try {
      localStorage.setItem('publicCommits', JSON.stringify({ year, today, n: data.total_count }));
    } catch {}
  })
  .catch(() => {
    box.textContent = 'Recuento de commits no disponible.';
    let prev;
    try {
      prev = JSON.parse(localStorage.getItem('publicCommits'));
    } catch {}
    if (prev?.year === year)
      box.textContent = `${prev.n} commits públicos en ${year} · Copia del ${prev.today}`;
  });
function languages(rows, source) {
  const repos = rows.filter((r) => r.full_name.startsWith(owner + '/') && !r.fork && !r.private);
  const counts = new Map();
  for (const r of repos) if (r.language) counts.set(r.language, (counts.get(r.language) || 0) + 1);
  const sorted = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const target = $('#languages');
  target.innerHTML = `<div class="numbers"><span>${repos.length} repos propios</span><span>★ ${repos.reduce((n, r) => n + r.stargazers_count, 0)} recibidas</span></div><h3>Lenguajes</h3><small>Repositorios por lenguaje principal · Sin forks</small>`;
  const rest = document.createElement('details');
  rest.innerHTML = `<summary>Ver ${sorted.length - 5} más</summary>`;
  sorted.forEach(([language, n], i) => {
    const button = document.createElement('button');
    button.textContent = language;
    const count = document.createElement('span');
    count.textContent = n;
    const bar = document.createElement('i');
    bar.style.setProperty('--pct', `${(100 * n) / sorted[0][1]}%`);
    button.append(count, bar);
    button.onclick = () => {
      location.href = '/proyectos/?lang=' + encodeURIComponent(language);
    };
    (i < 5 ? target : rest).append(button);
  });
  if (sorted.length > 5) target.append(rest);
  const note = document.createElement('small');
  note.textContent = source;
  target.append(note);
}
personal()
  .then((rows) => languages(rows, 'Selecciona un lenguaje para ver los proyectos.'))
  .catch(async () => {
    try {
      const copy = await (await fetch('/repos-publicos.json')).json();
      languages(copy.rows, 'Copia del ' + new Date(copy.date).toLocaleDateString('es-ES'));
    } catch {
      $('#languages').textContent = 'Lenguajes no disponibles.';
    }
  });
