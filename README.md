# THE VIRTUAL BAR

A clean, pure static **3-step** neon sky-blue virtual bar web experience curated for India — no backend, no accounts, no admin console.

1. **Step 1 — Select Drink:** Browse & filter across **44 curated drinks available in India** (15 Indian-made + 29 widely stocked global imports), including zero-proof options.
2. **Step 2 — Select Mixture:** Tap any mixer, juice, syrup, bitters, or spirit and watch it **automatically pour** into the live neon glass preview with estimated ABV, flavor balance bars, ice/serving/garnish/glassware controls, and compatibility analysis.
3. **Step 3 — Select Side Dish:** Pick one or more from **20 dishes** (non-veg, veg, snacks, platters & desserts) automatically ranked by flavor match against your drink + mixture — then view, copy, or print your complete bar table card.

## Run Locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Deploy (Zero Build Step)

### Cloudflare Pages
- Push this folder to a new GitHub repo.
- In Cloudflare Dashboard → **Workers & Pages** → **Pages** → connect the repo with:
  - Framework preset: `None`
  - Build command: *(empty)*
  - Output directory: `.`
- Optional custom domain: `bar.sivamadhavan.com`.

### GitHub Pages
`.github/workflows/deploy.yml` is included — push to `main` and enable **Settings → Pages → GitHub Actions**.

## Structure

```text
the-virtual-bar/
├── index.html
├── styles/         # tokens.css & base.css
├── assets/images/  # Local dark editorial bar & food photography
├── src/
│   ├── data/       # catalog.js, ingredients.js, recipes.js, food.js
│   ├── engine/     # abv.js, compatibility.js, pairing.js
│   ├── components/ # glassPreview.js (layered SVG renderer), icons.js
│   └── app.js      # 3-step interactive flow
├── wrangler.toml
└── .github/workflows/deploy.yml
```
