# VinaLuck

Latest Vietlott results (Power 6/55, Mega 6/45, Lotto 5/35), a calculated Four Pillars (Bát Tự) chart, a daily reading from the day pillar, and a folk dream book. Vietnamese, English and Korean.

Not affiliated with Vietlott. Readings are for reference and entertainment; lottery draws are random.

## Run

```
npm install
cp .env.example .env.local   # optional: add ANTHROPIC_API_KEY (or GEMINI_API_KEY) for AI prose
npm run dev                  # http://localhost:3000 (serves /api too)
npm run build
```

Without a key everything still works: charts and readings are calculated locally.

## Layout

| Path | What |
|---|---|
| `00_기획/` | Plans and source notes (read first) |
| `api/` | Serverless endpoints: `/api/lotto`, `/api/ai` |
| `server/` | Endpoint logic (lottery fetch, AI prompt). The API key is read only here. |
| `utils/astro.ts`, `utils/bazi.ts` | Calendar, solar terms, Four Pillars engine |
| `utils/sajuReport.ts` | Chart to text |
| `knowledge/` | Interpretation rules and dream book as data |
| `components/` | UI |

## Secrets

Never put keys in `VITE_*` variables or commit `.env*` files. Set `ANTHROPIC_API_KEY` (Claude, preferred) or `GEMINI_API_KEY` (fallback) in the host's environment settings. See `.env.example` for the model options.
