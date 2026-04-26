# HackNation submission copy + video storyboards

Use this file to paste into the portal and to record your two **60-second MP4** videos. Project: **Serving A Nation** — agentic healthcare facility discovery with explainable trust scores, built on your `frontend` (Next.js) + `backend` (FastAPI) stack.

---

## Short description * (1–2 sentences)

**Suggested text:**

Natural-language search over 10k+ Indian healthcare facilities with transparent trust scoring, evidence-backed claims, and smart retrieval (Databricks Mosaic Vector Search + Unity Catalog when configured, local dataset otherwise). A mobile-first web app helps patients, planners, and NGOs find care options they can reason about—not just a ranked list.

---

## 1. Problem & challenge *

**Suggested text:**

Finding the right hospital or clinic is hard when information is scattered across unstructured facility profiles, marketing language, and incomplete directories—especially in underserved regions. People need answers to questions like “Who offers emergency surgery near me?” without blindly trusting a single unverified blurb. The challenge is to **retrieve** relevant facilities, **ground** claims in evidence, and **surface uncertainty** so users know what still needs human verification.

---

## 2. Target audience *

**Suggested text:**

- **Patients and caregivers** choosing where to seek specialized or emergency care.  
- **Public health teams and NGOs** mapping capacity gaps (“medical deserts”) for oncology, dialysis, and trauma.  
- **Analysts and trust/safety stakeholders** who need **explainability**: trust bands, contradictions, and trace metadata—not a black box.

---

## 3. Solution & core features *

**Suggested text:**

- **Discover** page: natural-language **query builder** with state/city filters, result limits, **Smart** (vector + Unity + trust) vs **Keyword** mode, and optional **specialty focus** (oncology, dialysis, trauma).  
- **Trust-aware facility cards**: trust score, status (trusted / needs verification / high risk), confidence band, **contradiction** flags, “why matched,” and expandable **sentence-level evidence** citations.  
- **Medical deserts** lens: quick links into pre-tuned flows for oncology, dialysis, and emergency/trauma.  
- **System** page: **Databricks health** checks (config + live verification) for reliable demos.  
- **About**: architecture / data-flow diagrams (Mermaid) for documentation and presentations.  
- **Agent trace** in the UI: retrieval sources, Databricks readiness, optional **MLflow** run id for auditability.

---

## 4. Unique selling proposition (USP) *

**Suggested text:**

Unlike a plain directory or pure embedding search, this system **combines hybrid retrieval** (Mosaic Vector Search + Unity Catalog SQL + local keyword fallback) with **claim extraction and a rule-based trust scorer** that exposes contradictions and confidence bands—so users see *why* a facility is recommended and *how much* to trust it, with **MLflow**-friendly traces for reproducibility when Databricks is enabled.

---

## 5. Implementation & technology *

**Suggested text:**

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript; mobile-first CSS; client-side `fetch` to the API (`NEXT_PUBLIC_API_BASE`). Routes: `/discover` (main), `/deserts`, `/system`, `/about` (architecture diagrams).  
- **Backend:** Python **FastAPI**, **Pydantic** schemas, **pandas** + **openpyxl** to load the **10k-row Excel** facility dataset; CORS enabled for local dev.  
- **Reasoning pipeline:** `search_facilities` loads facilities, runs **Smart** mode with **vector search** + **Unity** SQL candidates (when env is set), merges and deduplicates with **keyword** fill; per facility: **heuristic claim extraction** (`extractor`) and **trust scoring** (`trust_scorer`) with contradiction rules and confidence intervals.  
- **Data / MLOps (optional):** Databricks **Unity Catalog** (bronze/silver), **Mosaic AI Vector Search** index, **MLflow 3** experiment logging for query parameters and result counts; **Agent Bricks** endpoint placeholder in config for future extraction models.  
- **Resilience:** If Databricks is missing or a call fails, the service **falls back** to the local dataset so the demo still works.

---

## 6. Results & impact *

**Suggested text:**

