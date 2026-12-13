const $ = (s) => document.querySelector(s),
  c = $('figure canvas'),
  g = c.getContext('2d'),
  buttons = [...document.querySelectorAll('.switch button')];
const stories = [
  [
    'En Kekomundo acabé metido hasta las cejas en el mundillo de Habbo Hotel. Ahí fue cuando me di cuenta de que necesitaba aprender más matemáticas.',
    'Cómo empezó todo',
    '/sobre-mi/',
    'NovoFatum Light IV · LittleJ',
    '#ffbb77',
  ],
  [
    'Estudié Matemáticas en Cádiz. Para mi trabajo de fin de grado me puse a resolver ecuaciones diferenciales difusas. También escribí un simulador de órbitas en Python.',
    'Ver mis proyectos',
    '/proyectos/',
    'Órbitas · Runge-Kutta, 2018',
    '#c7b1ff',
  ],
  [
    $('article p').textContent,
    'Entrar al blog',
    '/writing/',
    'Nudo de trébol · T(2, 3)',
    '#87ffdb',
  ],
];
const { sin, cos, PI } = Math,
  N = 15600,
  pts = Array.from({ length: N }, (_, i) => ({
    u: (2 * PI * (i % 390)) / 390,
    v: (2 * PI * Math.floor(i / 390)) / 40,
    seed: Math.random(),
    x: 0,
    y: 0,
  }));
let mode = 2,
  t = 0,
  progress = 1,
  w,
  h,
  r,
  last = 0,
  dx = 0,
  dy = 0,
  x = 0,
  y = 0,
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let dirty = true;
function size() {
  dirty = true;
  w = c.clientWidth;
  h = c.clientHeight;
  r = Math.min(w * 0.44, h * 0.46);
  let d = Math.min(devicePixelRatio, 2);
  c.width = w * d;
  c.height = h * d;
  g.setTransform(d, 0, 0, d, c.width / 2, c.height * 0.47);
}
const img = new Image();
img.onload = () => {
  dirty = true;
  const tmp = document.createElement('canvas').getContext('2d');
  tmp.drawImage(img, 118, 37, 200, 195, 0, 0, 200, 150);
  const pixels = tmp.getImageData(0, 0, 200, 150).data,
    mask = [];
  for (let i = 0; i < 30000; i++) {
    let l = pixels[i * 4];
    if (l < 210) mask.push([((i % 200) - 100) / 111, (Math.floor(i / 200) - 75) / 85, l]);
  }
  pts.forEach((p) => (p.skull = mask[Math.floor(Math.random() * mask.length)]));
};
img.src = '/img/novofatum.png';
function select(k) {
  dirty = true;
  mode = k;
  progress = paused ? 1 : 0;
  pts.forEach((p) => {
    p.ox = p.x;
    p.oy = p.y;
  });
  const [text, title, link, cap, color] = stories[k];
  document.body.style.setProperty('--a', color);
  $('p').textContent = text;
  $('#open').innerHTML = title + '<b>↗</b>';
  $('#open').href = link;
  $('figcaption').textContent = cap;
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  if (!paused)
    $('article div').animate(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 420 },
    );
}
buttons.forEach((b, k) => (b.onclick = () => select(k)));
c.onpointermove = (e) => {
  let b = c.getBoundingClientRect();
  dx = (e.clientX - b.left) / w - 0.5;
  dy = (e.clientY - b.top) / h - 0.5;
};
c.onpointerleave = () => (dx = dy = 0);
c.onclick = () => select((mode + 1) % 3);
let from;
$('main').ontouchstart = (e) => (from = e.touches[0].clientX);
$('main').ontouchend = (e) => {
  const delta = e.changedTouches[0].clientX - from;
  if (Math.abs(delta) > 36) {
    e.preventDefault();
    select((mode + (delta < 0 ? 1 : 2)) % 3);
  }
};
window.onkeydown = (e) => {
  if (e.key === 'ArrowRight') select((mode + 1) % 3);
  if (e.key === 'ArrowLeft') select((mode + 2) % 3);
  if (e.key === 'Escape') {
    paused = !paused;
    progress = 1;
  }
};
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 32 || (paused && !dirty)) return;
  dirty = false;
  let dt = Math.min(0.06, (now - last) / 1000);
  last = now;
  if (!paused) {
    t += dt;
    progress = Math.min(1, progress + dt * 0.85);
    x += (dx - x) * 0.1;
    y += (dy - y) * 0.1;
  }
  g.clearRect(-w, -h, 2 * w, 2 * h);
  g.globalCompositeOperation = 'lighter';
  let rot = -0.45 + x * 0.8 + t * 0.12,
    b = 0.58 + y * 0.9 + 0.19 * cos(t * 0.35),
    scale = Math.max(0.56, r / 285);
  for (let i = 0; i < N; i++) {
    const p = pts[i],
      { u, v, seed } = p;
    let X,
      Y,
      z = 0;
    if (mode === 0 && p.skull) {
      const [a, d, l] = p.skull;
      z = l < 50 ? 0.65 : -0.32;
      X = a * cos(x) + x * z * 0.17;
      Y = d + y * z * 0.15 + 0.028 * sin(2 * t);
    } else if (mode === 1) {
      let a = v * 0.5 + x + 0.12 * t,
        angle = u + t * 0.48 + v * 0.45,
        R = 0.96 - 0.06 * cos(v * 5);
      let j = R * cos(angle),
        k = (0.26 + 0.14 * sin(v * 3 + y)) * sin(angle);
      X = j * cos(a) - k * sin(a);
      Y = j * sin(a) + k * cos(a);
      z = 0.52 * sin(angle + v);
    } else {
      let a = 2 * u + rot,
        q = 3 * u + 0.19 * t,
        rad = 0.64 + 0.24 * cos(q) + 0.15 * cos(v + q + t * 0.22);
      let yy = rad * sin(a),
        zz = 0.32 * sin(q) + 0.15 * sin(v + q + t * 0.22);
      X = rad * cos(a);
      Y = yy * cos(b) - zz * sin(b);
      z = zz * cos(b) + yy * sin(b);
    }
    let f = Math.min(1, Math.max(0, progress * 1.25 - seed * 0.25)),
      e = f * f * (3 - 2 * f),
      burst = sin(PI * f) * 0.62 * seed;
    p.x = (p.ox || 0) * (1 - e) + X * e + burst * cos(u * 21 + v);
    p.y = (p.oy || 0) * (1 - e) + Y * e + burst * sin(u * 21 + v);
    if (i % 390 === 0)
      g.fillStyle = `hsla(${mode === 0 ? 32 + 12 * cos(v) : mode === 1 ? 260 + 32 * cos(v) : 204 + 48 * sin(v + t * 0.2)},96%,67%,.8)`;
    let s = scale * (1.53 + z);
    g.fillRect(p.x * r, p.y * r, s, s);
  }
}
size();
new ResizeObserver(size).observe(c);
select(2);
requestAnimationFrame(frame);
