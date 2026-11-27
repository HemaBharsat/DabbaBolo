# DabbaBolo
**Your voice. Your business.** A working voice-first order book for home tiffin cooks in India.

Theme: **Livelihoods and small business**.

## Start in one command
Install Docker Desktop / Docker Engine with Compose and ensure the engine is running.

```sh
docker compose up --build
```

Open **http://localhost:3000**. No API keys, accounts, databases or npm installation are needed.
The first image build downloads the official Node 22 Alpine image. After that, the application has no runtime server dependencies.

Without Docker, with Node.js 22 or newer:
```sh
npm start
```

## The main workflow
1. Choose English/Hinglish, Marathi or Hindi and tap the microphone.
2. Speak an order: **“Tomorrow Rahul la don veg dabbe, pratyeki 90 rupaye. Ek bina kandyacha.”**
3. Check the draft card. Missing fields must be filled before saving.
4. Say **“Don nahi teen dabbe”** or **“Make that three tiffins”** to correct quantity.
5. Say **“Confirm”** to save.
6. Say **“How many tiffins for tomorrow?”** to view the cooking plan.
7. Say **“Mark Rahul’s payment as received.”** Review and confirm the payment dialog.
   Where several unpaid orders share the same name, choose the exact order on screen.

Other sample: **“उद्या स्नेहाला तीन व्हेज डबे प्रत्येकी ८० रुपये”**.
English sample: **“Tomorrow give Rahul two veg tiffins at 90 rupees.”**

## What works
- Real microphone capture through browser SpeechRecognition, when supported.
- English speech readback through browser SpeechSynthesis.
- Constrained English, Marathi, Hindi and Hinglish phrase parsing.
- Review before saving; spoken quantity correction; required-field validation.
- Order editing/deletion with confirmation where destructive.
- Date-based cooking quantities, dietary notes and payment tracking.
- Exact-name payment matching; multiple matches require order selection.
- Browser persistence, JSON backup/export and validated restore.
- Responsive desktop/mobile UI; keyboard-accessible forms and dialogs.
- Labelled demo data and typed commands when voice is unavailable.

## Honest prototype boundaries
Speech transcription is performed by the browser's speech provider, not a bundled AI model.
The parser is deterministic phrase matching, not an LLM and not unrestricted natural-language understanding.
Voice recognition may require internet and may send audio to the browser vendor. DabbaBolo itself does not record or retain audio.
Speech recognition availability varies by browser, OS and language. Test on the actual demo device first, ideally a recent Chrome browser.
Microphone access requires localhost or HTTPS and user permission.
The main screen and typed/sample flows work without any secret keys. Missing speech support is explicitly shown.
Correction supports quantity only; other fields remain editable on screen.
Supported spoken dates: today, tomorrow, aaj, udya and kal. “Kal” is interpreted as tomorrow with an ambiguity warning.
Lunch and Veg are defaults; users must review them. Price and quantity use positive whole numbers.
Instructions outside the recognized patterns may be missed, so compare all fields with the visible transcript.
This is not an allergy-safety system.
No WhatsApp integration, payments gateway, authentication, multi-user database or cloud sync is implemented.
Records belong to one browser profile and origin. Changing URL/browser or clearing site data does not migrate them.
Export a backup before clearing browser data. Do not enter sensitive customer information on a shared computer.

## Test
```sh
npm test
```
Tests use only Node's built-in test runner. See tests/parser.test.mjs.
The HTTP health endpoint is /health.
See docs/TESTING.md for manual microphone and Docker checks.

## Files
- dist/index.html — application UI
- dist/style.css — responsive styling and CSS tiffin illustration
- dist/parser.js — command parsing, validation, dates and totals
- dist/app.js — speech, review, storage, views, backup and interaction logic
- server.mjs — dependency-free HTTP server
- Dockerfile and docker-compose.yml — one-command startup
- docs/DEMO.md — under-three-minute recording script
- docs/PITCH.md — pitch text to develop into the required PDF

## Dependencies and resilience
| Dependency | Purpose | If unavailable |
| --- | --- | --- |
| Browser SpeechRecognition | Speech to text | Explain the limitation; offer typed commands and labelled samples |
| Browser SpeechSynthesis | Readback | Visual review remains available |
| Browser localStorage | Order persistence | Stop writes on failure; allow backup/restore |
| Google Fonts | Optional typography | System font fallback |
| Node.js 22 / Docker | Serve files locally | Run directly with Node, or host dist on HTTPS |

No paid speech or AI service is configured. No API secret is embedded.
A later version could add a replaceable speech-provider adapter and a server-side model, but those are not claimed here.

## Submission status
This repository is the working prototype deliverable. A YouTube demo and final PDF pitch must still be recorded/exported and submitted.
Do not claim real-user validation or measured accuracy without conducting the pilot.

## Ownership
Built for HemaBharsat's hackathon prototype. No license grant is added automatically; choose a project license before inviting redistribution.
