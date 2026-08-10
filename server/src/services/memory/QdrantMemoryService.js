import fetch from 'node-fetch';
import { GoogleGenAI } from '@google/genai';

const COLLECTION = 'voxmentor_memories';

let embeddingClient = null;

function getEmbeddingClient() {
  if (!embeddingClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    embeddingClient = new GoogleGenAI({ apiKey });
  }
  return embeddingClient;
}

async function embedText(text) {
  const client = getEmbeddingClient();
  if (!client) throw new Error('GEMINI_API_KEY not set');

  const response = await client.models.embedContent({
    model: 'gemini-embedding-001',
    contents: String(text),
    config: { outputDimensionality: 768 },
  });

  const values = response?.embeddings?.[0]?.values || response?.embedding?.values || [];
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error('Embedding response did not contain vectors.');
  }
  return values;
}

export class QdrantMemoryService {
  constructor() {
    this.type = 'qdrant';
    this.url = (process.env.QDRANT_URL || '').replace(/\/$/, '');
    this.headers = {
      'Content-Type': 'application/json',
      ...(process.env.QDRANT_API_KEY ? { 'api-key': process.env.QDRANT_API_KEY } : {}),
    };
    this.ready = this._ensureCollection(768);
  }

  async _ensureCollection(size = 768) {
    if (!this.url) return;
    try {
      const res = await fetch(`${this.url}/collections/${COLLECTION}`, { headers: this.headers });
      if (res.status === 404) {
        await fetch(`${this.url}/collections/${COLLECTION}`, {
          method: 'PUT',
          headers: this.headers,
          body: JSON.stringify({ vectors: { size, distance: 'Cosine' } }),
        });
      }
    } catch (err) {
      console.error('[memory] Qdrant is unavailable:', err.message);
    }
  }

  async storeMemory({ candidateName, targetRole, text, tags = [], metadata = {} }) {
    try {
      if (!this.url) throw new Error('QDRANT_URL not set');
      const vector = await embedText(text);
      await this._ensureCollection(vector.length);
      await this.ready;
      const point = {
        id: crypto.randomUUID(),
        vector,
        payload: {
          candidateName,
          targetRole,
          text,
          tags,
          metadata,
          createdAt: Date.now(),
        },
      };
      await fetch(`${this.url}/collections/${COLLECTION}/points?wait=true`, {
        method: 'PUT',
        headers: this.headers,
        body: JSON.stringify({ points: [point] }),
      });
      return true;
    } catch (err) {
      console.error('Qdrant storeMemory failed:', err.message);
      return false;
    }
  }

  async searchMemory({ candidateName, targetRole, query, limit = 5 }) {
    try {
      if (!this.url) throw new Error('QDRANT_URL not set');
      const vector = await embedText(query || `${candidateName} ${targetRole}`);
      await this._ensureCollection(vector.length);
      await this.ready;
      const res = await fetch(`${this.url}/collections/${COLLECTION}/points/search`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({
          vector,
          limit,
          with_payload: true,
          with_vector: false,
        }),
      });
      const data = await res.json();
      return (data?.result || []).map((item) => ({ ...item.payload, score: item.score }));
    } catch (err) {
      console.error('Qdrant searchMemory failed:', err.message);
      return [];
    }
  }

  async getCandidateContext(params) {
    return this.searchMemory({ ...params, limit: 20 });
  }
}
