# 🌱 MindBloom — Early Prevention of Mental Health Problems

An interactive educational website created as a final project for **Digital Research Literacy**.
It helps visitors understand, recognise and prevent mental health problems early.

## Features
- **Learn** — what early prevention is, risk & protective factors, flip-cards with daily habits
- **Warning Signs** — clickable checklist with instant feedback
- **Self-Check** — 8-question well-being reflection with a result meter (not a diagnosis)
- **Relax Zone**
  - Guided breathing (Box 4-4-4-4, 4-7-8, Calm 5-5)
  - Calming sound mixer (rain, ocean, ambient music, birds, wind chimes) generated live with the Web Audio API + sleep timer
  - *Calm Bubbles* mini-game with kind affirmations
  - 5-4-3-2-1 grounding exercise
- **Mood Journal** — saved in the browser (localStorage), with a 7-entry chart
- **Get Help** — helplines (SEJIWA 119 ext. 8, 112, findahelpline.com)
- Dark mode, responsive layout, scroll animations, APA-style references

## Tech
Plain **HTML + CSS + JavaScript** — no frameworks, no build step, no audio files.

```
index.html
css/style.css
js/main.js
```

## Run locally
Just open `index.html` in a browser (or use the VS Code *Live Server* extension).

## Deploy for free with GitHub Pages
1. Create a new public repository on GitHub (e.g. `mindbloom`).
2. Upload / push these files to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: MindBloom website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/mindbloom.git
   git push -u origin main
   ```
3. In the repository go to **Settings → Pages**.
4. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
5. After a minute your site will be live at `https://<your-username>.github.io/mindbloom/`.

## Disclaimer
This website is for educational purposes only and does not replace professional diagnosis or treatment.
If you are in crisis, contact local emergency services (112 in Indonesia) or SEJIWA 119 ext. 8.
