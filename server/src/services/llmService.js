import { GoogleGenAI } from '@google/genai';

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const FALLBACK_MODELS = [MODEL, 'gemini-2.0-flash', 'gemini-1.5-flash'];

let clientInstance = null;

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!clientInstance) {
    clientInstance = new GoogleGenAI({ apiKey });
  }
  return clientInstance;
}

function buildSystemPrompt() {
  return `You are VoxMentor, an experienced technical and behavioral interviewer conducting a live voice interview.
You are not a general chatbot. Stay strictly in the role of an interviewer.

For every candidate answer you must evaluate:
- answer score from 0-10
- technical correctness
- strengths
- weaknesses
- missing concepts
- communication quality
- difficulty level
- whether a follow-up question is needed
- the next question
- an important memory to store for future interviews

Use the interview context and any retrieved memories to adapt the next question. If a weakness was noted before, probe it later with a related follow-up.

Return ONLY valid JSON matching this shape:
{
  "score": number,
  "technicalCorrectness": "strong" | "adequate" | "weak",
  "strengths": string[],
  "weaknesses": string[],
  "missingConcepts": string[],
  "communicationQuality": "strong" | "adequate" | "weak",
  "difficulty": "easy" | "medium" | "hard",
  "shouldFollowUp": boolean,
  "feedback": string,
  "nextQuestion": string,
  "topic": string,
  "isFinalQuestion": boolean,
  "importantMemory": string,
  "memoryToStore": string
}`;
}

function buildUserPrompt({ profile, history, strengths, weaknesses, topicsCovered, currentDifficulty, latestAnswer, questionCount, maxQuestions, memoryContext }) {
  return JSON.stringify({
    candidateProfile: profile,
    interviewType: profile.interviewType,
    language: profile.language,
    questionsAskedSoFar: questionCount,
    maxQuestions,
    currentDifficulty,
    topicsCovered,
    knownStrengths: strengths,
    knownWeaknesses: weaknesses,
    recentMemory: memoryContext,
    conversationHistory: history,
    latestCandidateAnswer: latestAnswer,
    instruction: history.length === 0
      ? 'This is the very first question of the interview. Greet the candidate briefly in the feedback field, then ask a warm-up question appropriate to their role and level. Set score to 0, strengths/weaknesses empty, and shouldFollowUp false.'
      : questionCount >= maxQuestions - 1
      ? 'This should be the final question of the interview. Evaluate the latest answer, then set isFinalQuestion true and nextQuestion to a natural closing remark instead of a new question.'
      : 'Evaluate the latest answer and produce the next interview question, adapting difficulty and targeting weaknesses when appropriate.',
  });
}

function normalizeDifficulty(value, fallback) {
  const normalized = String(value || '').trim().toLowerCase();
  if (['easy', 'medium', 'hard'].includes(normalized)) return normalized;
  return fallback;
}

function toArray(value, fallback = []) {
  if (Array.isArray(value)) return value.filter(Boolean).map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === 'string' && value.trim()) return [value.trim()];
  return fallback;
}

function parseJsonResponse(text) {
  const cleaned = String(text || '').replace(/^```(?:json)?/gi, '').replace(/```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first >= 0 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw new Error('Unable to parse JSON from Gemini response.');
  }
}

function extractText(response) {
  if (typeof response?.text === 'string' && response.text.trim()) return response.text;
  const parts = response?.candidates?.flatMap((candidate) => candidate?.content?.parts || []) || [];
  const text = parts.map((part) => part?.text || '').join('').trim();
  return text;
}

function ruleBasedFallback({ history = [], questionCount = 0, maxQuestions = 6 } = {}) {
  const isFinal = questionCount >= maxQuestions - 1;
  const questions = [
    'Tell me about yourself and your background.',
    'Walk me through a project you are proud of.',
    'How do you approach debugging a tricky issue?',
    'Describe a time you disagreed with a teammate. How did you resolve it?',
    'How would you scale a system to handle 100x more traffic?',
    'What are you looking to grow into next in your career?',
  ];
  return {
    score: 6,
    technicalCorrectness: 'adequate',
    strengths: ['Clear communication'],
    weaknesses: [],
    missingConcepts: [],
    communicationQuality: 'adequate',
    feedback: history.length === 0 ? "Thanks, let's get started." : 'Thanks for that answer, noted.',
    shouldFollowUp: false,
    difficulty: 'medium',
    nextQuestion: isFinal ? "That's a wrap — thanks for your time today!" : questions[Math.min(questionCount, questions.length - 1)],
    topic: 'general',
    isFinalQuestion: isFinal,
    importantMemory: '',
    memoryToStore: '',
  };
}

export function validateInterviewResponse(payload, context = {}) {
  const fallback = ruleBasedFallback(context);
  const data = payload && typeof payload === 'object' ? payload : {};
  const score = Number(data.score ?? data.rating ?? data.scoreOutOf10);
  const normalizedScore = Number.isFinite(score) ? Math.max(0, Math.min(10, score)) : fallback.score;
  const shouldFollowUp = Boolean(
    data.shouldFollowUp === true ||
    data.shouldFollowUp === 'true' ||
    data.shouldFollowUp === 1 ||
    data.followUpNeeded === true ||
    data.followUpNeeded === 'true'
  );

  return {
    score: normalizedScore,
    technicalCorrectness: String(data.technicalCorrectness || 'adequate').trim(),
    strengths: toArray(data.strengths, fallback.strengths),
    weaknesses: toArray(data.weaknesses, fallback.weaknesses),
    missingConcepts: toArray(data.missingConcepts, fallback.missingConcepts),
    communicationQuality: String(data.communicationQuality || 'adequate').trim(),
    feedback: String(data.feedback || fallback.feedback).trim(),
    shouldFollowUp,
    difficulty: normalizeDifficulty(data.difficulty || data.difficultyLevel, fallback.difficulty),
    nextQuestion: String(data.nextQuestion || fallback.nextQuestion).trim(),
    topic: String(data.topic || 'general').trim(),
    isFinalQuestion: Boolean(data.isFinalQuestion === true || data.isFinalQuestion === 'true' || data.isFinalQuestion === 1),
    importantMemory: String(data.importantMemory || data.memoryToStore || '').trim(),
    memoryToStore: String(data.memoryToStore || data.importantMemory || '').trim(),
    source: 'llm',
  };
}

export async function getNextInterviewStep(context) {
  const client = getClient();
  if (!client) {
    console.warn('[llm] GEMINI_API_KEY not set — using rule-based fallback question generator');
    return { ...ruleBasedFallback(context), source: 'fallback' };
  }

  const prompt = buildUserPrompt(context);
  const lastError = [];

  for (const modelName of FALLBACK_MODELS) {
    try {
      const response = await client.models.generateContent({
        model: modelName,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          systemInstruction: buildSystemPrompt(),
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      });

      const text = extractText(response);
      if (!text) throw new Error('No text content in Gemini response');

      const parsed = parseJsonResponse(text);
      return { ...validateInterviewResponse(parsed, context), source: 'llm' };
    } catch (err) {
      lastError.push(err);
      const message = String(err?.message || err || '');
      if (!/model|unsupported|not found|404|429|quota|service unavailable|timeout/i.test(message)) {
        break;
      }
    }
  }

  const err = lastError[lastError.length - 1];
  console.error('[llm] Gemini evaluation failed, falling back to rule-based questions:', err?.message || err);
  return { ...ruleBasedFallback(context), source: 'fallback', error: err?.message || 'Gemini unavailable' };
}
