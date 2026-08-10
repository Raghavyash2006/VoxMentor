import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const response = await ai.models.embedContent({
  model: 'gemini-embedding-001',
  contents: 'hello world',
  config: { outputDimensionality: 768 },
});
console.log(JSON.stringify(response, null, 2));
