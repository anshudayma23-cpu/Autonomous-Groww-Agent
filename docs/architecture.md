# AI Agent Architecture: Groww Play Store Reviews via MCP

## 1. System Overview
The system is an AI-driven automation agent designed to ingest Google Play Store reviews specifically for the **Groww** application via a scraper, summarize them, and deliver weekly reports. The agent acts exclusively as a **Model Context Protocol (MCP) Host/Client**. It does not embed Google credentials or communicate directly with Google REST APIs. Instead, it relies entirely on dedicated MCP Servers to handle delivery to Google Docs and Gmail.

## 2. Core Components

### 2.1. AI Agent Core (MCP Host)
The orchestrator of the system responsible for data processing, reasoning, and calling MCP tools.
- **Play Store Scraper Module:** Fetches raw reviews for Groww from the Google Play Store.
- **PII Scrubber:** Cleanses review text before it reaches the LLM and before final publishing.
- **Data Processor:** Treats incoming reviews strictly as data (preventing prompt injection).
- **LLM Engine:** Performs clustering and summarization to extract key themes, notable quotes, and actionable insights specifically for Groww.
- **Renderer:** Formats the generated insights into structured content for Google Docs and HTML/text for Gmail.
- **Job Manager:** Enforces cost and token limits per run.

### 2.2. Google Docs MCP Server
A decoupled service built using **FastMCP** that exposes tools to modify Google Docs.
- **Tools:** Batch update, append to document.
- **Responsibilities:** Uses the Google Docs API to append the weekly Groww report to a shared document (e.g., "Weekly Review Pulse — Groww").

### 2.3. Gmail MCP Server
A decoupled service built using **FastMCP** that exposes tools for email management.
- **Tools:** Draft, create, send emails.
- **Responsibilities:** Uses the Gmail API to distribute the summary report to Groww stakeholders.

## 3. Workflow & Data Flow

1. **Trigger:** The system runs on a scheduled weekly cadence (e.g., Monday morning IST). A CLI tool is also available to trigger backfills for any given ISO week.
2. **Ingestion & Safety:** Play Store reviews for Groww for the specified week are scraped and passed through the PII Scrubber.
3. **Summarization:** The cleansed reviews are sent to the LLM for clustering and theme extraction.
4. **Rendering:** The output is formatted appropriately for its delivery destinations.
5. **Delivery via MCP:**
   - The Agent calls the Google Docs MCP Server to append the formatted report.
   - The Agent calls the Gmail MCP Server to send the summary email.
6. **Audit Logging:** The system records metadata, including the ISO week, document heading anchors, and email message IDs.

## 4. Operational Requirements

### 4.1. Idempotency
Rerunning the job for the same ISO week must be safe and produce no duplicate outputs.
- **Google Docs:** Enforced by creating and checking a **stable section anchor** (e.g., "ISO Week X - Groww") in the document before appending. If the anchor exists, the append is skipped or updated.
- **Gmail:** Enforced via a **run-scoped idempotency check** to ensure the same weekly email is not sent twice.

### 4.2. Auditability
Every execution is fully traceable. The agent logs:
- What was sent.
- When it was sent.
- Which ISO week the run was for.
- Delivery identifiers (e.g., Doc heading IDs, Gmail message IDs).

### 4.3. Safety and Quality Constraints
- **Security:** Reviews are sanitized for PII.
- **Prompt Injection:** Strict separation of data (reviews) and instructions (system prompt).
- **Resource Management:** Hard limits on API costs and token usage per run to prevent runaway executions.

## 5. Explicit Design Constraints
- **NO Direct API Calls:** The Agent must not invoke Google Workspace REST APIs directly.
- **NO Embedded Credentials:** The Agent core must not store or manage Google OAuth tokens. All authentication and API interactions are the strict responsibility of the isolated MCP Servers.
