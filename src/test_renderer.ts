import { renderDocSection, renderEmail } from './phase4';
import { Summary } from './phase3';
import { logger } from './phase0';
import fs from 'fs';
import path from 'path';

/**
 * Test script for Phase 4: Report & Email Rendering
 */
async function testRenderer() {
  const mockSummaries: Summary[] = [
    {
      theme: 'High Brokerage Charges',
      insights: [
        'Users are frustrated with hidden fees during peak trading hours.',
        'Consider transparency in fee breakdown on the order screen.'
      ],
      quotes: ['I was charged 200rs for a simple trade, this is too high!']
    },
    {
      theme: 'Login Stability Issues',
      insights: [
        'Frequent login timeouts after the v5.2 update.',
        'Check session management on Android devices.'
      ],
      quotes: ['App keeps logging me out every 5 minutes. Fix this!']
    }
  ];

  const week = '2026-W16';

  logger.info('Running Phase 4 Test: Rendering reports...');

  try {
    const docMarkdown = renderDocSection(week, mockSummaries);
    const emailData = renderEmail(week, mockSummaries);

    // Save to files for inspection
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
    
    fs.writeFileSync(path.join(dataDir, 'test_report.md'), docMarkdown);
    fs.writeFileSync(path.join(dataDir, 'test_email.html'), emailData.html);
    fs.writeFileSync(path.join(dataDir, 'test_email.txt'), emailData.text);

    console.log('--- Markdown Preview ---');
    console.log(docMarkdown.substring(0, 200) + '...');
    
    console.log('\n--- Email Text Preview ---');
    console.log(emailData.text.substring(0, 200) + '...');

    logger.info('✅ Phase 4 Test Complete. Check data/test_report.md and data/test_email.html');
  } catch (error) {
    logger.error('❌ Phase 4 Test Failed', { error });
  }
}

if (require.main === module) {
  testRenderer();
}
