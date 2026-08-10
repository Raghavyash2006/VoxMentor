import { useLocation, useNavigate } from 'react-router-dom';
import ScoreCard from '../components/ScoreCard.jsx';
import VoiceOrb from '../components/VoiceOrb.jsx';

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const summary = state?.summary;
  const profile = state?.profile;

  if (!summary) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <VoiceOrb state="idle" size={100} />
        <h1 className="font-display font-bold text-2xl mt-6">No results yet</h1>
        <p className="text-mist-400 mt-2 max-w-sm">Complete an interview to see your performance dashboard here.</p>
        <button className="btn-primary mt-8" onClick={() => navigate('/setup')}>
          Start an interview
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <span className="font-display font-bold">VoxMentor</span>
          <button className="btn-secondary" onClick={() => navigate('/setup')}>
            New Interview
          </button>
        </div>

        <div className="text-center mb-10">
          <p className="label-eyebrow">Interview complete</p>
          <h1 className="font-display font-bold text-4xl mt-2">
            Overall Score: <span className="text-voice">{summary.overallScore}/10</span>
          </h1>
          {profile?.candidateName && (
            <p className="text-mist-400 mt-2">{profile.candidateName} · {profile.targetRole}</p>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <ScoreCard label="Communication" value={summary.communication} />
          <ScoreCard label="Technical Knowledge" value={summary.technicalKnowledge} />
          <ScoreCard label="Confidence" value={summary.confidence} />
          <ScoreCard label="Answer Quality" value={summary.answerQuality} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="card p-5">
            <p className="label-eyebrow mb-3">Strengths</p>
            {summary.strengths?.length ? (
              <ul className="space-y-2 text-sm text-mist-200">
                {summary.strengths.map((s, i) => (
                  <li key={i} className="flex gap-2"><span className="text-voice">+</span>{s}</li>
                ))}
              </ul>
            ) : (
              <p className="text-mist-400 text-sm">None recorded.</p>
            )}
          </div>
          <div className="card p-5">
            <p className="label-eyebrow mb-3">Weaknesses</p>
            {summary.weaknesses?.length ? (
              <ul className="space-y-2 text-sm text-mist-200">
                {summary.weaknesses.map((w, i) => (
                  <li key={i} className="flex gap-2"><span className="text-coral">–</span>{w}</li>
                ))}
              </ul>
            ) : (
              <p className="text-mist-400 text-sm">None recorded.</p>
            )}
          </div>
        </div>

        <div className="card p-5 mb-6">
          <p className="label-eyebrow mb-2">Interview Summary</p>
          <p className="text-mist-200 text-sm leading-relaxed">{summary.summary}</p>
        </div>

        <div className="card p-5 mb-6 border-voice/40">
          <p className="label-eyebrow mb-2">Recommended Next Steps</p>
          <p className="text-mist-200 text-sm leading-relaxed">{summary.recommendedNextSteps}</p>
        </div>

        {summary.retrievedMemories?.length > 0 && (
          <div className="card p-5 mb-6">
            <p className="label-eyebrow mb-3">Memories retrieved during the interview</p>
            <ul className="space-y-2 text-sm text-mist-200">
              {summary.retrievedMemories.map((item, index) => (
                <li key={`${item.text}-${index}`} className="flex gap-2"><span className="text-voice">•</span>{item.text}</li>
              ))}
            </ul>
          </div>
        )}

        {summary.history?.length > 0 && (
          <div className="card p-5">
            <p className="label-eyebrow mb-3">Question-by-question</p>
            <div className="space-y-4">
              {summary.history.map((h, i) => (
                <div key={i} className="border-t border-ink-700 pt-3 first:border-0 first:pt-0">
                  <p className="text-mist-100 text-sm font-medium">{i + 1}. {h.question}</p>
                  <p className="text-mist-400 text-sm mt-1">"{h.answer}"</p>
                  <p className="font-mono text-xs text-voice mt-1">Score: {h.evaluation.score}/10</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
