from playwright.sync_api import sync_playwright
import os
from pathlib import Path
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3257'
with sync_playwright() as pw:
    b=pw.chromium.launch(channel=os.environ.get('DABBABOLO_BROWSER','chrome'),headless=True)
    for w,h in [(1380,950),(390,844)]:
        p=b.new_page(viewport=dict(width=w,height=h))
        p.set_default_timeout(6500)
        errors=[]
        p.on('pageerror',lambda err: errors.append(str(err)))
        if url.startswith("http"):
            def serve(route):
                u=route.request.url[len(url):].strip("/") or "index.html"
                f=Path("dist")/u
                if f.is_file(): route.fulfill(path=f,content_type="application/javascript" if u.endswith(".js") else "text/css" if u.endswith(".css") else "image/svg+xml" if u.endswith(".svg") else "text/html")
                else: route.fulfill(status=404)
            p.route(url+"/**",serve)
        p.goto(url)
        p.get_by_role('button',name='Skip intro').click()
        p.reload()
        p.locator('#date').wait_for()
        assert not p.locator('.firstRun').count()
        p.get_by_role('button',name='How it works').last.click()
        p.get_by_role('button',name='Replay intro').click()
        p.keyboard.press('Escape')
        p.locator('.firstRun').wait_for(state='detached')
        p.evaluate('scrollTo(0,0)')
        p.wait_for_timeout(300)
        def shot(n):
            if '--screenshots' in sys.argv: p.screenshot(path=f'{n}{w}.png')
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        def hit(n):p.get_by_role('button',name=n,exact=True).last.click()
        def calendar(n):
            p.locator('#date').click()
            p.wait_for_timeout(460)
            shot(n)
            assert p.locator('.wall').evaluate('el => el.scrollWidth <= el.clientWidth')
        def scenes():
            for tab in ('Kitchen','Dispatch','Activity','Board'):
                hit(tab)
                assert p.locator('h1 .emblem').get_attribute('data-scene')==tab
        shot('board')
        original=p.locator('#date').get_attribute('aria-label')
        calendar('wall')
        p.keyboard.press('Escape')
        assert p.locator('#date').get_attribute('aria-label')==original
        scenes()
        if w<=640: assert p.locator('#search').bounding_box()['y']<h-85
        p.locator('[data-action=focus][data-id=Instructions]').click()
        assert p.locator('tbody tr').count()==5
        p.locator('#routes').select_option(label='Kothrud')
        assert p.locator('tbody tr').count()==3
        assert '7 boxes' in p.locator('.tally').inner_text()
        p.locator('#search').fill('no such order')
        hit('Clear filters')
        if w>640:
            p.locator('[data-action=sort][data-id=qty]').click()
            assert p.locator('tbody tr:first-child td:nth-child(4)').inner_text()=='1'
        hit('Dinner')
        p.wait_for_timeout(750)
        shot('dinner')
        assert p.locator('html').get_attribute('data-service')=='dinner'
        assert p.locator('tbody tr').count()==6
        hit('Review messages')
        p.wait_for_timeout(350)
        shot('mail'+p.locator('html').get_attribute('data-service'))
        hit('Load sample')
        assert '3 / 30' in p.locator('#mailCount').inner_text()
        draft=p.locator('#lines').input_value()
        hit('Preview changes')
        assert p.locator('.held').count()==1
        assert p.get_by_role('button',name='Apply selected changes').is_disabled()
        hit('Edit messages')
        assert p.locator('#lines').input_value()==draft
        hit('Preview changes')
        assert p.locator('dialog input[type=checkbox]').count()==2
        for el in p.locator('dialog input[type=checkbox]').all():el.check()
        assert '13 → 13' in p.locator('#impact').inner_text()
        hit('Close')
        hit('Kitchen')
        assert p.locator('.emblem[data-scene=Kitchen]').is_visible()
        scenes()
        calendar('nightwall')
        p.get_by_label('Year',exact=True).select_option(label='2028')
        p.get_by_label('Month',exact=True).select_option(label='February')
        p.locator('[data-day="2028-02-29"]').click()
        assert '29 Feb 2028' in p.locator('#date').get_attribute('aria-label')
        p.locator('#date').click()
        p.keyboard.press('ArrowRight')
        p.keyboard.press('Enter')
        assert 'Mar 2028' in p.locator('#date').inner_text()
        assert '1 Mar 2028' in p.locator('#date').get_attribute('aria-label')
        p.locator('#date').click()
        hit('Previous month')
        hit('Next month')
        p.locator('.wall [data-cal=today]').click()
        assert p.locator('#date').get_attribute('aria-label')==original
        hit('Board')
        hit('New order')
        p.wait_for_timeout(260)
        shot('nightdialog')
        hit('Close')
        hit('Motion on')
        assert p.locator('html').get_attribute('data-motion')=='off'
        hit('Lunch')
        p.locator('html[data-service=lunch]').wait_for(state='attached')
        hit('Motion off')
        p.emulate_media(reduced_motion='reduce')
        p.locator('html[data-motion=off]').wait_for(state='attached')
        hit('Dinner')
        assert p.evaluate('document.getAnimations().length')==0
        hit('Lunch')
        p.emulate_media(reduced_motion='no-preference')
        p.locator('html[data-motion=on]').wait_for(state='attached')
        p.evaluate('window.scrollTo(0,0)')
        hit('Start prep')
        hit('Start prep')
        hit('Board')
        hit('Review messages')
        p.wait_for_timeout(350)
        shot('mail'+p.locator('html').get_attribute('data-service'))
        hit('Load sample')
        assert '3 / 30' in p.locator('#mailCount').inner_text()
        draft=p.locator('#lines').input_value()
        hit('Preview changes')
        assert p.locator('.held').count()==1
        assert p.get_by_role('button',name='Apply selected changes').is_disabled()
        hit('Edit messages')
        assert p.locator('#lines').input_value()==draft
        hit('Preview changes')
        for el in p.locator('dialog input[type=checkbox]').all():el.check()
        shot('batch')
        assert '24 → 24' in p.locator('#impact').inner_text()
        hit('Apply selected changes')
        hit('Kitchen')
        shot('kitchen')
        if w<=640:
            p.locator('.mobileportions summary').first.click()
            assert 'Jain' in p.locator('.mobileportions details').first.inner_text()
        hit('Review adjustments')
        batches=p.locator('dialog').inner_text()
        assert '4 pcs' in batches and '6 pcs' in batches and '160 g' in batches
        hit('Kitchen has adjusted')
        hit('Dispatch')
        p.get_by_role('button',name='Pack',exact=True).first.click()
        p.locator('[data-action=job][data-id="To deliver"]').click()
        assert p.locator('.packrow').count()==1
        if w<=640:
            assert p.locator('.ticketbody').evaluate("""ticket => {
                const art=ticket.querySelector('.art').getBoundingClientRect();
                return art.bottom <= ticket.querySelector('.capacity').getBoundingClientRect().top;
            }"""), 'Delivery count obscured by the tiffin'
        hit('Deliver')
        p.locator('[data-action=job][data-id="To collect"]').click()
        p.locator('button[data-action=pay]').first.click()
        hit('Mark received')
        # The payment commits inside the browser's asynchronous storage lock.
        p.locator('#dialog').wait_for(state='hidden')
        assert not p.locator('.packrow').count()
        p.reload()
        p.get_by_text('Paid',exact=True).first.wait_for()
        hit('Demo kitchen')
        with p.expect_download() as download:
            p.locator('[data-action=export]').click()
        backup=download.value.path().read_bytes()
        p.locator('#file').set_input_files(dict(name='test.json',mimeType='application/json',buffer=backup))
        hit('Check backup')
        hit('Replace workspace')
        p.get_by_text('Paid',exact=True).first.wait_for()
        hit('Demo kitchen')
        hit('Switch to my kitchen')
        hit('New order')
        p.locator('input[name=name]').fill('Leena')
        p.locator('input[name=route]').fill('Central')
        p.locator('#repeat').check()
        p.locator('#endDate').click()
        assert p.locator('.wall').is_visible()
        p.keyboard.press('ArrowRight')
        p.keyboard.press('Enter')
        assert p.locator('input[name=name]').input_value()=='Leena'
        hit('Save order')
        hit('Next day')
        hit('Edit Leena')
        p.locator('input[name=qty]').fill('0')
        hit('Apply change')
        hit('Next day')
        assert p.locator('#list').get_by_text('Leena',exact=True).is_visible()
        if url.startswith('http'):
            p.goto(url+'/classic.html')
            p.locator('#transcript').wait_for(state='attached')
        assert not errors,errors
        print('Passed',w)
        p.close()
    b.close()
