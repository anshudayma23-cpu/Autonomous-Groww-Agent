import { logger, config } from '../phase0';
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import path from "path";

/**
 * Phase 6: Gmail MCP Integration
 * Helper to call the standalone Gmail MCP server.
 */
export async function sendSummaryEmail(html: string, text: string, week: string) {
  logger.info(`Orchestrating Gmail MCP call for Week ${week}`);

  const isCompiled = __filename.endsWith('.js');
  const serverPath = isCompiled 
    ? path.join(__dirname, 'server.js')
    : path.join(__dirname, 'server.ts');

  const transport = new StdioClientTransport({
    command: isCompiled ? "node" : "npx",
    args: isCompiled 
      ? [serverPath] 
      : ["-y", "ts-node", "--transpile-only", serverPath],
  });

  const client = new Client(
    { name: "GrowwAgentHost", version: "1.0.0" },
    { capabilities: {} }
  );

  try {
    await client.connect(transport);
    
    const result = await client.callTool({
      name: "send_groww_summary",
      arguments: {
        recipient: config.GMAIL_RECIPIENT,
        subject: `Groww Review Pulse — Week ${week}`,
        htmlBody: html,
        textBody: text
      }
    }, undefined, { timeout: 300000 });

    logger.info(`MCP Result: ${JSON.stringify(result)}`);
    return result;
  } catch (error: any) {
    logger.error(`❌ Failed to call Gmail MCP: ${error.message}`);
    throw error;
  } finally {
    await transport.close();
  }
}
