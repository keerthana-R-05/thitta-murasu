# Original Project Brief (full scope)

This document preserves the original, full-scope request that this Phase 1
MVP was scoped down from. Use it as the source of truth for what Phase 2 and
Phase 3 should eventually cover.

## Goal
Build a modern, enterprise-level web application (THITTA-MURASU AI) that
helps government officials design, simulate, optimize, and evaluate MSME
schemes before launching them — with a premium, dashboard-oriented,
government-grade UI.

## Problem
Government departments create MSME subsidy schemes without an easy way to
estimate beneficiaries, budget utilization, district-wise impact, women
entrepreneur participation, employment generation, sector-wise coverage, or
scheme efficiency. Officials currently rely on Excel and manual calculation.

## Target users
Ministry of MSME, State MSME Departments, District Industries Centres,
Policy Analysts, Government Officers.

## Full module list
1. Login (role-based: Administrator, State Officer, District Officer, Analyst)
2. Dashboard (KPI cards, bar/pie/line charts, recent simulations, recent reports)
3. Scheme Builder (full field set + Save / Run Simulation)
4. Natural Language Policy Creator (AI extracts fields from a sentence)
5. Simulation Engine (eligible MSMEs, budget used/remaining, employment,
   district/sector coverage, average subsidy — updates live)
6. AI Recommendation Engine (explainable recommendations with reasons)
7. What-if Analysis (live sliders for budget, subsidy, turnover, investment)
8. Policy Comparison (Scheme A vs Scheme B across coverage/budget/employment/
   women participation/policy score)
9. District Map (Tamil Nadu map, districts coloured green/yellow/red by impact)
10. AI Chat Assistant (natural-language Q&A grounded in scheme data)
11. Report Generator (PDF: executive summary, budget analysis, coverage,
    district analysis, charts, AI recommendations)
12. Settings (theme, profile, notifications, API keys)

## Tech stack requested
- Frontend: React, Vite, Tailwind CSS, Chart.js, Leaflet.js, React Router
- Backend: FastAPI (Python)
- Database: PostgreSQL
- AI: OpenAI API (or mock AI responses for demo), LangChain (optional)
- Auth: JWT

## AI logic constraint
Do NOT claim to predict the future. Estimate policy impact from available
sample MSME data. Recommendations must be explainable.

## Sample data requirement
Realistic MSME dataset (business name, district, sector, employees,
turnover, women-owned, investment, enterprise type), at least 500 records.

## Deliverables requested
Complete folder structure, React frontend, FastAPI backend, PostgreSQL
schema, API endpoints, sample dataset, AI recommendation logic, charts,
interactive dashboard, professional UI, report generation, README,
installation guide, future scope — production-quality, modular, documented.

---

**Phase 1 (this build)** delivers items 1–6 above (login, dashboard, scheme
builder, NL creator, simulation engine, recommendation engine) with an
in-memory store instead of PostgreSQL, and a demo (non-JWT) auth flow.
Items 7–12 and the PostgreSQL/JWT upgrade are tracked in the Roadmap section
of the root `README.md`.
