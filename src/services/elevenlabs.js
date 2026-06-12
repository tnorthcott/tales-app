import * as FileSystem from 'expo-file-system';

const BASE_URL = 'https://api.elevenlabs.io/v1';
const AUDIO_DIR = `${FileSystem.documentDirectory}tales_audio/`;

async function ensureAudioDir() {
  const info = await FileSystem.getInfoAsync(AUDIO_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(AUDIO_DIR, { intermediates: true });
  }
}

// Upload a voice recording sample to ElevenLabs and return the cloned voice_id.
// parentName: shown in ElevenLabs dashboard (e.g. "Mum" or "Dad")
export async function cloneVoice(audioUri, apiKey, parentName = 'Parent') {
  const result = await FileSystem.uploadAsync(
    `${BASE_URL}/voices/add`,
    audioUri,
    {
      httpMethod: 'POST',
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
      fieldName: 'files',
      mimeType: 'audio/m4a',
      headers: { 'xi-api-key': apiKey },
      parameters: {
        name: `Tales – ${parentName}`,
        description: 'Parent voice cloned for the Tales bedtime story app.',
      },
    }
  );

  if (result.status !== 200) {
    const body = JSON.parse(result.body || '{}');
    throw new Error(body?.detail?.message || `Voice clone failed (${result.status})`);
  }

  const { voice_id } = JSON.parse(result.body);
  return voice_id;
}

// Delete a cloned voice from ElevenLabs.
export async function deleteVoice(voiceId, apiKey) {
  await fetch(`${BASE_URL}/voices/${voiceId}`, {
    method: 'DELETE',
    headers: { 'xi-api-key': apiKey },
  });
}

// Synthesize a story and return a local file URI (cached after first run).
// Calls onProgress(0–1) during synthesis if provided.
export async function synthesizeStory(storyId, text, voiceId, apiKey, onProgress) {
  await ensureAudioDir();
  const filePath = `${AUDIO_DIR}${storyId}_${voiceId}.mp3`;

  // Return cached file if it already exists
  const info = await FileSystem.getInfoAsync(filePath);
  if (info.exists) return filePath;

  onProgress?.(0.1);

  const response = await fetch(`${BASE_URL}/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.72,
        similarity_boost: 0.85,
        style: 0.15,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    let message = `Synthesis failed (${response.status})`;
    try {
      const json = await response.json();
      message = json?.detail?.message || message;
    } catch {}
    throw new Error(message);
  }

  onProgress?.(0.6);

  // Convert binary response to base64 and write to disk
  const blob = await response.blob();
  const base64 = await blobToBase64(blob);

  onProgress?.(0.85);

  await FileSystem.writeAsStringAsync(filePath, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  onProgress?.(1);
  return filePath;
}

// Delete all cached audio files for a given voice (called when voice is re-recorded).
export async function clearVoiceCache(voiceId) {
  await ensureAudioDir();
  const files = await FileSystem.readDirectoryAsync(AUDIO_DIR);
  await Promise.all(
    files
      .filter((f) => f.includes(`_${voiceId}`))
      .map((f) => FileSystem.deleteAsync(`${AUDIO_DIR}${f}`, { idempotent: true }))
  );
}

// Delete every cached audio file.
export async function clearAllCache() {
  const info = await FileSystem.getInfoAsync(AUDIO_DIR);
  if (info.exists) {
    await FileSystem.deleteAsync(AUDIO_DIR, { idempotent: true });
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.replace(/^data:.+;base64,/, ''));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
