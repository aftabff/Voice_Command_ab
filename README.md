# Voice Command Shopping Assistant

A project on voice-first shopping list app with smart suggestions, multilingual voice commands, and voice-activated search. Frontend-only (no backend) so you can deploy quickly on Firebase Hosting, GitHub Pages.

## Features
- 🎤 Voice commands: add/remove/modify, search items, quantities (“add 2 milk”), brand & price filters (“find apples under 200”)
- 🧠 Lightweight NLP: rule-based parsing for English + basic Hindi verbs
- 🗂️ Auto-categorization: dairy/produce/bakery/staples/household etc.
- 💡 Smart suggestions: seasonal picks + personal history (localStorage)
- 🔁 Substitutes: suggest alternatives (e.g., almond milk for milk)
- 🔎 Voice-activated search: mock catalog with brand/size/price, price range filters
- 🗣️ TTS confirmations & real-time visual feedback
- 📱 Mobile-friendly UI
- 💾 Local-first storage (no account required)

## Getting started
1. Serve locally:
   ```bash
   npx serve .
   ```
2. Open `http://localhost:3000` and allow microphone access.

## Deploy (Firebase Hosting)
```bash
npm i -g firebase-tools
firebase login
firebase init hosting  # choose 'dist' = '.', single-page app = yes
firebase deploy
```

## Tech
- Web Speech API (SpeechRecognition + SpeechSynthesis)
- Vanilla JS, CSS
- localStorage for history

## Notes
- Browsers: works in Chromium-based browsers; Safari support may vary.
- Multilingual: basic Hindi intent normalization; extend maps for more languages.
- Catalog/prices are mocked; connect to real APIs later.

## Approach (≤200 words)
This solution targets a fully working MVP in hours by keeping everything on the client. Voice input uses the Web Speech API with a small, rule-based NLP layer that extracts intent (add/remove/modify/search), item names, and quantities; it also parses price constraints to filter a mock catalog. Auto-categorization relies on keyword maps; smart suggestions combine seasonal heuristics with per-user history stored in localStorage. Substitutes are provided via a static map when searches fail or items are added. The UI emphasizes clarity: minimal panels, real-time transcripts, loading/status states, and confirmation via text-to-speech. The architecture is framework-free to reduce setup and deployment friction; you can later swap the mock catalog for a backend or retailer API, expand multilingual coverage, and plug in recommendation logic trained on real purchase history.
