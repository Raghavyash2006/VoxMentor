// Local fallback memory. Stores simple text memories per candidate in process memory.
// Used automatically when Qdrant is not configured, so the demo never breaks.

const store = new Map(); // candidateKey -> [{ text, tags, createdAt }]

function keyFor(candidateName, targetRole) {
  return `${(candidateName || 'anon').toLowerCase()}::${(targetRole || 'general').toLowerCase()}`;
}

export class LocalMemoryService {
  constructor() {
    this.type = 'local';
  }

  async storeMemory({ candidateName, targetRole, text, tags = [] }) {
    const key = keyFor(candidateName, targetRole);
    const list = store.get(key) || [];
    list.push({ text, tags, createdAt: Date.now() });
    store.set(key, list);
    return true;
  }

  // naive keyword-overlap "search" — good enough for a live demo
  async searchMemory({ candidateName, targetRole, query, limit = 5 }) {
    const key = keyFor(candidateName, targetRole);
    const list = store.get(key) || [];
    if (!query) return list.slice(-limit);
    const queryWords = new Set(query.toLowerCase().split(/\W+/).filter(Boolean));
    const scored = list.map((m) => {
      const words = new Set(m.text.toLowerCase().split(/\W+/).filter(Boolean));
      let overlap = 0;
      for (const w of queryWords) if (words.has(w)) overlap++;
      return { ...m, score: overlap };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  }

  async getCandidateContext({ candidateName, targetRole }) {
    const key = keyFor(candidateName, targetRole);
    return store.get(key) || [];
  }
}
