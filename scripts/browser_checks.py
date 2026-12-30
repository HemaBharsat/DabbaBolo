"""Fail on the first failed UI test. Use synthetic data and intercepted requests."""
from pathlib import Path
import os
import subprocess
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.environ.get('DABBABOLO_BROWSER', 'chrome'))
    print('Browser version', browser.version, flush=True)
    browser.close()

checks = ['tests/browser_smoke.py', 'tests/account_smoke.py']
for extra in ('tests/late_swap.py', 'tests/route_smoke.py'):
    if Path(extra).is_file():
        checks.append(extra)
for path in sys.argv[1:] or checks:
    subprocess.run([sys.executable, '-u', path], check=True)
