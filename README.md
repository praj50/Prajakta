# Prajakta Kulkarni | 3D WordPress Developer Portfolio

React + Vite + Three.js (React Three Fiber) + GSAP + Framer Motion. No backend, no paid services.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in /dist
npm run preview    # test the production build
```

## Publish free on GitHub Pages
1. Create a new **public** repository on github.com (for example `portfolio`). Do not add a README there.
2. In this folder run:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
3. On GitHub open **Settings > Pages**, and under **Build and deployment** set **Source** to **GitHub Actions**.
4. Open the **Actions** tab. The "Deploy portfolio to GitHub Pages" workflow runs on every push to `main`.
   When it turns green, your site is live at `https://<your-username>.github.io/<repo-name>/`.
   (Name the repo `<your-username>.github.io` to get `https://<your-username>.github.io/` instead.)

Asset paths use a relative Vite base (`./`), so the same build works for both URL styles.

## Edit your content
All text comes from `src/data.js` (taken from your resume). Change it there.

## Add real project screenshots (optional)
Save a screenshot as `public/projects/<project-slug>.jpg` (16:10 works best). Slugs:
trueigtech, wallmind-wallpaper, athworth-academy, acuitiz, renewed-vision, business-marketer,
deinertech, mega-sky-holidays, swan-infotech, embassy-travel-services.
Without a file, the card shows a styled placeholder.
