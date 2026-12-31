# thebaring.com

Website for The B.A.R.I.N.G. (Business Advisory for Regional Infrastructure & New Growth).

Plain HTML, CSS and JavaScript with no build step. GitHub Pages serves the `main` branch, so every push goes live in about a minute.

- `index.html`: all page copy
- `assets/site.css`, `assets/site.js`: styling, compass and enquiry form
- `tools/build-map.mjs`: regenerates the compass map if the list of markets changes

Preview locally: `python3 -m http.server`, then open http://localhost:8000

Fonts: Marcellus and Hanken Grotesk (SIL Open Font License). Map data: Natural Earth (public domain).
