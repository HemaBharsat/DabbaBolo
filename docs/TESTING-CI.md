# Reproduce the pull request checks

The kitchen itself needs no npm install. Use a clean checkout and run commands from the repository root. CI runs on Ubuntu 24.04. All test orders and accounts are fictional.

## Service and container

Run `npm test` on Node 22.19.0. The existing Prototype checks job builds Docker Compose, starts the service and checks the home page and /health. Stop the container before running a local server on port 3000.

## Browser

Use a fresh Python 3.12.10 virtual environment. In a Linux shell run

```sh
python -m pip install --no-deps -r tools/browser/requirements.txt
python -m pip check
python -m playwright install --with-deps chromium
DABBABOLO_BROWSER=chromium python scripts/browser_checks.py
```

The pinned Playwright release selects its matching browser. The runner prints the actual browser version. By default the individual scripts use installed Chrome. The browser tests intercept requests for desktop and phone screens and use simulated sign-in. They do not exercise a production account. The runner stops immediately on a failed process. CI first feeds it a disposable failed assertion and verifies that exact failure reached the log. Real tests then run with no error suppression.

## Firebase rules

Use Node 22.19.0, its bundled npm, Java 21 and a free localhost port 9000. Run `node scripts/emulator.mjs`. Network access is needed to download public tools and emulator binaries. No Firebase login is needed. The runner uses a temporary directory and project demo-dabbabolo. It generates [the resolved inventory](../sbom/README.md#resolved-emulator-inventory) before testing and removes the temporary install afterward.

To upgrade, use `npm install --prefix tools/emulator --save-exact --ignore-scripts` with explicit package versions. Review manifest, lockfile and licenses, run `node scripts/sbom.mjs`, then rerun all checks. Review the action tags and downloaded binaries separately. Passing CI reports check status. Branch protection is a separate repository setting.
