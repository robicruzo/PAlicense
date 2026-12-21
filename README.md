# PA permit trainer

A learning and testing site for the Pennsylvania driver's knowledge test. It has no build step and no dependencies.

Live site: https://robicruzo.github.io/PAlicense/

Open `site/index.html` in a browser, or run:

    python3 -m http.server 4178 --directory site

then go to http://localhost:4178.

| File | What it holds |
| --- | --- |
| `site/js/lessons.js` | 10 topics, 50 Socratic dialogues |
| `site/js/bank.js` | 228 test questions and 92 signs |
| `site/js/engine.js` | Levels, spaced review, test selection |
| `site/js/diagrams.js` | Drawn signals, lanes, hand signals |
| `site/js/app.js` | Pages and interaction |
| `site/img/signs/` | Sign faces cut from PUB 95 |

To add a question, put a new row at the end of its group in `bank.js`. The first option is always the correct one; the site shuffles them. Question ids come from row order, so do not insert rows in the middle.

Progress is stored in the browser. Use the Progress page to copy it to another device.

To rebuild the one-file version (`pa-permit-trainer.html`), run `python3 make_single.py`.

Every push to `main` that changes `site/` updates the live site through `.github/workflows/pages.yml`.
