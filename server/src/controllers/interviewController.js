import { v4 as uuid } from 'uuid';
import { createSession, getSession, updateSession } from '../utils/interviewState.js';
import { getNextInterviewStep } from '../services/llmService.js';
import { synthesizeSpeech } from '../services/ttsService.js';
import { getMemoryService } from '../services/memory/index.js';

// POST /api/interview/start
export async function startInterview(req, res) {
  try {
    const { candidateName, targetRole, experienceLevel, interviewType, language } = req.body || {};
    if (!candidateName || !targetRole) {
      return res.status(400).json({ error: 'candidateName and targetRole are required.' });
    }

    const sessionId = uuid();
    const profile = {
      candidateName,
      targetRole,
      experienceLevel: experienceLevel || 'mid',
      interviewType: interviewType || 'mixed',
      language: language || 'English',
    };
    const session = createSession(sessionId, profile);

    const memory = getMemoryService();
    const memoryContext = await memory.getCandidateContext(profile).catch(() => []);
    const priorWeaknesses = memoryContext
      .filter((m) => (m.tags || []).includes('weakness'))
      .map((m) => m.text);

    const step = await getNextInterviewStep({
      profile,
      history: [],
      strengths: [],
      weaknesses: priorWeaknesses,
      topicsCovered: [],
      currentDifficulty: 'medium',
      latestAnswer: null,
      questionCount: 0,
      maxQuestions: session.maxQuestions,
      memoryContext,
    });

    updateSession(sessionId, {
      stage: 'questioning',
      currentQuestion: step.nextQuestion,
      currentDifficulty: step.difficulty || 'medium',
      weaknesses: priorWeaknesses,
      retrievedMemories: memoryContext.slice(0, 3),
    });

    const tts = await synthesizeSpeech(step.nextQuestion);

    return res.json({
      sessionId,
      greeting: step.feedback,
      question: step.nextQuestion,
      difficulty: step.difficulty,
      questionNumber: 1,
      maxQuestions: session.maxQuestions,
      priorWeaknesses,
      retrievedMemories: memoryContext.slice(0, 3),
      audio: tts.audioBase64,
      audioMimeType: tts.mimeType || null,
      ttsError: tts.ttsError || null,
      ttsSource: tts.audioBase64 ? 'rime' : 'rime-unavailable',
      llmSource: step.source,
    });
  } catch (err) {
    console.error('startInterview error:', err);
    res.status(500).json({ error: 'Failed to start interview.', details: err.message });
  }
}

