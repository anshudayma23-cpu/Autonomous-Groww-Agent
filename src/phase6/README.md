# Phase 6 — Gmail MCP

## Goal
Build and authorize an MCP Server to deliver summary emails.

## Scope
- **MCP Framework**: Built using **FastMCP** for rapid tool definition.
- **MCP Tool**: `send_email` functionality.
- **Authentication**: Secure OAuth flow via MCP (Isolated from Host).
- **Delivery**: Orchestration of weekly pulse alerts to stakeholders.

## Status
✅ **Done**

## Details
- **Implementation**: Standalone MCP server using **FastMCP**.
- **Tool**: `send_groww_summary` with HTML/Text support.
- **Transport**: Standard I/O (stdio).
