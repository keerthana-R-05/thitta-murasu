# Thitta-Murasu AI — MSME Policy Intelligence Platform

*Thittam (திட்டம்) = scheme/plan. Murasu (முரசு) = the ceremonial drum once used to
announce royal decrees across Tamil towns. This platform lets an official
"test the drumbeat" — simulate a scheme's impact — before it's ever announced.*

This is the **Phase 1 MVP** of a larger platform brief (see `docs/PROJECT_BRIEF.md`
for the full original scope). It focuses on getting one thing right end to end:
**describe or configure a scheme → simulate it against real-shaped sample
data → get an explainable read on its impact and gaps**, before backing that
with a database, real auth, or the remaining modules.

> **This build uses a synthetic 500-record MSME dataset, not real government
> data**, and a demo login (no password hashing / real JWT signing yet). Both
> are called out explicitly in the UI and in this README so nobody mistakes
> this for production-ready. See "What's NOT in this build" below.

---

## What's included (Phase 1)

- **Login** — role-based demo auth (Administrator / State Officer / District
  Officer / Analyst), each just changes the label shown, not real permissions yet.
- **Dashboard** — KPI cards, sector/district charts, a policy-score trend line,
  and a recent-simulations table, all driven by the FastAPI backend.
- **Scheme Builder** — full scheme form (sector, district, enterprise type,
  turnover/investment limits, subsidy, budget, duration, priority category).
- **Natural-language policy creator** — a rule-based (no external API key
  required) parser that extracts district, sector, subsidy, and budget from a
  sentence like *"Create a subsidy scheme for women-owned textile MSMEs in
  Coimbatore with ₹50,000 subsidy and ₹10 crore budget"* and pre-fills the form
  for the officer to review — it never saves without a human clicking Save.
- **Simulation engine** — filters the sample MSME dataset by the scheme's
  criteria, funds the eligible pool in turnover-ascending order until the
  budget runs out, and reports eligible/funded counts, budget used/remaining,
  employment estimate, women-participation %, district & sector coverage, and
  a composite **Policy Health Score**.
- **AI recommendation engine** — every recommendation (raise budget, raise
  turnover limit, women-participation gap, underserved district, low budget
  utilization) is generated from the *same numbers* in the simulation result,
  with the specific counts quoted in the reason — nothing is a free-floating
  AI claim.
- **Design system** — a dark "ops room" theme (ink/indigo surfaces, verdigris
  + marigold accents) with a signature ripple/gauge visual for the Policy
  Health Score, echoing the murasu drum the product is named after.

## What's NOT in this build yet (see Roadmap)

What-if sliders, Policy Comparison, the Tamil Nadu district map, the AI chat
assistant, PDF report generation, Settings, PostgreSQL persistence (currently
in-memory), and real JWT auth. The sidebar shows these as disabled "Phase 2 /
Phase 3" items so the UI is honest about current scope rather than showing
dead links.

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + Vite, Tailwind CSS, Recharts, React Router, lucide-react |
| Backend | FastAPI (Python), in-memory store for Phase 1 |
| Data | 500-record synthetic MSME dataset generated at startup (`backend/mock_data.py`) |
| Auth | Demo-only role login (see caveat above) |

---

## Folder structure

```
thitta-murasu/
├── backend/
│   ├── main.py          # FastAPI app: auth, reference data, schemes, dashboard
│   ├── mock_data.py      # Synthetic 500-record MSME dataset generator
│   ├── simulation.py     # Simulation + explainable recommendation engine
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/        # Login, Dashboard, SchemeBuilder
│   │   ├── components/   # Sidebar, Topbar, KPICard, RippleGauge, etc.
│   │   ├── context/       # AuthContext (in-memory session)
│   │   └── lib/api.js     # Axios client for the backend
│   ├── tailwind.config.js # Design tokens (colors, fonts, shadows)
│   └── package.json
└── README.md (this file)
```

---

## Installation & running locally

### 1. Backend

```bash
cd backend
python3 -m venv venv && source venv/bin/activate   # optional but recommended
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API is now at `http://localhost:8000` (interactive docs at `/docs`).

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env       # defaults to http://localhost:8000, edit if needed
npm run dev
```

Open `http://localhost:5173` and sign in with any demo role shown on the
login screen (e.g. `admin` / `admin123`).

### Demo credentials

| Username | Password | Role |
|---|---|---|
| admin | admin123 | Administrator |
| state | state123 | State Officer |
| district | district123 | District Officer |
| analyst | analyst123 | Analyst |

---

## How the simulation logic works (so it stays explainable)

1. **Eligibility filter** — an MSME record matches a scheme if its district,
   sector, and enterprise type match the scheme's criteria (or the scheme
   says "All"), and its turnover/investment fall under the scheme's limits,
   and it meets the women-owned/startup flags if the scheme requires them.
2. **Funding order** — among eligible MSMEs, the smallest-turnover businesses
   are funded first (a policy choice: prioritise the most subsidy-dependent
   enterprises when the budget can't cover everyone) until `max_budget` runs out.
3. **Employment estimate** — a transparent heuristic: each funded MSME is
   assumed to create jobs roughly proportional to the subsidy size relative
   to a ₹50,000 baseline (≈2 jobs). This is explicitly an estimate, not a
   prediction, and is labelled as such in the API response.
4. **Policy Health Score** — a weighted composite: 40% budget utilization +
   30% share of the eligible pool funded + 30% district spread across Tamil
   Nadu's 20 districts represented in the sample. Weights are visible in
   `backend/simulation.py::run_simulation` and can be retuned.
5. **Recommendations** — a small rules engine checks the same numbers above
   (funded vs eligible, women-participation %, per-district funded counts,
   budget utilization) and emits a message + a reason quoting the concrete
   figures behind it. See `backend/simulation.py::_build_recommendations`.

Swapping in a real LLM (OpenAI, etc.) is straightforward: the
`/api/nl/parse-scheme` endpoint and the recommendation step are both
isolated behind their current function signatures, so an LLM call can
replace the rule-based logic without touching the rest of the app — just
keep the same "always show your reasoning, never silently overwrite the
officer's inputs" behaviour.

---

## Roadmap (Phase 2 / Phase 3)

**Phase 2**
- What-if sliders (live re-simulation as budget/subsidy/turnover/investment change)
- Policy Comparison (Scheme A vs Scheme B side-by-side)
- PostgreSQL persistence + Alembic migrations, replacing the in-memory store
- Real JWT auth with per-role permissions

**Phase 3**
- Interactive Tamil Nadu district map (Leaflet.js) colour-coded by impact
- AI chat assistant answering "which district needs more support?" style
  questions grounded in the same simulation data
- PDF report generation (executive summary, budget analysis, charts, AI
  recommendations)
- Settings (theme, profile, notifications, API keys)
- Audit logging (who ran/approved which simulation) and scheme versioning
  (draft vs launched)

---

## A note on responsible use

This tool is designed to **estimate** impact from sample data, not predict
the future or make funding decisions on its own. Every number the AI
recommendation engine cites traces back to a concrete count in the dataset
— officials should treat its output as a starting analysis to sanity-check
a scheme design, not a substitute for field verification, legal review, or
final budget sign-off.
