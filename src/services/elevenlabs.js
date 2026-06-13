import * as FileSystem from 'expo-file-system';
import { API_BASE_URL } from '../config';

const AUDIO_DIR = `${FileSystem.documentDirectory}tales_audio/`;

async function ensureAudioDir() {
  const info = await FileSystem.getInfoAsync(AUDIO_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(AUDIO_DIR, { intermediates: true });
  }
}

// Upload a voice recording sample to the Tales server and return the cloned voice_id.
export async function cloneVoice(audioUri, parentName = 'Parent') {
  const base64 = await FileSystem.readAsStringAsync(audioUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const response = await fetch(`${API_BASE_URL}/clone-voice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audioBase64: base64, mimeType: 'audio/m4a', parentName }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Voice clone failed (${response.status})`);
  }

  const { voiceId } = await response.json();
  return voiceId;
}

// Delete a cloned voice via the Tales server.
export async function deleteVoice(voiceId) {
  await fetch(`${API_BASE_URL}/voice/${voiceId}`, { method: 'DELETE' }).catch(() => {});
}

// Synthesize a story and return a local file URI (cached after first run).
export async function synthesizeStory(storyId, text, voiceId, onProgress) {
  await ensureAudioDir();
  const filePath = `${AUDIO_DIR}${storyId}_${voiceId}.mp3`;

  const info = await FileSystem.getInfoAsync(filePath);
  if (info.exists) return filePath;

  onProgress?.(0.1);

  const response = await fetch(`${API_BASE_URL}/synthesize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voiceId }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Synthesis failed (${response.status})`);
  }

  onProgress?.(0.6);

  const blob = await response.blob();
  const base64 = await blobToBase64(blob);

  onProgress?.(0.85);

  await FileSystem.writeAsStringAsync(filePath, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  onProgress?.(1);
  return filePath;
}

// Delete all cached audio files for a given voice.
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
