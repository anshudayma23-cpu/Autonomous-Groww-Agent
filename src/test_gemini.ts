import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

async function listModels() {
  const key = process.env.LLM_API_KEY;
  if (!key) return;

  const genAI = new GoogleGenerativeAI(key);

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent('Say "Working"');
    console.log(`✅ gemini-pro Success: ${result.response.text()}`);
  } catch (error: any) {
    console.error(`❌ gemini-pro Failed: ${error.message}`);
    
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent('Say "Working"');
        console.log(`✅ gemini-1.5-flash Success: ${result.response.text()}`);
    } catch (e: any) {
        console.error(`❌ gemini-1.5-flash Failed: ${e.message}`);
    }
  }
}

listModels();
