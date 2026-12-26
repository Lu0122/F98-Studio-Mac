// Local files are decoded at 24 kHz. Match the native 48 kHz bin width.
const edges=[35,70,106,155,215,295,400,540,720,960,1280,1700,2250,3000,4000,5400,7200,9600,12000]
function spectrumAnalyzer(){
 const N=1024,real=new Float32Array(N),imag=new Float32Array(N)
 const window=new Float32Array(N),cos=new Float32Array(N),sin=new Float32Array(N),rev=new Uint16Array(N)
 for(let i=0;i<N;i++){
  cos[i]=Math.cos(2*Math.PI*i/N);sin[i]=-Math.sin(2*Math.PI*i/N)
  window[i]=(1-cos[i])*.5
  rev[i]=(rev[i>>1]>>1)|((i&1)<<9)
 }
 const bins=edges.map(hz=>Math.ceil(hz*N/24000))
 return (channels,start,out)=>{
  imag.fill(0)
  for(let i=0;i<N;i++){
   let x=channels[0][start+i]||0
   if(channels.length>1)x=(x+(channels[1][start+i]||0))*.5
   real[rev[i]]=x*window[i]
  }
  for(let half=1;half<N;half*=2){
   const stride=N/(2*half)
   for(let j=0;j<N;j+=2*half)for(let i=j,k=0;i<j+half;i++,k+=stride){
    const b=i+half,r=cos[k]*real[b]-sin[k]*imag[b],v=sin[k]*real[b]+cos[k]*imag[b]
    real[b]=real[i]-r;imag[b]=imag[i]-v;real[i]+=r;imag[i]+=v
   }
  }
  for(let col=0;col<18;col++){
   let p=0
   for(let i=bins[col];i<bins[col+1];i++)p=Math.max(p,real[i]**2+imag[i]**2)
   out[col]=Math.max(0,Math.min(1,(10*Math.log10(p/65536+1e-12)+67)/57))
  }
 }
}
const columns=new Float32Array(18),peaks=new Float32Array(18),holdUntil=new Float64Array(18)
// Use switch matrix columns, not the geometric centers of staggered keys.
const musicColumn=new Map([[41,0],[58,1],[59,2],[60,3],[61,4],[62,5],[63,6],[64,7],[65,8],[66,9],[67,10],[68,11],[69,12],[76,13],[53,0],[30,1],[31,2],[32,3],[33,4],[34,5],[35,6],[36,7],[37,8],[38,9],[39,10],[45,11],[46,12],[42,13],[83,14],[84,15],[85,16],[86,17],[43,0],[20,1],[26,2],[8,3],[21,4],[23,5],[28,6],[24,7],[12,8],[18,9],[19,10],[47,11],[48,12],[49,13],[95,14],[96,15],[97,16],[87,17],[57,0],[4,1],[22,2],[7,3],[9,4],[10,5],[11,6],[13,7],[14,8],[15,9],[51,10],[52,11],[40,13],[92,14],[93,15],[94,16],[225,0],[29,2],[27,3],[6,4],[25,5],[5,6],[17,7],[16,8],[54,9],[55,10],[56,11],[229,12],[82,13],[89,14],[90,15],[91,16],[88,17],[224,0],[227,1],[226,2],[44,6],[230,9],[175,10],[228,11],[80,12],[81,13],[79,14],[98,15],[99,16]])
// Compress gaps under the space bar and double-height numpad keys.
const barPosition=new Map()
for(let column=0;column<18;column++){
 const stack=switches.filter(key=>musicColumn.get(key.id)===column).sort((a,b)=>b.y-a.y)
 stack.forEach(({id},rank)=>barPosition.set(id,[rank,stack.length]))
}
let lastBands=0,lastTick=0
// Subtract the shared energy floor and retain individual transients.
// Levels are logarithmic. A difference of 0.1 corresponds to about 5.7 dB.
function barTargets(input,gain,boost){
 const sorted=Array.from(input).sort((a,b)=>a-b)
 const floor=Math.max(.13,sorted[8]-.06,sorted[15]-.25)
 const span=Math.max(.34,sorted[17]-floor+.035)
 return input.map((v,i)=>{
  const local=(input[Math.max(0,i-1)]+input[Math.min(17,i+1)])*.5
  const strength=Math.max(0,v-floor+.20*(v-local))
  return Math.min(1,Math.pow(strength/span,1.28)*Math.pow(gain,.75)*(boost&&i<4?1.10:1))
 })
}
function clearSpectrum(){
 levels.fill(0);columns.fill(0);peaks.fill(0);holdUntil.fill(0);lastBands=lastTick=0
}
function audioBands(values,quiet=false){
 if(captureMode!=='audio'||values.length!==18)return
 if(captureOn&&tab===7){
  const status=quiet?'未检测到声音，请播放音乐或检查「仅系统录音」权限。':'正在分析 18 段频谱'
  if($('sourceStatus').textContent!==status)$('sourceStatus').textContent=status
 }
 lastBands=performance.now()
 for(let i=0;i<18;i++)levels[i]=values[i]/1000
 if(document.hidden&&keepMusic())animatePanel()
}
function shapeSpectrum(now,sample,$){
 const dt=Math.min(100,now-lastTick||33);lastTick=now
 const classic=classicBars($)
 const gain=+$('gain').value/15,boost=$('bass').checked,decay=dt/+$('fall').value
 const values=Array.from({length:18},(_,i)=>captureMode==='audio'?(now-lastBands<180?levels[i]:0):audioData?.[sample*18+i]||0)
 const targets=classic?barTargets(values,gain,boost):values.map((v,i)=>Math.min(1,v*gain*(boost&&i<4?1.28:1)))
 const step=decay*(classic?2.35:1)
 for(let i=0;i<18;i++){
  columns[i]=Math.max(targets[i],columns[i]-step)
  if(columns[i]>=peaks[i]){peaks[i]=columns[i];holdUntil[i]=now+(classic?65:150)}
  else if(now>holdUntil[i])peaks[i]=Math.max(columns[i],peaks[i]-step*.8)
 }
}
function keepMusic(){return captureMode==='audio'&&captureOn&&!!musicField('backgroundMusic')?.checked}
let backgroundRequested=false
function syncBackground(){
 const next=keepMusic()
 if(!native||next===backgroundRequested)return
 backgroundRequested=next
 native.postMessage(next?'music:bg':'music:fg')
}
function menuStopMusic(){
 if(captureMode==='audio'){pauseMusic();notify('已停止音乐律动和声音采集。')}
}

