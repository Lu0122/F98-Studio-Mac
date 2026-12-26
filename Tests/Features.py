"""WebKit integration checks. Hardware messages are captured, never delivered."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
import base64, subprocess, json, re
root=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp, sync_playwright() as pl:
 b=pl.webkit.launch()
 p=b.new_page(viewport={'width':1160,'height':820})
 p.set_default_timeout(4000)
 p.add_init_script('''window.sent=[];window.commands=()=>sent.map(x=>x.replace(/^live:start:123:[0-9]+$/,'live:start'));window.webkit={messageHandlers:{studio:{postMessage:s=>{sent.push(s);if(s.startsWith('backlight:'))setTimeout(()=>lightDone(+s.split(':')[1],0),5)}}}}''')
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.on('dialog',lambda d:d.accept())
 p.goto((root/'Offline.html').as_uri())
 e=p.evaluate
 e('wiredStatus({port:123,scanned:1,present:1,keyboard:1,screen:1,control:1})')
 assert e("tab===8&&keys.length===95&&$('nav').querySelectorAll('button').length===11")
 p.locator('#k57').click()
 assert e("tab===0&&key===57")
 p.select_option('#dest','41')
 p.get_by_text('保存映射',exact=True).click()
 assert e('p()[57][0][0]===41&&rules().rules[0].manipulators[0].to[0].key_code==="escape"')
 e("layer=1;key=59;switchP(0);chooseKey(310);saveKey()")
 assert e("boardPlan(p()).fn.slice(12,16).join()==='1,1,1,0'")
 p.locator('#k60').click()
 e('chooseKey(307);saveKey()')
 assert e("boardPlan(p()).fn.slice(16,20).join()==='5,3,0,0'")
 e('go(1);key=61;switchP(0);chooseKey(4);addStep();chooseKey(311);addStep()')
 p.select_option('#playMode','3');p.fill('#cycles','4');p.fill('#macroName','测试');e('storeMacro();commitMacro()')
 assert e("check(data)&&p().library.length===1&&p().cycles[1061]===4")
 e("sendBoard('keys')")
 board=e("sent.at(-1)")
 assert board.startswith('board:usb:123:keys:')
 top,fn,used,macros=board.split(':')[4:]
 assert len(base64.b64decode(top))==576 and base64.b64decode(fn)[20:24]==bytes([6,0,3,4])
 macro=base64.b64decode(macros)
 assert macro[:4]==bytes([144,1,0,0]) and macro[-2:]==bytes([170,85]) and macro[411]==0xb0
 assert int(used)==440
 e("go(0);key=62;switchP(0);chooseKey(323);$('targetValue').value='中文测试';saveKey();manageProfiles();$('profileName').value='日常';renameProfile()")
 msg=e("sent.filter(x=>x.startsWith('save')).at(-1).slice(4)")
 source=(root/'Source/Studio.c').read_text()
 pre=re.search(r'Obj a=call\(str\("(try[^"]+)"',source)[1]
 post=re.search(r'Obj script=call\(a,.*?str\("([^"]+)"',source)[1]
 e("data=[{},{},{}];"+pre+base64.b64encode(msg.encode()).decode()+post)
 assert e("p().label==='日常'&&p()[1062][0][4]==='中文测试'")
 e("go(5);$('winLock').checked=true;sendBoard('system')")
 system=e("sent.at(-1)")
 assert system=='board:usb:123:system:1,0,0,0,2,2'
 test=Path(tmp)/'mock'
 subprocess.run(['xcrun','clang','-Wall','-Werror','-I',str(root/'Source'),str(root/'Tests/BoardMock.c'),'-o',str(test)],check=True)
 subprocess.run([str(test),board[6:],system[6:]],check=True)
 e("go(3);sent=[];window.studioChecking=true;stampPattern(0);window.studioChecking=false")
 assert e("!sent.length")
 e("stampPattern(1);colorGroup(0);shiftPattern(1,0);historyPaint(false)")
 assert e("commands().filter(s=>!s.startsWith('save')).join()==='live:start'&&livePending")
 e("liveReady();liveAck();stampPattern(2);liveAck()")
 assert e("commands().filter(s=>s==='live:start').length===1&&!$('writePaint').disabled&&commands().at(-1).startsWith('live:frame:')")
 e("sendMatrix()")
 assert e("sent.at(-2)==='live:stop'&&sent.at(-1).startsWith('board:usb:123:colors:')")
 e("stampPattern(1);colorGroup(0)")
 assert e("patterns.length===12&&draft().paint[26]===brush&&draft().paint[4]===brush")
 assert e("patterns.every((_,i)=>validProfile({paint:makePattern(i)}))")
 e("go(9);meter(23,60);toDisplay()")
 p.locator('#sendTFT:enabled').wait_for()
 assert e('art.data.length===65536&&art.data[0]===1')
 e("go(10);sent=[];$('captureBtn').click();captureReady();screenColors('zzzzzz'.repeat(108))")
 assert e("!$('liveButton')&&sent.join()==='live:stop,capture:screen'")
 e("screenColors('fe0044'.repeat(108));screenColors('fe0044'.repeat(108))")
 assert e("sent.join().startsWith('live:stop,capture:screen,live:color:123:')")
 e("liveReady();liveStart=0;animatePanel()")
 assert e("sent.at(-1)==='live:frame:'+'a5002c'.repeat(95)")
 e("sent=[];go(8);screenColors('fe0044'.repeat(108))")
 assert e("!captureMode&&!liveActive&&commands().includes('capture:stop')&&commands().includes('live:stop')&&!commands().includes('live:start')")
 e("go(7);captureMode='audio';captureReady();audioBands(Array(18).fill(830));animatePanel();go(6)")
 assert e("livePending&&commands().at(-1)==='live:start'")
 e("liveReady();sent=[]")
 assert e("!document.querySelector('.motionPanel select')&&document.querySelectorAll('.motionGrid button').length===28")
 p.locator('#motionTitle + .motionGrid button').nth(2).click()
 assert e("liveActive&&!commands().includes('live:start')&&!commands().includes('live:stop')")
 e("$('liveButton').click();sent=[]")
 p.locator('#motionTitle + .motionGrid button').nth(3).click()
 assert e("commands().filter(s=>!s.startsWith('save')).join()==='live:start'")
 assert e("levels.every(x=>x===0)&&!captureMode")
 assert e('''schemes.every((_,i)=>{const b=$('scheme').parentNode.querySelectorAll('button')[i];b.click();animatePanel();return +$('scheme').value===i&&b.matches('[aria-pressed=true]')})''')
 assert e('''motions.every((_,i)=>{const b=$('motion').parentNode.querySelectorAll('button')[i];b.click();animatePanel();return +$('motion').value===i&&b.matches('[aria-pressed=true]')&&$('motionColors').hidden===(i>=11)&&$('k41').style.background!==''})''')
 assert e("document.querySelectorAll('.motionGrid button[aria-pressed=true]').length===2")
 for w in [950,1160,1440]:
  p.set_viewport_size({'width':w,'height':740})
  for i in range(11):
   e(f'go({i})')
   assert e("document.body.scrollWidth")<=w,(w,i)
   assert e("$('body').childElementCount>0")
 e("go(2);selectEffect(7);selectEffect(1)")
 p.wait_for_timeout(580)
 assert e("sent.filter(s=>s.startsWith('backlight:')).length===1")
 assert not errors,errors
 print('PASS 11 views, 3 widths, profile restore, board/host, 12 patterns, meter, capture, backlight')
 b.close()
