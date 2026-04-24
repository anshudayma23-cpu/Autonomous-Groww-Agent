/**
 * Phase 7: Orchestration, Scheduling & Hardening
 * Goal: Tie all phases together into a scheduled workflow for Groww.
 */

import { generateDashboard } from '../phase8';
import { logger, config } from '../phase0';
import { scrapeGrowwReviews } from '../phase1';
import { clusterReviews } from '../phase2';
import { summarizeCluster } from '../phase3';
import { renderDocSection, renderEmail } from '../phase4';
import { appendToGrowwDoc } from '../phase5';
import { sendSummaryEmail } from '../phase6';
import fs from 'fs';
import path from 'path';

/**
 * Executes the full Groww Review Agent pipeline.
 */
async function runWeeklyPulse(weekArg?: string) {
  const week = weekArg || new Date().toISOString().substring(0, 10); // Default to current date if no week provided
  logger.info(`🚀 Starting Groww Weekly Review Pulse for ${week} [Env: ${config.NODE_ENV}]`);
  
  try {
    // Phase 1: Scrape
    logger.info('--- Phase 1: Scraping Reviews ---');
    const reviews = await scrapeGrowwReviews(1500);
    if (reviews.length === 0) {
      logger.warn('No reviews scraped. Aborting pipeline.');
      return;
    }

    // Phase 2: Cluster
    logger.info('--- Phase 2: Clustering ---');
    const clusters = await clusterReviews(reviews, 6);

    // Phase 3: Summarize
    logger.info('--- Phase 3: LLM Summarization ---');
    const summaries = [];
    for (const cluster of clusters) {
      const summary = await summarizeCluster(cluster);
      summaries.push({
        clusterId: cluster.id,
        ...summary,
        reviewCount: cluster.reviews.length
      });
    }
    
    // Save summaries for debugging/audit
    const dataDir = path.join(process.cwd(), 'data');
    fs.writeFileSync(path.join(dataDir, 'summaries.json'), JSON.stringify(summaries, null, 2));

    // Phase 4: Render
    logger.info('--- Phase 4: Rendering Deliverables ---');
    const markdown = renderDocSection(week, summaries);
    const email = renderEmail(week, summaries);

    // Phase 5: Google Docs MCP
    logger.info('--- Phase 5: Google Docs Delivery ---');
    await appendToGrowwDoc(markdown, week);

    // Phase 6: Gmail MCP
    logger.info('--- Phase 6: Gmail Delivery ---');
    await sendSummaryEmail(email.html, email.text, week);

    // Phase 8: Dashboard Generation
    await generateDashboard(week, reviews, summaries);

    logger.info(`\n✨ Groww Weekly Pulse completed successfully for week ${week}!`);
    logger.info(`Check your dashboard at: ${path.join(process.cwd(), 'dashboard', 'index.html')}`);
    logger.info(`Check your Google Doc and Inbox at ${config.GMAIL_RECIPIENT}`);
    
  } catch (error: any) {
    logger.error('❌ Pipeline failed', { error: error.message });
    process.exit(1);
  }
}

// CLI entry point
const args = process.argv.slice(2);
if (args[0] === 'run') {
  runWeeklyPulse(args[1]);
}
