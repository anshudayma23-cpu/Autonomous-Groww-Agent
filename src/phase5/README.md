# Phase 5 — Google Docs MCP

## Goal
Build and authorize an MCP Server to append formatted reports to a shared Google Doc.

## Scope
- **MCP Framework**: Built using **FastMCP** for rapid tool definition.
- **MCP Tool**: `append_to_document` functionality.
- **Authentication**: Secure OAuth flow via MCP (Isolated from Host).
- **Idempotency**: Stable anchor detection to prevent duplicate reports.

## Status
✅ **Done**

## Details
- **Implementation**: Standalone MCP server using **FastMCP**.
- **Tool**: `append_to_groww_report` with idempotency logic.
- **Transport**: Standard I/O (stdio).
