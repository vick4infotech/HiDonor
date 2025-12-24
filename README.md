# Hidonor (MVP)

Hidonor is an NGO fundraising assistant that turns **donor requirements** into:

- a structured **requirements extraction** (JSON)
- a **proposal draft** (sectioned)
- a **compliance checklist** with **live scoring** and a **gap-fix plan**

This MVP is **local-first**: it stores data in **browser localStorage**, has **no user accounts**, and **no database**.

## Safety / scope boundary

- Use **public institutional donor information only**.
- No uncontrolled web scraping.
- Do not upload sensitive personal data.
- PDFs are accepted but **not parsed** in this MVP (upload `.txt`/`.md` or paste text).

---

## Quickstart

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000

### Mock mode vs AI mode

- If `OPENAI_API_KEY` is **not** set, the app runs in **deterministic mock mode**.
- To force mock mode even with a key:

```bash
HIDONOR_MOCK_MODE=1
```

---

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm run verify
```

---

## Routes

### Marketing

- `/` Home
- `/demo` Interactive demo
- `/request-demo` Request demo form (stored locally)
- `/about` About Hicroft Technology
- `/privacy` Privacy
- `/terms` Terms

### App

- `/app` Dashboard
- `/app/new` 3-step wizard (intake → docs → results)
- `/app/library` Local doc library
- `/app/checklists` Saved checklists
- `/app/checklists/[id]` Checklist detail

---

## Local storage keys

- `hidonor:docs` – NGO document library
- `hidonor:checklists` – saved checklists
- `hidonor:leads` – request-demo form entries

---

## AI implementation

### API routes

- `POST /api/ai/requirements` → returns JSON matching `RequirementsExtractionSchema`
- `POST /api/ai/proposal` → returns JSON matching `ProposalDraftSchema`

### Providers

- `MockProvider` (default) – deterministic, keyword-based outputs
- `OpenAIProvider` – uses the `ai` SDK and validates outputs with Zod

Provider selection logic lives in `src/lib/ai/providers.ts`.

---

## Samples

Sample content is available in:

- `content/samples/donor-call.txt`
- `content/samples/ngo-profile.md`
- `content/samples/budget-notes.md`

---

## Brand assets

- `public/brand/logo.png`
- `public/brand/logo.svg`

---

## License

Internal MVP / demo build for Hicroft Technology.
