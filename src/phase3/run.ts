import fs from 'fs';
import path from 'path';
import { summarizeCluster } from './index';
import { logger } from '../phase0';
import { Cluster } from '../phase2';

/**
 * Main execution script for Phase 3: LLM Summarization.
 * Reads clusters from data/clusters.json and generates summaries for each.
 */
async function runPhase3() {
  const dataDir = path.join(process.cwd(), 'data');
  const clustersPath = path.join(dataDir, 'clusters.json');
  const outputPath = path.join(dataDir, 'summaries.json');

  if (!fs.existsSync(clustersPath)) {
    logger.error('❌ clusters.json not found. Please run Phase 2 first.');
    return;
  }

  try {
    const clusters: Cluster[] = JSON.parse(fs.readFileSync(clustersPath, 'utf-8'));
    logger.info(`🚀 Starting Phase 3: Summarizing ${clusters.length} clusters...`);

    const summaries = [];

    for (const cluster of clusters) {
      const summary = await summarizeCluster(cluster);
      summaries.push({
        clusterId: cluster.id,
        ...summary,
        reviewCount: cluster.reviews.length
      });
    }

    fs.writeFileSync(outputPath, JSON.stringify(summaries, null, 2));
    logger.info(`✅ Phase 3 Complete! Summaries saved to: ${outputPath}`);
    
    // Log a preview
    console.table(summaries.map(s => ({
      ID: s.clusterId,
      Theme: s.theme,
      Reviews: s.reviewCount,
      Quotes: s.quotes.length
    })));

  } catch (error: any) {
    logger.error('❌ Phase 3 Execution failed', { error: error.message });
  }
}

runPhase3();
