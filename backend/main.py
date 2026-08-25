"""
Thitta-Murasu AI - backend (Phase 1 MVP)

Run with:  uvicorn main:app --reload --port 8000

NOTE ON AUTH: /api/auth/login is a DEMO login only (fixed demo users,
no password hashing, no real JWT signing/verification). It exists to
drive the role-based UI, not to be production security. Swap in real
JWT + a user table before this touches real data.
"""
import itertools
import time
from typing import Optional, List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from mock_data import MSME_DATASET, TN_DISTRICTS, SECTORS, ENTERPRISE_TYPES
from simulation import run_simulation

app = FastAPI(title="Thitta-Murasu AI API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # dev only - restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# In-memory stores (swap for PostgreSQL in production - see README)
# ---------------------------------------------------------------------------
SCHEMES: dict[int, dict] = {}
_scheme_id_counter = itertools.count(1)

DEMO_USERS = {
    "admin": {"password": "admin123", "role": "Administrator", "name": "R. Kannan"},
    "state": {"password": "state123", "role": "State Officer", "name": "P. Meena"},
    "district": {"password": "district123", "role": "District Officer", "name": "S. Arun"},
    "analyst": {"password": "analyst123", "role": "Analyst", "name": "K. Divya"},
}


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------
class LoginRequest(BaseModel):
    username: str
    password: str


class SchemeCreate(BaseModel):
    name: str
    description: str = ""
    sector: str = "All Sectors"
    district: str = "All Districts"
    enterprise_type: str = "All Types"
    turnover_limit_lakh: float = Field(gt=0)
    investment_limit_lakh: float = Field(gt=0)
    women_owned_only: bool = False
    startup_support_only: bool = False
    subsidy_amount: float = Field(gt=0, description="Flat subsidy per MSME in rupees")
    max_budget: float = Field(gt=0, description="Total scheme budget in rupees")
    duration_months: int = 12
    priority_category: str = "General"


class NLPolicyRequest(BaseModel):
    prompt: str


# ---------------------------------------------------------------------------
# Auth (demo only)
# ---------------------------------------------------------------------------
@app.post("/api/auth/login")
def login(body: LoginRequest):
    user = DEMO_USERS.get(body.username.lower())
    if not user or user["password"] != body.password:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    return {
        "token": f"demo-token-{body.username.lower()}-{int(time.time())}",
        "role": user["role"],
        "name": user["name"],
        "username": body.username.lower(),
    }


# ---------------------------------------------------------------------------
# Reference data
# ---------------------------------------------------------------------------
@app.get("/api/reference")
def reference_data():
    return {
        "districts": ["All Districts"] + TN_DISTRICTS,
        "sectors": ["All Sectors"] + SECTORS,
        "enterprise_types": ["All Types"] + ENTERPRISE_TYPES,
    }


@app.get("/api/msmes")
def list_msmes(district: Optional[str] = None, sector: Optional[str] = None, limit: int = 50):
    data = MSME_DATASET
    if district and district != "All Districts":
        data = [m for m in data if m["district"] == district]
    if sector and sector != "All Sectors":
        data = [m for m in data if m["sector"] == sector]
    return {"synthetic": True, "count": len(data), "results": data[:limit]}


# ---------------------------------------------------------------------------
# Dashboard
# ---------------------------------------------------------------------------
@app.get("/api/dashboard/summary")
def dashboard_summary():
    total = len(MSME_DATASET)
    women_owned = sum(1 for m in MSME_DATASET if m["women_owned"])
    districts_present = len({m["district"] for m in MSME_DATASET})

    schemes = list(SCHEMES.values())
    total_budget_used = sum(s.get("last_simulation", {}).get("budget_used", 0) for s in schemes)
    total_budget_allocated = sum(s["max_budget"] for s in schemes)
    total_employment = sum(s.get("last_simulation", {}).get("employment_generated", 0) for s in schemes)
    avg_policy_score = (
        round(sum(s.get("last_simulation", {}).get("policy_score", 0) for s in schemes) / len(schemes), 1)
        if schemes else 0.0
    )

    sector_counts = {}
    for m in MSME_DATASET:
        sector_counts[m["sector"]] = sector_counts.get(m["sector"], 0) + 1

    district_counts = {}
    for m in MSME_DATASET:
        district_counts[m["district"]] = district_counts.get(m["district"], 0) + 1

    recent = sorted(schemes, key=lambda s: s["id"], reverse=True)[:5]
    recent_simulations = [
        {
            "scheme_id": s["id"],
            "name": s["name"],
            "policy_score": s.get("last_simulation", {}).get("policy_score"),
            "budget_used": s.get("last_simulation", {}).get("budget_used"),
            "funded_msmes": s.get("last_simulation", {}).get("funded_msmes"),
        }
        for s in recent
    ]

    return {
        "synthetic": True,
        "total_msmes": total,
        "women_owned_msmes": women_owned,
        "districts_present": districts_present,
        "total_districts": len(TN_DISTRICTS),
        "schemes_created": len(schemes),
        "total_budget_allocated": total_budget_allocated,
        "total_budget_used": total_budget_used,
        "total_employment_generated": total_employment,
        "avg_policy_score": avg_policy_score,
        "sector_counts": sector_counts,
        "district_counts": district_counts,
        "recent_simulations": recent_simulations,
    }


# ---------------------------------------------------------------------------
# Schemes
# ---------------------------------------------------------------------------
@app.get("/api/schemes")
def list_schemes():
    return {"results": list(SCHEMES.values())}


@app.get("/api/schemes/{scheme_id}")
def get_scheme(scheme_id: int):
    scheme = SCHEMES.get(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
    return scheme


@app.post("/api/schemes")
def create_scheme(body: SchemeCreate):
    scheme_id = next(_scheme_id_counter)
    scheme = {"id": scheme_id, **body.model_dump(), "last_simulation": None}
    SCHEMES[scheme_id] = scheme
    return scheme


@app.post("/api/schemes/{scheme_id}/simulate")
def simulate_scheme(scheme_id: int):
    scheme = SCHEMES.get(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
    result = run_simulation(scheme)
    scheme["last_simulation"] = result
    return {"synthetic": True, "scheme_id": scheme_id, **result}


@app.post("/api/schemes/simulate-draft")
def simulate_draft(body: SchemeCreate):
    """Simulate without saving - used by the What-If sliders in the builder."""
    result = run_simulation(body.model_dump())
    return {"synthetic": True, **result}


# ---------------------------------------------------------------------------
# Natural language policy creator (rule-based extraction - no external LLM
# call by default, keeps the demo runnable offline; swap in an OpenAI call
# behind this same endpoint contract if desired)
# ---------------------------------------------------------------------------
@app.post("/api/nl/parse-scheme")
def parse_nl_scheme(body: NLPolicyRequest):
    text = body.prompt.lower()

    import re

    def has_word(needle: str, haystack: str) -> bool:
        return re.search(r"\b" + re.escape(needle) + r"\b", haystack) is not None

    district = "All Districts"
    for d in TN_DISTRICTS:
        if has_word(d.lower(), text):
            district = d
            break

    sector = "All Sectors"
    for s in SECTORS:
        keyword = s.split(" ")[0].lower().rstrip("s")  # e.g. "textile" from "Textiles"
        if len(keyword) >= 4 and (has_word(keyword, text) or has_word(keyword + "s", text)):
            sector = s
            break

    women_owned_only = "women" in text or "women-owned" in text

    subsidy_amount = 50000.0
    m = re.search(r"₹?\s?([\d,]+)\s*(?:rupee|rs)?\s*subsidy", text)
    if m:
        subsidy_amount = float(m.group(1).replace(",", ""))

    max_budget = 10_00_00_000.0  # default ₹10 crore
    m = re.search(r"₹?\s?([\d.]+)\s*crore", text)
    if m:
        max_budget = float(m.group(1)) * 1_00_00_000

    return {
        "extracted": {
            "district": district,
            "sector": sector,
            "women_owned_only": women_owned_only,
            "subsidy_amount": subsidy_amount,
            "max_budget": max_budget,
        },
        "note": "Auto-filled from your description - please review every field before saving.",
    }


@app.get("/")
def health():
    return {"status": "ok", "service": "Thitta-Murasu AI backend"}
