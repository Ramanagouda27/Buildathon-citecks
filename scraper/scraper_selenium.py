"""Collect scheme listing data and cautiously extract detail-page fields."""

import json
import os
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.common.exceptions import TimeoutException, WebDriverException
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait
from webdriver_manager.chrome import ChromeDriverManager


ROOT = Path(__file__).resolve().parent
LIST_URL = "https://api.myscheme.gov.in/search/v6/schemes"
DETAIL_URL = "https://www.myscheme.gov.in/schemes/{slug}"
PAGE_SIZE = 50
WORKERS = 5
WAIT_TIME = 8
OUTPUT = ROOT / "schemes_full.json"
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36"
)


def build_session():
    api_key = os.environ.get("MYSCHEME_API_KEY")
    if not api_key:
        raise RuntimeError(
            "Set MYSCHEME_API_KEY in the process environment before scraping."
        )

    session = requests.Session()
    session.headers.update(
        {
            "accept": "application/json, text/plain, */*",
            "origin": "https://www.myscheme.gov.in",
            "user-agent": USER_AGENT,
            "x-api-key": api_key,
        }
    )
    return session


def fetch_page(session, offset):
    response = session.get(
        LIST_URL,
        params={
            "lang": "en",
            "q": "[]",
            "keyword": "",
            "sort": "schemename-asc",
            "from": offset,
            "size": PAGE_SIZE,
        },
        timeout=30,
    )
    response.raise_for_status()
    return response.json()


def clean_listing_item(item):
    fields = item.get("fields") or {}
    return {
        "id": item.get("id"),
        "slug": fields.get("slug"),
        "name": fields.get("schemeName"),
        "shortTitle": fields.get("schemeShortTitle"),
        "description": fields.get("briefDescription"),
        "level": fields.get("level"),
        "schemeFor": fields.get("schemeFor"),
        "schemeCategory": fields.get("schemeCategory"),
        "beneficiaryState": fields.get("beneficiaryState"),
        "tags": fields.get("tags"),
        "closeDate": fields.get("schemeCloseDate"),
        "priority": fields.get("priority"),
    }


def get_all_schemes(session):
    first_page = fetch_page(session, 0)
    total = first_page["data"]["summary"]["total"]
    first_items = first_page["data"]["hits"]["items"]
    schemes = [clean_listing_item(item) for item in first_items]
    offset = len(first_items)

    while offset < total:
        page = fetch_page(session, offset)
        items = page["data"]["hits"]["items"]
        if not items:
            raise RuntimeError(f"Listing API returned no items at offset {offset}.")
        schemes.extend(clean_listing_item(item) for item in items)
        offset += len(items)
        print(f"Collected {len(schemes)} of {total} schemes.")
        time.sleep(0.5)

    return schemes


def make_driver():
    options = Options()
    options.add_argument("--headless")
    options.add_argument("--disable-gpu")
    options.add_argument("--window-size=1280,800")
    options.add_argument(f"--user-agent={USER_AGENT}")
    service = Service(ChromeDriverManager().install())
    return webdriver.Chrome(service=service, options=options)


def get_section_text(driver, heading):
    try:
        headers = driver.find_elements(
            By.XPATH,
            f"//h2[contains(text(),'{heading}')] | "
            f"//h3[contains(text(),'{heading}')] | "
            f"//div[contains(@class,'heading') and contains(text(),'{heading}')]",
        )
        if headers:
            return headers[0].find_element(By.XPATH, "..").text.replace(
                heading, ""
            ).strip()
    except WebDriverException as error:
        print(f"Could not read the {heading!r} section: {error}")
        return None
    return None


def find_amount(text):
    match = re.search(
        r"(?:₹|INR|Rs\.?)\s*[\d,]+(?:\.\d+)?"
        r"(?:\s*(?:per\s+(?:month|year|annum)|monthly|annually))?",
        text,
        re.IGNORECASE,
    )
    return match.group(0).strip() if match else None


def find_age(text):
    match = re.search(
        r"age[^\d]*(\d+)[^\d]*(?:to|-|and)[^\d]*(\d+)",
        text,
        re.IGNORECASE,
    )
    if match:
        return int(match.group(1)), int(match.group(2))
    match = re.search(r"(\d+)\s*(?:to|-)\s*(\d+)\s*years", text, re.IGNORECASE)
    if match:
        return int(match.group(1)), int(match.group(2))
    match = re.search(r"above\s*(\d+)\s*years", text, re.IGNORECASE)
    if match:
        return int(match.group(1)), None
    match = re.search(r"below\s*(\d+)\s*years", text, re.IGNORECASE)
    if match:
        return None, int(match.group(1))
    return None, None


def find_gender(text):
    if re.search(
        r"\b(?:all genders|any gender|irrespective of gender|regardless of gender)\b",
        text,
        re.IGNORECASE,
    ):
        return "All"
    if re.search(r"\b(?:women|females?|girls?)\s+only\b", text, re.IGNORECASE):
        return "Female"
    if re.search(r"\b(?:men|males?|boys?)\s+only\b", text, re.IGNORECASE):
        return "Male"
    return None


def find_income(text):
    match = re.search(
        r"(?:annual\s+)?income[^\d]*(?:below|less than|not exceed|up to)"
        r"[^\d]*([\d,]+)",
        text,
        re.IGNORECASE,
    )
    return match.group(1).replace(",", "") if match else None


