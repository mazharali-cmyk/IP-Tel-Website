# IP-Tel — LiveKit and Simli integration
This branch is an isolated preview. It replaces the old browser-speech widget with a LiveKit/Simli client.
It does not pretend to have live voice when the provider is not configured.
The public website and green-theme backup are unchanged until explicitly merged.

## 1. LiveKit and Simli
Create or select an IP-Tel project at https://cloud.livekit.io/ and obtain its WebSocket URL and API credentials.
In https://app.simli.com/home select a licensed professional avatar, copy the face ID, and create an API key.
Keep keys in secure provider settings and never commit or paste them into frontend code.
Review provider charges and limits before enabling public access.
In the agent directory run:
```sh
lk cloud auth
lk agent create
```
Provide **SIMLI_API_KEY** and **SIMLI_FACE_ID** as secret environment variables in the LiveKit project's agent deployment. The LiveKit Cloud deployment supplies LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET automatically.
If the project requires a different model, set IPTEL_STT_MODEL, IPTEL_LLM_MODEL, or IPTEL_TTS_MODEL to supported LiveKit Inference model IDs. Validate language support, voice, costs and provider availability in the LiveKit console first.
The preconfigured dispatch name is iptel-voice.
Local test: create a private .env.local file with the necessary credentials, pip install -r requirements.txt, run python agent.py download-files, then python agent.py dev.

## 2. Cloudflare Pages preview
In Cloudflare Pages project settings, variables/secrets for Preview:
- LIVEKIT_URL (wss URL)
- LIVEKIT_API_KEY (secret)
- LIVEKIT_API_SECRET (secret)
- VOICE_BOT_ENABLED = true (only after the agent is deployed)
- VOICE_BOT_REVIEW_CODE = a randomly generated review code of at least 16 characters (secret)

Deploy this branch; click Meet Iman and enter the review code, then start the conversation.
This creates a new isolated LiveKit room for each session. The microphone only starts on explicit interaction, and stops on leaving.
Confirm face video and natural lip sync, audio, turn interruption, accurate company queries, text input, mic toggle and closing/reopening.

## 3. Public readiness
After the stakeholder approves, remove VOICE_BOT_REVIEW_CODE; enable VOICE_BOT_PUBLIC=true and configure TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY for the exact website host.
Set a Cloudflare/WAF rate limit for POST /api/voice-session (e.g. 3 sessions per IP per minute), configure LiveKit/Simli spending or usage limits and monitor usage. The endpoint fails closed without a review code or a verified Turnstile challenge. The review code takes precedence.
Copy variables to production and merge the tested branch. Keep the old production version available for rollback.
A 10-minute per-session duration is enforced by the agent; session JWTs are short-lived. Public anonymous use needs abuse monitoring in addition to the CAPTCHA.
No provider credentials are stored here.
