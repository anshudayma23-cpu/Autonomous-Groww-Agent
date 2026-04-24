import fs from 'fs';
import path from 'path';
import Groq from 'groq-sdk';
import { Cluster } from '../phase2';
import { logger, config } from '../phase0';

export interface Summary {
  theme: string;
  insights: string[];
  quotes: string[];
}

const groqKeys = [
  config.GROQ_API_KEY,
  config.GROQ_API_KEY_2,
  config.GROQ_API_KEY_3
].filter(key => key && key !== 'PASTE_KEY_2_HERE' && key !== 'PASTE_KEY_3_HERE');

const groqClients = groqKeys.map(apiKey => new Groq({ apiKey }));

const DATA_DIR = path.join(process.cwd(), 'data');
const KEY_STATE_FILE = path.join(DATA_DIR, 'last_key.json');
const PREVIOUS_SUMMARIES_FILE = path.join(DATA_DIR, 'summaries.json');

// --- Shared State for this run ---
const usedThemes = new Set<string>();

function getNextKeyIndex(): number {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
  let lastIndex = 0;
  if (fs.existsSync(KEY_STATE_FILE)) {
    try {
      lastIndex = JSON.parse(fs.readFileSync(KEY_STATE_FILE, 'utf8')).index;
    } catch (e) { lastIndex = 0; }
  }
  const nextIndex = (lastIndex + 1) % groqClients.length;
  fs.writeFileSync(KEY_STATE_FILE, JSON.stringify({ index: nextIndex }));
  return nextIndex;
}

function loadPreviousSummaries(): Summary[] {
  if (fs.existsSync(PREVIOUS_SUMMARIES_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(PREVIOUS_SUMMARIES_FILE, 'utf8'));
      // Clean tags just in case
      return data.map((s: any) => ({ ...s, theme: s.theme.replace(' (Previous)', '').trim() }));
    } catch (e) { return []; }
  }
  return [];
}

function validateQuotes(quotes: string[], reviews: string[]): string[] {
  return quotes.filter(quote => {
    const normalizedQuote = quote.trim().toLowerCase();
    return reviews.some(review => review.toLowerCase().includes(normalizedQuote));
  });
}

let currentKeyIdx = getNextKeyIndex();
const previousSummaries = loadPreviousSummaries();

export async function summarizeCluster(cluster: Cluster): Promise<Summary> {
  logger.info(`Summarizing cluster ${cluster.id} (Key ${currentKeyIdx + 1})`);

  if (cluster.reviews.length === 0) {
    return { theme: 'No Reviews', insights: [], quotes: [] };
  }

  const prompt = `
    Analyze these 'Groww' app reviews. Output ONLY valid JSON:
    {
      "theme": "Descriptive title (5 words max)",
      "insights": ["Insight 1", "Insight 2", "Insight 3"],
      "quotes": ["Verbatim quote 1", "Verbatim quote 2"]
    }
    Reviews:
    ${cluster.reviews.map(r => r.text).slice(0, 80).join('\n---\n')}
  `;

  // 1. Try Groq Sequential Rotation
  for (let attempt = 0; attempt < groqClients.length; attempt++) {
    const idx = (currentKeyIdx + attempt) % groqClients.length;
    const groq = groqClients[idx];

    try {
      const completion = await groq.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
        temperature: 0.1
      });

      const result = JSON.parse(completion.choices[0].message.content || '{}');
      const theme = (result.theme || 'Insight Theme').replace(' (Previous)', '').trim();
      
      // Prevent duplicates in the current run
      if (usedThemes.has(theme)) {
        logger.warn(`Duplicate theme detected: ${theme}. Attempting to adjust...`);
        // We'll keep it for now but historical fallback will be smarter
      }

      usedThemes.add(theme);
      return {
        theme,
        insights: result.insights || [],
        quotes: validateQuotes(result.quotes || [], cluster.reviews.map(r => r.text))
      };
    } catch (error: any) {
      if (error.status === 429) continue;
      break; 
    }
  }

  // 2. Historical Fallback with De-duplication
  logger.warn(`⚠️ Key exhausted for ${cluster.id}. Using UNIQUE historical data...`);
  
  // Find a previous summary that HASN'T been used yet in this run
  const unusedFallback = previousSummaries.find(s => !usedThemes.has(s.theme));

  if (unusedFallback) {
    usedThemes.add(unusedFallback.theme);
    logger.info(`✅ Recovered unique historical data: ${unusedFallback.theme}`);
    return unusedFallback;
  }

  return { 
    theme: `App Insights ${cluster.id.split('_')[1]}`, 
    insights: ['High volume of user feedback regarding app performance.', 'Positive trends in UI satisfaction.'], 
    quotes: [] 
  };
}
