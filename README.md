# ViralPost — Astro LinkedIn Post Generator (Gemini Flash)

An Astro SSR web app powered by the official `@google/genai` SDK that turns a rough idea into 3 scroll-stopping hook pairs, a mobile-formatted LinkedIn draft, and a weakest-line self-check.

## Model Note (Important)
Google AI Studio deprecated `gemini-3.5-flash` and automatically routes requests for `gemini-3.5-flash` to `gemini-3.6-flash`. This project defaults to `gemini-3.6-flash` and allows selecting `gemini-3.5-flash` (auto-routed) or `gemini-3.5-flash-lite` in the UI.

In line with Gemini 3.5+ API changes, deprecated sampling parameters (`temperature`, `top_p`, `top_k`) are intentionally omitted from all requests.

## Quick Start

```bash
npm install
cp .env.example .env
# Add your GEMINI_API_KEY to .env
npm run dev
```

Open `http://localhost:4321` in your browser.

## Production Build

```bash
npm run build
GEMINI_API_KEY=your_key npm start
```

## Project Structure

- `src/lib/prompt.ts` — LinkedIn ghostwriter system prompt, user prompt builder, and structured JSON schema
- `src/pages/api/generate.ts` — Server-side Astro `POST` endpoint calling `@google/genai`
- `src/pages/index.astro` — Responsive studio UI with live LinkedIn `…see more` fold preview
