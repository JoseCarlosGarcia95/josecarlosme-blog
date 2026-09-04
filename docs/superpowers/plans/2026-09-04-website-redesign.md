# josecarlos.me Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild josecarlos.me from scratch as an Editorial Brutalista single-page personal site with Astro, migrating 4 existing Hugo posts to `/writing`.

**Architecture:** Astro static site with CSS-first animations, self-hosted fonts, Content Collections for blog posts. Single-page home with hero, project list, writing preview, footer. Separate `/writing` index and `[slug]` post pages. RSS feed. Deployed to Netlify with same domain.

**Tech Stack:** Astro, Space Grotesk + Instrument Serif (Fontsource), Shiki syntax highlighting, vanilla JS (Intersection Observer), CSS animations.

**Spec:** `docs/superpowers/specs/2026-09-04-website-redesign-design.md`

---

## File Structure

| File | Responsibility |
|---|---|
| `package.json` | Dependencies, scripts |
| `astro.config.mjs` | Astro config, site URL, Shiki |
| `netlify.toml` | Build command, publish dir, Node version |
| `src/consts.ts` | Projects data, social links, site config |
| `src/content.config.ts` | Writing content collection schema |
| `src/styles/global.css` | CSS variables, reset, typography, utilities |
| `src/layouts/Base.astro` | HTML shell, font loading, meta tags, header/footer slots |
| `src/components/Header.astro` | Fixed header with logo + nav |
| `src/components/Hero.astro` | Split asymmetric hero section |
| `src/components/ProjectList.astro` | Editorial list of projects |
| `src/components/WritingList.astro` | Editorial list of writing posts (reused home + writing page) |
| `src/components/Footer.astro` | Footer with socials, status, copyright |
| `src/components/RevealOnScroll.astro` | Wrapper with Intersection Observer for scroll animations |
| `src/scripts/kinetic.ts` | Kinetic typography + cursor follower + reveal observer |
| `src/pages/index.astro` | Home page composing all sections |
| `src/pages/writing/index.astro` | Writing list page |
| `src/pages/writing/[...slug].astro` | Individual post page |
| `src/pages/rss.xml.js` | RSS feed |
| `src/content/writing/*.md` | 4 migrated posts |
| `public/img/posts/[slug]/*` | Migrated post images |
| `public/fonts/*` | Self-hosted font files (via Fontsource, auto) |

---

### Task 1: Scaffold Astro project and clean Hugo

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`
- Modify: `netlify.toml`
- Delete: `josecarlosme-blog/` (old Hugo site), `Dockerfile`, `docker/`, `scripts/`

- [ ] **Step 1: Back up Hugo content before deleting**

```bash
cd /Users/jose/code/josecarlosme/blog
mkdir -p .hugo-backup
cp -r josecarlosme-blog/content .hugo-backup/
cp -r josecarlosme-blog/static .hugo-backup/ 2>/dev/null || true
cp josecarlosme-blog/config.toml .hugo-backup/
```

- [ ] **Step 2: Delete Hugo files**

```bash
cd /Users/jose/code/josecarlosme/blog
rm -rf josecarlosme-blog/ Dockerfile docker/ scripts/ LICENSE
```

- [ ] **Step 3: Create package.json**

```json
{
  "name": "josecarlosme",
  "type": "module",
  "version": "1.0.0",
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "astro": "astro"
  },
  "dependencies": {
    "astro": "^4.16.0",
    "@astrojs/rss": "^4.0.0",
    "@astrojs/sitemap": "^3.2.0",
    "@fontsource/space-grotesk": "^5.1.0",
    "@fontsource/instrument-serif": "^5.1.0"
  }
}
```

- [ ] **Step 4: Create astro.config.mjs**

```javascript
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://josecarlos.me',
  markdown: {
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
  integrations: [sitemap()],
});
```

- [ ] **Step 5: Create tsconfig.json**

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"]
}
```

- [ ] **Step 6: Update netlify.toml**

Overwrite the entire file with:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "20"
```

- [ ] **Step 7: Update .gitignore**

```
dist/
node_modules/
.astro/
.superpowers/
.hugo-backup/
.DS_Store
*.log
```

- [ ] **Step 8: Install dependencies**

Run: `npm install`
Expected: dependencies installed, `node_modules/` created

- [ ] **Step 9: Verify dev server starts**

Run: `npm run dev`
Expected: server starts on `http://localhost:4321` (will show empty/error page — no pages yet, that's fine)
Stop the server with Ctrl+C.

- [ ] **Step 10: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "chore: scaffold Astro project, remove Hugo"
```

---

### Task 2: Global styles and design system

**Files:**
- Create: `src/styles/global.css`
- Create: `src/consts.ts`

- [ ] **Step 1: Create src/consts.ts**

```typescript
export const SITE = {
  title: 'José Carlos García',
  description: 'Matemático. Construyo infraestructura de IA en Rust. Cofundador de Valendra, creador de QDivZero y Averroes.',
  url: 'https://josecarlos.me',
  author: 'José Carlos García Ortega',
  email: 'hola@valendra.tech',
  location: 'Jerez, ES',
};

export const SOCIALS = [
  { label: 'GitHub', url: 'https://github.com/JoseCarlosGarcia95' },
  { label: 'LinkedIn', url: 'https://es.linkedin.com/in/jose-carlos-garcia-ortega-723902a7' },
  { label: 'X', url: 'https://x.com/josegarciaor' },
  { label: 'Más Humanos', url: 'https://open.spotify.com/show/0344fhFMiW4YygPloZia4y' },
];

