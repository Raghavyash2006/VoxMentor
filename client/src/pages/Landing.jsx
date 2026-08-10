import { useNavigate } from 'react-router-dom';
import VoiceOrb from '../components/VoiceOrb.jsx';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="max-w-6xl w-full mx-auto px-6 pt-8 flex items-center justify-between">
        <span className="font-display font-bold text-lg tracking-tight">VoxMentor</span>
        <span className="label-eyebrow">StarForge 2026 — VoxForge</span>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 flex flex-col items-center justify-center text-center py-20">
        <VoiceOrb state="ai-speaking" size={140} />

        <h1 className="font-display font-bold text-4xl md:text-6xl mt-10 leading-tight">
          VoxMentor
        </h1>
        <p className="label-eyebrow mt-3">AI Voice Career &amp; Interview Coach</p>

        <p className="text-mist-300 max-w-xl mt-6 text-lg leading-relaxed">
          Practice interviews through natural voice conversations with an AI interviewer
          that remembers your performance and adapts to you.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mt-10">
          <button className="btn-primary" onClick={() => navigate('/setup')}>
            Start Interview
          </button>
          <button className="btn-secondary" onClick={() => navigate('/results')}>
            View Progress
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-20 w-full max-w-3xl">
          {[
            ['Speaks back', 'Real voice questions, not text on a screen.'],
            ['Remembers', 'Weaknesses from earlier answers shape what comes next.'],
            ['Adapts live', 'Difficulty shifts with every answer you give.'],
          ].map(([title, desc]) => (
            <div key={title} className="card p-5 text-left">
              <p className="font-display font-semibold text-mist-100">{title}</p>
              <p className="text-mist-400 text-sm mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="text-center text-mist-400 text-xs pb-8 font-mono">
        Built for a hackathon Round-1 demo · Voice-first, not a chatbot with a mic icon
      </footer>
    </div>
  );
}
