import fs from 'fs';
import path from 'path';
import { generateDashboard } from './index';

async function run() {
    const dataDir = path.join(process.cwd(), 'data');
    const reviews = JSON.parse(fs.readFileSync(path.join(dataDir, 'reviews.json'), 'utf8'));
    const summaries = JSON.parse(fs.readFileSync(path.join(dataDir, 'summaries.json'), 'utf8'));
    
    await generateDashboard('2026-04-24', reviews, summaries);
    console.log('✅ Dashboard refreshed with cleaned data!');
    process.exit(0);
}

run();
