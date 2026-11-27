# Verification
## Automated
Run npm test. Tests cover English/Hinglish/Hindi/Marathi extraction, corrections, missing fields, invalid numbers, ambiguous payment matches, totals and India date rollover.
Tests validate parsing of transcripts, not recognition accuracy on real audio.

## Manual acceptance checklist
- Start Docker engine and run docker compose up --build from a fresh checkout.
- Open localhost:3000 without keys or .env files.
- Choose a speech language, grant microphone permission and speak the documented phrase.
- Confirm transcription, correct quantity by voice, and confirm saving.
- Reload and verify persistence.
- Mark payment received; confirm the dialog and check pending totals.
- Create two unpaid orders for the same customer and verify selection is required.
- Check at a narrow phone viewport; use keyboard focus and dialog Escape.
- Deny microphone permission and verify actionable fallback messaging.
- Export backup, restore it and check exact totals.
- Stop/restart the container and verify the main screen still loads.
- Record actual recognition failures and corrections; do not claim accuracy from parser unit tests.

## Environment limitations
The build environment had Docker CLI installed but its daemon was not running.
Real microphone recognition must be checked by a person on the demo device.

## Results from this build
- 22 Node tests passed: transcript parsing, validation, date handling, payments and HTTP handler behavior.
- JavaScript syntax checks passed.
- docker compose config --quiet passed.
- Docker image build/start was not run: local Docker engine unavailable.
- Local server process started, but the execution environment denied loopback HTTP connections.
- Chrome headless exited before rendering; desktop/mobile visual and microphone acceptance remain unverified.
- Initial GitHub access error was resolved after the repository connection was updated.

## Wispr Flow acceptance checks
- Default mode is Wispr Flow desktop. Prepare dictation focuses and selects the command field; it does not request browser microphone access.
- Dictate with the real desktop Flow app. Verify text arrives and no order is saved until Review command and confirmation.
- Prepare the field before each new command so Flow replaces the previous text.
- Confirm quantity correction, saved order and cooking totals.
- In a payment dialog, use its separate field for Flow dictation; Enter reviews the command instead of submitting the dialog blindly.
- Switch to Browser microphone and verify it is explicitly identified as browser recognition.
- Test Wispr mode in a browser with no SpeechRecognition implementation.
- Flow installation and microphone behavior cannot be verified by parser tests.

Wispr update verification: all 26 Node tests pass, including four simulated-DOM interaction checks. These do not verify real Flow audio or visual rendering.
