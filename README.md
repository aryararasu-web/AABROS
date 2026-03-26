# FitVoice AI Coach

A simple fitness AI app that supports real-time two-way voice conversation using the OpenAI Realtime API.

## Features

- 🎙️ Real-time two-way voice chat
- 🏋️ Fitness-focused AI coach instructions
- 📝 Live transcript for user and coach responses
- ⚡ Lightweight Express backend + static frontend

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create your environment file:
   ```bash
   cp .env.example .env
   ```
3. Add your OpenAI API key to `.env`:
   ```env
   OPENAI_API_KEY=...
   ```
4. Run the app:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000`.

## Notes

- You must allow microphone access in your browser.
- The server creates ephemeral Realtime sessions and does not expose your root API key to the browser.
- This is a starter app: add auth, persistence, and workout plans for production use.
