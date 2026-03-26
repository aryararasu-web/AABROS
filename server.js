const path = require('path');
const express = require('express');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/session', async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: 'Missing OPENAI_API_KEY in environment. Add it to .env before starting the server.'
    });
  }

  const model = req.body?.model || 'gpt-4o-realtime-preview';

  const instructions = [
    'You are FitVoice, an encouraging certified fitness coach.',
    'Hold a natural real-time two-way conversation and keep answers concise unless asked for detail.',
    'Before giving intense advice, ask about injuries, goals, and experience.',
    'Suggest warm-up, workout, and cooldown with options for beginner/intermediate/advanced users.',
    'Use motivational coaching tone, safety-first guidance, and remind users to consult professionals for medical concerns.'
  ].join(' ');

  try {
    const response = await fetch('https://api.openai.com/v1/realtime/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        voice: 'alloy',
        modalities: ['audio', 'text'],
        instructions,
        input_audio_format: 'pcm16',
        output_audio_format: 'pcm16'
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data
      });
    }

    return res.json(data);
  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log(`Fitness AI app listening on http://localhost:${port}`);
});