export const PROJECTS = [
  {
    name: 'QDivZero',
    year: '2026',
    description: 'Marketplace de modelos de IA. Despliega cualquier modelo de Hugging Face. Paga por capacidad computacional, no por token.',
    url: 'https://qdiv0.com',
    tags: ['Rust', 'AI Infra', 'Live'],
  },
  {
    name: 'Averroes',
    year: '2026',
    description: 'Workspace de IA local-first, hecho íntegramente en Rust con interfaz nativa GPUI. Open source bajo MIT.',
    url: 'https://github.com/valendra-tech/averroes',
    tags: ['Rust', 'GPUI', 'OSS'],
  },
  {
    name: 'Valendra',
    year: '2025',
    description: 'Infraestructura de IA accesible para empresas y personas. Cofundador junto a Marta Barea.',
    url: 'https://valendra.tech',
    tags: ['AI', 'Startup'],
  },
  {
    name: 'vLLM-Omni',
    year: '2026',
    description: 'Full-duplex voice serving para Qwen3-Omni. PR mergeado a vLLM-omni para conversaciones interrumpibles en tiempo real.',
    url: 'https://github.com/vllm-project/vllm-omni/pull/6372',
    tags: ['Python', 'OSS', 'AI'],
  },
  {
    name: 'idevicerestore-gui',
    year: '2018',
    description: 'Restaura tu iDevice sin iTunes. Tool forensic para iOS con extracción de información vía trusted computer.',
    url: 'https://github.com/JoseCarlosGarcia95/idevicerestore-gui',
    tags: ['C#', 'OSS'],
  },
];
```

- [ ] **Step 2: Create src/styles/global.css**

```css
/* === Fonts === */
@import '@fontsource/space-grotesk/400.css';
@import '@fontsource/space-grotesk/600.css';
@import '@fontsource/space-grotesk/700.css';
@import '@fontsource/instrument-serif/400.css';
@import '@fontsource/instrument-serif/400-italic.css';

/* === Design Tokens === */
:root {
  --base: #FAFAF7;
  --text: #111111;
  --accent: #16A34A;
  --text-secondary: #666666;
  --text-meta: #999999;
  --border: #DDDDDD;
  --border-strong: #111111;

  --font-display: 'Space Grotesk', system-ui, sans-serif;
  --font-text: 'Instrument Serif', Georgia, serif;
  --font-mono: ui-monospace, 'SF Mono', Monaco, monospace;

  --max-width: 1200px;
  --padding: 24px;
}

/* === Reset === */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  scroll-behavior: smooth;
}

body {
  background: var(--base);
  color: var(--text);
  font-family: var(--font-text);
  font-size: 18px;
  line-height: 1.6;
  overflow-x: hidden;
}

img, video {
  max-width: 100%;
  height: auto;
  display: block;
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  font: inherit;
  cursor: pointer;
  background: none;
  border: none;
}

/* === Typography Utilities === */
.display {
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 0.9;
}

.serif {
  font-family: var(--font-text);
}

.serif-italic {
  font-family: var(--font-text);
  font-style: italic;
}

.meta-label {
  font-family: var(--font-display);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.accent {
  color: var(--accent);
}

/* === Layout === */
.container {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 0 var(--padding);
}

.section {
  padding: 80px 0;
  border-top: 1px solid var(--border-strong);
}

/* === Tags === */
.tag {
  display: inline-block;
  font-family: var(--font-display);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  padding: 3px 10px;
}

.tag-filled {
  background: var(--text);
  color: var(--base);
}

.tag-outline {
  border: 1px solid var(--text);
}

.tag-live {
  border: 1px solid var(--accent);
  color: var(--accent);
}

/* === Animations === */
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.blink {
  animation: blink 1.4s ease-in-out infinite;
}

/* Reveal on scroll */
.reveal {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}

.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}

/* === Reduced motion === */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .reveal {
    opacity: 1;
    transform: none;
  }
}

/* === Responsive === */
@media (max-width: 768px) {
  :root {
    --padding: 20px;
  }
  body {
    font-size: 16px;
  }
}
```

- [ ] **Step 3: Verify styles compile**

Run: `npm run dev`
Expected: no errors in console. Stop server.

- [ ] **Step 4: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "feat: add global styles and design system"
```

---

### Task 3: Base layout and Header

**Files:**
- Create: `src/layouts/Base.astro`
- Create: `src/components/Header.astro`

- [ ] **Step 1: Create src/layouts/Base.astro**

```astro
---
import '../styles/global.css';
import Header from '../components/Header.astro';
import Footer from '../components/Footer.astro';
import { SITE } from '../consts';

interface Props {
  title?: string;
  description?: string;
}

const { title = SITE.title, description = SITE.description } = Astro.props;
const canonicalURL = new URL(Astro.url.pathname, Astro.site);
---

<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="canonical" href={canonicalURL} />
  <meta name="generator" content={Astro.generator} />

  <title>{title}</title>
  <meta name="description" content={description} />

  <!-- Open Graph -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content={canonicalURL} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:locale" content="es_ES" />

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />

  <link rel="alternate" type="application/rss+xml" title={SITE.title} href="/rss.xml" />
</head>
<body>
  <Header />
  <main>
    <slot />
  </main>
  <Footer />
</body>
</html>
```

- [ ] **Step 2: Create src/components/Header.astro**

```astro
---
const navItems = [
  { label: 'Work', href: '/#work' },
  { label: 'Writing', href: '/writing' },
  { label: 'About', href: '/#about' },
];
---

<header class="header">
  <div class="container header-inner">
    <a href="/" class="logo">
      <span class="logo-text">JCG</span>
      <span class="logo-sep">/</span>
      <span class="logo-year">2026</span>
    </a>
    <nav class="nav">
      {navItems.map(item => (
        <a href={item.href} class="nav-link">{item.label}</a>
      ))}
    </nav>
  </div>
</header>

<style>
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: var(--base);
  border-bottom: 2px solid var(--text);
}

.header-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 14px;
  padding-bottom: 14px;
}

.logo {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.logo-text { color: var(--text); }
.logo-sep { color: var(--text-meta); }
.logo-year { color: var(--text); }

.nav {
  display: flex;
  gap: 28px;
}

.nav-link {
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--text);
  position: relative;
  transition: color 0.2s ease;
}

.nav-link::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--accent);
  transition: width 0.3s ease;
}

.nav-link:hover {
  color: var(--accent);
}

.nav-link:hover::after {
  width: 100%;
}

@media (max-width: 768px) {
  .nav {
    gap: 18px;
  }
  .nav-link {
    font-size: 10px;
  }
  .logo-year {
    display: none;
  }
}
</style>
```

