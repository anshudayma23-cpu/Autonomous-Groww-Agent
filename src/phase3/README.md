# Phase 3 — LLM Summarization

## Goal
Use LLMs (Groq) to extract themes and sentiments from clustered reviews.

## Scope
- **Extraction**: Identify the core issue/praise for each cluster.
- **Sentiment**: Classify cluster tone (Positive/Negative/Neutral).
- **Quotes**: Extract verbatim "Golden Quotes" for the report.
- **Provider**: Uses Groq (Llama 3) for high-speed inference.

## Status
✅ **Done**

## Details
- **Provider**: Groq SDK
- **Model**: `llama3-70b-8192`
- **Features**: 
    - Verbatim quote validation to prevent hallucinations.
    - JSON structured output enforcement.
    - Basic token volume monitoring.
