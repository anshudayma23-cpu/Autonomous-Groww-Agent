# Phase 4 — Report & Email Rendering

## Goal
Transform raw LLM insights into professional, formatted documents.

## Scope
- **Docs Layout**: Structured headers, tables, and quote blocks for Google Docs.
- **Email Content**: Concise executive summary for the email body.
- **Idempotency**: Generation of stable anchors for document appending.

## Status
✅ **Done**

## Details
- **Markdown (Google Docs)**: Optimized for structured appending with `[Week {ISO} - Groww Review Pulse]` anchors.
- **HTML (Gmail)**: Responsive template with Groww-themed gradients (`#00d09c`) and modern typography (Inter).
- **Text (Fallback)**: Clean, structured plain-text version for accessibility.
