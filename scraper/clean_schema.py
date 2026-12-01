"""Normalize myScheme records while preserving unknown eligibility values."""

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent
INPUT = ROOT / "schemes_full.json"
OUTPUT = ROOT / "schemes_final.json"

EDUCATION_MAP = {
    "phd": "DOCTORATE",
    "doctorate": "DOCTORATE",
    "postgraduate": "POSTGRADUATE",
    "post graduation": "POSTGRADUATE",
    "post-graduation": "POSTGRADUATE",
    "pg": "POSTGRADUATE",
    "masters": "POSTGRADUATE",
    "graduate": "GRADUATE",
    "graduation": "GRADUATE",
    "degree": "GRADUATE",
    "ug": "GRADUATE",
    "diploma": "DIPLOMA",
    "iti": "ITI",
    "hsc": "HSC",
    "12th": "HSC",
    "higher secondary": "HSC",
    "intermediate": "HSC",
    "secondary": "SECONDARY",
    "10th": "SECONDARY",
    "matriculation": "SECONDARY",
    "matric": "SECONDARY",
    "primary": "PRIMARY",
    "none": "NONE",
}


def to_list(value):
    if value is None:
        return []
    return value if isinstance(value, list) else [value]


def clean_text(value):
    if value is None:
        return None
    if isinstance(value, str):
        return value.strip() or None
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return str(value)
    return None


def clean_enum(value, allowed):
    if not isinstance(value, str):
        return None
    normalized = value.strip().casefold()
    return next((item for item in allowed if item.casefold() == normalized), None)


def clean_gender(value):
    return clean_enum(value, ("All", "Male", "Female"))


def clean_level(value):
    return clean_enum(value, ("Central", "State"))


def clean_age(value):
    if value is None or isinstance(value, bool):
        return None
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def clean_income(value):
    if value is None or isinstance(value, bool):
        return None
    try:
        return int(str(value).replace(",", "").replace("₹", "").strip())
    except (TypeError, ValueError):
        return None


def clean_nullable_bool(value):
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        normalized = value.strip().casefold()
        if normalized in ("true", "yes", "1"):
            return True
        if normalized in ("false", "no", "0"):
            return False
    return None


def clean_education(value):
    if not isinstance(value, str) or not value.strip():
        return None
    normalized = value.casefold().strip()
    for keyword, level in EDUCATION_MAP.items():
        if keyword in normalized:
            return level
    return None


def clean_scheme(scheme):
    return {
        "id": clean_text(scheme.get("id")),
        "slug": clean_text(scheme.get("slug")),
        "name": clean_text(scheme.get("name")),
        "shortTitle": clean_text(scheme.get("shortTitle")),
        "description": clean_text(scheme.get("description")),
        "level": clean_level(scheme.get("level")),
        "schemeFor": clean_text(scheme.get("schemeFor")),
        "schemeCategory": to_list(scheme.get("schemeCategory")),
        "beneficiaryState": to_list(scheme.get("beneficiaryState")),
        "tags": to_list(scheme.get("tags")),
        "closeDate": clean_text(scheme.get("closeDate")),
        "priority": scheme.get("priority"),
        "benefitAmount": clean_text(scheme.get("benefitAmount")),
        "benefitType": clean_text(scheme.get("benefitType")),
        "minAge": clean_age(scheme.get("minAge")),
        "maxAge": clean_age(scheme.get("maxAge")),
        "gender": clean_gender(scheme.get("gender")),
        "maxIncome": clean_income(scheme.get("maxIncome")),
        "eligibleCategories": to_list(scheme.get("eligibleCategories")),
        "occupation": clean_text(scheme.get("occupation")),
        "requiresBpl": clean_nullable_bool(scheme.get("requiresBpl")),
        "requiresDisability": clean_nullable_bool(
            scheme.get("requiresDisability")
        ),
        "maxLandAllowed": clean_text(scheme.get("maxLandAllowed")),
        "targetEducationLevel": clean_education(
            scheme.get("targetEducationLevel")
        ),
        "officialWebsite": clean_text(scheme.get("officialWebsite")),
        "helpline": clean_text(scheme.get("helpline")),
        "active": clean_nullable_bool(scheme.get("active")),
    }


def deduplicate_schemes(schemes):
    """Keep the first record for each non-empty slug; retain records without one."""
    seen_slugs = set()
    result = []
    for scheme in schemes:
        slug = clean_text(scheme.get("slug"))
        if slug:
            key = slug.casefold()
            if key in seen_slugs:
                continue
            seen_slugs.add(key)
        result.append(scheme)
    return result


def main():
    with INPUT.open(encoding="utf-8") as source:
        schemes = json.load(source)
    if not isinstance(schemes, list):
        raise ValueError(f"{INPUT.name} must contain a JSON array")

    cleaned = [clean_scheme(scheme) for scheme in schemes]
    unique = deduplicate_schemes(cleaned)
    removed = len(cleaned) - len(unique)
    with OUTPUT.open("w", encoding="utf-8") as destination:
        json.dump(unique, destination, indent=2, ensure_ascii=False)

    print(f"Saved {len(unique)} schemes to {OUTPUT.name}; removed {removed} duplicate slugs.")


if __name__ == "__main__":
    main()
