# Aurora Stays — Luxury Villa React Demo

A responsive React + Vite hotel/villa website concept featuring a premium tribal-inspired geometric loading screen with a gold rotating medallion, the supplied customized GLB villa loaded directly with Three.js, a full-width immersive villa hero with corner landscaping, top-overlay typography, a drag-to-rotate 3D model, hotel search controls, property cards and a scroll-revealed architectural illustration.

## Requirements

- Node.js 18.0 or later
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Project files

- `public/models/aurora-signature-villa.glb` — customized model based on the supplied cantilever villa.
- `public/images/aurora-villa-preview.png` — fallback image while the interactive model loads.
- `src/components/VillaViewer.jsx` — Three.js GLB loader, studio lighting, shadows and drag/auto rotation controls.
- `src/App.jsx` — loader, homepage, search controls, property cards and scroll-reveal floor illustration.
- `src/styles.css` — responsive luxury styling.

## Notes

- The villa is loaded as a real GLB model in the browser, not as a looping GIF.
- Property photos are remote Unsplash image URLs and therefore require an internet connection.
- Search, save and enquiry controls are demo interactions. Connect the client's real booking engine, availability API, forms and payment provider before production use.
- The animated floor illustration is a visual concept, not an architectural or measured floor plan.
- Confirm the villa asset's usage rights before deploying on a commercial client website.


## Troubleshooting a blank page

1. Open a terminal in this project folder and run `npm install` again.
2. Start Vite with `npm run dev` and open the exact Local URL printed in the terminal.
3. If WebGL is disabled or the graphics driver cannot create a WebGL context, the site now falls back to the villa preview image and still displays the rest of the page.
4. If the page is still blank, open browser Developer Tools with `F12`, select **Console**, and copy the first red error. That error identifies the remaining issue.


## Troubleshooting: blank white page

If the browser console reports `ReferenceError: React is not defined`, make sure you are using this updated package. The JSX components explicitly import React for Vite's classic JSX transform.

After replacing the old project folder with this one, run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). Do not open `index.html` directly with a `file://` URL.

If a `file://` security warning remains after the React error is gone, refresh the console and share the new message; it may be a separate browser or extension warning.


## Loader design

The opening loader uses an original abstract geometric motif with rotating rings, angular diamond patterns and the Aurora monogram. It is a general decorative pattern inspired by geometric textile ornament; it does not reproduce a specific community's sacred or ceremonial symbols. The animation respects the browser's reduced-motion preference.

## Luxury light theme and cinematic loader

- The interface uses a warm ivory, limestone, champagne-gold and muted-olive palette.
- The full-screen loader includes an original geometric medallion and a muted, looping MP4 turntable video made from the supplied villa's 3D render.
- The loader video is stored locally at `public/videos/aurora-luxury-loader.mp4`; it does not rely on a third-party video URL.
- The reduced-motion preference disables the loader video and decorative rotations.
- The Three.js scene uses a brighter studio-light setup and a warm stone ground plane to complement the light visual theme.
