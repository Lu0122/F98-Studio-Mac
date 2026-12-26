let captureMode='',captureOn=false,grid=[],levels=Array(18).fill(0)
const motions=['横向流光','中心涟漪','逐列扫描','动态呼吸','静态恒亮','繁星点点','漫天飞舞','彩泉涌动','多彩纵横','随波逐流','峰回路转','关闭灯光','图案呼吸','图案扫光']
const schemes=['单色','绿黄红','彩虹','反向彩虹','色谱','频谱循环','白色','红色','橙色','黄色','绿色','青色','蓝色','紫色']
const schemeColors=['#fafafa','#ff324b','#ff8b24','#ffe54a','#46de77','#36e9ef','#3472ff','#bb58ff']
const selectOptions=arr=>arr.map((x,i)=>'<option value='+i+'>'+x+'</option>').join('')
function validVisual(key,v){
 const inRange=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
 if(!Array.isArray(v)||!inRange(v[1],0,100))return false
 if(key==='screenSync')return v.length===2&&inRange(v[0],0,2)
 return v.length===5&&inRange(v[0],0,motions.length-1)&&inRange(v[2],0,schemes.length-1)&&
  inRange(v[3],1,10)&&typeof v[4]==='string'&&/^#[a-f0-9]{6}$/i.test(v[4])
}
// Save the controls only. Stream state and capture consent never belong to a profile.
function saveVisual(){
 if(window.studioChecking)return
 const level=+$('intensity').value
 if(tab===6)p().motion=[+$('motion').value,level,+$('scheme').value,+$('rate').value,$('tint').value]
 else if(tab===10)p().screenSync=[$('region').selectedIndex,level]
 else return
 save()
}
function restoreVisual(){
 const v=tab===6?p().motion:p().screenSync
 if(v){
  $('intensity').value=v[1]
  if(tab===6){
   $('tint').value=v[4];$('rate').value=v[3]
   setLiveChoice('motion',v[0]);setLiveChoice('scheme',v[2])
  }else $('region').selectedIndex=v[0]
 }
 $('intensity').oninput=saveVisual
 if(tab===6)$('rate').oninput=saveVisual
 else $('region').onchange=saveVisual
}
function motionUI(){
 const rainbowStops='#ff5050,#ffd54b,#44de85,#40bfff,#a571ff'
 const swatches=['var(--tint)','linear-gradient(90deg,#46e56e,#ffca32,#ff324b)',...['90deg','270deg','180deg','135deg'].map(angle=>'linear-gradient('+angle+','+rainbowStops+')'),...schemeColors]
 const grid=(id,items)=>`<div class=motionGrid role=group aria-labelledby="${id}Title">
 <input id=${id} type=hidden value=0>${items.map((label,i)=>`<button type=button data-choice="${i}" aria-pressed="${i===0}" onclick="pickLive('${id}',${i})">${id==='scheme'?'<i style="background:'+swatches[i]+'"></i>':''}${label}</button>`).join('')}</div>`
 return `<section class="visual motionPanel" oninput="autoPreview()">
 <div class=motionLine><strong id=motionTitle>效果</strong>${grid('motion',motions)}</div>
 <div class=motionLine id=motionColors><strong id=schemeTitle>配色</strong>${grid('scheme',schemes)}</div>
 <small id=patternNote hidden>图案呼吸和扫光使用当前固定图案。</small>
 <div class="settings motionTools">
 <label id=tintLabel>单色 <input id=tint type=color value="#40bfff" oninput="pickLive('scheme',0)"></label>
 <label>速度 <input id=rate type=range min=1 max=10 value=4></label>
 <label>亮度 <input id=intensity type=range min=0 max=100 value=65></label>
 <small id=streamStatus>预览中</small>
 ${native&&!wireless?'<button id=liveButton onclick="toggleLive()">开始试灯</button>':'<small>仅在 USB 有线模式下可传输。</small>'}
 </div></section>`
}
function setLiveChoice(id,index){
 const field=$(id)
 field.value=index
 for(const button of field.parentElement.querySelectorAll('button'))button.setAttribute('aria-pressed',+button.dataset.choice===index)
 $('motionColors').style.setProperty('--tint',$('tint').value)
 const m=+$('motion').value
 $('motionColors').hidden=$('tintLabel').hidden=m>=11
 $('patternNote').hidden=m<12
 $('rate').disabled=m===4||m===11
 $('intensity').disabled=m===11
}
function pickLive(id,index){
 setLiveChoice(id,index)
 saveVisual();autoPreview()
}
function liveUI(){
 if(tab===6)return motionUI()
 const music=tab===7,screen=tab===10
 return `<section class=visual><div class=settings>${screen?
 '<label>取色方式 <select id=region><option>按位置映射</option><option>屏幕平均色</option><option>左右分区</option></select></label>':
 `<label>来源 <select id=source onchange="switchSource()"><option value=file>本地音频</option>${native?'<option value=audio>Mac 系统声音</option>':''}</select></label>
 <span id=fileRow><input type=file id=soundFile accept="audio/*" onchange="analyzeFile(this.files[0])"><button id=playViz onclick="toggleViz()">开始律动</button> <span id=vizTime></span></span>`}
 ${native&&(music||screen)?'<button class=primary id=captureBtn '+(screen?'':'hidden')+' onclick="toggleCapture()">开始'+(screen?'联动':'分析声音')+'</button>':''}</div>
 <div class=settings>${screen?'':`<label>配色 <select id=scheme>${selectOptions(schemes)}</select></label><input id=tint type=color aria-label="单色" value="#40bfff" oninput="$('scheme').value=0">`}
 <label>亮度 <input id=intensity type=range min=0 max=100 value=65></label>
 ${music?`<label>风格 <select id=rhythmStyle onchange="changeRhythm()"><option>经典灯柱</option><option>柔和频谱</option></select></label><label>振幅 <input id=gain type=range min=1 max=40 value=15></label><label>显示 <select id=bars><option>从下向上</option><option>中心扩散</option><option>从上向下</option></select></label>`:''}</div>
 ${music?`<div class=settings><label>背景 <select id=bgMode><option>无</option>${selectOptions(schemes)}</select></label><input type=color id=bgColor aria-label="背景色" value="#342f80"><label>背景亮度 <input id=bgLevel type=range min=0 max=100 value=18></label></div>`:''}
 ${music?`<div class="settings spectrumControls"><label><input id=bass type=checkbox checked>低音增强</label><label><input id=peakHold type=checkbox checked>峰值停留</label><label>回落 <select id=fall><option value=180>快速</option><option value=360 selected>自然</option><option value=680>缓慢</option></select></label>
 <label id=bgMusicRow ${native?'':'hidden'}><input id=backgroundMusic type=checkbox onchange="syncBackground()">后台律动</label></div>`:''}
 <div class=row>${music?'':native&&!wireless?'':'<small>仅在 USB 有线模式下可传输。</small>'}<small id=streamStatus>预览中</small><small id=sourceStatus></small></div>
 <p>${screen?(native?'点「开始联动」授权后，主屏幕颜色会自动同步到 USB 键盘。':'请在 Mac 应用中启用屏光联动。'):'仅需系统录音权限，不采集画面或麦克风。左侧低音，右侧高音。勾选后台律动可切换页面或关闭窗口，菜单栏 F98 ♫ 可停止。'}${music?'':'切换页面会停止传输。'}</p></section>`
}
function switchSource(){
 closeVisual()
 const file=$('source').value==='file'
 $('bgMusicRow').hidden=file;$('fileRow').hidden=!file;$('captureBtn').hidden=file
 musicPaused=false;if(!file)toggleCapture()
 $('soundFile').value='';$('vizTime').textContent='';$('playViz').textContent='开始律动'
}
function toggleCapture(){
 if(tab===7&&captureMode==='audio'){pauseMusic();return}
 if(tab===10){cancelLight();stopPreview();releaseMusic()}
 if(tab===7){musicPaused=false;musicStarted=false;notify('')}
 if(captureMode){stopCapture();endStream();return}
 captureMode=tab===7?'audio':'screen'
 $('sourceStatus').textContent='等待系统授权…'
 $('captureBtn').textContent=tab===7?'暂停律动':'取消采集'
 native.postMessage('capture:'+captureMode)
}
function captureReady(){
 if(!captureMode)return
 captureOn=true
 if(captureMode==='audio'){
  syncBackground();musicButton();autoMusic()
  if(tab!==7)return
 }else $('captureBtn').textContent='停止联动'
 $('sourceStatus').textContent=captureMode==='audio'?'正在分析 18 段频谱':'正在本机取色'
}
function screenColors(hex){
 if(captureMode!=='screen'||!captureOn||tab!==10||hex.length!==648||!/^[a-f0-9]+$/i.test(hex))return
 const first=!grid.length
 grid=hex.match(/.{6}/g).map(c=>rgbValue('#'+c))
 if(first)autoPreview()
}
function stopCapture(){
 if(captureMode&&native)native.postMessage('capture:stop')
 captureMode='';captureOn=false;grid=[];clearSpectrum();syncBackground();musicButton()
 if($('sourceStatus'))$('sourceStatus').textContent=''
 if(tab===10&&$('captureBtn'))$('captureBtn').textContent='开始联动'
}
function captureEnded(msg){stopCapture();endStream();musicButton();notify(msg)}
function rgbValue(c){return c.slice(1).match(/../g).map(k=>parseInt(k,16))}
function rainbow(phase){
 return [0,2,4].map(k=>Math.round(255*Math.max(0,Math.min(1,Math.abs(((phase+6-k)%6+6)%6-3)-1))))
}
function chooseColor(s,base,x,y,t){
 if(s===0)return base
 if(s===1)return y<90?[255,42,57]:y<160?[255,199,50]:[73,229,110]
 if(s>=6)return rgbValue(schemeColors[s-6])
 return rainbow(s===2?x/125:s===3?-x/125:s===4?y/47:t+x/125)
}
function motionIntensity(m,x,y,t,id){
 switch(m){
  case 0:return .5+.5*Math.sin(x/87-t)
  case 1:return .5+.5*Math.cos(Math.hypot(x-390,y-140)/39-t)
  case 2:return Math.max(0,1-Math.abs(x-(t*72%920-80))/120)
  case 3:case 12:return .5+.5*Math.sin(t)
  case 4:return 1
  case 5:return Math.pow(Math.max(0,Math.cos(t*(.35+id%7*.09)+id*2.7)),6)
  case 6:return Math.max(0,1-Math.abs((t*65+id%5*64)%370-y)/63)
  case 7:return Math.max(0,1-Math.abs((220-y)-Math.abs(Math.sin(x/89+t*.4))*200)/95)
  case 8:return .5+.25*(Math.sin(x/37+t)+Math.cos(y/37-t))
  case 9:case 13:return .5+.5*Math.cos(x/61+y/90-t)
  case 10:return .5+.5*Math.cos(2*Math.atan2(y-145,x-375)+t)
  default:return 0
 }
}
function motionField(id){return motionControls.querySelector('#'+id)}
function animatePanel(){
 if(previewTab===6&&tab!==6)drawVisual(6,motionField,true)
 if(tab!==7&&keepMusic())drawVisual(7,musicField,true)
 if([6,7,10].includes(tab))drawVisual(tab,$,false)
}
function drawVisual(tab,$,background){
 if(![6,7,10].includes(tab)||!$('intensity')||document.hidden&&!keepMusic()&&previewTab!==6)return
 const now=performance.now(),time=now/1000
 let sample=0,send=(!previewTab||previewTab===tab)&&(tab===7||captureMode!=='audio')&&liveActive&&!livePending&&now>liveStart&&now-liveSent>=(tab===7&&!wireless?45:110)
 if((!previewTab||previewTab===tab)&&livePending&&now-liveAckTime>3000){if(captureMode==='audio')pauseMusic();else {if(captureMode==='screen')stopCapture();endStream()}notify('应答超时，已停止。');return}
 if(tab===7&&audioData){
  sample=Math.floor((playing?now-visualStart:pausedAt)*24000/512000)
  if(sample>=audioData.length/18){musicStarted=false;endStream();playing=false;pausedAt=sample=0;$('playViz').textContent='开始律动';send=false}
  $('vizTime').textContent=(sample*512/24000).toFixed(1)+' / '+(audioData.length*512/18/24000).toFixed(1)+' 秒'
 }
 if(tab===7)shapeSpectrum(now,sample,$)
 const intensity=$('intensity').value/100,base=$('tint')?rgbValue($('tint').value):[0,0,0]
 const scheme=+$('scheme')?.value||0,m=+$('motion')?.value||0,t=time*(+$('rate')?.value||1)
 const region=$('region')?.selectedIndex
 const averages=[]
 if(tab===10&&grid.length&&region){
  for(let z=0;z<region;z++){
   const cells=grid.filter((_,i)=>region===1||(i%18<9?0:1)===z)
   averages.push([0,1,2].map(j=>cells.reduce((s,c)=>s+c[j],0)/cells.length))
  }
 }
 let stream=''
 const heights=Array(25).fill(0)
 for(const {id,x:cx,y:row} of switches){
  const x=cx*37+59,y=row*37+40,col=tab===7?musicColumn.get(id):Math.min(17,Math.max(0,Math.round(cx/18.6*17)))
  let rgb=chooseColor(scheme,base,x,y,time),f=1
  if(tab===10){
   rgb=(region?averages[region===1||col<9?0:1]:grid[row*18+col])||[0,0,0]
  }else if(tab===7){
   const bar=$('bars').selectedIndex
   const classic=classicBars($)
   const [rank,count]=classic?barPosition.get(id):[5-row,6]
   const pos=bar===1?Math.floor(Math.abs(rank-(count-1)/2)):bar===2?count-1-rank:rank
   const rows=bar===1?Math.ceil(count/2):count
   f=classic?Number(pos<Math.round(columns[col]*rows)):Math.min(1,Math.max(0,columns[col]*rows-pos))
   if($('peakHold').checked&&peaks[col]>.05&&pos===Math.ceil(peaks[col]*rows)-1)f=Math.max(f,classic?.28:.68)
   heights[col]=Math.round(columns[col]*6)
   const bg=$('bgMode').selectedIndex
   if(bg&&f<1){
    const behind=chooseColor(bg-1,rgbValue($('bgColor').value),x,y,time)
    rgb=rgb.map((v,i)=>v*f+behind[i]*(1-f)*$('bgLevel').value/100);f=1
   }
  }else{
   if(m>=12)rgb=rgbValue(draft().paint[id]||'#000000')
   f=motionIntensity(m,x,y,t,id)
  }
  rgb=rgb.map(v=>Math.max(0,Math.min(255,Math.round(v*f*intensity))))
  const hex=rgb.map(v=>v.toString(16).padStart(2,'0')).join('')
  stream+=hex
  if(background||document.hidden)continue
  const k=$('k'+id);k.style.background='#'+hex;k.style.color=rgb[0]*.3+rgb[1]*.59+rgb[2]*.11>135?'#111':'white'
 }
 if(send){liveSent=liveAckTime=now;livePending=true;if(wireless&&tab===7){
   const radio=[Math.max(0,scheme-1),$('bgMode').selectedIndex,+$('bgLevel').value,...heights]
   native.postMessage('viz:frame:'+radio.map(n=>n.toString(16).padStart(2,'0')).join(''))
  }else native.postMessage('live:frame:'+stream)}
}
