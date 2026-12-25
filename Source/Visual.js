let captureMode='',captureOn=false,grid=[],levels=Array(18).fill(0)
const motions=['横向流光','中心涟漪','逐列扫描','动态呼吸','静态恒亮','繁星点点','漫天飞舞','彩泉涌动','多彩纵横','随波逐流','峰回路转','关闭灯光','图案呼吸','图案扫光']
const schemes=['单色','绿黄红','彩虹','反向彩虹','色谱','频谱循环','白色','红色','橙色','黄色','绿色','青色','蓝色','紫色']
const schemeColors=['#fafafa','#ff324b','#ff8b24','#ffe54a','#46de77','#36e9ef','#3472ff','#bb58ff']
const selectOptions=arr=>arr.map((x,i)=>'<option value='+i+'>'+x+'</option>').join('')
function liveUI(){
 const music=tab===7,screen=tab===10
 return `<section class=visual><div class=settings>${screen?
 '<label>取色方式 <select id=region><option>按位置映射</option><option>屏幕平均色</option><option>左右分区</option></select></label>':
 music?`<label>来源 <select id=source onchange="switchSource()"><option value=file>本地音频</option>${native?'<option value=audio>Mac 系统声音</option>':''}</select></label>
 <span id=fileRow><input type=file id=soundFile accept="audio/*" onchange="analyzeFile(this.files[0])"><button id=playViz onclick="toggleViz()">开始律动</button> <span id=vizTime></span></span>`:
 `<label>实时效果 <select id=motion>${selectOptions(motions)}</select></label><label>速度 <input id=rate type=range min=1 max=10 value=4></label>`}
 ${native&&(music||screen)?'<button class=primary id=captureBtn '+(screen?'':'hidden')+' onclick="toggleCapture()">开始'+(screen?'取色':'分析声音')+'</button>':''}</div>
 <div class=settings>${screen?'':`<label>配色 <select id=scheme>${selectOptions(schemes)}</select></label><input id=tint type=color aria-label="单色" value="#40bfff" oninput="$('scheme').value=0">`}
 <label>亮度 <input id=intensity type=range min=0 max=100 value=65></label>
 ${music?`<label>振幅 <input id=gain type=range min=1 max=40 value=15></label><label>显示 <select id=bars><option>从下向上</option><option>中心扩散</option><option>从上向下</option></select></label>`:''}</div>
 ${music?`<div class=settings><label>背景 <select id=bgMode><option>无</option>${selectOptions(schemes)}</select></label><input type=color id=bgColor aria-label="背景色" value="#342f80"><label>背景亮度 <input id=bgLevel type=range min=0 max=100 value=18></label></div>`:''}
 <div class=row>${native&&(!wireless||music)?'<button id=liveButton onclick="toggleLive()">在键盘上显示</button>':'<small>仅在 USB 有线模式下可传输。</small>'}<small id=streamStatus>预览中</small><small id=sourceStatus></small></div>
 <p>${screen?(native?'点「开始取色」后才会请求系统权限，仅读取主屏幕的区域颜色。':'请在 Mac 应用中启用屏光联动。'):music?'本地文件上限 40 MB、10 分钟。系统声音模式只取音量，不录麦克风。':'图案呼吸和扫光使用当前固定图案。'}切换页面或隐藏窗口会停止采集和显示。</p></section>`
}
function switchSource(){
 closeVisual()
 const file=$('source').value==='file'
 $('fileRow').hidden=!file;$('captureBtn').hidden=file
 $('soundFile').value='';$('vizTime').textContent='';$('playViz').textContent='开始律动'
}
function toggleCapture(){
 if(captureMode){stopCapture();endStream();return}
 captureMode=tab===7?'audio':'screen'
 $('sourceStatus').textContent='等待系统授权…'
 $('captureBtn').textContent='取消采集'
 native.postMessage('capture:'+captureMode)
}
function captureReady(){
 if(!captureMode)return
 captureOn=true;$('captureBtn').textContent='停止采集'
 $('sourceStatus').textContent=captureMode==='audio'?'正在分析系统音量':'正在本机取色'
}
function audioLevel(n){
 if(!captureMode||tab!==7)return
 levels.unshift(n/1000);levels.length=18
}
function screenColors(hex){
 if(!captureMode||tab!==10||hex.length!==648)return
 grid=hex.match(/.{6}/g).map(c=>rgbValue('#'+c))
}
function stopCapture(){
 if(captureMode&&native)native.postMessage('capture:stop')
 captureMode='';captureOn=false;grid=[];levels.fill(0)
 if($('sourceStatus'))$('sourceStatus').textContent=''
 if($('captureBtn'))$('captureBtn').textContent=tab===7?'开始分析声音':'开始取色'
}
function captureEnded(msg){stopCapture();endStream();notify(msg)}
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
function animatePanel(){
 if(![6,7,10].includes(tab)||!$('intensity')||document.hidden)return
 const now=performance.now(),time=now/1000
 let sample=0,send=liveActive&&!livePending&&now>liveStart&&now-liveSent>=110
 if(livePending&&now-liveAckTime>3000){endStream();notify('应答超时，已停止。');return}
 if(tab===7&&audioData){
  sample=Math.floor((playing?now-visualStart:pausedAt)/40)
  if(sample>=audioData.length){endStream();playing=false;pausedAt=sample=0;$('playViz').textContent='开始律动';send=false}
  $('vizTime').textContent=(sample/25).toFixed(1)+' / '+(audioData.length/25).toFixed(1)+' 秒'
 }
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
  const x=cx*37+59,y=row*37+40,col=Math.min(17,Math.max(0,Math.round(cx/18.6*17)))
  let rgb=chooseColor(scheme,base,x,y,time),f=1
  if(tab===10){
   rgb=(region?averages[region===1||col<9?0:1]:grid[row*18+col])||[0,0,0]
  }else if(tab===7){
   const offset=Math.round(Math.abs(col-8.5))
   const level=captureMode?levels[offset]:audioData?.[Math.max(0,sample-offset)]||0
   const pos=[(5-row)/6,Math.abs(row-2.5)/3,row/6][$('bars').selectedIndex]
   f=Math.min(1,Math.max(0,(level*+$('gain').value/10-pos)*6))
   if(f>.15)heights[col]=Math.max(heights[col],6-row)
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
  const k=$('k'+id);k.style.background='#'+hex;k.style.color=rgb[0]*.3+rgb[1]*.59+rgb[2]*.11>135?'#111':'white'
 }
 if(send){liveSent=liveAckTime=now;livePending=true;if(wireless&&tab===7){
   const radio=[Math.max(0,scheme-1),$('bgMode').selectedIndex,+$('bgLevel').value,...heights]
   native.postMessage('viz:frame:'+radio.map(n=>n.toString(16).padStart(2,'0')).join(''))
  }else native.postMessage('live:frame:'+stream)}
}
