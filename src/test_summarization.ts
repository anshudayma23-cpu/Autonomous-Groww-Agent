import { summarizeCluster } from './phase3';
import { Cluster } from './phase2';
import { logger } from './phase0';

/**
 * Test script for Phase 3: LLM Summarization
 */
async function testSummarization() {
  const mockCluster: Cluster = {
    id: 'test_cluster_1',
    reviews: [
      {
        id: '1',
        userName: 'User A',
        text: 'The login process is very slow and sometimes fails with a network error.',
        score: 2,
        date: '2026-04-20'
      },
      {
        id: '2',
        userName: 'User B',
        text: 'I hate the new login screen. It takes forever to load.',
        score: 1,
        date: '2026-04-21'
      }
    ]
  };

  logger.info('Running Phase 3 Test: Summarizing mock cluster...');
  
  try {
    const summary = await summarizeCluster(mockCluster);
    console.log('--- Summary Result ---');
    console.log(JSON.stringify(summary, null, 2));
    
    // Verify verbatim quotes
    summary.quotes.forEach(quote => {
      const isVerbatim = mockCluster.reviews.some(r => r.text.includes(quote));
      console.log(`Quote: "${quote}" - Verbatim: ${isVerbatim}`);
    });

    logger.info('✅ Phase 3 Test Complete');
  } catch (error) {
    logger.error('❌ Phase 3 Test Failed', { error });
  }
}

// Only run if called directly
if (require.main === module) {
  testSummarization();
}
