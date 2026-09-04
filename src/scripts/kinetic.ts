// Kinetic typography: stagger letter entrance for hero
export function initKineticHero() {
  const heroWords = document.querySelectorAll<HTMLElement>('.hero-word');
  const heroSurname = document.querySelector<HTMLElement>('.hero-surname');
  const heroDot = document.querySelector<HTMLElement>('.hero-dot');

  const elements = [...heroWords, heroSurname].filter(Boolean) as HTMLElement[];

  elements.forEach((el, index) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';

    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 200 + index * 150);
  });

  // Dot blinks after name loads
  if (heroDot) {
    setTimeout(() => {
      heroDot.classList.add('blink');
    }, 200 + elements.length * 150 + 300);
  }
}

// Reveal on scroll using Intersection Observer
export function initRevealOnScroll() {
  const reveals = document.querySelectorAll<HTMLElement>('.reveal');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const delay = el.style.getPropertyValue('--delay') || '0s';
          el.style.transitionDelay = delay;
          el.classList.add('visible');
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
  );

  reveals.forEach((el) => observer.observe(el));
}

// Custom cursor in hero (desktop only)
export function initHeroCursor() {
  if (!window.matchMedia('(hover: hover)').matches) return;

  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return;

  const cursor = document.createElement('div');
  cursor.className = 'hero-cursor';
  cursor.style.cssText = `
    position: fixed;
    width: 12px;
    height: 12px;
    border: 2px solid var(--accent);
    border-radius: 50%;
    pointer-events: none;
    z-index: 9999;
    transition: transform 0.1s ease, opacity 0.3s ease;
    opacity: 0;
    transform: translate(-50%, -50%);
  `;
  document.body.appendChild(cursor);

  hero.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
  });

  hero.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
  });

  hero.addEventListener('mousemove', (e: MouseEvent) => {
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
  });
}

// Init all
export function initAnimations() {
  // Respect reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  initKineticHero();
  initRevealOnScroll();
  initHeroCursor();
}