// The selected file, displayed pixels, GIF export and USB upload share one frame buffer.
const gallery=/* bundled GIFs */
let busy=false,screenJob=0,screenPlay=0,screenLoading=false,screenExporting=false
let art=null,previousArt=null,redoAvailable=false,screenCategory='全部',galleryScroll=0
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function screenUI(){
 return `<div class=screenLayout>
  <section class=library>
   <div id=customArt hidden><h2>制作小屏动画</h2><p>导入自己的 GIF、PNG 或 JPG，或从空白画布开始。图片会转换为 240 × 135，动画上限为 141 帧。</p><hr><div class=row><button class=primary onclick="$('fileTFT').click()">选择文件</button><button onclick="blankScreen()">从空白开始</button></div></div>
   <div class=row><h2>内置动图</h2><small id=clipCount></small></div>
   <div id=categories>${['全部','萌趣','风景','科技','Codex'].map(k=>'<button data-group="'+k+'" onclick="filterClips(this.dataset.group)">'+k+'</button>').join('')}</div>
   <div id=gallery aria-label="内置 GIF 图库"></div>
  </section>
  <section class=viewer>
   <div class="row screenTitle"><h2 id=clipTitle>小屏预览</h2><small>240 × 135</small></div>
   <div class=bezel><canvas id=frame width=240 height=135 aria-label="键盘小屏预览"></canvas><div id=loadState hidden>正在处理…</div></div>
   <div class="row player"><button id=playClip onclick="playClip()" aria-label="播放">▶</button><input type=range id=scrub min=1 max=1 value=1 aria-label="选择帧" oninput="pauseClip();showFrame(+this.value-1)"><small id=number></small></div>
   <div class="row clipInfo"><small id=summary></small><button class=ghost id=undoClip onclick="swapArt()">撤销</button></div>
   <div class=clipOptions>
    <label>缩放方式<select id=fit onchange="refit()"><option value=contain>完整显示</option><option value=cover>居中裁剪</option></select></label>
    <label>每帧时长<select id=delay onchange="setDelay(this.value)"><option value=0>原始时长</option>
    ${[20,40,50,80,100,150,200].map(n=>'<option value='+n+'>'+n+' 毫秒</option>').join('')}<option value=custom disabled>自定义</option></select></label>
   </div>
   <details id=toolsTFT><summary>编辑画面与帧时间</summary>
    <div class=row><select id=brushMode aria-label="绘制工具"><option>画笔</option><option>橡皮擦</option><option>文字</option></select><input aria-label="画笔颜色" type=color id=ink value="#ffffff">
    <label>粗细 <input id=penWidth type=number min=1 max=40 value=3></label></div>
    <div class=row><input id=artText type=text placeholder="点画面添加文字" maxlength=50 oninput="$('brushMode').selectedIndex=2">
    <label>字号 <input id=artSize type=number min=8 max=96 value=24></label></div>
    <small>在预览上拖动画笔，或点击放置文字。橡皮擦涂黑。</small>
    <div class=row><label><input id=gridTFT type=checkbox onchange="$('frame').parentElement.classList.toggle('gridOn',this.checked)">显示栅格</label><button onclick="clearFrame()">清空当前帧</button><button onclick="originalFrame()">恢复原图</button></div>
    <div class=row><button onclick="changeFrame(1)">新增帧</button><button onclick="changeFrame(2)">复制帧</button><button onclick="changeFrame(-1)">删除帧</button></div>
    <div class=row><input id=frameMs aria-label="单帧毫秒数" type=number min=2 max=510 step=2 value=50>毫秒<button onclick="frameTime(false)">当前帧</button><button onclick="frameTime(true)">全部帧</button></div>
   </details>
   <div class="row screenButtons"><button id=exportGIF onclick="exportGIF()">导出 GIF</button>
   ${native?'<button class=primary id=sendTFT onclick="sendScreen()">上传到键盘</button>':''}</div>
   <small id=screenHint></small>
   <div id=screenProgress hidden><progress max=100 value=0></progress><small id=percent></small></div>
  </section></div>`
}
function screenConnection(){
 if(!$('screenHint'))return
 const wired=native&&!wireless&&canWritePaint()&&usbInfo.screen&&!usbTest?.screenError
 const locked=!art||screenLoading||busy||screenExporting
 if(native)$('sendTFT').disabled=!wired||locked
 $('screenHint').textContent=!native?'离线预览 · 在 Mac 应用中可上传。':
  !wired?'可以预览和导出。上传需要连接 F98 的 USB 数据线并选择有线模式。':'上传会覆盖小屏原动画。预览和导出不会修改键盘。'
 $('exportGIF').disabled=locked
 $('playClip').disabled=locked||art.data[0]<2
 $('scrub').disabled=locked||art.data[0]<2
 $('fit').disabled=locked||!art.file||art.preset>=0
 $('delay').disabled=locked||art.data[0]<2
 $('undoClip').disabled=locked||!previousArt
 $('toolsTFT').inert=locked
}
function mountScreen(){
 $('gallery').replaceChildren(...gallery.map((clip,i)=>{
  const button=document.createElement('button'),image=new Image()
  image.alt='';image.loading='lazy';image.decoding='async';image.src=clip.url
  button.append(image,clip.name);button.onclick=()=>chooseClip(i)
  return button
 }))
 filterClips(screenCategory)
 $('gallery').scrollTop=galleryScroll
 $('toolsTFT').ontoggle=()=>{if($('toolsTFT')?.open)pauseClip()}
 attachDrawing()
 if(!gallery.length){
  $('customArt').hidden=false
  $('clipCount').parentElement.hidden=$('categories').hidden=$('gallery').hidden=true
 }
 if(art)refreshScreen(true)
 else if(gallery.length)chooseClip(0)
 else screenConnection()
}
function filterClips(category){
 screenCategory=category
 let n=0
 Array.from($('gallery').children).forEach((el,i)=>{
  el.hidden=category!=='全部'&&gallery[i].group!==category
  if(!el.hidden)n++
 })
 $('gallery').scrollTop=0
 $('clipCount').textContent=n+' 款'
 for(const b of $('categories').children)b.setAttribute('aria-pressed',b.dataset.group===category)
}
function highlightClip(id){
 Array.from($('gallery').children).forEach((el,i)=>el.setAttribute('aria-pressed',id===i))
}
function leaveScreen(){
 if($('gallery'))galleryScroll=$('gallery').scrollTop
 screenJob++;screenLoading=false;pauseClip()
}
function chooseClip(i){
 const clip=gallery[i]
 const file=new File([Uint8Array.from(atob(clip.url.split(',')[1]),v=>v.charCodeAt(0))],clip.file,{type:'image/gif'})
 return loadScreen(file,i,clip.name,'contain')
}
function importScreen(input){
 const file=input.files[0];input.value=''
 if(file)loadScreen(file,-1,file.name,'contain')
}
async function loadScreen(file,preset,name,fit){
 if(busy||screenExporting)return
 const revision=++screenJob
 pauseClip();notify('');screenLoading=true;screenConnection();highlightClip(preset)
 $('loadState').hidden=false;$('clipTitle').textContent=name
 const img=new Image(),url=URL.createObjectURL(file)
 try{
  if(file.size>24000000)throw Error('请选择 24 MB 以内的文件。')
  img.src=url;await img.decode()
  if(revision!==screenJob)return
  const data=await TFT.encode(file,img,fit,0)
  if(revision!==screenJob)return
  redoAvailable=false
  if(art?.edited)previousArt=art
  else if(!previousArt?.edited)previousArt=null
  art={data,preset,name,file,fit,at:0,times:data.slice(1,data[0]+1),delay:'0',edited:false}
  $('toolsTFT').open=false
 }catch(e){
  if(revision===screenJob)notify(e.name==='EncodingError'?'无法读取图片，请重新选择 GIF、PNG 或 JPG。':e.message)
 }finally{
  URL.revokeObjectURL(url)
  if(revision===screenJob){
   screenLoading=false;$('loadState').hidden=true
   if(art)refreshScreen(true)
   else{highlightClip(-1);$('clipTitle').textContent='请选择图片';screenConnection()}
  }
 }
}
function refit(){
 if(art?.file)loadScreen(art.file,art.preset,art.name,$('fit').value)
}
function refreshScreen(autoplay=false){
 const {data,name,at,preset,edited,fit,delay}=art,n=data[0]
 highlightClip(preset)
 $('clipTitle').textContent=name;$('clipTitle').title=name
 $('fit').value=fit;$('delay').value=delay
 $('scrub').max=n
 const duration=data.subarray(1,n+1).reduce((sum,x)=>sum+x*2,0)
 $('summary').textContent=(n>1?n+' 帧 · '+(duration/1000).toFixed(2)+' 秒':'静态图片')+(edited?' · 已编辑':'')
 $('undoClip').textContent=redoAvailable?'重做':previousArt&&previousArt.file!==art.file?'恢复上次编辑':'撤销'
 showFrame(at);screenConnection()
 if(autoplay&&n>1&&!reducedMotion.matches&&!$('toolsTFT').open&&!document.hidden)playClip()
}
function rgbaFrame(data,i){
 const out=new Uint8ClampedArray(240*135*4)
 let k=256+i*64800
 for(let j=0;j<out.length;j+=4){
  const v=data[k++]|data[k++]<<8
  out[j]=(v>>11)*255/31;out[j+1]=((v>>5)&63)*255/63;out[j+2]=(v&31)*255/31;out[j+3]=255
 }
 return out
}
function showFrame(i){
 if(!art||!$('frame')||i<0||i>=art.data[0])return
 art.at=i
 $('frame').getContext('2d').putImageData(new ImageData(rgbaFrame(art.data,i),240,135),0,0)
 $('scrub').value=i+1;$('frameMs').value=art.data[i+1]*2
 $('number').textContent=i+1+' / '+art.data[0]
}
function pauseClip(){
 clearTimeout(screenPlay);screenPlay=0
 if($('playClip')){$('playClip').textContent='▶';$('playClip').setAttribute('aria-label','播放')}
}
function playClip(){
 if(screenPlay)return pauseClip()
 if(!art||art.data[0]<2||busy||screenLoading)return
 $('playClip').textContent='Ⅱ';$('playClip').setAttribute('aria-label','暂停')
 const next=()=>{
  if(tab!==4||document.hidden)return pauseClip()
  showFrame((art.at+1)%art.data[0])
  screenPlay=setTimeout(next,Math.max(16,art.data[art.at+1]*2))
 }
 screenPlay=setTimeout(next,Math.max(16,art.data[art.at+1]*2))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseClip()})
