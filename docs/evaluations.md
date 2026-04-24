# Phase-Wise Evaluations

This document defines how to evaluate the success, quality, and performance of each phase during development of the Groww Play Store Reviews Agent.

## Phase 0 — Foundations & Scaffolding
- **Evaluation Method:** Code review and CI pipeline execution.
- **Metrics:** 
  - 100% passing build.
  - 0 linting errors.
  - Configuration validation passes with both valid and invalid mock environment variables.

## Phase 1 — Review Ingestion (Google Play Scraper)
- **Evaluation Method:** Automated testing against live Play Store endpoints and a mock dataset containing known PII and prompt injection attempts.
- **Metrics:** 
  - **Scraper Reliability:** Successfully fetches 100% of available Groww reviews within the target date window without IP bans.
  - **Recall:** 100% of defined PII formats (emails, standard phone numbers, credit cards) are scrubbed.
  - **Integrity:** The system does not execute any instructions embedded inside the review text.

## Phase 2 — Embeddings & Clustering
- **Evaluation Method:** Manual review of clusters using a benchmark dataset of scraped Groww reviews.
- **Metrics:** 
  - **Silhouette Score:** To mathematically measure the cohesion and separation of UMAP+HDBSCAN clusters.
  - **Human Eval:** Do the clusters make logical sense to a human reader familiar with the Groww app? (Target: >85% satisfaction).

## Phase 3 — LLM Summarization
- **Evaluation Method:** LLM-as-a-judge and manual spot-checking.
- **Metrics:**
  - **Hallucination Rate:** 0% tolerance for hallucinated quotes. Every quote must exist verbatim in the source Groww review cluster.
  - **Formatting:** 100% adherence to the requested JSON schema output.
  - **Cost:** Average cost per run must remain under the defined budget threshold.

## Phase 4 — Report & Email Rendering
- **Evaluation Method:** Visual QA and rendering tests across platforms.
- **Metrics:**
  - HTML renders correctly in major email clients (Gmail web, Apple Mail, Outlook).
  - Google Docs template ("Weekly Review Pulse — Groww") is structurally sound, readable, and visually distinct.

## Phase 5 — Google Docs MCP — Append Report
- **Evaluation Method:** Integration testing against a dedicated test Google Doc.
- **Metrics:**
  - **Idempotency Success Rate:** 100%. Running the tool 10 times in a row with the same week should result in only 1 actual append to the Groww doc.
  - **Latency:** Appends should complete within acceptable API limits without timing out.

## Phase 6 — Gmail MCP — Deliver Email
- **Evaluation Method:** Integration testing against a test Gmail inbox.
- **Metrics:**
  - **Idempotency Success Rate:** 100%. Running the tool 10 times should result in only 1 email sent for the week.
  - **Deliverability:** Emails should not be flagged as spam in the stakeholders' inbox.

## Phase 7 — Orchestration, Scheduling & Hardening
- **Evaluation Method:** End-to-end dry runs over multiple simulated weeks.
- **Metrics:**
  - **Reliability:** Job completes successfully without manual intervention 100% of the time.
  - **Audit Completeness:** 100% of runs accurately log the required delivery identifiers (Doc headers, Gmail message IDs).
