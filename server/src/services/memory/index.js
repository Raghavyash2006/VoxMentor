import { LocalMemoryService } from './LocalMemoryService.js';
import { QdrantMemoryService } from './QdrantMemoryService.js';

let instance = null;

export function getMemoryService() {
  if (instance) return instance;
  if (process.env.QDRANT_URL) {
    console.log('[memory] Using QdrantMemoryService');
    instance = new QdrantMemoryService();
  } else {
    console.log('[memory] QDRANT_URL not set — using LocalMemoryService fallback');
    instance = new LocalMemoryService();
  }
  return instance;
}