// POST /api/interview/answer
export async function submitAnswer(req, res) {
  try {
    const { sessionId, transcript } = req.body || {};
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found. Please restart the interview.' });
    if (!transcript || !transcript.trim()) {
      return res.status(400).json({ error: 'Empty transcript — please try speaking again.' });
    }

    const memory = getMemoryService();
    const memoryContext = await memory
      .searchMemory({ ...session.profile, query: session.currentQuestion })
      .catch(() => []);

    const step = await getNextInterviewStep({
      profile: session.profile,
      history: session.history,
      strengths: session.strengths,
      weaknesses: session.weaknesses,
      topicsCovered: session.topicsCovered,
      currentDifficulty: session.currentDifficulty,
      latestAnswer: transcript,
      questionCount: session.questionCount + 1,
      maxQuestions: session.maxQuestions,
      memoryContext,
    });

    const evaluation = {
      score: step.score,
      strengths: step.strengths || [],
      weaknesses: step.weaknesses || [],
      feedback: step.feedback,
      technicalCorrectness: step.technicalCorrectness,
      communicationQuality: step.communicationQuality,
      missingConcepts: step.missingConcepts || [],
    };

    const newHistory = [...session.history, { question: session.currentQuestion, answer: transcript, evaluation }];
    const newStrengths = Array.from(new Set([...session.strengths, ...(step.strengths || [])]));
    const newWeaknesses = Array.from(new Set([...session.weaknesses, ...(step.weaknesses || [])]));
    const newTopics = step.topic ? Array.from(new Set([...session.topicsCovered, step.topic])) : session.topicsCovered;

    await memory.storeMemory({
      ...session.profile,
      text: `Q: ${session.currentQuestion} | A: ${transcript} | Score: ${step.score}`,
      tags: ['qa'],
      metadata: { question: session.currentQuestion, answer: transcript },
    }).catch(() => {});
    for (const w of step.weaknesses || []) {
      await memory.storeMemory({ ...session.profile, text: w, tags: ['weakness'], metadata: { weakness: w } }).catch(() => {});
    }

    const isFinished = Boolean(step.isFinalQuestion) || session.questionCount + 1 >= session.maxQuestions;

    updateSession(sessionId, {
      history: newHistory,
      strengths: newStrengths,
      weaknesses: newWeaknesses,
      topicsCovered: newTopics,
      currentDifficulty: step.difficulty || session.currentDifficulty,
      currentQuestion: isFinished ? null : step.nextQuestion,
      questionCount: session.questionCount + 1,
      stage: isFinished ? 'finished' : 'questioning',
      retrievedMemories: memoryContext.slice(0, 3),
    });

    const spokenText = isFinished ? step.feedback : step.nextQuestion;
    const tts = await synthesizeSpeech(spokenText);

    const adaptiveTrigger = session.weaknesses.length > 0 &&
      (step.nextQuestion || '').toLowerCase().split(/\W+/).some((w) => w.length > 3 &&
        session.weaknesses.join(' ').toLowerCase().includes(w));

    return res.json({
      evaluation,
      nextQuestion: isFinished ? null : step.nextQuestion,
      isFinished,
      questionNumber: session.questionCount + 2 > session.maxQuestions ? session.maxQuestions : session.questionCount + 2,
      maxQuestions: session.maxQuestions,
      difficulty: step.difficulty,
      shouldFollowUp: Boolean(step.shouldFollowUp),
      adaptiveTrigger,
      memoryContext,
      retrievedMemories: memoryContext.slice(0, 3),
      audio: tts.audioBase64,
      audioMimeType: tts.mimeType || null,
      ttsError: tts.ttsError || null,
      ttsSource: tts.audioBase64 ? 'rime' : 'rime-unavailable',
      llmSource: step.source,
    });
  } catch (err) {
    console.error('submitAnswer error:', err);
    res.status(500).json({ error: 'Failed to process your answer. Please try again.', details: err.message });
  }
}

// POST /api/interview/end
export async function endInterview(req, res) {
  try {
    const { sessionId } = req.body || {};
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found.' });

    const scores = session.history.map((h) => h.evaluation.score).filter((s) => typeof s === 'number');
    const overall = scores.length ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)) : 0;

    updateSession(sessionId, { stage: 'finished' });

    return res.json({
      overallScore: overall,
      communication: overall,
      technicalKnowledge: overall,
      confidence: overall,
      answerQuality: overall,
      strengths: session.strengths,
      weaknesses: session.weaknesses,
      topicsCovered: session.topicsCovered,
      history: session.history,
      retrievedMemories: session.retrievedMemories || [],
      summary: `${session.profile.candidateName} completed a ${session.profile.interviewType} interview for the ${session.profile.targetRole} role, answering ${session.history.length} questions with an average score of ${overall}/10.`,
      recommendedNextSteps: session.weaknesses.length
        ? `Focus practice on: ${session.weaknesses.slice(0, 3).join(', ')}.`
        : 'Keep practicing to build consistency across more question types.',
    });
  } catch (err) {
    console.error('endInterview error:', err);
    res.status(500).json({ error: 'Failed to generate results.', details: err.message });
  }
}

// GET /api/interview/:sessionId
export function getInterview(req, res) {
  const session = getSession(req.params.sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found.' });
  res.json(session);
}
