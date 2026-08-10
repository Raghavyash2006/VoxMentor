// Simple in-process session store. Fine for a hackathon MVP (single server instance).
const sessions = new Map();

export function createSession(id, profile) {
  const session = {
    id,
    profile, // { candidateName, targetRole, experienceLevel, interviewType, language }
    stage: 'greeting', // greeting -> questioning -> finished
    questionCount: 0,
    maxQuestions: 6,
    history: [], // [{ question, answer, evaluation }]
    strengths: [],
    weaknesses: [],
    topicsCovered: [],
    retrievedMemories: [],
    currentDifficulty: 'medium',
    currentQuestion: null,
    createdAt: Date.now(),
  };
  sessions.set(id, session);
  return session;
}

export function getSession(id) {
  return sessions.get(id) || null;
}

export function updateSession(id, patch) {
  const session = sessions.get(id);
  if (!session) return null;
  Object.assign(session, patch);
  sessions.set(id, session);
  return session;
}

export function deleteSession(id) {
  sessions.delete(id);
}
