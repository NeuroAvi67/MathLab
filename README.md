# Mathematics Lab

An interactive NCERT/CBSE Class 1–8 mathematics learning and exploration laboratory built with React, TypeScript, Vite, Tailwind CSS, KaTeX, and Recharts. Designed so students can **see, manipulate, experiment with, and understand why** every mathematical formula works.

## Core Modules

1. **Dashboard** — Class 1–8 selector, Mathematical Search Engine, Daily Challenge, XP/Accuracy metrics, and Weak Concept Identification.
2. **Explore Mathematics** — All 7 NCERT/CBSE curriculum pillars (Number System, Algebra, Geometry, Triangles, Mensuration, Data & Probability, Commercial Math) with interactive mini-labs and 3-level (**Simple / Visual / Deep**) solution explainers.
3. **Algebra Lab** — Interactive Algebra Tiles (`2x + 3x + 4`), Balance Scale Equation Solver (`2(x + 3) = 14`, variables on both sides), Distributive Area Model, and Substitution Patterns.
4. **Geometry Lab** — Draggable Rays & Angles protractor, Parallel Lines & Transversals, Polygons, Circles, and Mirror Symmetry.
5. **Triangle Explorer** — Live draggable triangle vertices with instant classification, Triangle Inequality verification, Exterior Angle toggle, Pythagorean visual squares, and an interactive **180° Parallel-Line Proof Slider**.
6. **Graphing & Data Lab** — Coordinate function plotter (`y = 2x + 1`, parabolas, absolute value), editable Bar/Line/Pie/Pictograph charts with live Mean/Median/Mode, and a Marble Jar Probability Simulator.
7. **Mensuration Lab** — Dynamic 2D & 3D shapes (Rectangle, Square, Triangle, Circle sector rearrangement, Cube, Cuboid, Cylinder) with live dimension sliders.
8. **Shortcut Lab** — Mental math tricks paired with algebraic proofs, usage conditions, limitations (*when NOT to use*), and practice challenges.
9. **Practice Arena & Mistake Detection Engine** — Deterministic step-by-step evaluator that diagnoses *why* an answer is wrong (distributive omission, combining unlike terms, sign flips, BODMAS, fraction denominators, missing `½` in triangles, unit mismatches) and prompts for working when steps are ambiguous.
10. **Progress Dashboard** — Persistent `localStorage` tracking of XP, streaks, topic accuracy charts, detected mistake patterns, and achievements.

## Local Development

```bash
npm install
npm run dev
```

Run deterministic math engine unit tests:

```bash
npx tsx --test src/math/mathEngines.test.ts
```

## GitHub Pages Deployment

This project is pre-configured for zero-config static hosting on GitHub Pages:

- `vite.config.ts` sets `base: './'` for relative asset resolution under any repository subpath (`https://<user>.github.io/<repo>/`).
- `src/App.tsx` uses hash-based routing (`#/triangle-explorer`, `#/algebra-lab`, etc.) so browser refreshes never 404 on static hosts.
- `.github/workflows/deploy.yml` automatically runs unit tests, builds `dist/`, and deploys to GitHub Pages on every push to `main`.

### Setup Steps on GitHub

1. Push this repository to GitHub (`main` branch).
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Your Mathematics Lab will build and publish automatically.