function snapshotArt(){
 pauseClip();redoAvailable=false;previousArt=art
 art={...art,data:art.data.slice(),times:art.times.slice(),edited:true}
}
function swapArt(){
 if(!previousArt)return
 pauseClip();redoAvailable=!redoAvailable;[art,previousArt]=[previousArt,art];refreshScreen()
}
function blankScreen(){
 if(busy||screenExporting)return
 screenJob++;screenLoading=false;$('loadState').hidden=true;pauseClip()
 redoAvailable=false;previousArt=art
 const data=new Uint8Array(65536);data[0]=1;data[1]=25
 art={name:'新建画布',preset:-1,file:null,data,at:0,times:new Uint8Array([25]),delay:'0',fit:'contain',edited:true}
 $('toolsTFT').open=true;refreshScreen()
}
function setDelay(ms){
 if(!art)return
 snapshotArt();art.delay=ms
 if(+ms)art.data.fill(+ms/2,1,1+art.data[0])
 else art.data.set(art.times,1)
 refreshScreen(true)
}
function frameTime(all){
 if(!art)return
 const ms=$('frameMs').valueAsNumber
 if(!Number.isInteger(ms)||ms<2||ms>510||ms%2)return notify('请输入 2 到 510 之间的偶数毫秒。')
 snapshotArt()
 if(all)art.data.fill(ms/2,1,1+art.data[0])
 else art.data[art.at+1]=ms/2
 art.delay='custom';refreshScreen()
}
function clearFrame(){
 if(!art||busy||screenLoading)return
 snapshotArt();art.data.fill(0,256+art.at*64800,256+(art.at+1)*64800);refreshScreen()
}
function originalFrame(){
 if(art?.file)loadScreen(art.file,art.preset,art.name,art.fit)
 else notify('新建画布没有原图，可使用撤销。')
}
function changeFrame(mode){
 if(!art)return
 const {data,at,times}=art,n=data[0]
 if(mode<0?n===1:n>=141)return notify('需要保留 1 至 141 帧。')
 const ids=Array.from({length:n},(_,i)=>i)
 if(mode<0)ids.splice(at,1);else ids.splice(at+1,0,mode===2?at:-1)
 const out=new Uint8Array(Math.ceil((256+ids.length*64800)/4096)*4096)
 out[0]=ids.length
 ids.forEach((i,j)=>{
  out[j+1]=i<0?25:data[i+1]
  if(i>=0)out.set(data.subarray(256+i*64800,256+(i+1)*64800),256+j*64800)
 })
 pauseClip();redoAvailable=false;previousArt=art
 art={...art,data:out,at:Math.min(ids.length-1,at+(mode>0)),times:Uint8Array.from(ids,i=>i<0?25:times[i]),edited:true,delay:'custom'}
 refreshScreen()
}
function attachDrawing(){
 $('artText').onkeydown=e=>{
  if(e.key!=='Enter'||e.isComposing||!art||!e.target.value)return
  e.preventDefault();snapshotArt()
  const canvas=$('frame'),ctx=canvas.getContext('2d')
  ctx.fillStyle=$('ink').value;ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.font='bold '+Math.max(8,Math.min(96,+$('artSize').value))+'px sans-serif'
  ctx.fillText(e.target.value,120,67.5,232);ctx.textAlign='start';sync()
 }
 const canvas=$('frame'),ctx=canvas.getContext('2d',{willReadFrequently:true})
 let drawing=false
 const xy=e=>{const r=canvas.getBoundingClientRect();return [240*(e.clientX-r.left)/r.width,135*(e.clientY-r.top)/r.height]}
 const sync=()=>{
  const p=ctx.getImageData(0,0,240,135).data
  let k=256+64800*art.at
  for(let i=0;i<p.length;i+=4){
   const value=(p[i]>>3)<<11|(p[i+1]>>2)<<5|(p[i+2]>>3)
   art.data[k++]=value&255;art.data[k++]=value>>8
  }
  drawing=false;refreshScreen()
 }
 canvas.onpointerdown=e=>{
  if(!art||!$('toolsTFT').open||busy||screenLoading||screenExporting||e.button!==0)return
  const mode=$('brushMode').selectedIndex,[x,y]=xy(e)
  if(mode===2&&!$('artText').value)return notify('请先输入文字，再点击画面。')
  snapshotArt();notify('')
  ctx.fillStyle=ctx.strokeStyle=mode===1?'black':$('ink').value
  if(mode===2){
   ctx.font='bold '+Math.max(8,Math.min(96,+$('artSize').value))+'px sans-serif'
   ctx.textBaseline='middle';ctx.fillText($('artText').value,x,y);sync();return
  }
  drawing=true;canvas.setPointerCapture(e.pointerId)
  ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=Math.max(1,Math.min(40,+$('penWidth').value))
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y);ctx.stroke()
 }
 canvas.onpointermove=e=>{if(drawing){ctx.lineTo(...xy(e));ctx.stroke()}}
 canvas.onpointerup=canvas.onpointercancel=()=>{if(drawing)sync()}
}
async function exportGIF(){
 if(!art||screenExporting||busy||screenLoading)return
 pauseClip();screenExporting=true;screenConnection()
 const selected=art
 try{
  const source=selected.data
  let bytes
  if(!selected.edited&&selected.preset>=0){
   // Preserve palette, timing and metadata when exporting an untouched preset.
   bytes=new Uint8Array(await selected.file.arrayBuffer())
  }else{
   const gif=TFT.GIFEncoder()
   for(let i=0;i<source[0];i++){
    const pixels=new Uint8Array(rgbaFrame(source,i).buffer),palette=TFT.quantize(pixels,256)
    gif.writeFrame(TFT.applyPalette(pixels,palette),240,135,{palette,delay:Math.max(10,Math.round(source[i+1]/5)*10),repeat:0})
    if(i%4===0){
     notify('正在导出 '+(i+1)+' / '+source[0]+' 帧')
     await new Promise(r=>setTimeout(r,0))
    }
   }
   gif.finish();bytes=gif.bytes()
  }
  notify('')
  if(native)native.postMessage('gif:'+TFT.binary(bytes))
  else{
   const link=document.createElement('a')
   link.download=selected.name.replace(/\.(gif|jpe?g|png)$/i,'')+'.gif'
   link.href=URL.createObjectURL(new Blob([bytes],{type:'image/gif'}))
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
  }
 }catch{notify('GIF 导出失败，请减少帧数后重试。')}
 finally{screenExporting=false;screenConnection()}
}
function transferProgress(k,n){
 if(!$('screenProgress'))return
 const pct=Math.round(k*100/n)
 $('screenProgress').hidden=false;$('screenProgress').querySelector('progress').value=pct
 $('percent').textContent='上传中 '+pct+'% · 请勿断开键盘'
}
function sendScreen(){
 if(!native||wireless||busy||!art||screenLoading||screenExporting||$('sendTFT').disabled)return
 cancelLight();stopPreview();releaseMusic();pauseClip();busy=true;screenConnection()
 document.querySelector('main').inert=true;document.querySelector('aside').inert=true;notify('')
 try{native.postMessage('tft:'+TFT.binary(art.data))}
 catch(e){finishScreen();notify(e.message)}
}
function finishScreen(){
 busy=false;document.querySelector('main').inert=false;document.querySelector('aside').inert=false
 if($('screenProgress'))$('screenProgress').hidden=true
 screenConnection()
}
