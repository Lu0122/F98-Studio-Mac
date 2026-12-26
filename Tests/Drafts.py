"""Round-trip fixed pattern drafts without contacting HID or touching user defaults."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
url=Path(__file__).resolve().parents[1].joinpath('Offline.html').as_uri()
with sync_playwright() as pl:
 b=pl.webkit.launch()
 page=b.new_page(viewport={'width':950,'height':740})
 page.add_init_script("window.sent=[];window.webkit={messageHandlers:{studio:{postMessage:s=>sent.push(s)}}}")
 page.goto(url)
 e=page.evaluate
 e("go(3);syncPaint();go(8);go(3)")
 assert e("!sent.some(s=>s.startsWith('save'))")
 e("stampPattern(1);savePaint();stampPattern(2);colorGroup(0);switchP(1);stampPattern(4);editPaint({});switchP(2)")
 assert e("!p().paintDraft&&!p().paint&&!validProfile({paintDraft:{999:'#ff1234'}})")
 saved=json.loads(e("sent.filter(s=>s.startsWith('save')).at(-1).slice(4)"))
 assert saved[0]['paintDraft']!=saved[0]['paint'] and saved[1]['paintDraft']=={} and saved[2]=={}
 page.reload()
 e("d=>{load(d);go(3)}",saved)
 assert e("samePaint(draft().paint,p().paintDraft)&&!$('restorePaint').hidden&&!sent.some(s=>s.startsWith('save'))")
 page.click('#restorePaint')
 assert e("samePaint(draft().paint,makePattern(1))&&!p().paintDraft&&$('restorePaint').hidden")
 page.click('#undo')
 assert e("v=>samePaint(draft().paint,v)",saved[0]['paintDraft'])
 e("historyPaint(true);historyPaint(false);savePaint();switchP(1)")
 assert e("!Object.keys(draft().paint).length&&$('restorePaint').hidden")
 e("switchP(0);backup()")
 assert e("!p().paintDraft&&samePaint(draft().paint,p().paint)&&sent.some(s=>s.startsWith('backup'))")
 assert e("!sent.some(s=>/^(board:|live:|backlight:)/.test(s))")
 e("changeLanguage('en',false);stampPattern(3)")
 assert e("document.body.scrollWidth<=950")
 page.close()
 page=b.new_page()
 page.goto(url)
 page.evaluate("go(3);stampPattern(2);savePaint();stampPattern(3)")
 page.reload()
 assert page.evaluate("go(3);samePaint(draft().paint,makePattern(3))&&samePaint(p().paint,makePattern(2))")
 b.close()
 print('PASS drafts: manual restore, undo/redo, empty drafts, 3 profiles, export, fresh page, offline reload')
