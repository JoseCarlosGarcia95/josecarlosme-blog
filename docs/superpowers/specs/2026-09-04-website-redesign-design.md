# josecarlos.me redesign — Design Spec

**Date:** 2026-09-04
**Status:** Approved (visual direction, typography, color, layout, projects)
**Repo:** `git@github.com:JoseCarlosGarcia95/josecarlosme-blog.git`
**Domain:** `josecarlos.me` (Netlify, sin cambios de configuración)

## Context

José Carlos García Ortega — matemático, cofundador de Valendra Tech, creador de QDivZero y Averroes, contributor a vLLM-omni, podcaster en "Más Humanos". Basado en Jerez de la Frontera.

El blog actual (`josecarlos.me`) usa Hugo 0.83.1 con el tema genérico `hugo-theme-stack`. Tiene 4 posts (2020-2021) sobre infraestructura, IA y matemáticas. La web no refleja quién es José Carlos hoy ni su trabajo en AI/Rust.

**Objetivo:** Renovar completamente la web desde cero. Mucho efecto wow. No genérica. Que siga funcionando en Netlify con el mismo dominio y repo.

## Decisions (approved via visual companion)

| Decisión | Elección |
|---|---|
| Dirección visual | Editorial Brutalista |
| Tipografía | Space Grotesk (display) + Instrument Serif (texto) |
| Acento de color | Verde señal `#16A34A` |
| Hero / home | Split asimétrico 60/40 |
| Tech stack | Astro (static-first) |
| Secciones | Single-page home + `/writing` |
| Blog existente | Migrar 4 posts a `/writing` |
| Catálogo proyectos | Lista editorial |

## Arquitectura técnica

### Stack

- **Framework:** Astro (static site generation)
- **Animaciones:** CSS-first + Intersection Observer (vanilla JS, sin librerías)
- **Syntax highlighting:** Shiki (incluido en Astro)
- **Fuentes:** Self-hosted via Fontsource (Space Grotesk + Instrument Serif)
- **Build target:** Static HTML/CSS/JS → Netlify

### Estructura del repo

Reemplaza por completo el Hugo actual. El repo queda:

```
josecarlosme-blog/
├── src/
│   ├── layouts/
│   │   └── Base.astro
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Hero.astro
│   │   ├── ProjectList.astro
│   │   ├── WritingList.astro
│   │   └── Footer.astro
│   ├── pages/
│   │   ├── index.astro
│   │   ├── writing/
│   │   │   ├── index.astro
│   │   │   └── [...slug].astro
│   │   └── rss.xml.js
│   ├── content/
│   │   └── writing/
│   │       ├── ia-1-introduccion.md
│   │       ├── mi-nueva-infraestructura.md
│   │       ├── varnish-mostrar-la-cache-cuando-se-caiga-el-backend.md
│   │       └── aprendiendo-matematicas-tungsteno-1.md
│   ├── styles/
│   │   └── global.css
│   └── consts.ts
├── public/
│   ├── fonts/
│   └── img/
│       └── posts/
├── netlify.toml
├── astro.config.mjs
├── package.json
└── README.md
```

### Netlify

`netlify.toml` actualizado:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "20"
```

Mismo dominio `josecarlos.me`, mismo repo, mismo deploy automático. Sin cambios en la configuración de Netlify.

## Sistema visual

### Paleta

| Token | Valor | Uso |
|---|---|---|
| `--base` | `#FAFAF7` | Fondo |
| `--text` | `#111111` | Texto principal |
| `--accent` | `#16A34A` | Acento, links, status, tags live |
| `--text-secondary` | `#666666` | Texto secundario |
| `--text-meta` | `#999999` | Fechas, meta |
| `--border` | `#DDDDDD` | Separadores finos |
| `--border-strong` | `#111111` | Separadores gruesos |

### Tipografía

- **Display:** Space Grotesk — pesos 400, 600, 700. Títulos, nombres, nav, tags.
- **Texto:** Instrument Serif — peso 400 + italic. Descripciones, bios, cuerpo de posts.
- **Mono:** Sistema (heredada del SO). Solo en code blocks de posts.

### Escala tipográfica

| Elemento | Mobile | Desktop |
|---|---|---|
| Hero nombre | 48px | 80px |
| Sección títulos | 28px | 42px |
| Proyecto nombre | 22px | 26px |
| Body texto | 16px | 18px |
| Meta / tags | 9-11px uppercase | 9-11px uppercase |

Letter-spacing: display `-0.03em` a `-0.04em`, meta/tags `0.15em` a `0.3em`.

