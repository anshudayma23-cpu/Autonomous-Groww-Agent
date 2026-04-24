import { FastMCP } from "fastmcp";
import { google } from "googleapis";
import { z } from "zod";
import * as dotenv from "dotenv";

dotenv.config();

const server = new FastMCP({ name: "GrowwDocsServer", version: "1.0.0" });

/**
 * Google Docs MCP Server
 * Exposes tools to modify Google Docs idempotently.
 */

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

const docs = google.docs({ version: "v1", auth: oauth2Client });

server.addTool({
  name: "append_to_groww_report",
  description: "Appends a weekly review report to the Groww Google Doc. Prevents duplicates by checking for a week-specific anchor.",
  parameters: z.object({
    documentId: z.string().describe("The ID of the Google Doc to modify"),
    content: z.string().describe("The Markdown content to append"),
    week: z.string().describe("The ISO week identifier (e.g., 2026-W17)"),
  }),
  execute: async (args) => {
    try {
      const doc = await docs.documents.get({ documentId: args.documentId });
      const docText = JSON.stringify(doc.data);
      
      const anchor = `[Week ${args.week} - Groww Review Pulse]`;
      
      if (docText.includes(anchor)) {
        return {
          content: [{ type: "text", text: `⚠️ Skipping append: Anchor ${anchor} already exists in the document.` }]
        };
      }

      // Append content to the end of the document
      await docs.documents.batchUpdate({
        documentId: args.documentId,
        requestBody: {
          requests: [
            {
              insertText: {
                endOfSegmentLocation: {},
                text: `\n\n${args.content}`
              }
            }
          ]
        }
      });

      return {
        content: [{ type: "text", text: `✅ Successfully appended report for week ${args.week} to document ${args.documentId}` }]
      };
    } catch (error: any) {
      return {
        content: [{ type: "text", text: `❌ Error: ${error.message}` }],
        isError: true
      };
    }
  }
});

server.start({ transportType: "stdio" });
