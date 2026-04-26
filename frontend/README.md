# CareMap Frontend (Next.js 16)

Mobile-first multi-page UI for the CareMap healthcare AI demo.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home · hero, search bar, example prompts, feature highlights |
| `/results` | Discover · facility cards, filter rail, sort, mobile responsive |
| `/facility/[id]` | Detail · trust gauge, services, breakdown, evidence claims, contradictions |
| `/insights` | Explainability · steps, color tiles, contradiction rules, advanced view |
| `/architecture` | Tabs · System flow, Data pipeline, Class diagram (visual, not raw mermaid) |
| `/admin` | Hidden diagnostics surface (not linked from primary navigation) |

## Components

```
components/
  app-shell.tsx       Sticky top-nav + page wrapper
  search-bar.tsx      Reusable search bar (text + state + geolocation)
  facility-card.tsx   Card surface, trust badge, mini bar, services
  filters.tsx         Refine sidebar (trust min, status, services, sort)
  trust-score.tsx     TrustBadge / TrustBar / TrustGauge
  service-icon.tsx    Auto-pick icon for service strings
  diagrams.tsx        SVG-style architecture diagrams
  chat-assistant.tsx  Floating chat panel (POST /api/assistant)
  ui/                 Button, Badge, Card, Input, Skeleton, EmptyState, ErrorBanner
```

## Data layer

- `lib/api.ts` — typed client (`searchFacilities`, `getFacility`, `getConfigStatus`, `getDiagnostics`, `askAssistant`). Translates HTTP errors into user-friendly messages — never leaks stack traces to the UI.
- `lib/types.ts` — shared types (`Facility`, `FacilityDetail`, `TrustScore`, …).
- `lib/trust.ts` — color palette + plain-language strings for contradiction codes.

## Configuration

`.env.local`:

```env
NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000/api
```

## Scripts

```bash
npm run dev    # http://localhost:3000
npm run build  # production build
npm run start  # serve production build
```

## Design system

Tailwind v4 CSS-first config in `app/globals.css`. Tokens:

- Background: `--color-bg`, `--color-surface`, `--color-surface-2`, `--color-surface-3`
- Text: `--color-text`, `--color-text-muted`, `--color-text-dim`
- Brand: `--color-brand` (blue 5b8cff), `--color-brand-2` (violet 7c5cff), `--color-accent` (emerald 3ad29f)

Trust color coding: emerald (≥70), amber (45–69), rose (<45).