We delivered a **working end-to-end MVP**: users can run realistic queries (e.g. emergency surgery, dialysis, oncology) and get **ranked, explainable** facility recommendations with **trust and evidence** on every card, plus an **operational** view of Databricks connectivity for judges. The design directly supports **health equity** use cases (desert lens) and **governance** (trace + MLflow hooks). Quantitative impact in a hackathon window is best framed as **proof of value**: faster, more transparent facility discovery for non-experts, with a clear path to production via Databricks and stronger extraction models.

---

## Additional information (optional, Markdown)

**Suggested text:**

- Repo layout: `backend/` (API), `frontend/` (UI), `VF_Hackathon_Dataset_India_Large.xlsx`, `03_Serving_a_Nation.docx.md` (brief).  
- Local run: `uvicorn` on port 8000, `npm run dev` on 3000; set `NEXT_PUBLIC_API_BASE=http://localhost:8000/api`.  
- For recorded demos, open **System** first to show **Databricks verify** (if configured), then **Discover** with a **preset chip** and expand **evidence** on a facility card.

---

# Video 1 — Demo (max 60 sec) — UI/UX, product flow

**Goal:** Show the *journey* in one tight minute: problem → search → trust → evidence.

| Time   | Visual | Spoken (guide; shorten to fit) |
|--------|--------|----------------------------------|
| 0–8s   | **Discover** hero, one preset chip | “In underserved regions, choosing a facility shouldn’t be a black box. Here’s our discovery experience.” |
| 8–18s  | Type or use preset, set state, **Smart** mode, **Run search** | “Ask in plain language, filter by geography, and run smart search that combines semantic retrieval with our dataset.” |
| 18–35s | Results grid, pan across **facility cards** | “Every result shows a **trust** label, score, and confidence band—so you know how much to rely on it.” |
| 35–48s | Open **Show evidence** on a card | “We surface **evidence sentences** behind extracted claims, not just a name and address.” |
| 48–60s | Optional: **Medical deserts** page → link into Discover, or **Agent trace** panel | “We also support equity-focused entry points and a trace of how the system answered—built for transparency.” |

**Tips:** 1080p, large browser zoom (125–150%), smooth mouse, no long loading spins (preload one query or use fast keyword mode as backup).

---

# Video 2 — Tech (max 60 sec) — stack, architecture, implementation

**Goal:** Fast architecture narrative + one code/API anchor.

| Time   | Visual | Spoken (guide) |
|--------|--------|----------------|
| 0–10s  | Title slide or **About** page (Mermaid diagrams if visible) | “Stack: **Next.js** front end, **FastAPI** backend, **Pandas** over a 10k-facility Excel set.” |
| 10–25s | Simple **diagram** (from About) or a hand-drawn overlay | “Flow: the browser calls `POST /api/query`; the service merges **vector search** and **Unity** candidates when Databricks is configured, then local keyword coverage.” |
| 25–40s | Split: **IDE or `reasoning.py`** (imports + loop) or terminal `curl` / Network tab | “Core implementation: for each facility we run **claim extraction** and a **trust scorer**—status, score, confidence interval, contradictions.” |
| 40–55s | **System** page JSON or MLflow note in **Agent trace** | “We log to **MLflow** when available and expose **config / live verify** for ops and demos.” |
| 55–60s | Logo or repo name | “That’s Serving A Nation—transparent, agentic healthcare search.” |

**Tips:** Reuse the Mermaid blocks from `frontend` About; blur secrets on **System** if the form shows real endpoints.

---

## Exporting to MP4 (quick options)

- **OBS Studio** (free): Display Capture + optional mic; export MP4, keep under 60s.  
- **Win + G** (Xbox Game Bar): `Win+G` → Capture, or clip with **Clipchamp** / **DaVinci Resolve** to trim to 60s.  
- **FFmpeg** (if installed): trim `ffmpeg -i input.mp4 -t 60 -c copy out.mp4`  

---

## Checklist before upload

- [ ] Demo ≤ 60s, clear audio, legible UI.  
- [ ] Tech ≤ 60s, no leaked API keys (redact System panel if needed).  
- [ ] Form fields match what you can demo live (e.g. Databricks optional).
