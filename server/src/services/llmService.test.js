import test from 'node:test';
import assert from 'node:assert/strict';
import { validateInterviewResponse } from './llmService.js';

test('validateInterviewResponse normalizes malformed or partial Gemini output', () => {
  const result = validateInterviewResponse({
    score: '8',
    strengths: ['Clear thinking'],
    weaknesses: ['Needs more depth'],
    feedback: 'Nice answer.',
    shouldFollowUp: 'true',
    difficulty: 'medium',
    nextQuestion: 'Tell me about trade-offs in your design.',
    topic: 'design',
    isFinalQuestion: false,
  });

  assert.equal(result.score, 8);
  assert.equal(result.shouldFollowUp, true);
  assert.equal(result.difficulty, 'medium');
  assert.deepEqual(result.strengths, ['Clear thinking']);
  assert.deepEqual(result.weaknesses, ['Needs more depth']);
  assert.equal(result.source, 'llm');
});
