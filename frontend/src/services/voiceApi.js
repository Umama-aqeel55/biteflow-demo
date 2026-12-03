const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function buildUrl(path) {
  return `${API_BASE_URL}${path}`;
}

/**
 * Sends a manager voice/text transcript and live ERP snapshot to the backend AI agent.
 */
export async function requestVoiceCommand(transcript, context) {
  const response = await fetch(buildUrl('/api/voice-agent'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, context }),
  });

  const data = await response.json();
  if (!response.ok || data.error) {
    throw new Error(data.error || 'Voice agent request failed.');
  }
  return data;
}

/**
 * Requests synthesized WAV speech audio for a given reply string.
 */
export async function requestVoiceTts(text) {
  const response = await fetch(buildUrl('/api/voice-tts'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    return null;
  }
  const data = await response.json();
  return data.audioBase64 ? data : null;
}
