import fs from 'fs';
import path from 'path';
import { clusterReviews } from './phase2/index';
import { logger } from './phase0/index';

async function test() {
  const filePath = path.join(process.cwd(), 'data', 'reviews.json');
  
  if (!fs.existsSync(filePath)) {
    console.error('❌ reviews.json not found. Please run Phase 1 first.');
    return;
  }

  const rawData = fs.readFileSync(filePath, 'utf-8');
  const reviews = JSON.parse(rawData);

  console.log('🚀 Starting Phase 2 Test: Clustering 1,000 Reviews...');
  
  try {
    const clusters = await clusterReviews(reviews, 6);
    
    console.log('\n--- Clustering Results ---');
    clusters.forEach((c, idx) => {
      console.log(`Cluster ${idx}: ${c.reviews.length} reviews`);
      console.log(`   Sample: "${c.reviews[0].text.substring(0, 80)}..."`);
    });
    console.log('--------------------------\n');
    
  } catch (error) {
    console.error('❌ Phase 2 Test failed:', error);
  }
}

test();
