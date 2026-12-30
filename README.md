# Ahmed Ismail — Portfolio

React (Vite) portfolio in English and Arabic, deployed on Vercel: https://ahmedismail.vercel.app

## Addresses

- English: `/en`, project pages `/en/work/<slug>`
- Arabic (right to left): `/ar`, project pages `/ar/work/<slug>`
- Old addresses (`/`, `/work/<slug>`, `/#contact`) redirect to the remembered language, else the browser language, else English.

## Develop

```bash
npm install
npm run dev
```

Site: http://127.0.0.1:5173 (`npm run dev:full` also starts the optional Express API on :3001).

## Content

Edit `data/profile.json` and `data/projects.json`; `npm run dev` and `npm run build` copy them into `client/src/data/`.

- Each entry is English, with its Arabic text under `ar`. Interface text for both languages is in `client/src/i18n.js`.
- Project order in the file is the order on the page. `featured: true` gives a large card and needs `result` (one line, also in `ar`).
- `cover` is the card image in `client/public/projects/covers/` (WebP, about 900px wide, 1400px for featured).
- The WhatsApp buttons use `links.whatsapp` and disappear if it is empty.

## Production

```bash
npm run build
```

The build also writes `dist/ar.html` (Arabic title and description for link previews), served for `/ar` by `client/vercel.json`. The contact form needs `VITE_WEB3FORMS_ACCESS_KEY`.