- [ ] **Step 3: Create a minimal Footer to avoid import error**

Create `src/components/Footer.astro` with placeholder content (will be built fully in Task 8):

```astro
---
import { SITE, SOCIALS } from '../consts';
const year = new Date().getFullYear();
---

<footer class="footer">
  <div class="container">
    <p>© {year} {SITE.author} · Built with Astro</p>
  </div>
</footer>

<style>
.footer {
  border-top: 2px solid var(--text);
  padding: 32px 0;
}
</style>
```

- [ ] **Step 4: Create a minimal index page to test**

Create `src/pages/index.astro`:

```astro
---
import Base from '../layouts/Base.astro';
---

<Base>
  <div class="container" style="padding-top: 120px;">
    <h1 class="display" style="font-size: 48px;">Test</h1>
  </div>
</Base>
```

- [ ] **Step 5: Verify dev server renders**

Run: `npm run dev`
Open `http://localhost:4321`. Expected: page loads with fixed header showing "JCG / 2026" and nav links. Stop server.

- [ ] **Step 6: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "feat: add base layout and header"
```

---

### Task 4: Hero section (split asymmetric)

**Files:**
- Create: `src/components/Hero.astro`
- Modify: `src/pages/index.astro`

- [ ] **Step 1: Create src/components/Hero.astro**

```astro
---
import { SITE } from '../consts';
import { getCollection } from 'astro:content';
---

<section class="hero">
  <div class="container hero-grid">
    <!-- Left: identity -->
    <div class="hero-left">
      <div class="hero-now meta-label accent">№ 001 / Now</div>
      <h1 class="hero-name display">
        <span class="hero-word" data-word="JOSÉ">JOSÉ</span>
        <span class="hero-word" data-word="CARLOS">CARLOS</span>
        <span class="hero-surname serif-italic">García<span class="hero-dot accent">.</span></span>
      </h1>
      <p class="hero-bio serif-italic">
        Matemático. Construyo infraestructura de IA en Rust. Cofundador de Valendra, creador de QDivZero y Averroes.
      </p>
    </div>

    <!-- Right: latest -->
    <div class="hero-right">
      <div class="hero-latest-label meta-label">Latest</div>
      <div class="hero-latest-items">
        <a href="/writing" class="latest-item">
          <span class="latest-title display">Averroes: workspace de IA en Rust y GPUI</span>
          <span class="latest-date meta-label accent">Sep 2026</span>
        </a>
        <a href="/writing" class="latest-item">
          <span class="latest-title display">Qwen3-Omni full-duplex en vLLM</span>
          <span class="latest-date meta-label">Ago 2026</span>
        </a>
      </div>
      <a href="/writing" class="latest-all meta-label">See all writing →</a>
    </div>
  </div>

  <div class="container hero-footer">
    <span class="meta-label">{SITE.location}</span>
    <span class="meta-label"><span class="accent blink">●</span> Available</span>
    <span class="meta-label">2026</span>
  </div>
</section>

<style>
.hero {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-top: 80px;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 0;
  flex: 1;
  align-items: center;
  border-left: 1px solid var(--text);
  border-right: 1px solid var(--text);
}

