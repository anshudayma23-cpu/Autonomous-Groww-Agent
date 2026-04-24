# Phase 1 — Review Ingestion (Google Play Scraper)

## Goal
Safely scrape Groww app reviews from the Google Play Store and sanitize them.

## Scope
- **Scraper**: High-volume token-based pagination for Google Play.
- **Quality Filters**: 4+ words, English only, no emojis.
- **PII Scrubbing**: Removal of emails and phone numbers.
- **Persistence**: Saves results to `data/reviews.json`.

## Status
✅ **Completed** (Supports 1000+ reviews)
