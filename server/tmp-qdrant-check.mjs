import 'dotenv/config';
import fetch from 'node-fetch';

const url = process.env.QDRANT_URL.replace(/\/$/, '');
const headers = {
  'Content-Type': 'application/json',
  ...(process.env.QDRANT_API_KEY ? { 'api-key': process.env.QDRANT_API_KEY } : {}),
};

const point = {
  id: 'demo-point-1',
  vector: Array(768).fill(0),
  payload: {
    candidateName: 'DemoUser',
    targetRole: 'Platform Engineer',
    text: 'Candidate struggled with scalability under load.',
    tags: ['weakness'],
    createdAt: Date.now(),
  },
};

const writeRes = await fetch(`${url}/collections/voxmentor_memories/points?wait=true`, {
  method: 'PUT',
  headers,
  body: JSON.stringify({ points: [point] }),
});
console.log('write', writeRes.status);
console.log(await writeRes.text());

const searchRes = await fetch(`${url}/collections/voxmentor_memories/points/search`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ vector: Array(768).fill(0), limit: 3, with_payload: true, with_vector: false }),
});
console.log('search', searchRes.status);
console.log(await searchRes.text());
