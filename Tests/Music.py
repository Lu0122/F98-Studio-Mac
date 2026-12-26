from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pl:
 b=pl.webkit.launch()
 p=b.new_page(viewport={'width':1120,'height':820})
 p.add_init_script('window.sent=[];window.webkit={messageHandlers:{studio:{postMessage:s=>sent.push(s)}}}')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((Path(__file__).resolve().parents[1]/'Offline.html').as_uri())
 e=p.evaluate
 e("wiredStatus({port:123,scanned:1,present:1,keyboard:1,control:1,screen:1});go(7)")
 assert e('''()=>{
 const fft=spectrumAnalyzer(),out=new Float32Array(18)
 return [100,1000,4000].map(hz=>{
 fft([Float32Array.from({length:1024},(_,i)=>.1*Math.sin(2*Math.PI*hz*i/24000))],0,out)
 return out.indexOf(Math.max(...out))+1})
 }''')==[2,10,15]
 assert e("sent.filter(x=>x==='capture:audio').length===1&&!sent.some(s=>s.startsWith('live:music:'))")
 e("captureReady()")
 assert e("sent.at(-1)==='live:music:123:1'&&!$('liveButton')")
 e("liveReady(); liveStart=0; liveSent=0")
 e('musicSkipped(160);animatePanel()')
 assert e("liveActive&&!livePending&&captureOn&&liveStart>performance.now()&&!musicPaused")
 e('liveStart=0;liveSent=0;animatePanel()')
 assert e("livePending&&sent.at(-1).startsWith('live:frame:')")
 p.check('#backgroundMusic')
 e("audioBands([800,700,600,700,400,350,650,510,300,380,450,600,400,200,180,280,130,240]);animatePanel()")
 if os.getenv('F98_PREVIEW'):p.screenshot(path=os.getenv('F98_PREVIEW')+'/music.png',full_page=True)
 counts=e("""()=>{
 const stats=[]
 for(const mode of [1,0]){
  $('rhythmStyle').selectedIndex=mode
  changeRhythm()
  audioBands([800,700,600,700,400,350,650,510,300,380,450,600,400,200,180,280,130,240])
  animatePanel()
  stats.push(switches.filter(k=>$('k'+k.id).style.backgroundColor!=='rgb(0, 0, 0)').length)
 }
 return stats
 }""")
 print('lit keys smooth vs classic',counts)
 assert 0<counts[1]<counts[0]
 assert e('musicColumn.size===95&&barPosition.size===95&&new Set(musicColumn.values()).size===18')
 assert e('barTargets(Array(18).fill(.8),1,true).every(x=>x<.2)')
 e('stopWhenHidden()')
 assert e("captureOn&&sent.includes('music:bg')")
 e("go(6)")
 assert e("captureOn&&keepMusic()&&liveActive&&captureMode==='audio'")
 e('go(8)')
 assert e("captureOn&&keepMusic()&&liveActive&&!$('musicBadge').hidden")
 e("liveAck();liveSent=0;audioBands(Array(18).fill(500));animatePanel()")
 assert e("sent.at(-1).startsWith('live:frame:')")
 e("liveAck();go(7)")
 assert e("sent.filter(x=>x==='capture:audio').length===1&&$('backgroundMusic').checked")
 p.click('#captureBtn')
 assert e("!captureOn&&sent.includes('music:fg')&&sent.includes('capture:stop')&&sent.includes('live:stop')")
 e("go(8);go(7)")
 assert e("!captureMode&&$('captureBtn').textContent==='继续律动'")
 p.click('#captureBtn')
 e("captureReady();liveReady();go(3);previewFrame();go(2);selectEffect(7)")
 p.wait_for_timeout(520)
 assert e("!captureOn&&!liveActive&&sent.at(-1).startsWith('backlight:')")
 e("go(7);captureReady();liveReady();go(8);menuStopMusic()")
 assert e("!captureOn&&!liveActive&&!backgroundRequested")
 assert e("sent.some(x=>x.startsWith('music:save:'))")
 assert not errors,errors
 print('PASS file FFT, 18-column display, opt-in background and stop')
 b.close()
