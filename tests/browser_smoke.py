"""Optional smoke test: Python playwright + Chromium + ffmpeg required."""
from pathlib import Path
import tempfile, threading, subprocess, json, os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from datetime import datetime, timedelta, timezone
from playwright.sync_api import sync_playwright
WEB=Path(__file__).resolve().parents[1]/'web'
with tempfile.TemporaryDirectory() as t:
    from shutil import copytree
    root=Path(t);copytree(WEB,root/'web')
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-f','lavfi','-i','testsrc2=size=320x180:rate=15','-t','8','-c:v','libvpx','-an','-y',str(root/'web'/'test.webm')],check=True)
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(root/'web'),**kw)
        def log_message(self,*a):pass
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}'
    now=datetime.now(timezone.utc);fmt=lambda d:d.strftime('%Y%m%d%H%M%S +0000')
    (root/'web'/'test.xml').write_text(f'<tv><channel id="demo1"><display-name>Studio One</display-name></channel><programme channel="demo1" start="{fmt(now-timedelta(minutes=20))}" stop="{fmt(now+timedelta(minutes=40))}"><title>Émission de test</title></programme><programme channel="demo1" start="{fmt(now+timedelta(minutes=40))}" stop="{fmt(now+timedelta(minutes=70))}"><title>Programme suivant</title></programme></tv>')
    names=[('Studio One','Cinéma'),('Arena Sport','Sport'),('World Focus','Information'),('Nova Culture','Culture'),('Pulse Music','Musique'),('Terra Explore','Documentaires')]
    (root/'web'/'test.m3u').write_text('#EXTM3U\n'+'\n'.join(f'#EXTINF:-1 tvg-id="demo{i+1}" group-title="{g}",{n}\n{url}/test.webm?channel={i}' for i,(n,g) in enumerate(names)))
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),headless=True,args=['--no-sandbox']);page=browser.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url);page.get_by_role('button',name='Add my playlist').click();page.locator('#sourceName').fill('Démo locale');page.locator('#sourceUrl').fill(url+'/test.m3u');page.locator('#sourceRemember').check();page.on('dialog',lambda d:d.accept());page.get_by_role('button',name='Import playlist').click();page.get_by_text('6 channels imported').wait_for();page.locator('#epgUrl').fill(url+'/test.xml');page.get_by_role('button',name='Load guide').click();page.get_by_text('TV guide loaded').wait_for();page.locator('nav').get_by_role('button',name='Home').click();
        if os.environ.get('ZAP_SCREENSHOT'):page.screenshot(path=os.environ['ZAP_SCREENSHOT'],full_page=True,animations='disabled')
        page.locator('[data-action=play][data-id]').last.focus();page.keyboard.press('ArrowUp');assert page.evaluate('document.activeElement.tagName')=='BUTTON';page.get_by_role('button',name='Watch Studio One',exact=True).click();page.wait_for_function("document.querySelector('#video').currentTime>0.1",timeout=10000);page.locator('#next').click();page.get_by_text('Arena Sport',exact=True).last.wait_for();page.locator('#closePlayer').click();
        page.get_by_role('button',name='Add to favorites: Studio One').click();page.locator('nav').get_by_role('button',name='Favorites').click();assert page.get_by_role('button',name='Watch Studio One',exact=True).count()==1;page.locator('nav').get_by_role('button',name='Guide TV').click();page.get_by_text('Émission de test',exact=True).wait_for();page.locator('nav').get_by_role('button',name='Search').click();page.locator('#searchInput').fill('Arena');assert page.get_by_role('button',name='Watch Arena Sport',exact=True).count()==1;assert page.get_by_role('button',name='Watch Studio One',exact=True).count()==0;
        page.locator('nav').get_by_role('button',name='Settings').click();with_cfg=page.evaluate("localStorage.getItem('zapnoria-v1')");page.locator('#configText').fill(with_cfg);page.get_by_role('button',name='Restore',exact=True).click();page.get_by_text('Configuration restored').wait_for();assert page.evaluate('cfg.channels.length===6 && publicConfig().channels.length===0');page.reload();assert page.evaluate('cfg.channels.length===0')
        page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(150);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');
        if os.environ.get('ZAP_MOBILE'):page.screenshot(path=os.environ['ZAP_MOBILE'],full_page=True,animations='disabled')
        assert not errors,errors;browser.close();print('PASS: import URL, XMLTV, navigation directionnelle, vidéo WebM, zapping, favoris, recherche, restauration, persistance et mise en page mobile.')
    server.shutdown()
