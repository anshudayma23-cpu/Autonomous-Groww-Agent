import fs from 'fs';
import path from 'path';
import { renderDocSection, renderEmail } from './index';
import { Summary } from '../phase3';
import { logger } from '../phase0';

/**
 * Main execution script for Phase 4: Report & Email Rendering.
 * Reads summaries from data/summaries.json and generates the final deliverables.
 */
async function runPhase4() {
  const dataDir = path.join(process.cwd(), 'data');
  const summariesPath = path.join(dataDir, 'summaries.json');
  
  // Use current ISO week for the report
  const week = '2026-W17'; 

  if (!fs.existsSync(summariesPath)) {
    logger.error('❌ summaries.json not found. Please run Phase 3 first.');
    return;
  }

  try {
    const summaries: Summary[] = JSON.parse(fs.readFileSync(summariesPath, 'utf-8'));
    logger.info(`🚀 Starting Phase 4: Rendering deliverables for week ${week}...`);

    const docMarkdown = renderDocSection(week, summaries);
    const emailData = renderEmail(week, summaries);

    const reportPath = path.join(dataDir, `final_report_${week}.md`);
    const emailPath = path.join(dataDir, `final_email_${week}.html`);

    fs.writeFileSync(reportPath, docMarkdown);
    fs.writeFileSync(emailPath, emailData.html);

    logger.info(`✅ Phase 4 Complete! Deliverables generated.`);
    logger.info(`📄 Report: ${reportPath}`);
    logger.info(`📧 Email: ${emailPath}`);

  } catch (error: any) {
    logger.error('❌ Phase 4 Execution failed', { error: error.message });
  }
}

runPhase4();
