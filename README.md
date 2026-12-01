# NagarDrishti (नगर दृष्टि)

Citizen-facing governance and transparency platform for **Government Scheme Discovery** and **Local Project Transparency**, built for a 5-hour buildathon sprint.

> **Transparency & Data Integrity Notice:**  
> All sample scheme and local project records in this buildathon prototype are **pilot / demonstration data** for educational and showcase purposes only. NagarDrishti does not approve scheme applications, disburse funds, certify physical project completion, or allege corruption.

---

## Core Architecture Rules

1. **Deterministic Backend Logic (Java):** All scheme eligibility checks (age, gender, income, category, marital status, state/central scope) and numerical calculations (budget vs. spend, completion %, summary counts) are executed deterministically in Spring Boot services—never delegated to an LLM.
2. **Grounded Conversational Explainer (`AI Sahayak`):** The Google Gemini API is invoked via a zero-dependency **Java 21 `HttpClient`** service (`AiService.java`) strictly to explain pre-retrieved database records and computed results in plain language without inventing rules, benefits, budgets, or sources.
3. **No Secret Commits:** API keys and database credentials are injected via environment variables or local untracked config files.

---

## Tech Stack

- **Backend:** Java 21 (LTS), Spring Boot 3.x (Spring Web, Spring Data JPA)
- **Database:** PostgreSQL
- **Frontend:** React.js
- **AI Integration:** Google Gemini API (pure Java 21 `java.net.http.HttpClient`)
- **Version Control:** Git & GitHub (`Ramanagouda27/Buildathon-citecks`)

---

## 5-Hour Phased Commit Plan

- **Commit 1:** Repository foundation (`.gitignore`, `README.md`)
- **Commit 2:** Backend folder structure, `pom.xml`, PostgreSQL JPA entities, repositories, and curated seed JSON (`schemes.json`, `projects.json`)
- **Commit 3:** Deterministic services (`SchemeService`, `ProjectService`) and REST endpoints (`POST /api/schemes/eligible`, `GET /api/projects/locality`, etc.)
- **Commit 4:** React citizen frontend (profile intake, eligible scheme cards, locality project transparency cards)
- **Commit 5:** Grounded `AI Sahayak` integration (`AiService`, `POST /api/ai/assistant`, chat UI with verified source citations)
- **Commit 6:** Polish, pilot/demo badges, empty/error states, and 3-minute pitch rehearsal

---

## Local Setup & Running

### Prerequisites
- Java 21+ (`java -version`)
- Maven 3.9+ (`mvn -version`)
- PostgreSQL 15+ running locally
- Node.js 18+ & npm (for React frontend)

### 1. Configure PostgreSQL & Environment Variables
Create database `nagardrishti_db` in PostgreSQL, then set environment variables in your shell:

```bash
export SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/nagardrishti_db"
export SPRING_DATASOURCE_USERNAME="postgres"
export SPRING_DATASOURCE_PASSWORD="your_postgres_password"
export GEMINI_API_KEY="your_gemini_api_key"