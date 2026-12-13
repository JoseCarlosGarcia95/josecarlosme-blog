export const owner = 'JoseCarlosGarcia95',
  orgs = [
    'tungstenoapp/Tungsteno',
    'valendra-tech/averroes',
    'valendra-tech/sherry-0.1-training-recipe',
  ];
export async function api(path) {
  const response = await fetch('https://api.github.com/' + path, {
    cache: 'no-cache',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error(response.status);
  return response.json();
}
export async function personal() {
  const all = [];
  for (let page = 1; ; page++) {
    const rows = await api(`users/${owner}/repos?type=owner&per_page=100&page=${page}`);
    all.push(...rows);
    if (rows.length < 100) return all;
  }
}
export async function sync() {
  const [own, ...extra] = await Promise.all([personal(), ...orgs.map((n) => api('repos/' + n))]);
  const rows = [...own, ...extra]
    .filter((r) => !r.private && !r.fork)
    .map(
      ({
        full_name,
        language,
        description,
        topics,
        archived,
        stargazers_count,
        forks_count,
        pushed_at,
      }) => ({
        full_name,
        language,
        description,
        topics,
        archived,
        stargazers_count,
        forks_count,
        pushed_at,
      }),
    );
  const data = { date: new Date().toISOString(), rows };
  try {
    localStorage.setItem('publicProjects', JSON.stringify(data));
  } catch {}
  return data;
}