def find_requirement(text, subject_pattern):
    for match in re.finditer(subject_pattern, text, re.IGNORECASE):
        start = max(0, match.start() - 70)
        end = min(len(text), match.end() + 70)
        context = text[start:end]
        if re.search(
            r"\bnot\s+(?:required|mandatory|needed|necessary)\b",
            context,
            re.IGNORECASE,
        ):
            return False
        if re.search(
            r"\b(?:required|mandatory|must|shall|need(?:s)? to)\b",
            context,
            re.IGNORECASE,
        ):
            return True
    return None


def find_categories(text):
    categories = []
    for pattern, category in (
        (r"\bSC\b|scheduled caste", "SC"),
        (r"\bST\b|scheduled tribe", "ST"),
        (r"\bOBC\b|other backward", "OBC"),
        (r"\bgeneral category|open category", "General"),
    ):
        if re.search(pattern, text, re.IGNORECASE):
            categories.append(category)
    return categories or None


def find_education(text):
    levels = (
        ("DOCTORATE", r"\bPh\.?D\b|doctorate"),
        ("POSTGRADUATE", r"post.?graduat|master'?s degree"),
        ("GRADUATE", r"\bgraduat(?:e|ion)\b"),
        ("DIPLOMA", r"\bdiploma\b"),
        ("ITI", r"\bITI\b"),
        ("HSC", r"\b12th\b|higher secondary|intermediate"),
        ("SECONDARY", r"\b10th\b|matric"),
        ("PRIMARY", r"\bprimary\b"),
    )
    for value, pattern in levels:
        if re.search(pattern, text, re.IGNORECASE):
            return value
    return None


def find_land(text):
    match = re.search(
        r"land[^\d]*([\d.]+\s*(?:hectares?|acres?|bighas?))",
        text,
        re.IGNORECASE,
    )
    return match.group(1).strip() if match else None


def find_website(driver):
    links = driver.find_elements(
        By.XPATH,
        "//a[contains(text(),'Apply') or contains(text(),'Official') "
        "or (contains(@href,'http') and not(contains(@href,'myscheme')))]",
    )
    for link in links:
        href = link.get_attribute("href")
        if href and href.startswith("http") and "myscheme" not in href:
            return href
    return None


def find_helpline(text):
    match = re.search(
        r"(?:helpline|toll.?free|contact)[^\d]*(\d[\d\s-]{8,})",
        text,
        re.IGNORECASE,
    )
    if match:
        return match.group(1).strip()
    match = re.search(r"\b1[89]00[\s-]?\d{3}[\s-]?\d{4}\b", text)
    return match.group(0) if match else None


def extract_fields(driver, slug):
    try:
        driver.get(DETAIL_URL.format(slug=slug))
        WebDriverWait(driver, WAIT_TIME).until(
            EC.presence_of_element_located(
                (
                    By.XPATH,
                    "//*[contains(text(),'Benefits') or "
                    "contains(text(),'Eligibility') or "
                    "contains(text(),'Details')]",
                )
            )
        )
        page_text = driver.find_element(By.TAG_NAME, "body").text
    except (TimeoutException, WebDriverException) as error:
        print(f"Could not load detail page for {slug!r}: {error}")
        return {}

    eligibility_text = get_section_text(driver, "Eligibility") or ""
    min_age, max_age = find_age(eligibility_text)
    return {
        "benefitAmount": find_amount(page_text),
        "benefitType": get_section_text(driver, "Benefits"),
        "minAge": min_age,
        "maxAge": max_age,
        "gender": find_gender(eligibility_text),
        "maxIncome": find_income(eligibility_text),
        "eligibleCategories": find_categories(eligibility_text),
        "occupation": None,
        "requiresBpl": find_requirement(
            eligibility_text, r"\bBPL\b|below poverty line"
        ),
        "requiresDisability": find_requirement(
            eligibility_text,
            r"disabilit\w*|differently abled|divyang|handicap|persons? with disabilities",
        ),
        "maxLandAllowed": find_land(eligibility_text),
        "targetEducationLevel": find_education(eligibility_text),
        "officialWebsite": find_website(driver),
        "helpline": find_helpline(page_text),
        "active": None,
    }


def scrape_chunk(schemes, worker_id):
    driver = make_driver()
    results = []
    try:
        for scheme in schemes:
            slug = scheme.get("slug")
            if slug:
                scheme.update(extract_fields(driver, slug))
            results.append(scheme)
            print(f"Worker {worker_id}: {len(results)} of {len(schemes)}")
    finally:
        driver.quit()
    return results


def main():
    session = build_session()
    schemes = get_all_schemes(session)
    chunk_size = max(1, (len(schemes) + WORKERS - 1) // WORKERS)
    chunks = [
        schemes[index : index + chunk_size]
        for index in range(0, len(schemes), chunk_size)
    ]
    results_by_chunk = [None] * len(chunks)

    with ThreadPoolExecutor(max_workers=WORKERS) as executor:
        futures = {
            executor.submit(scrape_chunk, chunk, index + 1): index
            for index, chunk in enumerate(chunks)
        }
        for future in as_completed(futures):
            results_by_chunk[futures[future]] = future.result()

    results = [scheme for chunk in results_by_chunk for scheme in chunk]
    with OUTPUT.open("w", encoding="utf-8") as destination:
        json.dump(results, destination, indent=2, ensure_ascii=False)
    print(f"Saved {len(results)} schemes to {OUTPUT.name}.")


if __name__ == "__main__":
    main()