// Keep the audio controls while another tab is visible, without reusing its DOM.
let musicPanel=null,musicPaused=false,musicOptions={scheme:'2'},musicStarted=false
function classicBars($){return $('rhythmStyle').selectedIndex===0}
function changeRhythm(){
 clearSpectrum()
 $('bgMode').selectedIndex=0
 $('bars').selectedIndex=0
 $('gain').value=15
 $('fall').value=360
 $('bass').checked=true
 $('peakHold').checked=!classicBars($)
}
const musicIds=['rhythmStyle','scheme','tint','intensity','gain','bars','bgMode','bgColor','bgLevel','bass','peakHold','fall','backgroundMusic']
function musicField(id){return musicPanel?.querySelector('#'+id)}
function restoreMusic(value){
 try{
  const data=JSON.parse(value)
  if(data&&typeof data==='object')musicOptions={scheme:'2',...data}
 }catch{}
}
function rememberMusic(){
 for(const id of musicIds){
  const field=musicField(id)
  musicOptions[id]=field.type==='checkbox'?field.checked:field.tagName==='SELECT'?field.selectedIndex:field.value
 }
 const value=JSON.stringify(musicOptions)
 if(native)native.postMessage('music:save:'+value)
 else try{localStorage.setItem('f98music',value)}catch{}
}
function mountMusic(){
 musicPanel=$('body').querySelector('.visual')
 if(!native)try{restoreMusic(localStorage.getItem('f98music'))}catch{}
 for(const id of musicIds){
  const field=musicField(id),v=musicOptions[id]
  if(v==null)continue
  if(field.type==='checkbox')field.checked=v===true
  else if(field.tagName==='SELECT'){
   if(Number.isInteger(+v)&&+v>=0&&+v<field.options.length)field.selectedIndex=+v
  }else field.value=v
 }
 if(musicOptions.rhythmStyle==null)changeRhythm()
 musicPanel.addEventListener('change',rememberMusic)
 if(native){
  $('source').value='audio';$('fileRow').hidden=true;$('captureBtn').hidden=false
  if(!musicPaused&&!window.studioChecking)toggleCapture()
  else musicButton()
 }
}
function musicButton(){
 if(tab===7&&$('captureBtn'))$('captureBtn').textContent=captureMode==='audio'?'暂停律动':'继续律动'
 if($('musicBadge'))$('musicBadge').hidden=!keepMusic()||tab===7
}
function autoMusic(){
 if(!native||musicStarted||livePending||liveActive||musicPaused||window.studioChecking)return
 if(!(captureMode==='audio'&&captureOn||tab===7&&playing&&audioData))return
 if(!lightTarget()){
  if(tab===7)$('streamStatus').textContent='仅预览 · 等待 F98 连接'
  return
 }
 musicStarted=true
 livePending=true;liveAckTime=performance.now()
 if(tab===7)$('streamStatus').textContent='正在连接键盘…'
 beginStream(wireless?'viz:start':'live:music')
}
function pauseMusic(){
 musicPaused=true;closeVisual();musicButton()
 if(tab===7)$('streamStatus').textContent='已暂停'
}
function releaseMusic(){
 if(captureMode==='audio'){closeVisual();musicButton()}
}
