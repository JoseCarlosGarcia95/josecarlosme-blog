const $ = (s) => document.querySelector(s);
if ($('.intro canvas')) {
  const g = $('canvas').getContext('2d'),
    { sin, cos } = Math;
  g.scale(2, 2);
  const skull = new Image();
  if (document.body.dataset.view === 'bio') skull.src = '/img/novofatum.png';
  const mask = [];
  skull.onload = () => {
    const tmp = document.createElement('canvas').getContext('2d');
    tmp.drawImage(skull, 118, 37, 200, 195, 0, 0, 200, 150);
    const pixels = tmp.getImageData(0, 0, 200, 150).data;
    for (let i = 0; i < 30000; i += 3) {
      let l = pixels[i * 4];
      if (l < 210) mask.push([i % 200, Math.floor(i / 200) * 1.3, l]);
    }
    draw(0);
  };
  function draw(t) {
    g.clearRect(0, 0, 320, 270);
    if (document.body.dataset.view === 'bio') {
      g.fillStyle = '#ffbb77';
      for (const [x, y, l] of mask) {
        g.globalAlpha = l < 50 ? 0.94 : 0.42;
        g.fillRect(60 + x, 35 + y + 3 * sin(t * 0.001 + x * 0.015), 1.35, 1.35);
      }
      g.globalAlpha = 1;
      return;
    }
    if (document.body.dataset.view === 'proyectos') {
      g.strokeStyle = '#c7b1ff99';
      for (let j = 0; j < 42; j++) {
        g.beginPath();
        g.ellipse(
          160,
          135,
          118,
          31 + 10 * cos(j + t * 0.001),
          (j * Math.PI) / 42 + t * 0.00009,
          0,
          Math.PI * 2,
        );
        g.stroke();
      }
      return;
    }
    for (let j = 0; j < 20; j++) {
      g.fillStyle = `hsla(${193 + 44 * sin(j * 0.31 + t / 1800)},85%,70%,.7)`;
      for (let i = 0; i < 220; i++) {
        let u = (i * Math.PI) / 110,
          v = j * 0.314 + 3 * u + t / 2300,
          r = 81 + 32 * cos(3 * u) + 15 * cos(v),
          a = 2 * u + t / 11000;
        g.fillRect(160 + r * cos(a), 135 + 0.8 * r * sin(a) + 27 * sin(3 * u) + 10 * sin(v), 1.6, 1.6);
      }
    }
  }
  let last = 0;
  function tick(t) {
    if (t - last > 40 && $('.intro').getBoundingClientRect().bottom > 0) {
      draw(t);
      last = t;
    }
    requestAnimationFrame(tick);
  }
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) requestAnimationFrame(tick);
  draw(0);
}
