import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { startInterview } from '../services/api.js';
import VoiceOrb from '../components/VoiceOrb.jsx';

const TYPES = ['Technical', 'HR', 'Behavioral', 'Mixed'];
const LEVELS = ['Fresher', 'Junior', 'Mid', 'Senior'];
const LANGS = ['English', 'Hinglish'];

export default function Setup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    candidateName: '',
    targetRole: '',
    experienceLevel: 'Mid',
    interviewType: 'Mixed',
    language: 'English',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleStart = async () => {
    if (!form.candidateName.trim() || !form.targetRole.trim()) {
      setError('Please enter your name and target role.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await startInterview(form);
      navigate('/interview', { state: { profile: form, initial: data } });
    } catch (err) {
      setError(err.message || 'Could not start the interview. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="max-w-xl w-full">
        <div className="flex flex-col items-center mb-8">
          <VoiceOrb state="idle" size={90} />
          <h1 className="font-display font-bold text-2xl mt-4">Set up your interview</h1>
          <p className="text-mist-400 text-sm mt-1">Tell VoxMentor who it's interviewing.</p>
        </div>

        <div className="card p-6 space-y-5">
          <div>
            <label className="label-eyebrow block mb-2">Candidate name</label>
            <input
              className="w-full bg-ink-800 border border-ink-600 rounded-lg px-4 py-2.5 text-mist-100 focus:outline-none focus:border-voice"
              placeholder="e.g. Priya Sharma"
              value={form.candidateName}
              onChange={(e) => update('candidateName', e.target.value)}
            />
          </div>

          <div>
            <label className="label-eyebrow block mb-2">Target role</label>
            <input
              className="w-full bg-ink-800 border border-ink-600 rounded-lg px-4 py-2.5 text-mist-100 focus:outline-none focus:border-voice"
              placeholder="e.g. Backend Engineer"
              value={form.targetRole}
              onChange={(e) => update('targetRole', e.target.value)}
            />
          </div>

          <div>
            <label className="label-eyebrow block mb-2">Experience level</label>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((lvl) => (
                <Chip key={lvl} active={form.experienceLevel === lvl} onClick={() => update('experienceLevel', lvl)}>
                  {lvl}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <label className="label-eyebrow block mb-2">Interview type</label>
            <div className="flex flex-wrap gap-2">
              {TYPES.map((t) => (
                <Chip key={t} active={form.interviewType === t} onClick={() => update('interviewType', t)}>
                  {t}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <label className="label-eyebrow block mb-2">Language</label>
            <div className="flex flex-wrap gap-2">
              {LANGS.map((l) => (
                <Chip key={l} active={form.language === l} onClick={() => update('language', l)}>
                  {l}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <label className="label-eyebrow block mb-2">Resume (optional)</label>
            <div className="border border-dashed border-ink-600 rounded-lg px-4 py-6 text-center text-mist-400 text-sm">
              Resume-aware questions are coming soon — this build focuses on the core voice interview.
            </div>
          </div>

          {error && <p className="text-coral text-sm">{error}</p>}

          <button className="btn-primary w-full" onClick={handleStart} disabled={loading}>
            {loading ? 'Preparing your interviewer…' : 'Ready to begin? Start Interview'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
        active ? 'bg-voice text-ink-950 border-voice' : 'border-ink-600 text-mist-300 hover:border-voice hover:text-voice'
      }`}
    >
      {children}
    </button>
  );
}
