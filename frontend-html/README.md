# frontend-html — Static Admin Dashboard

This folder contains a minimal static admin dashboard (HTML/CSS/JS) for the E-Commerce Inventory project. It's intended as a simple, dependency-free frontend you can serve with any static server.

Files:
- `index.html` — Dashboard home
- `products.html` — Products list
- `inventory.html` — Inventory overview
- `orders.html` — Orders list
- `styles.css` — Shared styles
- `script.js` — Small interactivity and optional backend fetch helper
 - `home.html` — Public landing / home page
 - `index.html` — Dashboard home
 - `products.html` — Products list
 - `inventory.html` — Inventory overview
 - `orders.html` — Orders list
 - `styles.css` — Shared styles
 - `script.js` — Small interactivity and optional backend fetch helper

How to run (PowerShell):
```powershell
cd c:\Users\Aryan\Desktop\E_com2\frontend-html
# Option A: Python built-in server
python -m http.server 3000
# Option B: npx serve
npx serve -l 3000
```

To connect to your FastAPI backend, edit `script.js` and set `API_BASE` to your backend URL (e.g. `http://localhost:8000`) and implement DOM rendering for API responses.