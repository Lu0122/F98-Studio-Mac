// Hardware profile encoder. Slot positions come from F98Pro V3 rgb-keyboard.xml.
const keyIndices=/* hardware indices */
const consumer={300:0xe9,301:0xea,302:0xe2,303:0xcd,304:0xb5,305:0xb6,306:0xb7,
 330:0x194,331:0x192,332:0x18a,333:0x183,334:0x223,335:0x227,336:0x226,337:0x224,338:0x225,339:0x22a,340:0x221}
const mouseActions={310:1,311:2,312:4,313:3,314:8,315:16}
const extraNames={306:'停止播放',307:'禁用此键',310:'鼠标左键',311:'鼠标右键',312:'鼠标中键',313:'双击',314:'鼠标侧键 4',315:'鼠标侧键 5',316:'向上滚动',317:'向下滚动',320:'打开应用',321:'打开网站',322:'打开文件',323:'输入文字',330:'我的电脑',331:'计算器',332:'邮箱',333:'媒体中心',334:'浏览器主页',335:'网页刷新',336:'停止加载',337:'网页后退',338:'网页前进',339:'添加收藏',340:'网页搜索',350:'注销',351:'睡眠',352:'关机',353:'重新启动'}
Object.assign(lbl,extraNames)
media.push('stop')
const quickActions=[['复制',6,1],['粘贴',25,1],['剪切',27,1],['截图',33,9],['切换窗口',43,1],['搜索',44,1],['撤销',29,1],['全选',4,1],['保存',22,1],['关闭窗口',26,1],['锁屏',20,5],['桌面',68,0],['播放 / 暂停',303,0],['禁用键',307,0]]
function chooseKey(code,mask=0){
 $('dest').value=code;mods.forEach((_,i)=>$('m'+i).checked=!!(mask&(1<<i)));targetChanged()
}
const isHost=code=>code>=320&&code<=323||code>=350
function validTarget(code,value){
 if(typeof value!=='string'||!value||value.length>1500||value.includes('\0'))return false
 if(code===321){try{return ['http:','https:'].includes(new URL(value).protocol)}catch{return false}}
 if(code===323)return true
 if(!value.startsWith('/')||value.includes('/../')||/[\r\n]/.test(value))return false
 if(code===320)return /^\/(Applications|System\/Applications|Users)\/.+\.app$/i.test(value)
 return /^\/(Users|Volumes)\/.+\.(pdf|png|jpe?g|gif|webp|txt|md|rtf|pages|numbers|key|docx|xlsx|pptx)$/i.test(value)
}
function targetChanged(){
 const id=+$('dest').value
 if(!$('targetRow'))return
 const special=id>=307
 for(let i=0;i<4;i++){const el=$('m'+i);el.disabled=special;if(special)el.checked=false}
 $('targetRow').hidden=!(id>=320&&id<=323)
 $('targetValue').placeholder=({320:'/Applications/应用名称.app',321:'https://…',322:'文档的绝对路径',323:'要输入的文字'})[id]||''
 $('pickTarget').hidden=!native||![320,322].includes(id)
 $('keyHint').textContent='将设为 '+desc(combo())+(isHost(id)?' · 仅 Karabiner 规则':'')
}
function saveKey(){
 const [id,mask]=combo()
 let value=$('targetValue').value
 if(id>=320&&id<=323){
  if(!validTarget(id,value))return notify('请填写有效的目标。网址仅接受 http 或 https，文件请选择常用文档。')
  bind([[id,0,0,0,value]])
 }else bind([[id,mask]])
}
function shellQuote(value){return "'"+value.replaceAll("'","'\\''")+"'"}
function hostRule(id,value){
 if(id>=350){
  const event=['log out','sleep','shut down','restart'][id-350]
  const source='if button returned of (display dialog "确认'+extraNames[id]+'？" buttons {"取消","继续"} default button "取消") is "继续" then tell application "System Events" to '+event
  return {shell_command:'/usr/bin/osascript -e '+shellQuote(source)}
 }
 if(!validTarget(id,value))throw Error('目标无效。')
 if(id===323)return {shell_command:'/usr/bin/osascript -e '+shellQuote('on run argv')+' -e '+shellQuote('tell application "System Events" to keystroke (item 1 of argv)')+' -e '+shellQuote('end run')+' -- '+shellQuote(value)}
 return {shell_command:'/usr/bin/open '+shellQuote(value)}
}
function hidMask(mask){return (mask&1)*8+(mask&2)*2+((mask&4)>>2)+((mask&8)>>2)}
function hardwareAction([code,mask]){
 if(code===307)return [5,3,0,0]
 if(code in mouseActions)return [1,1,mouseActions[code],0]
 if(code===316||code===317)return [1,3,code===316?1:255,0]
 if(code in consumer){
  if(mask)throw Error('板载多媒体键不能附加修饰键。')
  return [3,consumer[code]&255,consumer[code]>>8,0]
 }
 if(code in codes)return code>=224?[2,hidMask(mask)|(1<<(code-224)),0,0]:[2,hidMask(mask),code,0]
 throw Error('此配置含电脑端动作，请使用 Karabiner。')
}
function macroRecords(seq){
 const events=[]
 function wait(ms){if(ms)events.push([ms&255,ms>>8,0,0x50])}
 const emit=(key,flag)=>events.push([0,0,key,flag])
 for(const [code,mask,hold,gap] of seq){
  const mouse=Object.hasOwn(mouseActions,code)
  if(!(code in codes)&&(!mouse||code===313||code>312))throw Error('板载宏支持普通键和鼠标左、中、右键。请把其他功能分配给单独按键。')
  const mods=[227,226,224,225].filter((_,i)=>mask&(1<<i))
  for(const m of mods){emit(m,0xb0);wait(10)}
  emit(mouse?mouseActions[code]:code,mouse?0x90:0xb0);wait(hold||10)
  emit(mouse?mouseActions[code]:code,mouse?0x10:0x30)
  for(const m of mods.reverse()){wait(10);emit(m,0x30)}
  wait(gap??10)
 }
 return events
}
function macroPayload(list){
 const bytes=new Uint8Array(3584);bytes.fill(255,0,400)
 let offset=400
 list.forEach((seq,i)=>{
  const events=macroRecords(seq)
  if(i>=100||offset+8+events.length*4>3100)throw Error('宏已超出键盘容量，请减少宏数量或动作。')
  bytes.set([offset&255,offset>>8,0,0],4*i)
  bytes[offset]=events.length&255;bytes[offset+1]=events.length>>8;offset+=8
  for(const ev of events){bytes.set(ev,offset);offset+=4}
 })
 const size=(Math.ceil(offset/64)+1)*64
 bytes.set([170,85],size-2)
 return {bytes:bytes.slice(0,size),used:offset}
}
function boardPlan(profile){
 const normal=new Uint8Array(576),fn=new Uint8Array(576),macros=[]
 for(const [n,seq] of Object.entries(profile)){
  if(!validSlot(n))continue
  const index=keyIndices[keys.findIndex(k=>k[0]===n%1000)]
  const count=profile.cycles?.[n]||1,mode=profile.play?.[n]??(count>1?3:1)
  let entry
  if(seq.length>1||seq[0][2]||seq[0][3]||profile.play?.[n]!=null||count>1){
   entry=[6,macros.length,mode,count]
   macros.push(seq)
  }else entry=hardwareAction(seq[0])
  ;(+n>=1000?fn:normal).set(entry,index*4)
 }
 for(const bytes of [normal,fn])bytes.set([170,85],574)
 return {normal,fn,macros:macros.length?macroPayload(macros):null}
}
function sendBoard(kind){
 if(!native||busy)return
 const port=lightTarget()
 if(!port)return notify('请先连接唯一的 F98 并在连接与设置中检测。')
 try{
  let payload
  if(kind==='keys'){
   if(!Object.keys(p()).some(validSlot))return notify('还没有按键设置，请先保存映射或宏。')
   const plan=boardPlan(p())
   payload=[TFT.binary(plan.normal),TFT.binary(plan.fn),plan.macros?.used||0,plan.macros?TFT.binary(plan.macros.bytes):''].join(':')
  }else if(kind==='system'){
   const option=systemForm()
   p().system=option;save();payload=option.join(',')
  }else if(kind==='colors')payload=matrixText(draft().paint)
  else if(kind==='defaults')payload='reset'
  else return
  cancelLight();stopPreview();releaseMusic();native.postMessage('board:'+(wireless?'rf':'usb')+':'+port+':'+kind+':'+payload)
 }catch(e){notify(e.message)}
}
function systemForm(){return ['winLock','f4Lock','tabLock','fnToggle'].map(x=>+$(x).checked).concat([+$('sleepTime').value,+$('responseLevel').value])}
function validSystem(v){return Array.isArray(v)&&v.length===6&&v.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=[1,1,1,1,3,4][i])}
function systemOptions(){
 const state=p().system||[0,0,0,0,2,2]
 const list=(arr,i)=>arr.map((label,j)=>'<option value='+j+(state[i]===j?' selected':'')+'>'+label+'</option>').join('')
 const ms=wireless?['5–6','7–9','10–12','15–17','19–21']:['2–3','5–6','8–9','13–14','17–18']
 return `<label class=optionLine><span class=settingText><strong>休眠时间</strong><small>多久不按键后自动休眠。</small></span>
 <select id=sleepTime>${list(['不休眠','1 分钟','5 分钟','30 分钟'],4)}</select></label>
 <label class=optionLine><span class=settingText><strong>按键响应</strong><small>如果按一次却输入两次，可调高一档。</small></span>
 <select id=responseLevel>${list(ms.map((v,i)=>i+1+' 档 · '+v+' ms'),5)}</select></label>
 <div class=optionLine><span class=settingText><strong>防误触</strong><small>勾选后禁用对应按键。</small></span>
 <div class=row>${['Win','Alt + F4','Alt + Tab'].map((name,i)=>'<label><input id='+['winLock','f4Lock','tabLock'][i]+' type=checkbox '+(state[i]?'checked':'')+'>'+name+'</label>').join('')}</div></div>
 <label class=optionLine><span class=settingText><strong>Fn 层切换</strong><small>切换普通按键与 Fn 组合功能。</small></span><input id=fnToggle type=checkbox role=switch ${state[3]?'checked':''}></label>
 <div class="row settingsSave"><small>${native?'这里显示本地草稿。应用到键盘会一起更改以上设置。':'只在当前浏览器保存。'}</small>
 <button onclick="p().system=systemForm();save();notify('已保存在当前本地配置。')">保存草稿</button>
 ${native?`<button id=applyDevice class=primary onclick="sendBoard('system')">应用到键盘 · 实验</button>`:''}</div>`
}