### Layout

- Grid 12 columnas, max-width 1200px, padding 24px
- Split asimétrico: 60/40 desktop, stack mobile
- Separadores: `1px solid #DDD` o `1px solid #111`
- Asimetría intencional: secciones alternan alineación

## Efectos wow

Todos CSS-first o vanilla JS. Sin librerías. Máximo ~5KB de JS total.

1. **Kinetic typography al load:** Letras del hero entran con stagger (`animation-delay` incremental), fade + translateY
2. **Punto verde parpadeante:** `@keyframes blink` en el punto del logo y status indicators
3. **Hover de proyectos:** Subrayado verde `width: 0 → 100%` de izquierda a derecha, nombre desliza 4px a la derecha
4. **Reveal on scroll:** Intersection Observer añade `.visible` → `opacity: 0→1, translateY: 20px→0` con stagger
5. **Marquee CSS** (si se usa): `@keyframes scroll` infinito
6. **Cursor personalizado en hero:** Círculo verde sigue el mouse (desktop only, `@media (hover: hover)`)

### Accesibilidad

- `prefers-reduced-motion`: desactiva todas las animaciones
- Contraste AA mínimo
- Focus visible con outline verde
- HTML semántico: `header`, `main`, `section`, `article`, `footer`

## Páginas y contenido

### Home (`/`)

Single-page con secciones:

**1. Hero — split asimétrico 60/40**
- Header fijo: `JCG / 2026` izquierda, nav `Work · Writing · About` derecha
- Izquierda: `№ 001 / Now` en verde, nombre "JOSÉ CARLOS García.", bio serif italic
- Derecha: `Latest` — 2 posts recientes con fecha verde, link "See all writing →"
- Footer del hero: `Jerez, ES · ● Available · 2026`

**2. Selected Work — lista editorial**
- Título: `SELECTED WORK / 2020—2026` en verde uppercase
- 5 proyectos en lista vertical:
  - QDivZero (2026) — Marketplace de IA. Paga por capacidad, no por token. Tags: Rust, AI Infra, Live
  - Averroes (2026) — Workspace de IA local-first en Rust y GPUI. Tags: Rust, GPUI, OSS
  - Valendra (2025) — Infraestructura de IA accesible. Tags: AI, Startup
  - vLLM-Omni (2026) — Full-duplex voice serving para Qwen3-Omni. Tags: Python, OSS, AI
  - idevicerestore-gui (2018) — Restore tu iDevice sin iTunes. Tags: C#, OSS
- Cada proyecto: nombre grande + año, descripción serif italic, tags, link externo
- Hover: subrayado verde animado, desplazamiento 4px

**3. Writing — preview**
- Título: `WRITING` + contador
- 3 posts recientes en lista compacta
- Link "All writing →" a `/writing`

**4. Footer**
- Email de contacto
- Socials: GitHub, LinkedIn, X/Twitter, podcast "Más Humanos" (Spotify)
- `© 2026 José Carlos García · Built with Astro`
- Status verde parpadeante: `● Available`

### Writing (`/writing`)

- Mismo header/footer
- Título: `WRITING / № 001—004`
- Lista editorial de 4 posts con fecha, categoría, excerpt
- Sin sidebar, sin páginas de categorías/tags separadas (YAGNI para 4 posts)

### Post individual (`/writing/[slug]`)

- Layout lectura centrado, max-width 680px
- Título grande, fecha + categoría en verde
- Cuerpo Instrument Serif 18px, line-height 1.7
- Code blocks con Shiki
- Imágenes migradas con paths actualizados
- Navegación prev/next al pie

### RSS (`/rss.xml`)

- Feed con los posts de writing
- Mismo formato que el feed actual para preservar suscriptores

## Migración de contenido

- 4 posts de `content/post/` → `src/content/writing/` como `.md`
- Frontmatter Hugo (`+++ toml +++`) → YAML (`---`)
- Campos: `title`, `date`, `category`, `tags`, `image`, `description`
- Imágenes de cada post → `public/img/posts/[slug]/`
- Paths de imágenes en markdown actualizados
- Página "Sobre mi" de Hugo → se integra como bio en la home (no página aparte)

## Out of scope

- Sin CMS, sin buscador, sin comentarios (YAGNI)
- Sin dark mode (el brutalista es light por diseño)
- Sin i18n (el contenido es español; YAGNI)
- Sin páginas de categorías/tags separadas
- Sin analytics (se puede añadir después si se pide)