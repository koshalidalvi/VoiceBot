# Pip the Duck — Voice Bot

An unofficial, fan-made cartoon duck voice bot. Pip is an original character: energetic, comically impatient, and kind underneath. This project is not affiliated with Disney or any animation studio.

## 1. Assumptions and architecture

Defaults used because the setup fields were left blank:
- OS: Windows/macOS/Linux instructions included.
- Skill level: beginner.
- Language: English (US).
- Recording: click-to-record, then automatic stop after one utterance.
- Purpose/audience: casual conversation for personal use.
- Browser: current Chrome or Edge recommended.

Flow: microphone → browser SpeechRecognition → Node/Express `/api/chat` → OpenAI Responses API → browser SpeechSynthesis.

Input: microphone speech becomes text (or type a message).
Process: server validates text and sends the conversation to the AI with Pip's persona instructions.
Output: the page displays Pip's answer and the browser reads it aloud.

## 2. Services, pricing and dependencies

### Speech recognition and speech output
Uses the browser's Web Speech API. SpeechSynthesis uses voices installed/provided by the operating system/browser; the app adjusts pitch and rate for a playful sound. There is no guaranteed named "duck" voice, and the available voices differ by device. This is not voice cloning.

SpeechRecognition has limited browser availability. Recent Chrome/Edge are recommended; Firefox and other browsers may not support it consistently. Some browser implementations send speech to a remote recognition service, so it may require internet and is not guaranteed to work offline. Typing remains available as a fallback.

References:
- MDN Web Speech API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
- MDN SpeechRecognition support/limitations: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition

### AI
Uses OpenAI's Responses API through the official Node SDK. The default model is `gpt-4.1-mini`. API usage is metered by tokens; it is not a free service and API access may require billing setup. The published standard text rates shown when this project was prepared are $0.40 per 1M input tokens and $1.60 per 1M output tokens for GPT-4.1 mini; rates can change, so check the live pricing page before use. A short conversation should use relatively few tokens, but actual cost depends on usage and history. No fixed free tier is assumed.

- Pricing: https://developers.openai.com/api/docs/pricing
- Responses API: https://developers.openai.com/api/docs/guides/text
- API keys: https://platform.openai.com/api-keys
- Node SDK: https://github.com/openai/openai-node

### Required
- Node.js 20 or newer and npm.
- An OpenAI API account and API key with API billing/usage enabled.
- A modern browser and microphone.
- Internet connection for AI calls and browser speech recognition where the browser uses an online service.
- Microphone permission.

### npm packages
- `express`: local web server and API route.
- `openai`: official OpenAI Node SDK.
- `dotenv`: reads the server-side `.env` file.
- `helmet`: adds security-related HTTP headers.

No other npm packages are required. No database, account system, Socket.IO, or audio-upload dependency is used.

## 3. Folder structure

```text
duck-voice-bot/
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## 4. Setup and run

1. Install Node.js 20+ from https://nodejs.org/ (the LTS release is recommended).
2. Extract this ZIP file.
3. Open the `duck-voice-bot` folder in VS Code (or another editor).
4. Open a terminal in that folder.
5. Install packages:

   ```bash
   npm install
   ```

6. Copy `.env.example` to a new file named `.env`.
   - Windows PowerShell: `Copy-Item .env.example .env`
   - macOS/Linux: `cp .env.example .env`
7. Open `.env` and replace `your_api_key_here` with your own API key. Do not put the key in `public/app.js`, HTML, or any browser code. Do not share the `.env` file.
8. Start the server:

   ```bash
   npm start
   ```

9. Open **http://localhost:3000** in Chrome or Edge.
10. Allow microphone access when prompted.

The server checks for a missing key at startup and exits with a clear message. The `.env` file is excluded by `.gitignore`.

To use a different port, change `PORT=3000` in `.env`, restart the server, and open that port in the browser.

## 5. Test a complete voice conversation

1. Start the app and allow microphone permission.
2. Click **Talk to Pip**.
3. Say: "Hey Pip, tell me a silly fact about ducks."
4. Wait for the recognized text to be sent.
5. Pip's answer appears in the transcript and should be spoken aloud.
6. Ask a follow-up, such as "Make it even sillier."
7. Click **Reset chat** to clear the conversation.

If voice input is unavailable, type a message in the input field and press Enter or click the arrow. Speech output may still work independently.

## 6. Troubleshooting

- **Missing API key at startup:** copy `.env.example` to `.env`, add the key, and restart the server. Ensure the filename is exactly `.env`, not `.env.txt`.
- **Invalid API key / 401:** create or copy a valid key from https://platform.openai.com/api-keys and check for extra spaces. Keep it in `.env` only.
- **Quota / 429:** check API usage, billing and limits in your OpenAI account. The API is metered; a ChatGPT subscription does not automatically include API credits.
- **Microphone denied:** use the browser's site-settings icon beside the address bar to allow microphone access, then reload.
- **No microphone found:** check OS microphone privacy settings and select the correct input device.
- **Voice recognition unsupported:** use recent Chrome/Edge or type instead. SpeechRecognition is not supported consistently across browsers.
- **No speech detected:** move closer to the mic, reduce background noise, and try again.
- **Network error:** check internet access; browser speech recognition may use an online recognition service.
- **Port already in use:** change `PORT` in `.env` to `3001`, restart, and visit `http://localhost:3001`.
- **Server/network error in the page:** confirm the terminal still shows the server running and that the page is opened from `http://localhost:3000`, not by double-clicking the HTML file.
- **Voice sounds different:** available voices depend on the browser and operating system. The rate/pitch settings are hints, not a custom duck voice.

## 7. Change the persona, language, or AI provider

- **Persona:** edit the `instructions` array in `server.js`. Keep the persona original; don't add copyrighted scripts or imitate a real actor.
- **Recognition language:** change `instance.lang = "en-US"` in `public/app.js` to a supported BCP 47 language tag, such as `en-GB` or `hi-IN`. AI replies may also need language instructions in `server.js`.
- **Speech language:** change `utterance.lang = "en-US"` in `public/app.js`. The browser must have a compatible installed voice.
- **AI model:** change `OPENAI_MODEL` in `.env` to a model available to your API account. Check current model docs/pricing first.
- **AI provider:** replace the OpenAI SDK call in `server.js` with the chosen provider's official server-side SDK/API. Keep credentials on the server, never in frontend JavaScript.

## Privacy note

The browser's speech recognition service may process voice remotely depending on the browser. The app sends recognized text and the short conversation history to OpenAI for replies. It does not save chats to a database; the transcript exists in the open page until reset or reload.
