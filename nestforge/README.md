# NestForge
Buy run-down houses, clean them, decorate them, and flip them for profit. Runs in the browser (laptop, mouse + keyboard).

## Run locally
    npm start        # then open http://localhost:3000

## Deploy on Render
1. Push this folder to a GitHub repo.
2. Render > New > Web Service > pick the repo.
3. Runtime: Node. Build command: `npm install`. Start command: `npm start`. Plan: Free.
(render.yaml is included, so "New > Blueprint" also works.)

Progress is saved in the player's browser (localStorage). The free Render plan sleeps after 15 idle minutes; the first visit afterwards takes about a minute to wake.
Three.js is loaded from the jsDelivr CDN (pinned to 0.160.0), so players need an internet connection.

## Controls
WASD move, Shift run, mouse look, Click clean/place, B menu, R rotate, C recolour, E pick up, G graphics quality.
