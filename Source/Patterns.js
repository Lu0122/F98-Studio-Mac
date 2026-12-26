// Rows follow the staggered physical keyboard. The wide space bar is one LED.
// Each preset is a sparse map of HID keys; unassigned keys are sent as black.
const layout=Array.from({length:6},(_,row)=>keys.filter(k=>Math.floor((k[3]-20)/37)===row).map(k=>k[0]))
const patterns=[
 ['爱心',['#ff759f','#ff5689','#ff4979','#ff386a','#ff2757'],[
  '....11.11','...22222222','...3333333','....4444','.....5']],
 ['小猫轮廓',['#ffb55b','#ffe5a0','#ff779b'],[
  '...1.....1','...11....11','...1.111.1','...12...21','..1..3..1','...1']],
 ['蝴蝶',['#b093ff','#e784f8','#7fbdff','#fff1ba'],[
  '..11.....11','..122.44.221','...3314133','...2214122','..11....11']],
 ['彩虹',['#ff6d7a','#ffb342','#ffeb73','#6febb2','#65b7ff'],[
  '....11111','...112222211','..1123333211','.122344443221','.12345..54321']],
 ['猫爪',['#64d9fc','#81adff'],[
  '.....1.1','...1......1','.....222','....2222','...22.22']],
 ['心电图',['#58ebbc','#a3ffde'],[
  '.....2','.....1..2','....11..1','11111.1.111111','......11']],
 ['游戏按键',['#b4eb64','#76dcb0'],[
  '2','.2222','..1','.111','2','2..2']],
["闪电", ["#fff69c", "#ff8625"], ["......111", ".....111.", "....11111", "......22.", ".....22.."]],
["小怪兽", ["#70ffdb", "#1ab29c"], ["....1...1.", ".....111..", "...11.1.11", "...2222222", "...2.2.2.2"]],
["加速", ["#95faff", "#2481ff"], ["11..11..11..", ".11..11..11.", "..11..11..11", ".22..22..22.", "22..22..22.."]],
["双翼", ["#f6acff", "#9145ff"], ["11.........11", "1111.....1111", ".11111.11111.", "...2222222...", "....22222...."]],
["波浪", ["#65ebfb", "#4558ff"], ["..11......11.", ".1..1....1..1", "2....2..2....", "......22....."]]
]
const palette=['#ff527d','#ff8c48','#ffda53','#64e3a1','#53cfff','#798cff','#c28afa','#ffffff']
let drafts=[],brush=palette[0],erasing=false,stroke=null
function makePattern(n){
 const [,colors,rows]=patterns[n],paint={}
 rows.forEach((row,y)=>[...row].forEach((slot,x)=>{
  if(slot!=='.')paint[layout[y][x]]=colors[+slot-1]
 }))
 return paint
}
function samePaint(a,b){
 return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(id=>a[id]===b[id])
}
function draft(){
 return drafts[idx]??={paint:{...(p().paintDraft??p().paint??makePattern(0))},past:[],future:[],failed:false}
}
// Compact symbols stay centered even on the staggered and wide-key rows.
const symbols=[
 ['.11.11.','2222222','.33333.','..444..','...5...'],
 ['1.....1','11...11','1.111.1','1.2.2.1','1..3..1','.11111.'],
 ['11.....11','122.4.221','.3314133.','.2214122.','11..4..11'],
 ['...111...','..12221..','.1233321.','123444321','234...432'],
 ['..1.1..','1.....1','..222..','.22222.','.22.22.'],
 ['...2.....','...1..2..','1111.1111','....11...','....2....'],
 ['..2..','.111.','..1..','.111.','2...2'],
["..111", ".111.", "11111", "..22.", ".22.."],
[".1...1.", "..111..", "11.1.11", "2222222", "2.2.2.2"],
["11..11..11..", ".11..11..11.", "..11..11..11", ".22..22..22.", "22..22..22.."],
["11.........11", "1111.....1111", ".11111.11111.", "...2222222...", "....22222...."],
["..11......11.", ".1..1....1..1", "2....2..2....", "......22....."]
]
function mini(n){
 const rows=symbols[n],colors=patterns[n][1]
 return '<div class=mini aria-hidden=true>'+rows.map(row=>'<div>'+[...row].map(v=>'<i style="background:'+(colors[+v-1]||'transparent')+'"></i>').join('')+'</div>').join('')+'</div>'
}
function patternUI(){
 return '<div class=row><h3>图案库</h3><label><input id=overlay type=checkbox>叠加图案</label><span id=inkStatus class=push role=status></span><button id=restorePaint hidden onclick="restorePaint()">恢复上次保存</button></div>'+
  '<div id=patterns>'+patterns.map(([title],i)=>'<button onclick="stampPattern('+i+')">'+mini(i)+title+'</button>').join('')+'</div>'+
  '<div id=tools><select id=penMode aria-label="绘图工具" onchange="erasing=false;syncPaint()"><option>画笔</option><option>直线</option><option>矩形框</option><option>实心矩形</option></select><div id=palette>'+
  palette.map((c,i)=>'<button class=swatch style="--c:'+c+'" aria-label="'+['玫红','橙色','黄色','绿色','天蓝','蓝色','紫色','白色'][i]+'" onclick="chooseBrush(palette['+i+'])"></button>').join('')+
  '<label class=picker title="自选颜色"><input type=color id=paint aria-label="自选颜色" value="'+brush+'" oninput="chooseBrush(this.value)"></label></div>'+
  '<button id=eraser onclick="erasing=!erasing;syncPaint()">'+icon('erase','橡皮擦')+'</button>'+
  '<button onclick="colorAll(false)">图案换色</button><button onclick="colorAll(true)">填满</button><button onclick="editPaint({})">清空</button>'+
  '<div class=history><button class=ghost title="撤销" aria-label="撤销" id=undo onclick="historyPaint(false)">'+icon('undo')+'</button>'+
  '<button class=ghost title="重做" aria-label="重做" id=redo onclick="historyPaint(true)">'+icon('redo')+'</button></div></div>'+
  '<div class="row paintOptions"><small>移动</small>'+['←','→','↑','↓'].map((n,i)=>'<button onclick="shiftPattern('+[[-1,0],[1,0],[0,-1],[0,1]][i]+')">'+n+'</button>').join('')+'<button onclick="out(&quot;colors&quot;,{format:&quot;F98-RGB&quot;,paint:draft().paint})">导出配色</button><button onclick="$(&quot;loadColors&quot;).click()">导入配色</button><input id=loadColors type=file accept=".json" hidden onchange="importColors(this)"><small class=push>分组上色</small>'+['WASD','方向键','数字小键盘','功能区','数字行'].map((n,i)=>'<button onclick="colorGroup('+i+')">'+n+'</button>').join('')+'</div>'+
  '<div class=row id=actions><small id=applyHint></small><button class=push onclick="savePaint()">'+icon('save',native?'保存到 Mac':'保存到浏览器')+'</button>'+
  (native?'<button id=writePaint onclick="sendMatrix()">保存到键盘</button><button class=primary id=previewPaint onclick="togglePaint()">开始试灯</button>':'')+'</div>'
}
function canWritePaint(){
 return native&&!wireless&&usbInfo?.control&&(!usbTest||usbTest.length===64&&!usbTest.controlError)
}
function paintHint(){
 if(!$('applyHint'))return
 const any=Object.keys(draft().paint).length>0
 const running=previewTab===3
 if(native){
  $('writePaint').disabled=!lightTarget()||!any
  $('previewPaint').disabled=!running&&(!canWritePaint()||!any)
  $('previewPaint').textContent=running?'停止试灯':'开始试灯'
 }
 $('applyHint').textContent=!native?'离线预览。请在 Mac 应用内导入配置后写入。':
  wireless?'2.4G 保存为实验功能，临时试灯请使用 USB。':
  !canWritePaint()?'请连接 USB 有线键盘，在「连接与设置」检查控制接口。':
  running?(liveCount?'关窗后继续显示，可从菜单栏停止。':'正在连接键盘…'):
  !any?'选图案或点键帽，键盘会自动试灯。':'切换菜单继续显示，停止试灯后恢复原配色。'
}
function tintKey(id){
 const k=$('k'+id),c=draft().paint[id]
 k.classList.toggle('lit',!!c)
 if(c){
  const [r,g,b]=c.slice(1).match(/../g).map(x=>parseInt(x,16))
  k.style.setProperty('--led',c)
  k.style.setProperty('--ink',r*.3+g*.59+b*.11>99?'#17141a':'#fff')
 }
 k.title=name(id)+' · '+(c||'熄灭')+' · 右键擦除'
}
function syncPaint(){
 if(tab!==3||!$('patterns'))return
 const d=draft(),count=Object.keys(d.paint).length
 keys.forEach(([id])=>tintKey(id))
 const active=patterns.findIndex((_,i)=>samePaint(makePattern(i),d.paint))
 Array.from($('patterns').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===active))
 document.querySelectorAll('.swatch').forEach((b,i)=>b.setAttribute('aria-pressed',!erasing&&palette[i]===brush))
 $('paint').value=brush
 $('paint').parentElement.classList.toggle('active',!erasing&&!palette.includes(brush))
 $('paint').parentElement.style.setProperty('--chosen',brush)
 $('eraser').classList.toggle('on',erasing);$('eraser').setAttribute('aria-pressed',erasing)
 $('undo').disabled=!d.past.length;$('redo').disabled=!d.future.length
 const saved=p().paint&&samePaint(d.paint,p().paint)
 $('restorePaint').hidden=!p().paint||!!saved
 const status=d.failed?'草稿保存失败':saved?'已手动保存':p().paintDraft?'草稿已自动保存':'预设图案'
 $('inkStatus').textContent=(active<0?'自定义':patterns[active][0])+'  ·  已点亮 '+count+' / 95  ·  '+status
 paintHint()
 if(liveActive)previewFrame()
}
function chooseBrush(c){brush=c;erasing=false;syncPaint()}
function remember(prev){
 const d=draft()
 if(samePaint(prev,d.paint))return
 d.past.push(prev);if(d.past.length>50)d.past.shift()
 d.future=[];notify('')
}
// Persist only completed edits. Rendering, diagnostics and USB refresh never change the draft.
function applyDraft(){
 if(tab!==3)return
 if(!window.studioChecking){
  const d=draft(),profile=p()
  const previous=profile.paintDraft??profile.paint
  if(d.failed||!previous||!samePaint(previous,d.paint)){
   if(profile.paint&&samePaint(profile.paint,d.paint))delete profile.paintDraft
   else profile.paintDraft={...d.paint}
   d.failed=save()===false
  }
 }
 syncPaint()
 if(tab===3&&Object.keys(draft().paint).length)autoPreview()
}
function editPaint(paint){
 const d=draft(),prev=d.paint
 d.paint=paint;remember(prev);erasing=false;applyDraft()
}
function colorAll(all){
 if(brush==='#000000')return editPaint({})
 const ids=all?keys.map(k=>k[0]):Object.keys(draft().paint)
 if(!ids.length)return notify('请先选择图案或点亮几个键。')
 editPaint(Object.fromEntries(ids.map(id=>[id,brush])))
}
function historyPaint(forward){
 const d=draft(),from=forward?d.future:d.past,to=forward?d.past:d.future
 if(!from.length)return
 to.push(d.paint);d.paint=from.pop();notify('');applyDraft()
}
function setKey(id,erase){
 const paint=draft().paint
 if(erase||brush==='#000000')delete paint[id]
 else paint[id]=brush
 tintKey(id)
}
function startStroke(event,id){
 if(tab!==3||event.button!==0&&event.button!==2)return
 stroke={start:id,mode:$('penMode').selectedIndex,prev:{...draft().paint},erase:erasing||event.button===2}
 setKey(id,stroke.erase)
}
function endStroke(){
 if(!stroke)return
 remember(stroke.prev);stroke=null;applyDraft()
}
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,endStroke)
function paintEvents(el,id){
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>startStroke(e,id)
 el.onpointerenter=()=>{if(stroke)geometryStroke(id)}
 el.onclick=e=>{
  if(e.detail===0&&!stroke){
   const prev={...draft().paint};setKey(id,erasing);remember(prev);applyDraft()
  }
 }
}
function restorePaint(){
 if(tab===3&&p().paint)editPaint({...p().paint})
}
function savePaint(){
 const profile=p(),previous=profile.paint,d=draft()
 profile.paint={...d.paint}
 delete profile.paintDraft
 d.failed=save()===false
 if(d.failed){
  if(previous)profile.paint=previous
  else delete profile.paint
  profile.paintDraft={...d.paint}
 }else notify('已保存到配置 '+(idx+1)+'，可随时恢复此版本。')
 syncPaint()
}
function matrixText(paint){
 return keys.map(([id])=>(paint[id]||'#000000').slice(1)).join('')
}
function sendMatrix(){
 if(!lightTarget()||!Object.keys(draft().paint).length)return
 if(!keepMusic()&&(liveActive||livePending))endStream()
 sendBoard('colors')
}
// Refresh the device before its transient display times out. Never commit this to flash.
function togglePaint(){
 releaseMusic()
 if(previewTab===6)stopPreview()
 if(liveActive||livePending){endStream();notify('已停止试灯，键盘将在几秒后恢复原灯效。');return}
 if(tab!==3||!canWritePaint()||!Object.keys(draft().paint).length)return
 previewTab=3;previewBadge()
 notify('');livePending=true;liveAckTime=performance.now()
 paintHint();beginStream('live:start')
}
function previewFrame(){
 if(previewTab!==3||!liveActive||livePending)return
 livePending=true;liveAckTime=performance.now()
 native.postMessage('live:frame:'+matrixText(draft().paint))
}
function refreshPattern(){
 if(previewTab!==3||performance.now()-liveAckTime<900)return
 if(livePending&&performance.now()-liveAckTime>2500){
  endStream();notify('键盘应答超时，已停止试灯。')
 }else previewFrame()
}
setInterval(refreshPattern,500)
// Physical groups use HID usage numbers; geometry tools use switch centers.
const switches=keys.map(([id,n,x,y,w,h])=>({id,x:(x+w/2-59)/37,y:Math.floor((y-20)/37)}))
function stampPattern(i){
 const base=$('overlay').checked?draft().paint:{}
 editPaint({...base,...makePattern(i)})
}
function shiftPattern(dx,dy){
 const map={}
 for(const pt of switches){
  const c=draft().paint[pt.id];if(!c)continue
  const dest=switches.filter(o=>o.y===pt.y+dy).sort((a,b)=>Math.abs(a.x-pt.x-dx)-Math.abs(b.x-pt.x-dx))[0]
  if(dest&&Math.abs(dest.x-pt.x-dx)<.94)map[dest.id]=c
 }
 if(Object.keys(map).length)editPaint(map)
}
function colorGroup(i){
 const map={...draft().paint}
 for(const {id,y} of switches){
  if([ [26,4,22,7].includes(id), id>=79&&id<=82, id>=83&&id<=99, y===0, id>=30&&id<=39 ][i]){
   if(erasing||brush==='#000000')delete map[id];else map[id]=brush
  }
 }
 editPaint(map)
}
function geometryStroke(id){
 if(!stroke)return
 if(!stroke.mode||stroke.erase){setKey(id,stroke.erase);return}
 const a=switches.find(o=>o.id===stroke.start),b=switches.find(o=>o.id===id)
 const dx=b.x-a.x,dy=b.y-a.y
 draft().paint={...stroke.prev}
 for(const k of switches){
  const t=Math.min(1,Math.max(0,((k.x-a.x)*dx+(k.y-a.y)*dy)/(dx*dx+dy*dy||1)))
  const inRect=k.y>=Math.min(a.y,b.y)&&k.y<=Math.max(a.y,b.y)&&k.x>=Math.min(a.x,b.x)-.48&&k.x<=Math.max(a.x,b.x)+.48
  const edge=k.y===a.y||k.y===b.y||Math.abs(k.x-a.x)<.51||Math.abs(k.x-b.x)<.51
  if(stroke.mode===1?Math.hypot(k.x-a.x-t*dx,k.y-a.y-t*dy)<.59:inRect&&(stroke.mode===3||edge))setKey(k.id,false)
  else tintKey(k.id)
 }
}
document.addEventListener('keydown',e=>{
 if(tab!==3||e.target.closest('input,select,textarea,dialog'))return
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();historyPaint(e.shiftKey)}
})

async function importColors(input){
 try{
  const target=p()
  const d=JSON.parse(await input.files[0].text())
  if(tab!==3||target!==p()||input!==$('loadColors'))return
  if(d.format!=='F98-RGB'||!validProfile({paint:d.paint}))throw Error()
  editPaint(d.paint);if(!draft().failed)notify('配色已载入，可撤销。')
 }catch{notify('无法导入，请选择 F98 配色文件。')}
 input.value=''
}
