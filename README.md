# DabbaBolo • A multilingual order book for home kitchens

A cook takes an order by voice, corrects the quantity and checks tomorrow’s lunch count. DabbaBolo turns each transcript into a **reviewable draft** before it changes the order book.

## Try a complete order

Run `npm start` with Node.js 22 or later. Open [localhost:3000](http://localhost:3000) and enter each line separately using **Review command**. Typing works without a microphone.

| Command | What to check |
|---|---|
| Tomorrow Rahul la don veg dabbe, pratyeki 90 rupaye | Rahul · 2 veg lunches · ₹90 each · tomorrow |
| Make that three tiffins | Only the quantity changes. The order now totals ₹270. |
| Confirm | The reviewed draft becomes a saved order. |
| How many tiffins for tomorrow? | The cooking plan includes the three tiffins. |

## Why the review step matters

The browser or desktop tool handles speech recognition. A [deterministic parser](dist/parser.js) extracts order details from a limited vocabulary. A cook can check individual fields before saving, and a name shared by two unpaid orders requires a choice before payment confirmation.

**A small word can change a delivery.** In Hindi, कल can mean yesterday or tomorrow. A standalone कल produces a warning. The same characters inside कल्याणी are part of a name. The [boundary tests](tests/review.test.mjs) check both the selected day and the warning shown to the cook, including a December-to-January rollover.

```sh
node --test tests/parser.test.mjs tests/review.test.mjs
```

These 30 automated cases exercise transcript parsing and order logic. Microphone quality and real-world recognition accuracy require separate testing.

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

## Wispr Flow desktop workflow (default)
1. Install and open [Wispr Flow](https://wisprflow.ai/) on your computer and complete its setup.
2. Keep **Wispr Flow desktop** selected in DabbaBolo.
3. Click **Prepare dictation**. This focuses the command field and selects any previous command.
4. Use your configured Wispr Flow shortcut and dictate an order.
5. When Flow inserts the text, click **Review command** or press Enter.
6. Review the extracted details. To correct quantity, prepare the field again, dictate **Make that three tiffins**, and review.
7. Prepare the field again, dictate **Confirm**, and review, or use **Confirm & save order**.
8. Payment confirmation dialogs have their own dictation field and Review command button.

This is compatibility with the separately installed Flow desktop application, not an embedded Wispr API/SDK. DabbaBolo cannot start Flow, detect its installation, verify that text came from Flow, or bypass its account/plan requirements. Inserting text alone never executes a command. Flow dictation on the actual demo device still requires manual verification.

## Browser microphone workflow (fallback)
Select **Browser microphone** first. This uses browser recognition, not Wispr Flow.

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
In Wispr mode, the separate Flow app inserts dictated text into the focused field. In browser mode, transcription is performed by the browser's speech provider. Neither is a bundled AI model.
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
Tests use only Node's built-in test runner. See tests/parser.test.mjs and tests/review.test.mjs.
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
| Wispr Flow desktop | External dictation into focused text fields; separate installation, account and plan | Select browser microphone or type; no embedded API dependency |
| Browser SpeechRecognition | Speech to text | Explain the limitation; offer typed commands and labelled samples |
| Browser SpeechSynthesis | Readback | Visual review remains available |
| Browser localStorage | Order persistence | Stop writes on failure; allow backup/restore |
| Google Fonts | Optional typography | System font fallback |
| Node.js 22 / Docker | Serve files locally | Run directly with Node, or host dist on HTTPS |

No paid API or AI service is configured inside DabbaBolo. Wispr Flow's separate account, pricing and usage limits still apply. No API secret is embedded.
A later version could add a replaceable speech-provider adapter and a server-side model, but those are not claimed here.
