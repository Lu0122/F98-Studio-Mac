from pathlib import Path
from playwright.sync_api import sync_playwright
import os,base64
from tempfile import TemporaryDirectory
work=TemporaryDirectory()
u=Path(work.name)
os.chdir(Path(__file__).resolve().parents[1])
errors=[]
with sync_playwright() as pl:
 b=pl.webkit.launch()
 p=b.new_page(viewport={'width':1120,'height':820})
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.on('dialog',lambda d:(errors.append(d.message),d.dismiss()))
 p.add_init_script('''window.sent=[];window.webkit={messageHandlers:{studio:{postMessage:s=>{if(s.startsWith('gif:')||s.startsWith('tft:'))sent.push(s)}}}}''')
 p.goto(Path('Offline.html').resolve().as_uri())
 p.set_default_timeout(6000)
 e=p.evaluate
 e("go(4);wiredStatus({port:123,scanned:1,present:1,keyboard:1,screen:1,control:1})")
 ready=p.locator('#sendTFT:enabled')
 if e('gallery.length')==19:
  ready.wait_for()
  p.screenshot(path=u/'g0.png')
  assert p.locator('#gallery button').count()==19
  for i in range(19):
   p.locator('#gallery button').nth(i).click()
   ready.wait_for()
   assert e("art.preset")==i
   print(i,e("[art.name,art.data[0],art.data.length,$('summary').textContent]"))
   assert e("art.data.length===Math.ceil((art.data[0]*64800+256)/4096)*4096 && art.data[0]<=141 && art.data[0]>1 && art.data.slice(1,art.data[0]+1).every(x=>x>0)")
   assert e("sent.length===0")
  p.screenshot(path=u/'g1.png')
  e('exportGIF()')
  p.wait_for_timeout(150)
  assert base64.b64decode(e('sent.pop().slice(4)'))==Path('GIF/16-koi.gif').read_bytes()
  for j in range(7):e('chooseClip('+str(j)+')')
  ready.wait_for()
  assert e('art.preset===6')
 else:
  e('blankScreen();changeFrame(2)')
  ready.wait_for()
 p.select_option('#delay','100')
 if not e("$('toolsTFT').open"):p.locator('#toolsTFT summary').click()
 p.get_by_text('删除帧',exact=True).click();p.get_by_text('复制帧',exact=True).click()
 p.locator('#artText').fill('F98')
 p.locator('#frame').click(position={'x':40,'y':50})
 p.screenshot(path=u/'gedit.png',full_page=True)
 assert e('art.edited && art.data[1]===50')
 e('go(2);go(4)')
 assert e('art.edited && art.data[1]===50')
 p.locator('#exportGIF').click()
 p.locator('#exportGIF:enabled').wait_for()
 gif=base64.b64decode(e('sent.pop().slice(4)'))
 print('edited GIF',gif[:10],len(gif))
 assert gif[:4]==b'GIF8'
 (u/'edited.gif').write_bytes(gif)
 p.set_input_files('#fileTFT',str(u/'edited.gif'))
 ready.wait_for()
 assert e('art.preset===-1&&art.data[1]===50')
 png=base64.b64decode(e("document.createElement('canvas').toDataURL().split(',')[1]"))
 p.set_input_files('#fileTFT',{'name':'test.png','mimeType':'image/png','buffer':png})
 ready.wait_for()
 assert e('art.data[0]===1&&art.data.length===65536')
 p.locator('#sendTFT').click()
 assert e("sent.length===1&&sent[0].startsWith('tft:')&&busy")
 e('transferProgress(1,2);finishScreen()')
 p.get_by_text('新建画布',exact=True).click()
 assert e("art.data.length===65536&&art.edited")
 if e('gallery.length')==19:
  e('chooseClip(1)');ready.wait_for()
  p.get_by_text('萌趣',exact=True).click();assert p.locator('#gallery button:visible').count()==5
  p.locator('#categories').get_by_text('全部',exact=True).click()
 p.set_viewport_size({'width':950,'height':725})
 p.screenshot(path=u/'gsmall.png')
 assert e('document.body.scrollWidth===950')
 p.select_option('#linkMode','rf')
 assert p.locator('#sendTFT').is_disabled()
 print('errors',errors)
 assert not errors
 b.close()
