# Phase-Wise Implementation Plan

This document outlines the detailed, step-by-step implementation plan for the Groww Play Store Reviews AI Agent, based on the established architecture constraints.

## Phase 0 — Foundations & Scaffolding
**Goal:** Establish the core project repository, tooling, and environment for the AI Agent (MCP Host).
**Scope:** 
- Initialize the TypeScript/Node.js or Python repository.
- Set up the basic skeleton for the AI Agent orchestrator.
- Implement configuration management (environment variables for API keys and settings).
- Setup structured logging.
- Install and configure testing frameworks (e.g., Jest/PyTest).
**Exit Criteria:**
- The repository compiles/runs successfully.
- Environment variables are securely loaded and validated.
- A "Hello World" unit test passes.
- Logs are structured (e.g., JSON format) and outputting correctly to stdout/files.

## Phase 1 — Review Ingestion (Google Play Scraper)
**Goal:** Safely scrape Groww app reviews from the Google Play Store and sanitize them.
**Scope:**
- Build a Google Play Store scraper to fetch Groww reviews based on the target ISO week (e.g., fetching the last 8-12 weeks).
- Define strict data schemas (e.g., Zod/Pydantic) for "Review" objects.
- Implement the PII Scrubber to strip Personally Identifiable Information before proceeding.
- Ensure reviews are treated purely as data strings to prevent prompt injection.
**Exit Criteria:**
- Groww reviews are successfully scraped from Google Play and mapped to the predefined schema.
- PII (names, emails, phone numbers) is verifiably removed from a test dataset of scraped reviews.
- Schema validation throws appropriate errors on malformed input.

## Phase 2 — Embeddings & Clustering
**Goal:** Group the sanitized Groww reviews logically to identify common topics and user sentiment themes.
**Scope:**
- Integrate an embedding model (e.g., OpenAI or Google embeddings).
- Write a script to vectorize the incoming Groww review texts.
- Implement a density-based clustering algorithm (e.g., UMAP + HDBSCAN) to group similar reviews.
- Write filtering logic to identify the most significant clusters and discard noise.
**Exit Criteria:**
- Inputting a diverse set of Groww reviews reliably outputs distinct, logical clusters.
- The system correctly handles a very small number of reviews (e.g., bypassing clustering or collapsing to a single cluster).
- Vectorization API latency and costs are monitored.

## Phase 3 — LLM Summarization
**Goal:** Extract insights, themes, and notable quotes from the clustered Play Store data using an LLM.
**Scope:**
- Integrate the LLM Engine (e.g., Claude 3.5 Sonnet, Gemini 1.5 Pro).
- Develop system prompts to extract the overarching theme, actionable insights, and 1-2 representative verbatim quotes per cluster.
- Implement validation to ensure extracted quotes exist verbatim in the source reviews.
- Implement token counting and strict cost limit checks per run.
**Exit Criteria:**
- The LLM consistently returns structured data (e.g., JSON) containing the theme, actions, and quotes.
- The token limit enforcer successfully aborts or truncates the process if the input is too large.
- Extracted quotes perfectly match the text from the scraped source reviews (no hallucinations).

## Phase 4 — Report & Email Rendering
**Goal:** Format the extracted Groww insights into the final deliverables.
**Scope:**
- Create the Renderer module.
- Build a structured template (Markdown or Doc-compatible JSON) for Google Docs.
- Build an HTML template and plain-text template for the Gmail summary.
**Exit Criteria:**
- The renderer generates a perfectly formatted Markdown/Doc string given mock LLM output.
- The renderer generates a responsive HTML email and clean text email given mock LLM output.

## Phase 5 — Google Docs MCP — Append Report
**Goal:** Build the isolated MCP server to handle Google Docs interactions securely and idempotently.
**Scope:**
- Initialize a standalone MCP Server project using **FastMCP** for Google Docs.
- Implement OAuth 2.0 flow for Google Docs API.
- Develop the `append_to_document` MCP tool using FastMCP's tool definition.
- Implement the idempotency logic: search the "Weekly Review Pulse — Groww" document for the stable section anchor (e.g., `Week {ISO_WEEK} - Groww`) before appending.
**Exit Criteria:**
- The MCP server successfully starts and exposes the `append_to_document` tool.
- Calling the tool appends text to a test Google Doc.
- Calling the tool a second time with the exact same anchor does NOT append duplicate text.

## Phase 6 — Gmail MCP — Deliver Email
**Goal:** Build the isolated MCP server to handle email distribution securely and idempotently.
**Scope:**
- Initialize a standalone MCP Server project using **FastMCP** for Gmail.
- Implement OAuth 2.0 flow for Gmail API.
- Develop the `draft_email` and `send_email` MCP tools using FastMCP's tool definition.
- Implement run-scoped idempotency checks (e.g., using a local SQLite DB, redis, or draft verification) to prevent duplicate weekly emails to stakeholders.
**Exit Criteria:**
- The MCP server successfully starts and exposes the email tools.
- Calling the tool successfully delivers an email to a test inbox.
- Calling the tool a second time for the same week is successfully blocked by the idempotency check.

## Phase 7 — Orchestration, Scheduling & Hardening
**Goal:** Tie all phases together into the final, auditable, scheduled workflow for Groww.
**Scope:**
- Connect the AI Agent (Host) to the two MCP servers.
- Chain Phase 1 through 6 into a single execution workflow.
- Implement the weekly cron scheduler (e.g., Monday morning IST).
- Build the CLI tool to allow manual backfilling for a specific `ISO_WEEK`.
- Finalize the audit logging to record delivery identifiers.
**Exit Criteria:**
- The CLI command successfully runs the entire pipeline end-to-end.
- Audit logs contain the exact Doc anchor and Gmail message ID upon completion.
- End-to-end tests pass, proving idempotency and safety across the entire system.
