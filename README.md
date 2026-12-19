# Harsha Raj Kumar — Software Engineering Portfolio

Single-page React portfolio built with Vite and framer-motion.

Live site: https://hashadev.duckdns.org/

## What's on the page

A light architecture notebook focused on software engineering, system behavior, and evidence.

- **Portfolio search** opens from the sidebar or with Cmd+K / Ctrl+K. It ranks project titles and technologies, searches experience and contributions, and includes the full text of all writing pages. Featured project results open their project window; other results reveal the matching section or open the article. Writing search content is derived automatically by the Vite plugin, with no search service or runtime API calls.
- **Persistent profile links** keep GitHub, LinkedIn, Medium, and the résumé available in a desktop sidebar and a mobile bottom dock, including on standalone writing pages. Contact links use `harsharajkumar273@gmail.com`.
- **Currently** sits directly before contact and features the small-model voting/bug-localization study and the AI-generated transfer-code failure study, followed by Proofdesk maintenance and a short invitation to share research feedback. Employer project details are kept out of this section. Research plans expand on demand, and status text distinguishes harness validation from model results. Its entries are searchable and link to the corresponding project or role. Edit `currentWork` in `src/App.jsx` when the focus changes.
- **Viewport-wide reading progress** follows the measured header height independently of sidebar spacing. The contact section highlights availability, email, résumé, and LinkedIn.
- **Mobile navigation** uses a compact Sections menu with Escape dismissal, preserving screen space above the persistent profile dock.
- **Hero** foregrounds Harsha’s software engineering focus and three merged PyTorch fixes, and introduces Harsha and illustrates PulseStream's broker-acknowledgement and durable-write boundaries.
- **Four compact project cards**, ordered LSM-Tree, CodeGraph, Proofdesk, and PulseStream, use distinct architecture sketches: a log-structured write path, a dependency fan-out, split browser/server rendering, and a queue pipeline. CACR, Releasegate, and Satya sit under More projects. One System design & demo button opens each project; separately labeled external buttons open its app, explorer, documentation, or source. Extra project resources appear in Overview. Releasegate is labeled private rather than exposing a repository link that returns 404 to visitors. Desktop shows a grid; phones use a swipeable row with Previous/Next controls.
- **Project windows** open with an Overview of contribution, tradeoff, verification, and limits. Overview, Architecture, Try it, and Code tabs stay visible while scrolling. Component and trace explanations share one panel. Full app screenshots are expandable inside Overview. Existing demo state survives tab switches; Escape restores focus to the originating card.
- **Demos** include the existing browser-state ingestion model, XML preview, and real vendored CodeGraph traversal. LSM-Tree adds a fixed range-scan walkthrough showing how newer values and tombstones shadow older entries.
- **Selected source excerpts** for PulseStream and CodeGraph include recorded commit hashes, paths, and line links. They were verified against local Git objects; excerpt text is bundled, so no runtime GitHub requests are needed. CACR and Proofdesk retain repository links because implementation excerpts could not be verified during this revision.
- **More work**, **experience**, **upstream contributions**, **education**, **writing**, and **contact** follow the same notebook style. Existing evidence and qualifications remain intact.

Architecture data lives in `src/notebook/systems.js`. Excerpts and their provenance live in `src/notebook/excerpts.json`; update them only from an exact repository commit and preserve license notices. Walkthroughs and demos load lazily. Styles load through a native HTML stylesheet entry (`src/styles.css`) so returning from standalone writing pages restores the complete palette and gallery layout. The CodeGraph browser engine is vendored under `src/demos/codegraph/` with its MIT license.

No Kafka broker, database, collaborative backend, or RAG service runs inside the portfolio. Diagrams and traces are simplified explanations of separate projects. Local benchmarks are not production capacity claims.

## Verification

Run `node --test src/search/search.test.js src/assetRecovery.test.js` for search-ranking and stale-asset recovery regressions; deployment runs these checks before the build. An old tab referencing a replaced lazy-loaded asset refreshes once to the latest page, preserving the current route. Persistent failures show a reload action instead of a blank screen.

Run the production build, then check desktop and phone layouts. Confirm mobile gallery controls, node selection, trace boundaries, arrow-key tab navigation, persistent project tabs, demo state preservation, Escape/focus restoration, screenshot expansion, and source links. Navigate to a writing page and back without refreshing to check stylesheet restoration. Check that the page has no horizontal overflow; long source lines scroll within their code blocks. Reduced-motion preferences disable entrance and count-up animations.

## Development

```sh
npm ci
npm run dev       # dev server
npm run build     # production build in dist/
npm run preview   # serve the build on :4173
npm run lint
```

Page content lives in `src/App.jsx`; shared styles are in `src/index.css`, with notebook components and styles under `src/notebook/`. Static assets, writing pages, and PDFs are in `public/`.

## Deployment

A GitHub Actions workflow builds pushes to `main` and publishes `dist/` to GitHub Pages with the custom domain configured in `public/CNAME`. The résumé download is `public/Harsha-Raj-Kumar-Resume.pdf`.

Repository: https://github.com/harsharajkumar-273/Portfolio
