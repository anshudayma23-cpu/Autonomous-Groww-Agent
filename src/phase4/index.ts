/**
 * Phase 4: Report & Email Rendering
 * Goal: Format extracted Groww insights into final deliverables.
 */

import { Summary } from '../phase3';
import { logger } from '../phase0';

/**
 * Renders a Markdown section for Google Docs.
 * Includes a stable anchor for idempotency.
 */
export function renderDocSection(week: string, summaries: Summary[]): string {
  logger.info(`Rendering markdown section for week ${week}`);

  const anchor = `[Week ${week} - Groww Review Pulse]`;
  let markdown = `${anchor}\n\n`;
  markdown += `## 🚀 Week ${week} - Groww Review Pulse\n\n`;
  
  if (summaries.length === 0) {
    markdown += "_No significant review clusters identified for this week._\n";
    return markdown;
  }

  summaries.forEach((s, index) => {
    markdown += `### ${index + 1}. ${s.theme}\n`;
    
    markdown += `**Insights:**\n`;
    s.insights.forEach(insight => {
      markdown += `- ${insight}\n`;
    });
    
    if (s.quotes && s.quotes.length > 0) {
      markdown += `\n**Golden Quotes:**\n`;
      s.quotes.forEach(quote => {
        markdown += `> "${quote.trim()}"\n`;
      });
    }
    
    markdown += `\n---\n\n`;
  });

  return markdown;
}

/**
 * Renders a responsive HTML and Text email for Gmail stakeholders.
 */
export function renderEmail(week: string, summaries: Summary[]): { html: string; text: string } {
  logger.info(`Rendering HTML/Text email for week ${week}`);

  const themeSummary = summaries.map(s => s.theme).join(', ');
  
  // Plain Text Version
  let text = `Groww Review Pulse - Week ${week}\n\n`;
  text += `Key Themes: ${themeSummary}\n\n`;
  summaries.forEach(s => {
    text += `${s.theme.toUpperCase()}\n`;
    s.insights.forEach(i => text += `- ${i}\n`);
    text += `\n`;
  });

  // HTML Version with Premium Styling
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Inter', -apple-system, sans-serif; color: #1a1a1a; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e4e8; border-radius: 8px; }
        .header { background: linear-gradient(135deg, #00d09c 0%, #00a07c 100%); color: white; padding: 20px; border-radius: 6px; margin-bottom: 25px; }
        .header h1 { margin: 0; font-size: 20px; }
        .cluster { margin-bottom: 30px; border-bottom: 1px solid #eee; padding-bottom: 20px; }
        .cluster:last-child { border-bottom: none; }
        .theme { color: #00d09c; font-weight: 700; font-size: 18px; margin-bottom: 10px; }
        .insight-list { padding-left: 20px; }
        .insight-item { margin-bottom: 8px; }
        .quote { font-style: italic; color: #586069; border-left: 3px solid #00d09c; padding-left: 15px; margin: 15px 0; }
        .footer { font-size: 12px; color: #6a737d; margin-top: 40px; text-align: center; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Groww Review Pulse — Week ${week}</h1>
        </div>
        
        <p>Here is the weekly summary of Google Play Store reviews for <strong>Groww</strong>.</p>
        
        ${summaries.map(s => `
          <div class="cluster">
            <div class="theme">${s.theme}</div>
            <ul class="insight-list">
              ${s.insights.map(i => `<li class="insight-item">${i}</li>`).join('')}
            </ul>
            ${s.quotes && s.quotes.length > 0 ? `
              <div class="quote">"${s.quotes[0]}"</div>
            ` : ''}
          </div>
        `).join('')}
        
        <div class="footer">
          Sent automatically by the Groww AI Review Agent.<br>
          Deliverables also updated in the "Weekly Review Pulse — Groww" Google Doc.
        </div>
      </div>
    </body>
    </html>
  `;

  return { html, text };
}
