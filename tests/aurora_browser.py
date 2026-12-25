"""Offline browser tests using an intercepted fictional Xtream provider."""
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
import json,os,tempfile,subprocess
web=Path(__file__).resolve().parents[1]/'web'
OUT=Path(os.environ.get('ZAP_OUT',str(Path(tempfile.gettempdir())/'zapnoria-aurora-tests')));OUT.mkdir(parents=True,exist_ok=True)
bundle=OUT/'Zapnoria-Aurora-Web.html';subprocess.run(['node',str(web.parent/'scripts/standalone.cjs'),str(bundle)],check=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':900},device_scale_factor=1)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    def router(route):
        u=urlparse(route.request.url)
        if u.hostname=='zapnoria.test':
            path=web/(u.path.lstrip('/') or 'index.html')
            if path.is_file(): route.fulfill(status=200,path=str(path),content_type={'html':'text/html','js':'application/javascript','css':'text/css','svg':'image/svg+xml'}.get(path.suffix[1:],'application/octet-stream'))
            else: route.fulfill(status=404,body='')
        elif u.hostname=='provider.test':
            q=parse_qs(u.query);a=q.get('action',[''])[0];headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization','Access-Control-Allow-Methods':'GET, OPTIONS'}
            if route.request.method=='OPTIONS':route.fulfill(status=204,headers=headers);return
            if u.path=='/basic.m3u':
                assert route.request.headers.get('authorization')=='Basic dGVzdDpwYXNz'
                route.fulfill(status=200,headers=headers,body='#EXTM3U\n#EXTINF:-1, Basic Test\nhttps://provider.test/open.m3u8');return
            if q.get('username')!=['test'] or q.get('password')!=['secret']:payload={'user_info':{'auth':0}}
            else:payload={'':{'user_info':{'auth':1,'status':'Active'}},'get_live_streams':[{'stream_id':1,'name':'Test Live','category_id':1}],'get_live_categories':[{'category_id':1,'category_name':'Sport'}],'get_vod_streams':[{'stream_id':2,'name':'Test Film','category_id':2,'container_extension':'mp4'}],'get_vod_categories':[{'category_id':2,'category_name':'Cinema'}]}.get(a,[])
            route.fulfill(status=200,headers=headers,content_type='application/json',body=json.dumps(payload))
        else:route.abort()
    page.route('**/*',router)
    try: page.goto('https://zapnoria.test/index.html?demo=1',wait_until='domcontentloaded',timeout=10000)
    except Exception:
        if os.environ.get("ZAP_REQUIRE_NETWORK"): raise
        # Offline environment may deny navigation. Render the same bundled HTML and mock fetches in page.
        print('Navigation blocked; fallback to same document via set_content')
        page.close();page=browser.new_page(viewport={'width':1440,'height':900},device_scale_factor=1);page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(bundle.read_text(),wait_until='domcontentloaded')
        page.get_by_role('button',name='Launch demo').click()
    page.get_by_text('The world is',exact=False).wait_for(timeout=5000)
    page.evaluate("document.querySelector('#toast').classList.remove('show')")
    page.wait_for_timeout(400);page.screenshot(path=str(OUT/'Zapnoria-Aurora-TV.png'),animations='disabled')
    page.locator('nav').get_by_role('button',name='Live TV',exact=True).click();page.locator('[data-action=play]').first.focus();page.keyboard.press('ArrowRight');assert page.evaluate('document.activeElement.tagName')=='BUTTON'
    page.locator('[data-action=play]').first.click();page.locator('#demoScreen').wait_for(state='visible');page.wait_for_timeout(400);page.screenshot(path=str(OUT/'Zapnoria-Aurora-Player.png'),animations='disabled');page.locator('#next').click();assert page.locator('#demoName').inner_text()=='VELOCITY';page.locator('#closePlayer').click()
    page.locator('nav').get_by_role('button',name='Guide TV').click();assert page.get_by_text('The evening show',exact=True).count()==1;page.wait_for_timeout(400);page.screenshot(path=str(OUT/'Zapnoria-Aurora-Guide.png'),animations='disabled')
    page.locator('nav').get_by_role('button',name='Home').click();page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');page.wait_for_timeout(400);page.screenshot(path=str(OUT/'Zapnoria-Aurora-Mobile.png'),animations='disabled')
    page.get_by_role('button',name='Exit demo').click();page.set_viewport_size({'width':1440,'height':900});page.locator('nav').get_by_role('button',name='Settings').click();page.wait_for_timeout(400);page.screenshot(path=str(OUT/'Zapnoria-Aurora-Connect.png'),animations='disabled');page.locator('[data-tab=accounts]').click();page.locator('#xcServer').fill('https://provider.test');page.locator('#xcUser').fill('test');page.locator('#xcPass').fill('secret')
    # Mock provider response at fetch API when fallback page has no navigable origin.
    if not page.url.startswith('https://zapnoria.test'):
        page.evaluate('''()=>{window.fetch=async (url,opts)=>{const u=new URL(url);if(u.pathname==='/basic.m3u'){if(opts.headers.Authorization!=='Basic dGVzdDpwYXNz')throw Error('auth');return new Response('#EXTM3U\\n#EXTINF:-1, Basic Test\\nhttps://provider.test/open.m3u8')}const a=u.searchParams.get('action')||'';const payload=u.searchParams.get('password')!=='secret'?{user_info:{auth:0}}:({'':{user_info:{auth:1,status:'Active'}},get_live_streams:[{stream_id:1,name:'Test Live',category_id:1}],get_live_categories:[{category_id:1,category_name:'Sport'}],get_vod_streams:[{stream_id:2,name:'Test Film',category_id:2,container_extension:'mp4'}],get_vod_categories:[{category_id:2,category_name:'Cinema'}]}[a]);return new Response(JSON.stringify(payload))}}''')
    page.get_by_role('button',name='Connect my subscription').click();page.get_by_text('2 items imported').wait_for(timeout=5000);assert page.evaluate("publicConfig().channels.length===0");page.locator('nav').get_by_role('button',name='Movies',exact=True).click();page.get_by_role('button',name='Watch Test Film',exact=True).wait_for();page.locator('nav').get_by_role('button',name='Settings').click();page.locator('[data-tab=accounts]').click();page.locator('#basicUrl').fill('https://provider.test/basic.m3u');page.locator('#basicUser').fill('test');page.locator('#basicPass').fill('pass');page.get_by_role('button',name='Import in private session').click();page.get_by_text('1 channels imported').wait_for();assert page.evaluate('publicConfig().channels.length===0');page.locator('[data-tab=appearance]').click();page.get_by_role('button',name='Nebula').click();assert page.evaluate("document.documentElement.dataset.theme==='violet'");page.get_by_role('button',name='Enable sound',exact=True).click();assert page.evaluate('prefs.sound===true');page.locator('[data-action=language][data-lang=fr]').first.click();assert page.locator('html').get_attribute('lang')=='fr';page.locator('nav').get_by_role('button',name='Réglages').wait_for();assert page.evaluate('cfg.channels.length===3');assert page.evaluate('publicConfig().channels.length===0');page.locator('nav').get_by_role('button',name='Accueil').click();page.get_by_role('button',name='Regarder maintenant').wait_for();page.evaluate("document.querySelector('#toast').classList.remove('show')");page.wait_for_timeout(400);page.wait_for_timeout(400);page.screenshot(path=str(OUT/'Zapnoria-French.png'),animations='disabled');page.locator('nav').get_by_role('button',name='Réglages').click();page.locator('[data-action=language][data-lang=en]').first.click();assert page.locator('html').get_attribute('lang')=='en';assert page.evaluate('cfg.channels.length===3');page.on('dialog',lambda d:d.accept());page.locator('[data-tab=transfer]').click();page.locator('#configText').fill('{"channels":[{"url":"https://provider.test/live/a/b/4.m3u8","name":"Private restored channel","source":"test"}],"sources":[{"id":"test","url":"https://provider.test/get.php?password=secret"}]}');page.get_by_role('button',name='Restore',exact=True).click();assert page.evaluate('cfg.channels.length===1 && publicConfig().channels.length===0');assert not errors,errors
    print('PASS: demo, keyboard, zapping demo, guide, mobile, Xtream simulated, films, Basic simulated, session exclusion, theme, sound preference')
    browser.close()
