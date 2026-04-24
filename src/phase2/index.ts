/**
 * Phase 2: Local Clustering Engine
 * Goal: Group reviews logically based on word frequency (TF-IDF).
 * No external API required.
 */

const { kmeans } = require('ml-kmeans');
import { Review } from '../phase1';
import { logger } from '../phase0';

export interface Cluster {
  id: string;
  theme?: string; 
  reviews: Review[];
}

/**
 * Creates a simple TF-IDF vector for a set of documents.
 */
function vectorizeLocally(texts: string[]): number[][] {
  const words: Set<string> = new Set();
  const docs: string[][] = texts.map(t => {
    const tokens = t.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/);
    tokens.forEach(w => { if (w.length > 3) words.add(w); });
    return tokens;
  });

  const vocabulary = Array.from(words);
  
  return docs.map(doc => {
    return vocabulary.map(word => {
      const count = doc.filter(w => w === word).length;
      return count > 0 ? 1 : 0; // Simple binary vector for performance
    });
  });
}

import fs from 'fs';
import path from 'path';

/**
 * Groups reviews into logical clusters using local TF-IDF and K-Means.
 */
export async function clusterReviews(reviews: Review[], k: number = 6): Promise<Cluster[]> {
  if (reviews.length === 0) return [];
  if (reviews.length <= k) return [{ id: 'cluster_0', reviews }];

  const dataDir = path.join(process.cwd(), 'data');
  const filePath = path.join(dataDir, 'clusters.json');

  logger.info(`Analyzing ${reviews.length} reviews using local TF-IDF engine...`);

  try {
    const texts = reviews.map(r => r.text);
    const vectors = vectorizeLocally(texts);

    logger.info(`Running K-Means clustering (K=${k})...`);
    
    const result = kmeans(vectors, k, { initialization: 'kmeans++' });
    const clusters: Cluster[] = Array.from({ length: k }, (_, i) => ({
      id: `cluster_${i}`,
      reviews: []
    }));

    result.clusters.forEach((clusterIndex: number, reviewIndex: number) => {
      clusters[clusterIndex].reviews.push(reviews[reviewIndex]);
    });

    const activeClusters = clusters.filter(c => c.reviews.length > 0);
    
    // Save to local file
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
    fs.writeFileSync(filePath, JSON.stringify(activeClusters, null, 2));

    logger.info(`✅ Local Clustering Complete! Grouped into ${activeClusters.length} themes.`);
    logger.info(`📁 Clusters saved to: ${filePath}`);

    return activeClusters;
  } catch (error: any) {
    logger.error('❌ Phase 2 Local Clustering failed', { error: error.message });
    throw error;
  }
}
