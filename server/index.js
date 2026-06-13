const express = require('express');
const FormData = require('form-data');
const fetch = require('node-fetch');

const app = express();
app.use(express.json({ limit: '20mb' }));

const API_KEY = process.env.ELEVENLABS_API_KEY;
const BASE_URL = 'https://api.elevenlabs.io/v1';

if (!API_KEY) {
  console.error('ELEVENLABS_API_KEY environment variable is not set.');
  process.exit(1);
}

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/', (req, res) => res.json({ status: 'Tales API is running' }));

// Clone a parent's voice — receives audio as base64, returns voiceId
app.post('/clone-voice', async (req, res) => {
  try {
    const { audioBase64, mimeType = 'audio/m4a', parentName = 'Parent' } = req.body;
    if (!audioBase64) return res.status(400).json({ error: 'audioBase64 is required' });

    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const formData = new FormData();
    formData.append('name', `Tales – ${parentName}`);
    formData.append('description', 'Parent voice cloned for the Tales bedtime story app.');
    formData.append('files', audioBuffer, { filename: 'voice_sample.m4a', contentType: mimeType });

    const response = await fetch(`${BASE_URL}/voices/add`, {
      method: 'POST',
      headers: { 'xi-api-key': API_KEY, ...formData.getHeaders() },
      body: formData,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: err.detail?.message || 'Voice clone failed' });
    }

    const { voice_id } = await response.json();
    res.json({ voiceId: voice_id });
  } catch (e) {
    console.error('clone-voice error:', e);
    res.status(500).json({ error: 'Server error during voice cloning' });
  }
});

// Synthesize a story in a cloned voice — returns audio/mpeg binary
app.post('/synthesize', async (req, res) => {
  try {
    const { text, voiceId } = req.body;
    if (!text || !voiceId) return res.status(400).json({ error: 'text and voiceId are required' });

    const response = await fetch(`${BASE_URL}/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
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
        output_format: 'mp3_44100_64',
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: err.detail?.message || 'Synthesis failed' });
    }

    const audioBuffer = await response.buffer();
    res.json({ audioBase64: audioBuffer.toString('base64') });
  } catch (e) {
    console.error('synthesize error:', e);
    res.status(500).json({ error: 'Server error during synthesis' });
  }
});

// Delete a cloned voice
app.delete('/voice/:voiceId', async (req, res) => {
  try {
    await fetch(`${BASE_URL}/voices/${req.params.voiceId}`, {
      method: 'DELETE',
      headers: { 'xi-api-key': API_KEY },
    });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete voice' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Tales API running on port ${PORT}`));
