# Mathematics Lab 2.0 — DAV & NCERT Interactive Learning Ecosystem

An interactive **DAV + NCERT** Class 1–8 mathematics learning, solution, and examination platform built with React, TypeScript, Vite, Tailwind CSS, KaTeX, and Recharts. Designed so students can **see, manipulate, experiment with, and understand why** every mathematical rule works.

## Core Modules

1. **Dashboard** — Class 1–8 selector, Mathematical & Textbook Search Engine, Daily Challenge, XP/Accuracy metrics, and Weak Concept Identification.
2. **Learn Mathematics** — 7 learning modes (*Manipulation*, *What-If Lab*, *Visual Proof*, *Challenge*, *Mistake Simulation*, *Real-World*, *Compare Methods*).
3. **DAV & NCERT Textbooks (Classes 1–8)** — Complete edition-organized chapter structure, 10-part solutions, Full-Marks exam presentation with suggested marking schemes, **ASK Tutor (Understand Any Step)** with 6 explanation modes and interactive visuals, step-wise working mistake analyzer, related practice, persistent bookmarks/notes, and local PDF/image uploads.
4. **Interactive Labs** — Algebra Lab, Geometry Lab, Triangle Explorer (`180°` parallel-line slider & Pythagoras), Graphing & Data Lab, and Mensuration Lab.
5. **Examination Questions & Examination Centre** — 14 CBSE/DAV question formats, 7 preset timed exam modes, 4-state question palette, and post-exam weakness insights.
6. **Practice Arena, Shortcut Lab & My Performance** — Randomized practice, mental math proofs (*when to use / when NOT to use*), and persistent `localStorage` mastery analytics.

## Local Development

```bash
npm install
npm run dev
```

Run typecheck and deterministic math engine unit tests:

```bash
npm run lint
npx tsx --test src/math/mathEngines.test.ts src/math/examEngines.test.ts src/math/solutionVerifier.test.ts
```

## GitHub Pages Deployment (`NeuroAvi67/MathLab`)

This repository is pre-configured for automated static deployment to **`https://neuroavi67.github.io/MathLab/`**:

- `vite.config.ts` sets `base: './'` for relative asset paths under `/MathLab/`.
- `src/App.tsx` uses hash-based routing (`#/ncert-textbooks`, `#/dav-textbooks`, `#/exam-centre`, etc.) so refreshes never 404.
- `.github/workflows/deploy.yml` runs typecheck, all unit tests, and `npm run build`, then publishes `./dist` via GitHub Actions.

### Push & Publish Steps

```bash
git init
git add .
git commit -m "Deploy Mathematics Lab 2.0"
git branch -M main
git remote add origin https://github.com/NeuroAvi67/MathLab.git
git push -u origin main
```

Then in GitHub:

1. Open **`https://github.com/NeuroAvi67/MathLab/settings/pages`**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Wait for the **Deploy Mathematics Lab 2.0 to GitHub Pages** workflow to finish, then visit **`https://neuroavi67.github.io/MathLab/`**.

## Optional Server-Side Gemini AI Tutor (`POST /api/tutor/ask`)

- On static GitHub Pages, the **ASK Tutor** uses the built-in deterministic step engine, 6 explanation modes, and interactive SVG visuals directly in the browser with no API key required.
- For live conversational Gemini follow-ups via `server.ts`, host the Node.js server (`npm run build && npm start`) on a backend platform (such as Google Cloud Run or AI Studio) and set `GEMINI_API_KEY` strictly in your **server environment Secrets** — never commit API keys to GitHub or expose them in client code.
