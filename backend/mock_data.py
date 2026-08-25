"""
Synthetic MSME dataset generator.

IMPORTANT: This data is entirely synthetic. It exists so the simulation
engine has something realistic to run against for demo purposes. Every
API response that includes this data is tagged `"synthetic": true` so the
frontend can render a visible "Sample Data" watermark and nobody mistakes
it for a real government register.
"""
import random

TN_DISTRICTS = [
    "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem",
    "Tirunelveli", "Erode", "Vellore", "Thoothukudi", "Dindigul",
    "Thanjavur", "Kanchipuram", "Tiruppur", "Namakkal", "Karur",
    "Cuddalore", "Nagapattinam", "Villupuram", "Krishnagiri", "Sivaganga",
]

SECTORS = [
    "Textiles", "Food Processing", "Engineering & Fabrication",
    "Handicrafts", "IT & Software Services", "Auto Components",
    "Chemicals & Plastics", "Leather & Footwear", "Agro-based",
    "Electronics & Electricals",
]

ENTERPRISE_TYPES = ["Micro", "Small", "Medium"]

FIRST_TOKENS = [
    "Amman", "Sri", "Vel", "Kaveri", "Sakthi", "Anna", "Murugan", "Lakshmi",
    "Bharani", "Thendral", "Nilgiri", "Sankar", "Meenakshi", "Vinayaga",
]
SUFFIX_TOKENS = {
    "Textiles": ["Weaves", "Looms", "Fabrics", "Textile Mills"],
    "Food Processing": ["Foods", "Agro Foods", "Mill", "Snacks Co"],
    "Engineering & Fabrication": ["Engineering Works", "Fabricators", "Industries"],
    "Handicrafts": ["Crafts", "Artisans", "Handicrafts Co"],
    "IT & Software Services": ["Softech", "Infotech", "Systems", "Technologies"],
    "Auto Components": ["Auto Components", "Motors Ltd", "Auto Industries"],
    "Chemicals & Plastics": ["Chemicals", "Polymers", "Plastics Ltd"],
    "Leather & Footwear": ["Leathers", "Tanners", "Footwear Co"],
    "Agro-based": ["Agro Industries", "Agro Products", "Farms Co"],
    "Electronics & Electricals": ["Electronics", "Electricals", "Circuits Ltd"],
}


def _business_name(sector: str, rng: random.Random) -> str:
    return f"{rng.choice(FIRST_TOKENS)} {rng.choice(SUFFIX_TOKENS[sector])}"


def generate_msme_dataset(n: int = 500, seed: int = 42):
    rng = random.Random(seed)
    records = []
    for i in range(1, n + 1):
        sector = rng.choice(SECTORS)
        enterprise_type = rng.choices(
            ENTERPRISE_TYPES, weights=[0.6, 0.3, 0.1], k=1
        )[0]
        district = rng.choice(TN_DISTRICTS)

        if enterprise_type == "Micro":
            turnover = round(rng.uniform(2, 50), 1)
            investment = round(rng.uniform(1, 25), 1)
            employees = rng.randint(1, 9)
        elif enterprise_type == "Small":
            turnover = round(rng.uniform(50, 500), 1)
            investment = round(rng.uniform(25, 500), 1)
            employees = rng.randint(10, 49)
        else:
            turnover = round(rng.uniform(500, 2500), 1)
            investment = round(rng.uniform(500, 1000), 1)
            employees = rng.randint(50, 250)

        records.append({
            "id": i,
            "business_name": _business_name(sector, rng),
            "district": district,
            "sector": sector,
            "enterprise_type": enterprise_type,
            "employees": employees,
            "turnover_lakh": turnover,
            "investment_lakh": investment,
            "women_owned": rng.random() < 0.28,
            "years_in_operation": rng.randint(0, 20),
            "is_startup": rng.randint(0, 20) <= 3,
        })
    return records


MSME_DATASET = generate_msme_dataset()
