import { sync } from './github.js';
const $ = (s) => document.querySelector(s);
let selectedLanguage = new URLSearchParams(location.search).get('lang');
async function projects() {
  const stamp = $('#stamp'),
    query = $('#query'),
    lang = $('#lang'),
    sort = $('#sort'),
    more = $('#more');
  let rows = [],
    limit = 12;
  function list() {
    const by = ['stargazers_count', 'pushed_at', 'forks_count'][sort.selectedIndex];
    const matches = rows.filter(
      (r) =>
        (!lang.value || lang.value === r.language) &&
        [r.full_name, r.language, r.description, ...(r.topics || [])]
          .join(' ')
          .toLowerCase()
          .includes(query.value.toLowerCase().trim()),
    );
    matches.sort(
      (a, b) =>
        (by === 'pushed_at' ? 0 : b[by] - a[by]) || Date.parse(b.pushed_at) - Date.parse(a.pushed_at),
    );
    $('#count').textContent =
      matches.length === 1 ? '1 repositorio público' : `${matches.length} repositorios públicos`;
    $('#results').replaceChildren();
    for (const r of matches.slice(0, limit)) {
      const link = document.createElement('a');
      link.className = 'project';
      link.href = 'https://github.com/' + r.full_name;
      const [user, name] = r.full_name.split('/');
      function line(tag, text) {
        const el = document.createElement(tag);
        el.textContent = text;
        link.append(el);
        return el;
      }
      line(
        'small',
        [
          user,
          r.language,
          new Date(r.pushed_at).toLocaleDateString('es-ES'),
          r.archived ? 'Archivado' : '',
        ]
          .filter(Boolean)
          .join(' / '),
      );
      line('h2', name + ' ↗');
      if (r.description) line('p', r.description);
      line('span', `★ ${r.stargazers_count}　⑂ ${r.forks_count}`).className = 'stats';
      $('#results').append(link);
    }
    if (!matches.length) $('#results').textContent = 'Sin resultados.';
    more.hidden = matches.length <= limit;
  }
  function show(data, label) {
    if (!stamp.isConnected) return;
    rows = data.rows;
    const prev = selectedLanguage || lang.value;
    selectedLanguage = '';
    lang.replaceChildren(new Option('Todos los lenguajes', ''));
    for (const l of [...new Set(rows.map((r) => r.language).filter(Boolean))].sort())
      lang.add(new Option(l, l));
    lang.value = prev;
    stamp.textContent = label + ' · ' + new Date(data.date).toLocaleString('es-ES');
    list();
  }
  query.oninput =
    lang.onchange =
    sort.onchange =
      () => {
        limit = 12;
        list();
      };
  more.onclick = () => {
    limit += 12;
    list();
  };
  let cached;
  try {
    cached = JSON.parse(localStorage.getItem('publicProjects'));
  } catch {}
  if (cached?.rows) show(cached, 'Actualizando');
  try {
    show(await sync(), 'GitHub');
  } catch {
    try {
      show(
        cached?.rows ? cached : await (await fetch('/repos-publicos.json')).json(),
        'Última copia disponible',
      );
    } catch {
      stamp.innerHTML =
        '<a href="https://github.com/JoseCarlosGarcia95?tab=repositories">Ver repositorios en GitHub ↗</a>';
    }
  }
}
projects();
