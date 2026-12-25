# Harsha Raj Kumar — Software Engineering Portfolio

[Portfolio](https://harsharajkumar.vercel.app/) built with Vite, native canvas and React project walkthroughs.

## Page structure

- The home page lives in `index.html`. The animated network in `src/portfolio/globe.js` illustrates CDN caching, request routing and leader failover. It is a simulation.
- `src/portfolio/navigation.js` controls the project showcase, section navigation and research feedback links. Use `#work/lsm-tree`, `#work/powercut`, `#work/codegraph`, `#work/proofdesk` or `#work/pulsestream` to share a selection.
- `src/portfolio/graph.js` and `pytorch.js` render the package and contribution views. The home page uses `src/portfolio/portfolio.css`.
- `design.html` loads the React walkthroughs from `src/design.jsx` and `src/projects.js`. Powercut uses an inline replay of six recorded crash tests.
- Notes and the original résumé remain at their existing paths in `public/`.

Architecture data lives in `src/notebook/systems.js`. Excerpts and their provenance live in `src/notebook/excerpts.json`; update them only from an exact repository commit and preserve license notices. Walkthroughs and demos load lazily. Styles load through a native HTML stylesheet entry (`src/styles.css`) so returning from standalone writing pages restores the complete palette and gallery layout. The CodeGraph browser engine is vendored under `src/demos/codegraph/` with its MIT license.

No Kafka broker, database, collaborative backend, or RAG service runs inside the portfolio. Diagrams and traces are simplified explanations of separate projects. Local benchmarks are not production capacity claims.

## Verification

Run `node --test src/assetRecovery.test.js` for stale-asset recovery regressions; deployment runs these checks before the build. An old tab referencing a replaced lazy-loaded asset refreshes once to the latest page, preserving the current route. Persistent failures show a reload action instead of a blank screen.

Check the five project selections, the four walkthroughs, globe routing, keyboard focus, reduced motion, article links and browser history at desktop and mobile widths.

## Development

```sh
npm ci
npm run dev       # dev server
npm run build     # production build in dist/
npm run preview   # serve the build on :4173
npm run lint
```

## Deployment

The primary URL and sharing metadata point to Vercel. The existing GitHub Pages workflow also publishes on pushes to main. A local commit does not deploy the site.
