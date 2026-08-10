import 'dotenv/config';
import fetch from 'node-fetch';
import { GoogleGenAI } from '@google/genai';

const url = process.env.QDRANT_URL.replace(/\/$/, '');
const headers = {
  'Content-Type': 'application/json',
  ...(process.env.QDRANT_API_KEY ? { 'api-key': process.env.QDRANT_API_KEY } : {}),
};
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const response = await ai.models.embedContent({
  model: 'gemini-embedding-001',
  contents: 'distributed systems scalability load handling',
  config: { outputDimensionality: 768 },
});
const vector = response.embeddings?.[0]?.values || [];

for (const body of [
  { vector, limit: 3, with_payload: true, with_vector: false },
  {
    vector,
    limit: 3,
    with_payload: true,
    with_vector: false,
    filter: {
      must: [
        { key: 'candidateName', match: { value: 'DemoUser' } },
        { key: 'targetRole', match: { value: 'Platform Engineer' } },
      ],
    },
  },
]) {
  const res = await fetch(`${url}/collections/voxmentor_memories/points/search`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  console.log('STATUS', res.status);
  console.log(await res.text());
}
