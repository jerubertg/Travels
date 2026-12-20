# Velox Travels — 3D Animated Travel Agency Portal

A sleek, **redBus-inspired** travel booking website elevated with **CSS 3D animations**, **live looping GIFs**, an **interactive 3D seat selector**, and a custom **car-door login page** where users open the car door to enter credentials and launch the car from **right to left kicking up dust clouds** on submission.

Prepared for **zero-build GitHub Pages deployment**.

## Features

- **Custom Car-Door Login (`login.html`)**:
  - Sunset desert highway scene with glowing sun orb, parallax mountains, and twinkling stars.
  - Click the pulsing door handle (or **Open Car Door**) to swing open the **3D hinged car door** and reveal the warm interior cabin + login form.
  - Optional synthesized Web Audio API door thud & engine rev (with mute toggle).
  - On submit, the door slams shut, headlights flare, wheels spin, and the car **blasts from right to left across the viewport** while an **HTML5 Canvas dust engine** kicks up billowing clouds and gravel sparks.
- **3D Animated Booking Portal (`index.html`)**:
  - Glassmorphic sticky navbar, live logged-in user badge (`localStorage`), and animated hero search widget with route swap button.
  - Route filtering across **AC Sleeper**, **Volvo Multi-Axle**, **Luxury Car**, and **Flight** options.
  - Interactive **3D Upper/Lower Deck Seat Selection Modal** with live fare calculation and instant booking confirmation toast.
  - Mouse-tracking **3D tilt cards** featuring bundled animated `.gif` previews.
  - Promo code copy cards and animated live route tracking strip.
- **Live Bundled GIFs (`assets/gifs/`)**:
  - `highway-cruise.gif` — Perspective 3D highway light-trail loop.
  - `sleeper-coach.gif` — Luxury AC sleeper coach cruising a coastal bridge.
  - `dust-drift.gif` — Right-to-left car launch with dust trail teaser.
  - `india-routes.gif` — Live animated Indian hub network radar map.

## Project Structure

```text
velox-travels/
├── .github/
│   └── workflows/
│       └── deploy.yml       # Auto-deploy to GitHub Pages on push to main
├── .gitignore
├── package.json
├── README.md
├── index.html               # Main 3D travel agency portal
├── login.html               # Interactive car-door login experience
├── css/
│   ├── styles.css
│   └── login.css
├── js/
│   ├── data.js              # Routes, fleet, destinations & promo data
│   ├── app.js               # Search, filters, 3D tilt & seat picker modal
│   └── login.js             # 3D door toggle, dust canvas & launch physics
└── assets/
    └── gifs/
        ├── highway-cruise.gif
        ├── sleeper-coach.gif
        ├── dust-drift.gif
        └── india-routes.gif
```

## Local Preview

Run directly with Python (no install required):

```bash
python3 -m http.server 8080
```

Or with Node:

```bash
npm run dev
```

Then open `http://localhost:8080` (or `http://localhost:8080/login.html` directly).

## Deploy to GitHub Pages

1. Push this folder to a new GitHub repository with branch name `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Velox Travels 3D portal"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. In your GitHub repo, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` workflow will automatically publish your live site at `https://<your-username>.github.io/<your-repo>/`.

## Demo Login

On `login.html`, click **Open Car Door**, then hit **Demo Fill** (or enter any User ID and Password) and click **Start Engine & Login**.
