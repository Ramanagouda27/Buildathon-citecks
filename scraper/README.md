# Scheme scraper (pilot/demo data)

This folder contains a myScheme data-collection pipeline for NagarDrishti. The output is unverified reference data for development and demonstration; it must not be used as authoritative eligibility policy or to decide a person's eligibility.

## Pipeline

1. `scraper_selenium.py` pages through the myScheme listing API, then visits each scheme detail page with Selenium. It extracts descriptive fields from the listing and uses page text/regular expressions for selected benefits and eligibility fields.
2. The scraper writes `schemes_full.json`.
3. `clean_schema.py` normalizes fields and writes `schemes_final.json`. Unknown or invalid `gender`, `level`, `active`, `requiresBpl`, and `requiresDisability` values remain JSON `null`. Amount and land values remain strings so their currency and units are not discarded. Duplicate non-empty slugs keep the first record in input order.
4. `schemes_sample.json` is a curated 10-record subset for fast backend/frontend testing; it is not a separate source of truth.

The supplied sample is derived from the previously generated `schemes_final.json`. Legacy `gender`, BPL/disability, and `active` values that came from broad heuristics or defaults were cleared to `null`.

## Setup and run

Use Python 3.10 or later with Google Chrome installed, then install dependencies:

```shell
python -m pip install -r requirements.txt
```

Set `MYSCHEME_API_KEY` in the process environment using your local secret manager, then run:

```shell
python scraper_selenium.py
python clean_schema.py
```

Run the normalizer tests with:

```shell
python -m unittest test_clean_schema.py
```

Do not put API keys in source files, JSON, or this README. Do not commit `.env` files.

## Extraction limits

Several fields are inferred from page text rather than supplied as structured API values. Text matching can miss requirements or match unrelated context; an absent match stays `null` rather than becoming a negative eligibility result. Even populated heuristic values require source verification before they can be used as rules. `active` is not established by this scraper and remains `null`. Numeric age and income extraction is also heuristic; amount and land strings retain their units and need field-level validation before calculation.

The sample is for local testing only. Review myScheme terms and independently verify records before distributing the dataset or using it for decisions.