.hero-left {
  padding: 48px 32px;
  border-right: 1px solid var(--text);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.hero-now {
  font-size: 11px;
}

.hero-name {
  font-size: clamp(40px, 8vw, 80px);
  line-height: 0.85;
  letter-spacing: -0.04em;
}

.hero-word {
  display: block;
  font-family: var(--font-display);
  font-weight: 700;
}

.hero-surname {
  display: block;
  font-size: clamp(40px, 8vw, 80px);
  font-weight: 400;
  font-style: italic;
  letter-spacing: -0.02em;
  margin-top: 4px;
}

.hero-dot {
  font-style: normal;
}

.hero-bio {
  font-size: 18px;
  line-height: 1.5;
  color: var(--text-secondary);
  max-width: 90%;
}

/* Right column */
.hero-right {
  padding: 48px 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.hero-latest-label {
  font-size: 11px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.hero-latest-items {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.latest-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: transform 0.2s ease;
}

.latest-item:hover {
  transform: translateX(4px);
}

.latest-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
}

.latest-date {
  font-size: 10px;
}

.latest-all {
  font-size: 11px;
  border-top: 1px solid var(--text);
  padding-top: 12px;
  margin-top: 8px;
}

/* Hero footer */
.hero-footer {
  display: flex;
  justify-content: space-between;
  padding-top: 20px;
  padding-bottom: 20px;
  border-top: 1px solid var(--text);
  border-left: 1px solid var(--text);
  border-right: 1px solid var(--text);
}

@media (max-width: 768px) {
  .hero-grid {
    grid-template-columns: 1fr;
    border-left: none;
    border-right: none;
  }
  .hero-left {
    border-right: none;
    border-bottom: 1px solid var(--text);
    padding: 32px 20px;
  }
  .hero-right {
    padding: 32px 20px;
  }
  .hero-footer {
    border-left: none;
    border-right: none;
  }
}
</style>
```

- [ ] **Step 2: Update src/pages/index.astro to use Hero**

```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
---

<Base>
  <Hero />
</Base>
```

- [ ] **Step 3: Verify hero renders**

Run: `npm run dev`
Open `http://localhost:4321`. Expected: full-screen hero with split layout, name on left, latest on right, footer with "● Available" blinking. Stop server.

- [ ] **Step 4: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "feat: add hero section with split asymmetric layout"
```

---

### Task 5: Project list section

**Files:**
- Create: `src/components/ProjectList.astro`
- Modify: `src/pages/index.astro`

- [ ] **Step 1: Create src/components/ProjectList.astro**

```astro
---
import { PROJECTS } from '../consts';
---

<section id="work" class="section">
  <div class="container">
    <div class="section-header">
      <span class="meta-label accent">Selected Work / 2020—2026</span>
    </div>

    <ul class="project-list">
      {PROJECTS.map((project, i) => (
        <li class="project-item" style={`--delay: ${i * 0.1}s`}>
          <a href={project.url} target="_blank" rel="noopener noreferrer" class="project-link">
            <div class="project-row">
              <div class="project-left">
                <span class="project-name display">{project.name}</span>
                <span class="project-tags">
                  {project.tags.map(tag => (
                    <span class={`tag ${tag === 'Live' ? 'tag-live' : i % 2 === 0 ? 'tag-filled' : 'tag-outline'}`}>{tag}</span>
                  ))}
                </span>
              </div>
              <span class="project-year meta-label">{project.year}</span>
            </div>
            <p class="project-desc serif-italic">{project.description}</p>
            <span class="project-underline"></span>
          </a>
        </li>
      ))}
    </ul>
  </div>
</section>

<style>
.section-header {
  padding-bottom: 24px;
  border-bottom: 1px solid var(--text);
  margin-bottom: 32px;
}

.project-list {
  list-style: none;
}

.project-item {
  border-bottom: 1px solid var(--border);
  transition: opacity 0.6s ease, transform 0.6s ease;
}

.project-item:hover {
  border-bottom-color: var(--text);
}

.project-link {
  display: block;
  padding: 28px 0;
  position: relative;
}

.project-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
}

.project-left {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.project-name {
  font-size: clamp(22px, 4vw, 32px);
  font-weight: 700;
  letter-spacing: -0.02em;
  transition: transform 0.3s ease;
  display: inline-block;
}

.project-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.project-year {
  font-size: 11px;
  color: var(--text-meta);
  white-space: nowrap;
  flex-shrink: 0;
}

.project-desc {
  margin-top: 10px;
  font-size: 15px;
  line-height: 1.5;
  color: var(--text-secondary);
  max-width: 80%;
}

.project-underline {
  position: absolute;
  bottom: -1px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--accent);
  transition: width 0.4s ease;
}

.project-link:hover .project-name {
  transform: translateX(4px);
}

.project-link:hover .project-underline {
  width: 100%;
}

@media (max-width: 768px) {
  .project-desc {
    max-width: 100%;
  }
  .project-name {
    font-size: 22px;
  }
}
</style>
```

- [ ] **Step 2: Update src/pages/index.astro**

```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
import ProjectList from '../components/ProjectList.astro';
---

<Base>
  <Hero />
  <ProjectList />
</Base>
```

- [ ] **Step 3: Verify project list renders**

Run: `npm run dev`
Open `http://localhost:4321`, scroll down. Expected: 5 projects in editorial list with names, descriptions, tags, years. Hover shows green underline and name slide. Stop server.

- [ ] **Step 4: Commit**

```bash
cd /Users/josecarlosme/blog
git add -A
git commit -m "feat: add project list section"
```

---

### Task 6: Content collection and post migration

**Files:**
- Create: `src/content.config.ts`
- Create: `src/content/writing/aprendiendo-matematicas-tungsteno-1.md`
- Create: `src/content/writing/mi-nueva-infraestructura.md`
- Create: `src/content/writing/varnish-mostrar-la-cache-cuando-se-caiga-el-backend.md`
- Create: `src/content/writing/ia-1-introduccion.md`
- Create: `public/img/posts/tungsteno/` (images)
- Create: `public/img/posts/infraestructura/` (images)
- Create: `public/img/posts/varnish/` (images)
- Create: `public/img/posts/ia/` (images)

- [ ] **Step 1: Create src/content.config.ts**

```typescript
import { defineCollection, z } from 'astro:content';

const writing = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    description: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { writing };
```

- [ ] **Step 2: Copy post images to public/img/posts/**

```bash
cd /Users/jose/code/josecarlosme/blog
mkdir -p public/img/posts/tungsteno
mkdir -p public/img/posts/infraestructura
mkdir -p public/img/posts/varnish
mkdir -p public/img/posts/ia

cp .hugo-backup/content/post/tungsteno/aprendiendo-matematicas/*.png public/img/posts/tungsteno/
cp .hugo-backup/content/post/tungsteno/aprendiendo-matematicas/science.jpg public/img/posts/tungsteno/

cp .hugo-backup/content/post/ops/mi-nueva-infraestructura/*.png public/img/posts/infraestructura/
cp .hugo-backup/content/post/ops/mi-nueva-infraestructura/cover.jpeg public/img/posts/infraestructura/

cp .hugo-backup/content/post/ops/varnish-mostrar-la-cache-cuando-se-caiga-el-backend/covevr.jpeg public/img/posts/varnish/

cp .hugo-backup/content/post/ia/ia-1-introduccion/cover.jpeg public/img/posts/ia/
```

- [ ] **Step 3: Create src/content/writing/aprendiendo-matematicas-tungsteno-1.md**

Read the original post from `.hugo-backup/content/post/tungsteno/aprendiendo-matematicas/index.md`, then create the new file with:
- YAML frontmatter (convert from Hugo `+++` TOML)
- Remove `{{< table_of_contents >}}` shortcode
- Update image paths from relative (`screen_download.png`) to absolute (`/img/posts/tungsteno/screen_download.png`)
- Convert `![alt](science.jpg)` to `![alt](/img/posts/tungsteno/science.jpg)`

```markdown
---
title: "Aprendiendo matemáticas y programación con Tungsteno #1"
date: 2021-07-10
category: tungsteno
tags: ["tungsteno", "personal"]
image: /img/posts/tungsteno/science.jpg
description: "Tungsteno es un software open-source gratuito desarrollado como alternativa al Wolfram Mathematica."
---

Tungsteno es un software open-source gratuito desarrollado como alternative al Wolfram Mathematica. Muchas de las funciones del core del Wolfram Mathematica ya están disponibles en el catálogo de funciones de Tungsteno, otras sin embargo, aún no están implementadas, pero eres libre de pedir esas funciones, o implementarlas tu mismo.

Tungsteno es una herramienta genial para aprender matemáticas y programación de una forma amigable y sencilla, al alcance de todo el mundo. A continuación, se hará una introducción de como descargar Tungsteno y como puede ayudarte a enseñar.

[... rest of original content with image paths updated to /img/posts/tungsteno/...]
```

**Migration rules for ALL posts:**
1. Convert `+++` TOML frontmatter to `---` YAML
2. `slug` field → use as filename, remove from frontmatter
3. `date` → ISO format `YYYY-MM-DD`
4. `categories = ["ops"]` → `category: ops` (single value)
5. Remove `{{< table_of_contents >}}`, `{{< latex >}}`, `{{< figure src="..." >}}` shortcodes
6. `{{< figure src="path" caption="text" >}}` → `![text](path)`
7. Image paths: relative `screen_download.png` → `/img/posts/[folder]/screen_download.png`
8. Image paths: external `/blog/content/images/...` → keep as-is (broken images from old blog, leave the markdown reference — they won't load but won't break the build)
9. Unsplash URLs: keep as-is (they work)

- [ ] **Step 4: Create src/content/writing/mi-nueva-infraestructura.md**

Apply the same migration rules. Images go to `/img/posts/infraestructura/...`.

```markdown
---
title: "Mi nueva infraestructura. Proxmox + Private Network + Terraform + VPN + Kubernetes (Rancher)"
date: 2021-02-26
category: ops
tags: ["ops", "proxmox", "kubernetes", "private-network", "wireguard"]
image: /img/posts/infraestructura/cover.jpeg
description: "Migración de VPS a servidor dedicado con Proxmox, Terraform, VPN y Kubernetes."
---

Hasta el momento, tenía contratado 4 VPS con una capacidad bastante limitada...

[... rest of content with image paths updated to /img/posts/infraestructura/...]
```

- [ ] **Step 5: Create src/content/writing/varnish-mostrar-la-cache-cuando-se-caiga-el-backend.md**

```markdown
---
title: "Varnish: ¿Cómo mantengo un sitio siempre online y evito peticiones extras al backend?"
date: 2020-10-10
category: ops
tags: ["ops", "performance", "varnish"]
image: /img/posts/varnish/covevr.jpeg
description: "Varnish como sistema de cache para mantener sitios online y reducir carga del backend."
---

# ¿Qué es Varnish?
Varnish es un sistema de cache que se utiliza principalmente para cubrir las siguientes necesidades:

[... rest of content]
```

- [ ] **Step 6: Create src/content/writing/ia-1-introduccion.md**

This post has `{{< figure >}}` and `{{< latex >}}` shortcodes plus external image paths.

```markdown
---
title: "Inteligencia Artificial: #1 Introducción, rectas de regresión"
date: 2020-04-12
category: ia
tags: ["ia", "python", "tensorflow"]
image: /img/posts/ia/cover.jpeg
description: "Introducción intuitiva al machine learning con regresión lineal en Python y TensorFlow."
---

Cuando nos hablan de inteligencia artificial, nos asustamos y pensamos en primera instancia que estos conocimientos están lejos de la mano de los mortales.

[... rest of content with:
 - {{< figure src="/blog/content/images/2020/09/dataset-scatter-3.png" caption="" >}} → ![](/blog/content/images/2020/09/dataset-scatter-3.png)
 - {{< latex >}} → remove entirely
 - /blog/content/images/... paths → keep as-is (broken but harmless)]
```

- [ ] **Step 7: Verify content collection loads**

Run: `npm run dev`
Open `http://localhost:4321`. Expected: no build errors. Stop server.

- [ ] **Step 8: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "feat: migrate 4 Hugo posts to Astro content collection"
```

---

### Task 7: Writing list component and pages

**Files:**
- Create: `src/components/WritingList.astro`
- Create: `src/pages/writing/index.astro`
- Create: `src/pages/writing/[...slug].astro`

- [ ] **Step 1: Create src/components/WritingList.astro**

```astro
---
import { getCollection } from 'astro:content';

interface Props {
  limit?: number;
  showAll?: boolean;
}

const { limit, showAll = false } = Astro.props;

let posts = await getCollection('writing', ({ data }) => !data.draft);
posts = posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

if (limit && !showAll) {
  posts = posts.slice(0, limit);
}
---

<ul class="writing-list">
  {posts.map((post, i) => (
    <li class="writing-item" style={`--delay: ${i * 0.08}s`}>
      <a href={`/writing/${post.slug}/`} class="writing-link">
        <div class="writing-row">
          <span class="writing-title display">{post.data.title}</span>
          <span class="writing-date meta-label accent">
            {post.data.date.toLocaleDateString('es-ES', { year: 'numeric', month: 'short' })}
          </span>
        </div>
        {post.data.description && (
          <p class="writing-desc serif-italic">{post.data.description}</p>
        )}
        <div class="writing-meta">
          <span class="meta-label">{post.data.category}</span>
        </div>
        <span class="writing-underline"></span>
      </a>
    </li>
  ))}
</ul>

<style>
.writing-list {
  list-style: none;
}

.writing-item {
  border-bottom: 1px solid var(--border);
}

.writing-link {
  display: block;
  padding: 24px 0;
  position: relative;
}

.writing-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
}

.writing-title {
  font-size: clamp(18px, 3vw, 24px);
  font-weight: 700;
  letter-spacing: -0.02em;
  transition: transform 0.3s ease;
  display: inline-block;
}

.writing-date {
  font-size: 11px;
  white-space: nowrap;
  flex-shrink: 0;
}

.writing-desc {
  margin-top: 8px;
  font-size: 14px;
  color: var(--text-secondary);
  max-width: 80%;
}

.writing-meta {
  margin-top: 10px;
  display: flex;
  gap: 12px;
}

.writing-underline {
  position: absolute;
  bottom: -1px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--accent);
  transition: width 0.4s ease;
}

.writing-link:hover .writing-title {
  transform: translateX(4px);
}

.writing-link:hover .writing-underline {
  width: 100%;
}

@media (max-width: 768px) {
  .writing-desc {
    max-width: 100%;
  }
}
</style>
```

- [ ] **Step 2: Create src/pages/writing/index.astro**

```astro
---
import Base from '../../layouts/Base.astro';
import WritingList from '../../components/WritingList.astro';
import { getCollection } from 'astro:content';

const posts = await getCollection('writing', ({ data }) => !data.draft);
const count = posts.length;
---

<Base title={`Writing / № 001—${String(count).padStart(3, '0')} — José Carlos García`}>
  <section class="section" style="padding-top: 120px;">
    <div class="container">
      <div class="section-header">
        <span class="meta-label accent">Writing / № 001—{String(count).padStart(3, '0')}</span>
        <h1 class="display writing-heading">All writing<span class="accent">.</span></h1>
      </div>
      <WritingList showAll={true} />
    </div>
  </section>
</Base>

<style>
.section-header {
  padding-bottom: 24px;
  border-bottom: 1px solid var(--text);
  margin-bottom: 32px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.writing-heading {
  font-size: clamp(40px, 8vw, 72px);
  font-weight: 700;
  letter-spacing: -0.04em;
}
</style>
```

- [ ] **Step 3: Create src/pages/writing/[...slug].astro**

```astro
---
import Base from '../../layouts/Base.astro';
import { getCollection } from 'astro:content';

export async function getStaticPaths() {
  const posts = await getCollection('writing', ({ data }) => !data.draft);
  return posts.map(post => ({
    params: { slug: post.slug },
    props: { post },
  }));
}

const { post } = Astro.props;
const { Content } = await post.render();

const allPosts = await getCollection('writing', ({ data }) => !data.draft);
const sorted = allPosts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
const currentIndex = sorted.findIndex(p => p.slug === post.slug);
const prevPost = sorted[currentIndex + 1];
const nextPost = sorted[currentIndex - 1];

const formattedDate = post.data.date.toLocaleDateString('es-ES', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
---

<Base title={`${post.data.title} — José Carlos García`} description={post.data.description}>
  <article class="post">
    <div class="container post-container">
      <header class="post-header">
        <div class="post-meta">
          <span class="meta-label accent">{post.data.category}</span>
          <span class="meta-label">{formattedDate}</span>
        </div>
        <h1 class="post-title display">{post.data.title}</h1>
        {post.data.description && (
          <p class="post-desc serif-italic">{post.data.description}</p>
        )}
      </header>

      <div class="post-body">
        <Content />
      </div>

      <nav class="post-nav">
        {nextPost && (
          <a href={`/writing/${nextPost.slug}/`} class="nav-prev">
            <span class="meta-label">← Previous</span>
            <span class="nav-title display">{nextPost.data.title}</span>
          </a>
        )}
        {prevPost && (
          <a href={`/writing/${prevPost.slug}/`} class="nav-next">
            <span class="meta-label">Next →</span>
            <span class="nav-title display">{prevPost.data.title}</span>
          </a>
        )}
      </nav>
    </div>
  </article>
</Base>

<style>
.post {
  padding-top: 120px;
  padding-bottom: 80px;
}

.post-container {
  max-width: 680px;
}

.post-header {
  padding-bottom: 32px;
  border-bottom: 1px solid var(--text);
  margin-bottom: 40px;
}

.post-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.post-title {
  font-size: clamp(28px, 6vw, 48px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1;
}

.post-desc {
  margin-top: 16px;
  font-size: 18px;
  color: var(--text-secondary);
}

.post-body {
  font-family: var(--font-text);
  font-size: 18px;
  line-height: 1.7;
  color: var(--text);
}

.post-body :global(h1),
.post-body :global(h2),
.post-body :global(h3) {
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: -0.02em;
  margin-top: 2em;
  margin-bottom: 0.8em;
  line-height: 1.2;
}

.post-body :global(h1) { font-size: 1.8em; }
.post-body :global(h2) { font-size: 1.4em; }
.post-body :global(h3) { font-size: 1.2em; }

.post-body :global(p) {
  margin-bottom: 1.2em;
}

.post-body :global(img) {
  margin: 1.5em auto;
  border: 1px solid var(--border);
}

.post-body :global(pre) {
  font-family: var(--font-mono);
  font-size: 14px;
  padding: 20px;
  overflow-x: auto;
  border: 1px solid var(--border);
  margin: 1.5em 0;
}

.post-body :global(code) {
  font-family: var(--font-mono);
}

.post-body :global(a) {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.post-body :global(ul),
.post-body :global(ol) {
  margin-left: 1.5em;
  margin-bottom: 1.2em;
}

.post-body :global(li) {
  margin-bottom: 0.5em;
}

.post-body :global(blockquote) {
  border-left: 3px solid var(--accent);
  padding-left: 20px;
  font-style: italic;
  color: var(--text-secondary);
  margin: 1.5em 0;
}

.post-body :global(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1.5em 0;
}

.post-body :global(th),
.post-body :global(td) {
  border: 1px solid var(--border);
  padding: 8px 12px;
  text-align: left;
}

.post-nav {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  margin-top: 60px;
  padding-top: 32px;
  border-top: 1px solid var(--text);
}

.nav-prev,
.nav-next {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 45%;
  transition: transform 0.2s ease;
}

.nav-prev:hover,
.nav-next:hover {
  transform: translateX(-4px);
}

.nav-next:hover {
  transform: translateX(4px);
}

.nav-next {
  text-align: right;
  margin-left: auto;
}

.nav-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
}

@media (max-width: 768px) {
  .post-nav {
    flex-direction: column;
  }
  .nav-next {
    text-align: left;
    margin-left: 0;
  }
}
</style>
```

- [ ] **Step 4: Add writing preview to home page**

Update `src/pages/index.astro`:

```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
import ProjectList from '../components/ProjectList.astro';
import WritingList from '../components/WritingList.astro';
import { getCollection } from 'astro:content';

const posts = await getCollection('writing', ({ data }) => !data.draft);
const count = posts.length;
---

<Base>
  <Hero />
  <ProjectList />
  <section class="section">
    <div class="container">
      <div class="section-header">
        <span class="meta-label accent">Writing</span>
        <h2 class="display section-heading">Latest writing<span class="accent">.</span></h2>
      </div>
      <WritingList limit={3} />
      <a href="/writing" class="see-all meta-label">All writing →</a>
    </div>
  </section>
</Base>

<style>
.section-header {
  padding-bottom: 24px;
  border-bottom: 1px solid var(--text);
  margin-bottom: 32px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-heading {
  font-size: clamp(28px, 6vw, 48px);
  font-weight: 700;
  letter-spacing: -0.04em;
}

.see-all {
  display: inline-block;
  margin-top: 32px;
  font-size: 12px;
  border-top: 1px solid var(--text);
  padding-top: 12px;
  transition: color 0.2s ease;
}

.see-all:hover {
  color: var(--accent);
}
</style>
```

- [ ] **Step 5: Verify writing pages render**

Run: `npm run dev`
Open `http://localhost:4321` — scroll to writing section, 3 posts show.
Open `http://localhost:4321/writing` — all 4 posts listed.
Click a post — full post page renders with title, content, prev/next nav.
Stop server.

- [ ] **Step 6: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "feat: add writing list, writing index, and post pages"
```

---

### Task 8: Footer component

**Files:**
- Modify: `src/components/Footer.astro`

- [ ] **Step 1: Replace src/components/Footer.astro with full version**

```astro
---
import { SITE, SOCIALS } from '../consts';
const year = new Date().getFullYear();
---

<footer class="footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-left">
        <p class="footer-email">
          <a href={`mailto:${SITE.email}`} class="display">{SITE.email}</a>
        </p>
        <p class="footer-location serif-italic">{SITE.location} · <span class="accent blink">●</span> Available</p>
      </div>
      <nav class="footer-socials">
        {SOCIALS.map(social => (
          <a href={social.url} target="_blank" rel="noopener noreferrer" class="social-link meta-label">
            {social.label}
          </a>
        ))}
      </nav>
    </div>
    <div class="footer-bottom">
      <span class="meta-label">© {year} {SITE.author} · Built with Astro</span>
      <span class="meta-label">Editorial Brutalista</span>
    </div>
  </div>
</footer>

<style>
.footer {
  border-top: 2px solid var(--text);
  padding: 48px 0 32px;
}

.footer-top {
  display: flex;
  justify-content: space-between;
  gap: 32px;
  padding-bottom: 32px;
  border-bottom: 1px solid var(--border);
}

.footer-left {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.footer-email a {
  font-size: clamp(20px, 4vw, 32px);
  font-weight: 700;
  letter-spacing: -0.02em;
  transition: color 0.2s ease;
}

.footer-email a:hover {
  color: var(--accent);
}

.footer-location {
  font-size: 15px;
  color: var(--text-secondary);
}

.footer-socials {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-end;
}

.social-link {
  font-size: 12px;
  position: relative;
  transition: color 0.2s ease;
}

.social-link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 1px;
  background: var(--accent);
  transition: width 0.3s ease;
}

.social-link:hover {
  color: var(--accent);
}

.social-link:hover::after {
  width: 100%;
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  padding-top: 24px;
}

@media (max-width: 768px) {
  .footer-top {
    flex-direction: column;
  }
  .footer-socials {
    align-items: flex-start;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 16px;
  }
  .footer-bottom {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
```

- [ ] **Step 2: Verify footer renders**

Run: `npm run dev`
Open `http://localhost:4321`, scroll to bottom. Expected: email, location with blinking dot, social links, copyright. Stop server.

- [ ] **Step 3: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "feat: add full footer with socials and status"
```

---

### Task 9: Kinetic typography and scroll animations

**Files:**
- Create: `src/scripts/kinetic.ts`
- Modify: `src/layouts/Base.astro`
- Modify: `src/components/Hero.astro`

- [ ] **Step 1: Create src/scripts/kinetic.ts**

```typescript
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
```

- [ ] **Step 2: Add reveal classes to project items and writing items**

Modify `src/components/ProjectList.astro` — add `reveal` class to each `project-item`:

Change:
```html
<li class="project-item" style={`--delay: ${i * 0.1}s`}>
```
To:
```html
<li class="project-item reveal" style={`--delay: ${i * 0.1}s`}>
```

Modify `src/components/WritingList.astro` — add `reveal` class to each `writing-item`:

Change:
```html
<li class="writing-item" style={`--delay: ${i * 0.08}s`}>
```
To:
```html
<li class="writing-item reveal" style={`--delay: ${i * 0.08}s`}>
```

- [ ] **Step 3: Add script to Base.astro**

Add before `</body>` in `src/layouts/Base.astro`:

```html
<script>
  import { initAnimations } from '../scripts/kinetic';
  initAnimations();
</script>
```

- [ ] **Step 4: Verify animations work**

Run: `npm run dev`
Open `http://localhost:4321`. Expected:
- Hero name letters stagger in on load
- Green dot blinks after name loads
- Scroll down — project items fade in with stagger
- On desktop, green circle cursor follows mouse in hero area
- With `prefers-reduced-motion` enabled (DevTools > Rendering), no animations

Stop server.

- [ ] **Step 5: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "feat: add kinetic typography, scroll reveal, and hero cursor"
```

---

### Task 10: RSS feed

**Files:**
- Create: `src/pages/rss.xml.js`

- [ ] **Step 1: Create src/pages/rss.xml.js**

```javascript
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE } from '../consts';

export async function GET(context) {
  const posts = await getCollection('writing', ({ data }) => !data.draft);
  const sorted = posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site,
    items: sorted.map(post => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description || '',
      link: `/writing/${post.slug}/`,
      categories: [post.data.category, ...post.data.tags],
    })),
    customData: `<language>es-es</language>`,
  });
}
```

- [ ] **Step 2: Verify RSS builds**

Run: `npm run dev`
Open `http://localhost:4321/rss.xml`. Expected: valid RSS XML with 4 posts. Stop server.

- [ ] **Step 3: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "feat: add RSS feed"
```

---

### Task 11: Favicon and meta details

**Files:**
- Create: `public/favicon.svg`
- Create: `public/robots.txt`

- [ ] **Step 1: Create public/favicon.svg**

A minimal favicon with the green dot — "JCG" aesthetic:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" fill="#FAFAF7"/>
  <text x="50" y="62" font-family="monospace" font-size="42" font-weight="700" text-anchor="middle" fill="#111111">J</text>
  <circle cx="75" cy="30" r="8" fill="#16A34A"/>
</svg>
```

- [ ] **Step 2: Create public/robots.txt**

```
User-agent: *
Allow: /

Sitemap: https://josecarlos.me/sitemap-index.xml
```

- [ ] **Step 3: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "feat: add favicon and robots.txt"
```

---

### Task 12: About section on home

**Files:**
- Modify: `src/pages/index.astro`
- Create: `src/components/About.astro`

- [ ] **Step 1: Create src/components/About.astro**

```astro
---
import { SITE } from '../consts';
---

<section id="about" class="section about-section">
  <div class="container about-grid">
    <div class="about-left">
      <span class="meta-label accent">About</span>
    </div>
    <div class="about-right">
      <p class="about-text serif">
        Soy matemático de formación. Desde los 9 años programando, desde los 6 rompiendo ordenadores. Pasé por seguridad informática, desarrollo web, infraestructura, y ahora construyo herramientas de IA en Rust.
      </p>
      <p class="about-text serif">
        Cofundé <span class="accent">Valendra</span> para hacer la IA accesible. Creé <span class="accent">QDivZero</span> para desplegar modelos sin pelear con infraestructura. Y <span class="accent">Averroes</span>, un workspace de IA local-first en Rust. También contribuyo a <span class="accent">vLLM</span> y hago el podcast <em>Más Humanos</em> con Fredi Fernández.
      </p>
      <p class="about-text serif">
        Vivo en Jerez de la Frontera. Construyo en abierto.
      </p>
    </div>
  </div>
</section>

<style>
.about-grid {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 40px;
}

.about-text {
  font-size: clamp(18px, 3vw, 24px);
  line-height: 1.5;
  margin-bottom: 1.2em;
  color: var(--text);
}

@media (max-width: 768px) {
  .about-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}
</style>
```

- [ ] **Step 2: Update src/pages/index.astro to include About**

```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
import ProjectList from '../components/ProjectList.astro';
import WritingList from '../components/WritingList.astro';
import About from '../components/About.astro';
import { getCollection } from 'astro:content';

const posts = await getCollection('writing', ({ data }) => !data.draft);
const count = posts.length;
---

<Base>
  <Hero />
  <ProjectList />
  <section class="section">
    <div class="container">
      <div class="section-header">
        <span class="meta-label accent">Writing</span>
        <h2 class="display section-heading">Latest writing<span class="accent">.</span></h2>
      </div>
      <WritingList limit={3} />
      <a href="/writing" class="see-all meta-label">All writing →</a>
    </div>
  </section>
  <About />
</Base>

<style>
.section-header {
  padding-bottom: 24px;
  border-bottom: 1px solid var(--text);
  margin-bottom: 32px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-heading {
  font-size: clamp(28px, 6vw, 48px);
  font-weight: 700;
  letter-spacing: -0.04em;
}

.see-all {
  display: inline-block;
  margin-top: 32px;
  font-size: 12px;
  border-top: 1px solid var(--text);
  padding-top: 12px;
  transition: color 0.2s ease;
}

.see-all:hover {
  color: var(--accent);
}
</style>
```

- [ ] **Step 3: Verify about section renders**

Run: `npm run dev`
Open `http://localhost:4321`, scroll to bottom. Expected: About section with asymmetric layout, bio text. Stop server.

- [ ] **Step 4: Commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "feat: add about section"
```

---

### Task 13: Build verification and Netlify check

**Files:**
- None (verification only)

- [ ] **Step 1: Run production build**

Run: `npm run build`
Expected: `dist/` created with HTML files, no errors.

- [ ] **Step 2: Verify build output**

Run: `ls dist/`
Expected: `index.html`, `writing/`, `rss.xml`, `sitemap-index.xml`, `robots.txt`, `favicon.svg`, `img/`, `fonts/`

- [ ] **Step 3: Preview production build**

Run: `npm run preview`
Open `http://localhost:4321`. Expected: full site works — home with all sections, writing page, post pages, RSS. Stop server.

- [ ] **Step 4: Check all pages exist in build**

Run: `find dist -name "*.html" | sort`
Expected:
```
dist/index.html
dist/writing/index.html
dist/writing/aprendiendo-matematicas-tungsteno-1/index.html
dist/writing/ia-1-introduccion/index.html
dist/writing/mi-nueva-infraestructura/index.html
dist/writing/varnish-mostrar-la-cache-cuando-se-caiga-el-backend/index.html
```

- [ ] **Step 5: Verify netlify.toml is correct**

Read `netlify.toml` and confirm:
- `command = "npm run build"`
- `publish = "dist"`
- `NODE_VERSION = "20"`

- [ ] **Step 6: Clean up Hugo backup**

```bash
cd /Users/jose/code/josecarlosme/blog
rm -rf .hugo-backup
```

- [ ] **Step 7: Final commit**

```bash
cd /Users/jose/code/josecarlosme/blog
git add -A
git commit -m "chore: clean up Hugo backup, verify build"
```

- [ ] **Step 8: Push to GitHub**

```bash
cd /Users/jose/code/josecarlosme/blog
git push origin main
```

Netlify will auto-deploy from `main`. Verify at `josecarlos.me` once deploy completes.