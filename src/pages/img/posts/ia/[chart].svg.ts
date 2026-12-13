import { getEntry } from 'astro:content';

// Use the observations in the article so its table and diagrams stay in sync.
export async function getStaticPaths() {
  const post = await getEntry('writing', 'ia-1-introduccion');
  if (!post) throw new Error('Missing regression article');
  const points = Array.from(post.body.matchAll(/^\|([\d.]+)\|([\d.]+)\|$/gm), ([, price, rooms]) => ({
    x: Number(rooms),
    y: Number(price),
  }));
  if (points.length !== 10) throw new Error('Expected ten Boston housing observations');
  const mx = points.reduce((s, p) => s + p.x, 0) / points.length;
  const my = points.reduce((s, p) => s + p.y, 0) / points.length;
  const slope =
    points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) /
    points.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  return ['datos', 'tanteo-1', 'tanteo-2', 'tanteo-3', 'errores', 'regresion'].map((chart, i) => ({
    params: { chart },
    props: { points, mx, my, slope: [null, 0, 6, 16, slope, slope][i] },
  }));
}

interface Plot {
  points: { x: number; y: number }[];
  mx: number;
  my: number;
  slope: number | null;
}

export function GET({ props, params }: { props: Plot; params: { chart: string } }) {
  const { points, mx, my, slope } = props;
  const X = (x: number) => Math.round(70 + (x - 5.5) * 300);
  const Y = (y: number) => Math.round(330 - (y - 10) * 10);
  const fit = (x: number) => my + (slope ?? 0) * (x - mx);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 410" width="720" height="410" font-family="sans-serif" font-size="17" fill="#c6cedb">
    <rect width="720" height="410" fill="#0d111c"/>
    <text x="70" y="23">Precio (miles de dólares)</text>
    ${[10, 15, 20, 25, 30, 35, 40].map((y) => `<path d="M70 ${Y(y)}h600" stroke="#313b49"/><text x="32" y="${Y(y) + 6}">${y}</text>`).join('')}
    ${[5.5, 6, 6.5, 7, 7.5].map((x) => `<text x="${X(x)}" y="358" text-anchor="middle">${x.toLocaleString('es-ES')}</text>`).join('')}
    <text x="370" y="392" text-anchor="middle">Número medio de habitaciones</text>
    ${slope === null ? '' : `<path d="M${X(5.5)} ${Y(fit(5.5))}L${X(7.5)} ${Y(fit(7.5))}" stroke="#87ffdb" stroke-width="3"/>`}
    ${params.chart === 'errores' ? points.map(({ x, y }) => `<path d="M${X(x)} ${Y(y)}V${Y(fit(x))}" stroke="#ffbb77" stroke-width="3"/>`).join('') : ''}
    ${points.map(({ x, y }) => `<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="#c7b1ff" stroke="#06080e"/>`).join('')}
  </svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
