"""
Simulation & recommendation engine.

Design intent (see project brief): this must ESTIMATE impact from the
sample dataset, never claim to "predict the future", and every
recommendation must carry a reason computed from the same numbers used
in the simulation - not free-floating AI narrative.
"""
from mock_data import MSME_DATASET, TN_DISTRICTS


def _matches(msme: dict, scheme: dict) -> bool:
    if scheme.get("district") and scheme["district"] != "All Districts":
        if msme["district"] != scheme["district"]:
            return False
    if scheme.get("sector") and scheme["sector"] != "All Sectors":
        if msme["sector"] != scheme["sector"]:
            return False
    if scheme.get("enterprise_type") and scheme["enterprise_type"] != "All Types":
        if msme["enterprise_type"] != scheme["enterprise_type"]:
            return False
    if msme["turnover_lakh"] > scheme["turnover_limit_lakh"]:
        return False
    if msme["investment_lakh"] > scheme["investment_limit_lakh"]:
        return False
    if scheme.get("women_owned_only") and not msme["women_owned"]:
        return False
    if scheme.get("startup_support_only") and not msme["is_startup"]:
        return False
    return True


def run_simulation(scheme: dict) -> dict:
    eligible = [m for m in MSME_DATASET if _matches(m, scheme)]
    eligible_count = len(eligible)

    subsidy = scheme["subsidy_amount"]
    max_budget = scheme["max_budget"]

    # Fund in order of smallest turnover first (prioritises the smallest,
    # most subsidy-dependent enterprises when the budget can't cover everyone)
    eligible_sorted = sorted(eligible, key=lambda m: m["turnover_lakh"])
    max_fundable = int(max_budget // subsidy) if subsidy > 0 else 0
    funded = eligible_sorted[:max_fundable]
    funded_count = len(funded)

    budget_used = funded_count * subsidy
    budget_remaining = max(max_budget - budget_used, 0)

    # Jobs heuristic: each funded MSME creates new jobs roughly proportional
    # to subsidy size relative to a Rs 50,000 baseline (2 jobs), floored at 1.
    jobs_per_unit = max(1, round((subsidy / 50000) * 2))
    employment_generated = funded_count * jobs_per_unit

    women_funded = sum(1 for m in funded if m["women_owned"])
    women_participation_pct = (
        round(100 * women_funded / funded_count, 1) if funded_count else 0.0
    )

    district_coverage = {}
    for m in funded:
        district_coverage[m["district"]] = district_coverage.get(m["district"], 0) + 1

    sector_coverage = {}
    for m in funded:
        sector_coverage[m["sector"]] = sector_coverage.get(m["sector"], 0) + 1

    avg_subsidy = subsidy  # fixed flat subsidy per MSME in this model

    budget_utilization_pct = round(100 * budget_used / max_budget, 1) if max_budget else 0.0
    coverage_ratio = round(funded_count / eligible_count, 3) if eligible_count else 0.0
    districts_covered = len(district_coverage)
    district_spread_pct = round(100 * districts_covered / len(TN_DISTRICTS), 1)

    # Policy health score: simple, explainable weighted composite (0-100).
    # 40% budget efficiency, 30% eligible-pool coverage, 30% district spread.
    policy_score = round(
        0.4 * min(budget_utilization_pct, 100)
        + 0.3 * min(coverage_ratio * 100, 100)
        + 0.3 * district_spread_pct,
        1,
    )

    recommendations = _build_recommendations(
        scheme=scheme,
        eligible_count=eligible_count,
        funded_count=funded_count,
        women_participation_pct=women_participation_pct,
        district_coverage=district_coverage,
        budget_utilization_pct=budget_utilization_pct,
    )

    return {
        "eligible_msmes": eligible_count,
        "funded_msmes": funded_count,
        "budget_used": budget_used,
        "budget_remaining": budget_remaining,
        "budget_utilization_pct": budget_utilization_pct,
        "employment_generated": employment_generated,
        "women_participation_pct": women_participation_pct,
        "district_coverage": district_coverage,
        "sector_coverage": sector_coverage,
        "districts_covered": districts_covered,
        "district_spread_pct": district_spread_pct,
        "average_subsidy": avg_subsidy,
        "policy_score": policy_score,
        "recommendations": recommendations,
    }


def _build_recommendations(
    scheme, eligible_count, funded_count, women_participation_pct,
    district_coverage, budget_utilization_pct,
):
    recs = []

    if eligible_count == 0:
        narrowing = []
        if scheme.get("district") not in (None, "All Districts"):
            narrowing.append(f"District = {scheme['district']}")
        if scheme.get("sector") not in (None, "All Sectors"):
            narrowing.append(f"Sector = {scheme['sector']}")
        if scheme.get("enterprise_type") not in (None, "All Types"):
            narrowing.append(f"Enterprise Type = {scheme['enterprise_type']}")
        if scheme.get("women_owned_only"):
            narrowing.append("Women-owned only")
        if scheme.get("startup_support_only"):
            narrowing.append("Startup support only")
        narrowing.append(f"Turnover ≤ ₹{scheme['turnover_limit_lakh']} lakh")
        narrowing.append(f"Investment ≤ ₹{scheme['investment_limit_lakh']} lakh")

        return [{
            "type": "no_eligible_msmes",
            "message": "No MSMEs in the sample dataset match this exact combination of criteria.",
            "reason": (
                "Current filters: " + "; ".join(narrowing) + ". Try relaxing one "
                "filter at a time (start with the most specific one, e.g. district "
                "or enterprise type) to find where the eligible pool opens up."
            ),
        }]

    if funded_count < eligible_count:
        shortfall = eligible_count - funded_count
        recs.append({
            "type": "increase_budget",
            "message": "Increase the maximum budget or reduce the subsidy amount.",
            "reason": (
                f"Only {funded_count} of {eligible_count} eligible MSMEs "
                f"({round(100*funded_count/eligible_count,1)}%) can be funded "
                f"at the current budget - {shortfall} eligible MSMEs are left out."
            ),
        })

    if funded_count > 0 and women_participation_pct < 25:
        recs.append({
            "type": "women_participation",
            "message": "Women entrepreneur participation is low for this scheme.",
            "reason": (
                f"Only {women_participation_pct}% of funded MSMEs are women-owned. "
                "Consider a women-owned priority weighting or a dedicated sub-quota."
            ),
        })

    if district_coverage:
        covered = set(district_coverage.keys())
        underserved = [d for d in TN_DISTRICTS if d not in covered]
        if scheme.get("district") in (None, "All Districts") and underserved:
            sample = ", ".join(underserved[:3])
            recs.append({
                "type": "district_gap",
                "message": f"{len(underserved)} districts receive zero benefit under this scheme.",
                "reason": (
                    f"No funded MSMEs were found in districts including {sample}. "
                    "This may reflect low MSME density there, or eligibility criteria "
                    "that don't fit local sector mix."
                ),
            })
        elif district_coverage:
            lowest_district = min(district_coverage, key=district_coverage.get)
            lowest_count = district_coverage[lowest_district]
            if lowest_count <= max(1, funded_count // 10):
                recs.append({
                    "type": "district_gap",
                    "message": f"{lowest_district} is comparatively underserved.",
                    "reason": (
                        f"{lowest_district} received only {lowest_count} of "
                        f"{funded_count} funded slots under current criteria."
                    ),
                })

    if budget_utilization_pct < 60:
        recs.append({
            "type": "reduce_subsidy",
            "message": "Budget utilization is low - consider a lower subsidy per unit or wider eligibility.",
            "reason": (
                f"Only {budget_utilization_pct}% of the allocated budget would be used, "
                "meaning the scheme is more restrictive than the budget allows for."
            ),
        })

    if scheme["turnover_limit_lakh"] < 10 and eligible_count < 20:
        recs.append({
            "type": "raise_turnover_limit",
            "message": "Turnover limit may be excluding otherwise-eligible MSMEs.",
            "reason": (
                f"With a turnover cap of ₹{scheme['turnover_limit_lakh']} lakh, only "
                f"{eligible_count} MSMEs qualify in the target segment. Raising the cap "
                "may broaden the eligible pool without major budget impact."
            ),
        })

    if not recs:
        recs.append({
            "type": "balanced",
            "message": "This scheme configuration looks reasonably balanced.",
            "reason": (
                "Budget utilization, district spread, and women participation are all "
                "within healthy ranges for the sample dataset."
            ),
        })

    return recs
