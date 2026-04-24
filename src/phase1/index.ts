/**
 * Phase 1: Review Ingestion (Google Play Scraper)
 * Goal: Safely scrape Groww app reviews and sanitize them.
 */

import gplay from 'google-play-scraper';
import { z } from 'zod';
import { logger } from '../phase0';

export const ReviewSchema = z.object({
  id: z.string(),
  userName: z.string(),
  text: z.string(),
  score: z.number(),
  date: z.string(),
});

export type Review = z.infer<typeof ReviewSchema>;

export function scrubPII(text: string): string {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  
  return text
    .replace(emailRegex, '[EMAIL]')
    .replace(phoneRegex, '[PHONE]');
}

function isQualityReview(text: string): boolean {
  const words = text.toLowerCase().trim().split(/\s+/);
  if (words.length < 4) return false;

  // 1. Emoji Filter
  const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
  if (emojiRegex.test(text)) return false;

  // 2. Script Filter (Ignore Hindi/Devanagari script)
  const nonLatinRegex = /[^\x00-\x7F\s]/; 
  if (nonLatinRegex.test(text)) return false;

  // 3. Hinglish Filter (Ignore Hindi words in Latin script)
  // Common Hinglish stopwords
  const hinglishStopwords = new Set([
    'hai', 'nahi', 'nahin', 'kya', 'toh', 'to', 'achha', 'acha', 'kar', 'raha', 
    'rahi', 'hoga', 'tha', 'thi', 'the', 'aap', 'hum', 'ka', 'ki', 'ke', 'hi', 
    'me', 'par', 'bhi', 'sab', 'kuch', 'aisa', 'waisa', 'ab', 'kabhi', 'kyun',
    'kyu', 'lekin', 'kyunki', 'theek', 'thik', 'badhiya', 'kam', 'jyada', 'zyada'
  ]);

  // If more than 15% of the review contains Hinglish keywords, skip it
  const hinglishCount = words.filter(word => hinglishStopwords.has(word)).length;
  if (hinglishCount / words.length > 0.15) {
    return false;
  }

  return true;
}

import fs from 'fs';
import path from 'path';

/**
 * Scrapes reviews for Groww using token-based pagination and saves them to a file.
 */
export async function scrapeGrowwReviews(targetCount: number = 3000): Promise<Review[]> {
  const appId = 'com.nextbillion.groww';
  const dataDir = path.join(process.cwd(), 'data');
  const filePath = path.join(dataDir, 'reviews.json');
  
  let collectedReviews: Review[] = [];
  let nextToken: string | undefined = undefined;
  let iterations = 0;

  logger.info(`Starting deep scrape for Groww (Target: ${targetCount} quality reviews)...`);

  try {
    while (collectedReviews.length < targetCount && iterations < 100) {
      const result: any = await gplay.reviews({
        appId: appId,
        sort: gplay.sort.NEWEST,
        lang: 'en',
        country: 'in',
        num: 150,
        nextPaginationToken: nextToken
      });

      const batch = Array.isArray(result) ? result : result.data || [];
      nextToken = result.nextPaginationToken;

      if (!batch || batch.length === 0) break;

      for (const r of batch) {
        if (collectedReviews.length >= targetCount) break;
        const originalText = r.text || '';
        if (isQualityReview(originalText)) {
          collectedReviews.push({
            id: r.id,
            userName: r.userName,
            text: scrubPII(originalText),
            score: r.score,
            date: r.date,
          });
        }
      }

      logger.info(`Progress: ${collectedReviews.length}/${targetCount} quality reviews collected...`);
      iterations++;

      if (!nextToken) break;
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    // Save to local file
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
    fs.writeFileSync(filePath, JSON.stringify(collectedReviews, null, 2));

    logger.info(`✅ Token Scrape Complete! Found ${collectedReviews.length} quality reviews.`);
    logger.info(`📁 Data saved to: ${filePath}`);
    
    return collectedReviews;
  } catch (error) {
    logger.error('❌ Token Scrape failed', { error });
    throw error;
  }
}
