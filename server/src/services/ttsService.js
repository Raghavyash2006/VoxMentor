import fetch from 'node-fetch';

const RIME_URL = 'https://users.rime.ai/v1/rime-tts';

// Returns audio for the final demo path. Rime is required; failures surface as
// a clear error rather than silently falling back to browser speech synthesis.
export async function synthesizeSpeech(text) {
  const apiKey = process.env.RIME_API_KEY;
  if (!apiKey) {
    return { audioBase64: null, mimeType: null, ttsError: 'Rime voice service unavailable. Please retry.' };
  }

  try {
    const res = await fetch(RIME_URL, {
      method: 'POST',
      headers: {
        Accept: 'audio/mp3',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        speaker: 'cove',
        text,
        modelId: 'mist',
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Rime API error ${res.status}: ${errText}`);
    }

    const buffer = await res.arrayBuffer();
    const audioBase64 = Buffer.from(buffer).toString('base64');
    return { audioBase64, mimeType: 'audio/mp3' };
  } catch (err) {
    console.error('[tts] Rime failed:', err.message);
    return { audioBase64: null, mimeType: null, ttsError: 'Rime voice service unavailable. Please retry.' };
  }
}
