from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
work=TemporaryDirectory()
u=Path(work.name)
os.chdir(Path(__file__).resolve().parents[1])
errors=[]
with sync_playwright() as pl:
 b=pl.webkit.launch()
 p=b.new_page(viewport={'width':950,'height':720})
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("window.sent=[];window.webkit={messageHandlers:{studio:{postMessage:s=>sent.push(s)}}}")
 p.goto(Path("Offline.html").resolve().as_uri())
 e=p.evaluate
 e('wiredStatus({port:123,scanned:1,present:1,keyboard:1,screen:1,control:1});go(5)')
 for lang in ['en','hk','zh']:
  p.locator('#appSettings summary').click()
  p.select_option('#language',lang)
  for i in range(11):
   e('go('+str(i)+')')
   if i in (5,8) and lang=='en':p.screenshot(path=u/f'en{i}.png')
   assert e('document.body.scrollWidth')<=950,(lang,i)
  e('go(5)')
 e('go(1)')
 p.click('#recorder')
 p.keyboard.press('a')
 p.click('#recorder',button='right')
 p.keyboard.press('Escape')
 assert e('!recording&&steps.length===2&&steps[0][0]===4&&steps[1][0]===311')
 e('go(2)')
 p.uncheck('#autoLight')
 p.locator('#fx button').nth(1).click()
 p.wait_for_timeout(750)
 assert e("!sent.some(s=>s.startsWith('backlight:'))")
 p.click('#syncLight')
 p.wait_for_timeout(400)
 assert e("sent.filter(s=>s.startsWith('backlight:')).length===1")
 e('go(4)')
 if e('gallery.length'):p.locator('#sendTFT:enabled').wait_for()
 e("blankScreen();$('artText').value='F98';")
 p.locator('#artText').press('Enter')
 assert e('art.data.slice(256).some(x=>x)')
 e("clearFrame();")
 assert not e('art.data.slice(256).some(x=>x)')
 p.locator('#undoClip').click()
 assert e('art.data.slice(256).some(x=>x)')
 p.locator('#gridTFT').check()
 assert not errors,errors
 print('PASS languages, input, auto/manual lighting, text and undo')
 b.close()
