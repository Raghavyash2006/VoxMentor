// Speech-to-text via the browser's Web Speech API — reliable, needs no backend
// round trip, and works out of the box in Chrome/Edge for a live demo.
const SpeechRecognitionImpl = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;

export function isSTTSupported() {
  return Boolean(SpeechRecognitionImpl);
}

export function isTTSSupported() {
  return false;
}

/**
 * Starts listening and streams interim/final results via callbacks.
 * Returns a controller with .stop().
 */
export function startListening({ language = 'en-US', onInterim, onFinal, onError, onEnd }) {
  if (!SpeechRecognitionImpl) {
    onError?.(new Error('Speech recognition is not supported in this browser. Try Chrome or Edge.'));
    return { stop: () => {} };
  }

  const recognition = new SpeechRecognitionImpl();
  recognition.lang = language === 'Hinglish' ? 'hi-IN' : 'en-US';
  recognition.continuous = true;
  recognition.interimResults = true;

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const chunk = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += chunk + ' ';
      } else {
        interim += chunk;
      }
    }
    onInterim?.((finalTranscript + interim).trim());
  };

  recognition.onerror = (event) => {
    onError?.(new Error(`Microphone error: ${event.error}`));
  };

  recognition.onend = () => {
    onFinal?.(finalTranscript.trim());
    onEnd?.();
  };

  try {
    recognition.start();
  } catch (err) {
    onError?.(err);
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        /* already stopped */
      }
    },
  };
}

let currentAudio = null;

// Stops any AI voice currently playing — used for interruption handling
// when the candidate starts talking.
export function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

/**
 * Speaks text. The final demo requires Rime audio from the backend.
 * If audio is missing or playback fails, surface an explicit error.
 */
export function speak({ text, audioBase64, mimeType, onStart, onEnd, onError }) {
  stopSpeaking();

  if (!audioBase64) {
    onError?.(new Error('Rime voice service unavailable. Please retry.'));
    onEnd?.();
    return;
  }

  try {
    const audio = new Audio(`data:${mimeType || 'audio/mp3'};base64,${audioBase64}`);
    currentAudio = audio;
    audio.onplay = () => onStart?.();
    audio.onended = () => onEnd?.();
    audio.onerror = () => {
      onError?.(new Error('Rime voice service unavailable. Please retry.'));
      onEnd?.();
    };
    audio.play().catch(() => {
      onError?.(new Error('Rime voice service unavailable. Please retry.'));
      onEnd?.();
    });
  } catch {
    onError?.(new Error('Rime voice service unavailable. Please retry.'));
    onEnd?.();
  }
}
