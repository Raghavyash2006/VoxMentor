// Signature element: a waveform orb that reflects interview state.
// state: 'idle' | 'ai-speaking' | 'listening' | 'thinking'
const BAR_COUNT = 5;

export default function VoiceOrb({ state = 'idle', size = 160 }) {
  const colors = {
    idle: 'text-mist-400',
    'ai-speaking': 'text-voice',
    listening: 'text-coral',
    thinking: 'text-amber',
  };
  const ring = {
    idle: 'border-ink-600',
    'ai-speaking': 'border-voice',
    listening: 'border-coral',
    thinking: 'border-amber',
  };

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {(state === 'ai-speaking' || state === 'listening') && (
        <span
          className={`absolute inset-0 rounded-full border ${ring[state]} animate-pulseRing`}
        />
      )}
      <div
        className={`relative flex items-end justify-center gap-1.5 rounded-full border ${ring[state]} bg-ink-900/70`}
        style={{ width: size * 0.72, height: size * 0.72 }}
      >
        <div className="flex items-end gap-1.5 h-1/2">
          {Array.from({ length: BAR_COUNT }).map((_, i) => (
            <span
              key={i}
              className={`w-1.5 rounded-full ${colors[state]} bg-current origin-bottom`}
              style={{
                height: '100%',
                animation:
                  state === 'idle'
                    ? 'none'
                    : `barBounce ${0.7 + i * 0.12}s ease-in-out infinite`,
                transform: state === 'idle' ? 'scaleY(0.25)' : undefined,
                opacity: state === 'thinking' ? 0.6 : 1,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
