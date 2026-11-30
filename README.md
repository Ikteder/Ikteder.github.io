# Ikteder Akhand Udoy | Portfolio

Research, engineering, and teaching portfolio at <https://ikteder.github.io/>.
Designed for recruiters, hiring teams, and academic collaborators. PhD Student in Computing since 2023, alongside Graduate Research Assistant and Teaching Assistant roles. PhD expected December 2027.

## Experience

- White-led editorial layout with soft red, green, and blue accents, personal IAU monogram, original SVG project diagrams, and a subtly colored Three.js sculpture.
- Full-name introduction with portrait, current roles and dates, early experience and capabilities, and direct hiring links.
- Three sculpture arrangements in a visible study immediately before Background & Capabilities, loaded near the viewport, with pause/reduced-motion support and offscreen suspension.
- Six featured projects with actual project names, visible evidence, explicit code links, accessible project briefs, and filters.
- A searchable collection of 21 additional public projects.
- An interactive signed power-of-two rounding sketch, explicitly labeled as an illustration.
- Six research outputs visible by default, with peer-reviewed, preprint, and under-review status preserved.
- Research and teaching background, printable CV, and a downloadable one-page résumé.

## Run locally

Serve the repository root, for example:

```sh
python -m http.server 4173
```

Open <http://localhost:4173>. No installation or build is required to serve the checked-in site.
GitHub Pages publishes `master` from the repository root. There is no separate hosting service.

## Edit

Content lives in `index.html`; layout in `styles.css`; page interactions in `script.js`.
The newer grey-suit portrait (`assets/portrait.jpg`), variable fonts, and runtime graphics are self-hosted. The older `portrait1.jpg` is retained only as an unused historical asset. Visitors require no CDN connections.

After editing `assets/scene.js`, rebuild the checked-in scene bundle:

```sh
npm ci
npm run build
```

The dependency versions are pinned in `package-lock.json`. Third-party notices are in `THIRD_PARTY_NOTICES.md`.
To regenerate the résumé, install Python `reportlab`, then run `python tools/build_resume.py`.

## Content rules

- Keep publication and submission status explicit. SPARQ is submitted and under review, not accepted.
- Link public repositories and describe their documented scope; do not imply production adoption or general benchmark wins.
- Project illustrations are concept diagrams. The browser quantization sketch is not an inference benchmark.
- Keep the expected PhD completion date and role interests current across the site, CV, and résumé.
- The older interactive ML demo remains discoverable at <https://ikteder.github.io/portfolio-showcase/>.

## Validation

The November 2026 redesign was browser-checked at 320, 390, 768, 1024, and 1440 CSS pixels;
tested for filtering, search, modal focus return, keyboard dismissal, scene modes, email copying, and quantization edge cases;
and checked with axe for WCAG A/AA violations on desktop and mobile. Static/no-JavaScript and unavailable-WebGL fallbacks were exercised.
This is automated and visual QA, not a claim of a complete accessibility audit.
