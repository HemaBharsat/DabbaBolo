"""Exercise two fictional operators in a disposable demo. No external requests."""
import json
import os
from pathlib import Path
from time import perf_counter
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1] / 'dist'
URL = 'http://localhost:3257/'


def serve(route):
    uri = route.request.url
    if not uri.startswith(URL):
        return route.abort()
    file = (ROOT / (uri[len(URL):] or 'index.html')).resolve()
    if ROOT not in file.parents or not file.is_file():
        return route.abort()
    mime = {'.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html'}
    route.fulfill(path=file, content_type=mime.get(file.suffix, 'image/svg+xml'))


def press(page, label):
    page.get_by_role('button', name=label, exact=True).last.click()


def run(browser, width):
    # One writer at a time. These are demo operators, not a Firebase role test.
    context = browser.new_context(viewport={'width': width, 'height': 900},
                                  reduced_motion='reduce', service_workers='block')
    context.route('**/*', serve)
    owner, cook = context.new_page(), context.new_page()
    errors = []
    for page in (owner, cook):
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.goto(URL)
        expect(page.locator('.ticket .big')).to_contain_text('24')
    press(cook, 'Kitchen')
    press(cook, 'Start prep')
    press(cook, 'Start prep')
    expect(owner.locator('.ticket .kicker')).to_have_text('Delivered')
    press(owner, 'Review messages')
    press(owner, 'Load sample')
    press(owner, 'Preview changes')
    expect(owner.locator('.held')).to_have_count(1)
    expect(owner.locator('.held')).to_contain_text('Kabir Shah')
    expect(owner.locator('.held input')).to_have_count(0)
    expect(owner.locator('.request input:checked')).to_have_count(0)
    for name in ('Asha Patil', 'Diya Jain'):
        owner.locator('label.request').filter(has_text=name).locator('input').check()
    expect(owner.locator('.request input:checked')).to_have_count(2)
    expect(owner.locator('#impact')).to_contain_text('24 → 24')
    expect(owner.locator('#impact')).to_contain_text('₹2,570 → ₹2,600')
    start = perf_counter()
    press(owner, 'Apply selected changes')
    expect(cook.locator('.urgent')).to_contain_text('Packing paused')
    press(cook, 'Review adjustments')
    dialog = cook.locator('#dialog')
    for text in ('Set aside 2 × Homestyle', '1 without onion', 'Add 2 × Jain',
                 '4 pcs', '6 pcs', '180 g', '160 g'):
        expect(dialog).to_contain_text(text)
    elapsed = round((perf_counter() - start) * 1000)
    press(cook, 'Kitchen has adjusted')
    expect(owner.locator('.urgent')).to_have_count(0)
    owner.reload()
    press(owner, 'Activity')
    log = owner.locator('.content .log')
    for name in ('Asha Patil', 'Diya Jain', 'Kitchen confirmed'):
        expect(log).to_contain_text(name)
    expect(log).not_to_contain_text('Kabir Shah')
    press(owner, 'Dispatch')
    expect(owner.get_by_role('button', name='Pack', exact=True).first).to_be_enabled()
    assert not errors, errors
    print(json.dumps(dict(browser=browser.version, width=width, elapsed_ms=elapsed,
                          selected=2, incorrect_selections=0, uncertain_applied=False,
                          note_present=True, persisted=True)))
    context.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.environ.get('DABBABOLO_BROWSER','chrome'), headless=True)
        for width in (1380, 390):
            run(browser, width)
        browser.close()
