# Research Topic Discovery Prototype

Small Next.js + TypeScript web app to compare two exploration modes for research paper discovery:
- Explore (paper browsing + search + field toggles)
- Guided Explore (chatbot-assisted recommendation)
- Results dashboard (aggregated session analytics)

## Essential Question

Does structured field filtering improve research topic discovery compared to raw browsing?

## Claim

Guided exploration with structured filtering will produce a higher success rate and lower average time to topic discovery than raw browsing.

## Definition of Success

Success is recorded when a user clicks the `I Found a Topic` button in either mode.

## Data Collection Method

The app records a session when the user exits a mode or clicks `I Found a Topic`.
Each session stores:
- `mode` (`raw` or `guided`)
- `durationSeconds` (time spent)
- `paperClicks`
- `filtersUsed` (guided mode interactions only)
- `foundTopic` (true/false)

Session data is saved in browser local storage (`research_sessions_v1`) for this prototype.

## Limitations

- Local storage is client-side only and can be cleared by users.
- No authentication means sessions are anonymous and device-specific.
- Static paper dataset is synthetic and may not reflect real browsing behavior.
- Small sample sizes can produce noisy comparisons.

## Dataset

Static file: `data/research-papers.json`
- 120 papers
- fields per paper: `id`, `title`, `url`, `field`

## Pages

- `/` — Explore (paper list + field toggles)
- `/guided` — Guided Explore chatbot + recommended paper section
- `/results` — Results Dashboard

## Chatbot Key Setup

Server-side chatbot requests use `OPENAI_API_KEY`.

Preferred setup:

```bash
echo "OPENAI_API_KEY=your_key_here" >> .env.local
```

For your current local prototype, the app also tries reading a key from `.gitignore.tmp` if `OPENAI_API_KEY` is not set.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build

```bash
npm run build
```
