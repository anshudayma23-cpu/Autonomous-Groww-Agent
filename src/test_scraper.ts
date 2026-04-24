import { scrapeGrowwReviews } from './phase1/index';

async function test() {
  console.log('🚀 Starting Scraper Test...');
  try {
    const reviews = await scrapeGrowwReviews(); 
    console.log(`\n✅ Scrape complete! Found ${reviews.length} quality reviews.`);
    
    if (reviews.length > 0) {
      console.log('\n--- Sample Review ---');
      console.log(`Text: ${reviews[0].text}`);
      console.log('---------------------\n');
    } else {
      console.log('\n⚠️ No reviews matched your criteria (4+ words, no emojis, English only).');
    }
  } catch (error) {
    console.error('❌ Test failed with error:', error);
  }
}

test();
