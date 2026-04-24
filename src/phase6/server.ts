import { FastMCP } from "fastmcp";
import { google } from "googleapis";
import { z } from "zod";
import * as dotenv from "dotenv";

dotenv.config();

const server = new FastMCP({ name: "GrowwGmailServer", version: "1.0.0" });

/**
 * Gmail MCP Server
 * Exposes tools to send and draft emails via Gmail API.
 */

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

const gmail = google.gmail({ version: "v1", auth: oauth2Client });

server.addTool({
  name: "send_groww_summary",
  description: "Sends the weekly Groww review summary email to stakeholders.",
  parameters: z.object({
    recipient: z.string().email().describe("The email address of the recipient"),
    subject: z.string().describe("The subject of the email"),
    htmlBody: z.string().describe("The HTML content of the email"),
    textBody: z.string().describe("The plain text content of the email"),
  }),
  execute: async (args) => {
    try {
      const utf8Subject = `=?utf-8?B?${Buffer.from(args.subject).toString('base64')}?=`;
      const messageParts = [
        `To: ${args.recipient}`,
        'Content-Type: text/html; charset=utf-8',
        'MIME-Version: 1.0',
        `Subject: ${utf8Subject}`,
        '',
        args.htmlBody,
      ];
      const message = messageParts.join('\n');

      const encodedMessage = Buffer.from(message)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: encodedMessage,
        },
      });

      return {
        content: [{ type: "text", text: `✅ Successfully sent summary email to ${args.recipient}` }]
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
