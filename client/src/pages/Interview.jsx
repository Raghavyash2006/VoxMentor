import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { submitAnswer, endInterview } from '../services/api.js';
import { startListening, speak, stopSpeaking, isSTTSupported } from '../services/speech.js';
import VoiceOrb from '../components/VoiceOrb.jsx';

// orbState: 'idle' | 'ai-speaking' | 'listening' | 'thinking'
export default function Interview() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const profile = state?.profile;
  const initial = state?.initial;

  const [sessionId] = useState(initial?.sessionId);
  const [orbState, setOrbState] = useState('idle');
  const [question, setQuestion] = useState(initial?.question || '');
  const [questionNumber, setQuestionNumber] = useState(initial?.questionNumber || 1);
  const [maxQuestions, setMaxQuestions] = useState(initial?.maxQuestions || 6);
  const [transcript, setTranscript] = useState('');
  const [lastFeedback, setLastFeedback] = useState(initial?.greeting || '');
  const [memoryNote, setMemoryNote] = useState(
    initial?.priorWeaknesses?.length
      ? `Remembered from before: "${initial.priorWeaknesses[0]}"`
      : null
  );
  const [retrievedMemories, setRetrievedMemories] = useState(initial?.retrievedMemories || []);
  const [adaptiveTrigger, setAdaptiveTrigger] = useState(false);
  const [error, setError] = useState('');
  const [finishing, setFinishing] = useState(false);

  const listenerRef = useRef(null);
  const hasGreeted = useRef(false);

  useEffect(() => {
    if (!sessionId) {
      navigate('/setup');
      return;
    }
    if (!hasGreeted.current) {
      hasGreeted.current = true;
      if (initial?.ttsError) {
        setError(initial.ttsError);
        setOrbState('idle');
      } else {
        speakText(initial?.greeting ? `${initial.greeting} ${question}` : question, initial?.audio, initial?.audioMimeType);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function speakText(text, audioBase64, audioMimeType) {
    setOrbState('ai-speaking');
    speak({
      text,
      audioBase64,
      mimeType: audioMimeType,
      onStart: () => setOrbState('ai-speaking'),
      onEnd: () => setOrbState('idle'),
      onError: () => setOrbState('idle'),
    });
  }

  function handleMicClick() {
    setError('');
    if (orbState === 'listening') {
      listenerRef.current?.stop();
      return;
    }
    // Interruption handling: stop any AI audio the moment the candidate starts talking.
    stopSpeaking();
    if (!isSTTSupported()) {
      setError('Speech recognition is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    setTranscript('');
    setOrbState('listening');
    listenerRef.current = startListening({
      language: profile?.language,
      onInterim: setTranscript,
      onFinal: (finalText) => handleFinalTranscript(finalText),
      onError: (err) => {
        setError(err.message);
        setOrbState('idle');
      },
    });
  }

  async function handleFinalTranscript(finalText) {
    if (!finalText || !finalText.trim()) {
      setOrbState('idle');
      setError('No speech detected — tap the mic and try again.');
      return;
    }
    setOrbState('thinking');
    setMemoryNote(null);
    setAdaptiveTrigger(false);
    try {
      const result = await submitAnswer(sessionId, finalText);
      setLastFeedback(result.evaluation.feedback);
      setQuestionNumber(Math.min(result.questionNumber, maxQuestions));
      setAdaptiveTrigger(result.adaptiveTrigger);
      setRetrievedMemories(result.retrievedMemories || []);
      if (result.ttsError) {
        setError(result.ttsError);
        setOrbState('idle');
        return;
      }
      if (result.retrievedMemories?.length) {
        const firstMemory = result.retrievedMemories[0];
        setMemoryNote(firstMemory?.text ? `Retrieved memory: ${firstMemory.text}` : 'Adaptive follow-up triggered — this question targets a weakness noted earlier.');
      } else if (result.adaptiveTrigger) {
        setMemoryNote('Adaptive follow-up triggered — this question targets a weakness noted earlier.');
      }

      if (result.isFinished) {
        setFinishing(true);
        speakText(result.evaluation.feedback, result.audio, result.audioMimeType);
        const summary = await endInterview(sessionId);
        setTimeout(() => navigate('/results', { state: { summary, profile } }), 1800);
        return;
      }

      setQuestion(result.nextQuestion);
      speakText(result.nextQuestion, result.audio, result.audioMimeType);
    } catch (err) {
      setError(err.message || 'Something went wrong evaluating your answer.');
      setOrbState('idle');
    }
  }

  const progressPct = Math.min(100, Math.round(((questionNumber - 1) / maxQuestions) * 100));

  return (
    <div className="min-h-screen flex flex-col items-center px-6 py-10">
      <div className="max-w-2xl w-full">
        <div className="flex items-center justify-between mb-8">
          <span className="font-display font-bold">VoxMentor</span>
          <button
            className="text-mist-400 hover:text-coral text-sm font-mono"
            onClick={async () => {
              const summary = await endInterview(sessionId).catch(() => null);
              navigate('/results', { state: { summary, profile } });
            }}
          >
            End Interview
          </button>
        </div>

        <div className="mb-8">
          <div className="flex justify-between text-xs font-mono text-mist-400 mb-2">
            <span>Question {questionNumber} of {maxQuestions}</span>
            <span>{profile?.interviewType} · {profile?.language}</span>
          </div>
          <div className="h-1.5 rounded-full bg-ink-700 overflow-hidden">
            <div className="h-full bg-voice rounded-full transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <VoiceOrb state={orbState} size={180} />

          <p className="label-eyebrow mt-6">
            {orbState === 'ai-speaking' && 'AI interviewer speaking'}
            {orbState === 'listening' && 'Listening…'}
            {orbState === 'thinking' && 'Evaluating your answer'}
            {orbState === 'idle' && (finishing ? 'Wrapping up' : 'Tap the mic to answer')}
          </p>

          <h2 className="font-display text-2xl mt-3 max-w-xl leading-snug">
            {finishing ? lastFeedback : question}
          </h2>

          {!finishing && (
            <button
              onClick={handleMicClick}
              disabled={orbState === 'thinking' || orbState === 'ai-speaking'}
              className={`mt-10 w-20 h-20 rounded-full flex items-center justify-center border-2 transition disabled:opacity-30 ${
                orbState === 'listening'
                  ? 'bg-coral border-coral animate-pulseRing'
                  : 'bg-voice border-voice hover:shadow-glow'
              }`}
              aria-label="Toggle microphone"
            >
              <MicIcon />
            </button>
          )}

          <div className="min-h-[2.5rem] mt-5 max-w-lg text-mist-300 text-sm italic">
            {transcript && `"${transcript}"`}
          </div>

          {error && <p className="text-coral text-sm mt-2">{error}</p>}

          {lastFeedback && !finishing && (
            <p className="card px-4 py-3 mt-6 text-sm text-mist-300 max-w-md">{lastFeedback}</p>
          )}

          {memoryNote && (
            <div className={`card px-4 py-3 mt-4 max-w-md text-left border ${adaptiveTrigger ? 'border-amber' : 'border-ink-600'}`}>
              <p className="label-eyebrow mb-1" style={adaptiveTrigger ? { color: '#F5A65B' } : undefined}>
                AI Memory {adaptiveTrigger ? '· Adaptive follow-up' : ''}
              </p>
              <p className="text-mist-200 text-sm">{memoryNote}</p>
              {retrievedMemories.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs text-mist-400">
                  {retrievedMemories.slice(0, 3).map((item, index) => (
                    <li key={`${item.text}-${index}`}>
                      • {item.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MicIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0A0C11" strokeWidth="2">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" strokeLinecap="round" />
      <line x1="12" y1="19" x2="12" y2="23" strokeLinecap="round" />
      <line x1="8" y1="23" x2="16" y2="23" strokeLinecap="round" />
    </svg>
  );
}
