# Scroll 3D landing

A dark, scroll-driven personal landing page where a faceted 3D crystal moves, scales and changes colour as you scroll through the story.

![Screenshot](docs/screenshot.png)

## What it does

- Renders a metallic faceted crystal with a wireframe shell, inner glow and a particle field in Three.js on a fixed full-screen canvas.
- Moves the crystal and camera through three scroll beats (hero, capabilities, selected work, contact) with a scrubbed GSAP ScrollTrigger timeline, shifting its colour from gold to steel blue to warm gold and back.
- Reveals each section's text as it enters the viewport and shows a scroll progress bar.
- Adds subtle pointer parallax on top of the scroll animation, plus a short loader.
- Shows text without reveal animations when `prefers-reduced-motion` is set, and adapts the layout for phones.

## Built with

- Three.js 0.160 (ES modules through an import map)
- GSAP 3.12 with ScrollTrigger
- Plain HTML and CSS, no build step
- Syne and Inter from Google Fonts

## Getting started

It is a static site with no dependencies to install and no environment variables.

```bash
python3 -m http.server 8123
```

Then open http://localhost:8123. Any static host works for deployment (Netlify, Cloudflare Pages, GitHub Pages, S3 and so on).

## How it works

- `index.html` holds the markup, the import map for Three.js and the GSAP scripts.
- `styles.css` holds the dark theme, layout and reveal animations.
- `main.js` builds the scene, then a `master` GSAP timeline scrubbed by scroll drives the crystal's position, scale, rotation and colour between three beats. A render loop adds the pointer parallax and slow idle rotation.

To restyle it, change `COLOR_GOLD`, `COLOR_STEEL` and `COLOR_WARM` near the top of `main.js` and `--accent` in `styles.css`. All copy is plain HTML in `index.html`.

## License

MIT
