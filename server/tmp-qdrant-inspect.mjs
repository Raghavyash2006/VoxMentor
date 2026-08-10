import 'dotenv/config';
import fetch from 'node-fetch';

const url = process.env.QDRANT_URL.replace(/\/$/, '');
const headers = {
  'Content-Type': 'application/json',
  ...(process.env.QDRANT_API_KEY ? { 'api-key': process.env.QDRANT_API_KEY } : {}),
};

const infoRes = await fetch(`${url}/collections/voxmentor_memories`, { headers });
console.log('INFO_STATUS', infoRes.status);
console.log(await infoRes.text());

const pointsRes = await fetch(`${url}/collections/voxmentor_memories/points?limit=10`, { headers });
console.log('POINTS_STATUS', pointsRes.status);
console.log(await pointsRes.text());
