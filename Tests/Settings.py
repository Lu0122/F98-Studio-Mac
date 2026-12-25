"""Mac preferences layout, connection states and write-free navigation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pl:
 browser=pl.webkit.launch()
 page=browser.new_page(viewport={'width':1120,'height':820})
 page.add_init_script("window.sent=[];window.webkit={messageHandlers:{studio:{postMessage:s=>sent.push(s)}}}")
 errors=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.set_default_timeout(2000)
 page.goto((Path(__file__).resolve().parents[1]/'Offline.html').as_uri())
 e=page.evaluate
 e("go(5);wiredStatus({port:123,scanned:1,present:1,keyboard:1,screen:1,control:1})")
 assert page.locator('#settingsPage details').count()==4
 assert not page.locator('details[open]').count()
 assert not page.locator('#syncClock').is_disabled()
 assert not page.locator('#usbDetails').is_visible()
 assert not page.locator('#responseLevel').is_visible()
 assert not page.locator('.dangerAction').is_visible()
 assert page.locator('#connectionTitle').inner_text()=='键盘已连接'
 for size in [(950,550),(1120,820),(1440,900)]:
  page.set_viewport_size(dict(zip(['width','height'],size)))
  assert e('document.documentElement.scrollHeight<=innerHeight'),size
  for group in ['keyboardSettings','appSettings','connectionDetails','resetSettings']:
   page.locator('#'+group+' summary').click()
   assert page.locator('#settingsPage details[open]').count()==1
   assert page.locator('#'+group+' .settingControls').is_visible()
   assert e('document.documentElement.scrollWidth<=innerWidth')
   if size[0]==1120 and os.environ.get('F98_PREVIEW'):
    page.screenshot(path=Path(os.environ['F98_PREVIEW'])/(group+'.png'),full_page=True)
  page.locator('#resetSettings summary').click()
 page.locator('#checkConnection').click()
 assert e("sent.at(-1)==='usb:check'")
 e("wiredStatus({port:123,scanned:1,present:1,keyboard:1,screen:1,control:1,tested:1,length:64})")
 assert '检查通过' in page.locator('#connectionHint').inner_text()
 e("wiredStatus({port:0,scanned:1,present:0})")
 assert page.locator('#syncClock').is_disabled()
 assert page.locator('#applyDevice').is_disabled()
 page.select_option('#linkMode','rf')
 e('foundReceiver(27,32)')
 assert page.locator('#connectionTitle').inner_text()=='接收器已连接'
 assert page.locator('#syncClock').count()==0
 assert not page.locator('#usbDetails').is_visible()
 assert not e("sent.some(s=>!['load','usb:status','desktop:get','rf:check','usb:check'].includes(s))"),e('sent')
 assert not errors,errors
 print('PASS settings: 4 groups, 3 sizes, USB/RF, detection, disconnect, no write messages')
 browser.close()
