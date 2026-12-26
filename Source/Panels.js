// Navigation is grouped by task. The original panel numbers are also used by the native bridge.
const icons=[
'M3 5h18v14H3z M6 9h1m3 0h1m3 0h1m3 0h.1 M6 12h1m3 0h1m3 0h1m3 0h.1 M8 15h8',
'M4 5h16v14H4z M10 9l5 3-5 3z',
'M8 16c0-3-3-3.8-3-8a7 7 0 0114 0c0 4.2-3 5-3 8z M9 20h6 M12 12V8',
'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
'M2 4h20v14H2z M7 21h10 M6 14l4-4 3 3 3-3 3 3 M15 7h.1',
'M4 7h4m4 0h8 M4 17h9m4 0h3 M12 7a2 2 0 11-4 0 2 2 0 014 0 M17 17a2 2 0 11-4 0 2 2 0 014 0',
'M13 2L4 14h7l-1 8L20 9h-8z',
'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4'
]
const glyph={
 help:'M22 12a10 10 0 11-20 0 10 10 0 0120 0 M9 9a3 3 0 116 0c0 2-3 2-3 5m0 3v.2',
 undo:'M9 5l-6 6 6 6 M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6 M21 11H10q-7 0-7 8',
 erase:'M3 14L14 3l7 7-10 10H8z M8 9l8 7 M11 20h10',
 up:'M12 16V3m-5 5 5-5 5 5 M4 15v5h16v-5',
 down:'M12 3v13m-5-5 5 5 5-5 M4 15v5h16v-5',
 save:'M4 3h13l4 4v14H4z M8 3v6h8V3 M8 21v-7h9v7',
 brush:'M4 20c6 0 7-2 7-5a3 3 0 00-6 0c0 3-2 4-2 4z M8 12L18 2l4 4L11 16',
 device:icons[0]
}
function icon(i,t=''){
 return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[i]||glyph[i])+'"/></svg>'+(t?'<span>'+t+'</span>':'')
}
const panels=[
 ['按键映射','先点键盘上要改的键，再选择它要变成的按键。','例如把 Caps 改成 Esc，点上方 Caps，在「改为」选择 Esc，再点「保存映射」。','普通单键点「应用单键到 Mac」即可使用。拔插或重启后可能要重新应用。','要按一下就复制，选择 C，勾选 ⌘ Command。可直接写入键盘，也可用 Karabiner 仅在 Mac 应用。'],
 ['按键宏','把一串按键绑定到一个键，按一次就能依次执行。可写入键盘。','先点上方的触发键，再点「开始录制」。例如依次按 A、B、C，按 Esc 结束。请勿输入密码。','也可逐步添加。按住时长表示每个键按下多久，循环次数表示整段重复几遍。录制不保留空闲时间。','点击「保存序列」后，选择「写入两层按键与宏」。切换触发键前请先保存。'],
 ['内置灯效','默认点选即写入 F98，拖动滑块时松手生效。关闭自动写入即可先预览。','选择「常亮」后可以调整颜色和亮度。取消「自动写入」即可仅预览。选择「关闭」可熄灭背光。','选择「呼吸」或「随波逐流」后可以调速度。关闭彩虹色后可自选颜色。','进入页面只预览，不读取或修改原设置。每次调整会发送整组背光参数，连选时只发送最后一次。'],
 ['固定图案','选图案或画键帽，USB 键盘自动试灯。保存到键盘后才会覆盖原配色。','点击下方图案即可预览。选颜色后点按或拖过键帽来上色，按右键可擦除。','「图案换色」会把所有亮键换成所选颜色。「填满」点亮全部按键，「清空」可从头绘制。','每套配置自动保留草稿。「保存到 Mac」保留一个可以随时恢复的版本。导出配置包含草稿和手动保存的图案。','USB 连接时，选图案或编辑按键会自动试灯。关闭窗口后继续显示，可从菜单栏「F98 灯光」停止。停止试灯后，原灯效会在几秒内恢复。点击「保存到键盘」会覆盖原配色，实测 USB 发送结束后仍能显示。'],
 ['键盘小屏','导入 GIF、PNG 或 JPG 即可预览，也可以新建画布。','在左侧挑选动图，右侧按键盘的 240 × 135 像素和 RGB565 色彩预览。导入文件上限 24 MB，最多 141 帧。','拖动进度条逐帧查看。打开「编辑画面」可以画图、加字、增减帧或调整单帧时长。编辑结果可导出为 GIF。','切换页面会保留当前内容，关闭程序前请先导出。USB 上传会替换键盘唯一动画，传输结束前请勿拔线。'],
 ['连接与设置','','时钟不准时点「同步时间」。换动图请去左侧「键盘小屏」。','打字连击或想调整休眠时间，打开「键盘设置」。修改登录启动和菜单栏行为，打开「应用偏好」。','连接异常时先点「检查连接」。检查不会修改键盘，详细结果在「连接诊断」。','备份和切换配置请用右上角的「管理配置」。'],
 ['实时灯效','关窗后灯效继续运行，可从菜单栏「F98 灯光」停止。','先选择流光、涟漪、扫描或呼吸，在上方观察速度和亮度。','正在显示固定图案或后台律动时，选择效果或调整参数才会切换到试灯。','点击「停止试灯」即可结束。键盘如停在最后一帧，可用旋钮切回内置灯效。'],
 ['音乐律动','进入本页自动分析系统声音，并同步到 F98。','首次使用请允许系统录音，之后进入本页自动律动。本地文件仅预览节奏，不播放音频。','调节颜色与亮度。打开后台律动后可最小化或关闭窗口，从菜单栏 F98 ♫ 可停止。需要系统音频权限。','有线支持逐键传输，2.4G 使用接收器的音量柱模式，配色可能有差异。未勾选后台律动时切换页面会停止。']
]
const tabs=panels.map(x=>x[0])
function go(i){
 if(busy||i===tab)return
 tab=i;switchP(idx);window.scrollTo(0,0)
 if(i===6&&!previewTab&&!keepMusic())autoPreview()
}
function navigation(){
 refreshProfiles()
 $('intro').hidden=tab===5
 document.querySelector('.workspace').classList.toggle('settingsView',tab===5)
 $('screenActions').hidden=tab!==4
 $('nav').innerHTML=[['',8],['按键与宏',0,1],['键盘灯光',2,3,6,7,10],['设备管理',4,9,5]].map(([group,...ids])=>
  (group?'<h3>'+group+'</h3>':'')+ids.map(i=>'<button onclick="go('+i+')" '+(i===tab?'aria-current="page"':'')+'>'+icon(i,tabs[i])+'</button>').join('')).join('')
 $('heading').textContent=tab===8?panels[8][0]:tabs[tab]
 $('intro').textContent=tab===2&&!native?'离线编辑器仅预览灯效。请使用 Mac 应用控制键盘。':panels[tab][1]
 $('guide').innerHTML='<ol>'+panels[tab].slice(2).map(x=>'<li>'+x+'</li>').join('')+'</ol>'
 $('guide').hidden=true;$('help').setAttribute('aria-expanded','false')
 $('foot').textContent=native?'F98 PRO V3   ·   v1.6.1 实验版':'离线编辑器 · 仅本地预览'
 $('kb').className=(tab===3?'pattern editable':tab<2?'editable':'')
}
function help(){
 $('guide').hidden=!$('guide').hidden
 $('help').setAttribute('aria-expanded',String(!$('guide').hidden))
}
function setup(){
 $('help').innerHTML=icon('help','怎么用')
 $('connection').onclick=()=>go(5)
}
function keysUI(){
 const seq=p()[slot()]||[],[to,mask]=seq[0]||[key,0]
 const options=[...new Set(Object.keys(lbl).concat(['73','74','75','77','78','231']).map(Number))].filter(validCode).filter(id=>!tab||id<307||id>=310&&id<=312)
 const selected=seq.map(desc).join(' → ')||'默认按键'
 return `<section class=keyEditor><div class=row><strong>${esc(name(key))}</strong><b>→</b><span class=sequence>${esc(selected)}</span>
 <select class=push aria-label="触发方式" onchange="layer=+this.value;switchP(idx)"><option value=0>普通层</option><option value=1 ${layer?'selected':''}>Fn 组合层</option></select>
 <button onclick="bind([])">恢复此键</button></div>
 ${tab?'<hr>':'<div class=quick>'+quickActions.map(([title,id,mask])=>'<button onclick="chooseKey('+id+','+mask+')">'+title+'</button>').join('')+'</div>'}
 <div class=row onchange="targetChanged()"><label>${tab?'添加动作':'改为'}　<select id=dest>${options.map(n=>'<option value='+n+(n===to?' selected':'')+'>'+esc(name(n))+'</option>').join('')}</select></label>
 ${mods.map((m,i)=>'<label><input type=checkbox id=m'+i+(mask>>i&1?' checked':'')+'>'+mNames[i]+' '+['Command','Option','Control','Shift'][i]+'</label>').join('')}
 ${tab?'<button onclick="addStep()">添加一步</button>':'<button class="primary push" onclick="saveKey()">保存映射</button>'}</div>
 <div class="row quick" id=targetRow hidden><input id=targetValue type=text maxlength=1500 aria-label="动作内容"><button id=pickTarget onclick="native.postMessage(\'target:\'+$(\'dest\').value)">选择文件</button></div><small id=keyHint></small>
 ${tab?macroUI():''}</section>
 <div class=row>${native?'<button class=primary onclick="sendBoard(\'keys\')">写入两层按键与宏</button>':''}
 ${native&&!tab?'<button onclick="direct()">仅在 Mac 应用单键</button><button onclick="clearKeys()">清除 Mac 映射</button>':''}
 <button onclick="install()">${native?'安装 Karabiner 规则':'导出 Karabiner 规则'}</button></div>
 <p>保存只更新本机配置。写入键盘会替换两层全部键位，支持硬件 Fn。打开应用、网页、文件、输入文字和电源操作需在 Mac 上启用 Karabiner。</p>
 <details class=details><summary>如何在 Mac 启用规则？</summary>
 <ol><li>安装 Karabiner-Elements 并按其提示授权。若已直接改键，请先清除 Mac 映射。</li>
 <li>${native?'保存后点击「安装 Karabiner 规则」。':'将导出的 JSON 放到 ~/.config/karabiner/assets/complex_modifications/ 。'}</li>
 <li>在 Complex Modifications → Add predefined rule 启用对应编号的 F98 Studio 规则。更新规则前请移除旧版。</li></ol>
 <p>Mac 规则以右 Ctrl 代替硬件 Fn。规则文件包含文字和目标地址，请勿填入敏感内容。请勿与板载改键同时使用。</p></details>`
}
// Only user edits queue a write. Rendering a tab or discovering a device never does.
const modes='关闭 常亮 单点亮 单点灭 繁星点点 漫天飞舞 百花争艳 呼吸 光谱循环 彩泉涌动 多彩纵横 随波逐流 峰回路转 一触即发 一石二鸟 涟漪扩散 川流不息 重峦叠嶂 斜风细雨 来回穿梭'.split(' ')
let lightTimer,lightRevision=0,lightNext=0,lightPort=0,lightLast='',lightValues=null
function lightUI(){
 return `<section><div class="row lightHead"><h3>选择灯效</h3><span id=lightStatus role=status class=push></span>${native?'<label><input id=autoLight type=checkbox checked onchange="switchAuto()">自动写入</label><button id=syncLight hidden onclick="queueLight(0,true)">发送当前灯效</button>':''}</div>
 <div id=fx role=group aria-label="灯效">${modes.map((name,i)=>'<button onclick="selectEffect('+i+')">'+name+'</button>').join('')}</div>
 <div class=settings>
 <label>亮度 <input id=bright type=range min=0 max=5 value=5><output id=brightText></output></label>
 <label>速度 <input id=speed type=range min=0 max=5 value=4><output id=speedText></output></label>
 <label>单色 <input type=color id=hue value="#ff8030"></label>
 <label><input type=checkbox id=rain checked>彩虹色</label>
 <label><input type=checkbox id=dir>反向</label></div>
 <p id=fxHint></p></section>`
}
function lightTarget(){
 if(!native)return 0
 if(wireless)return outputSize===32?locationID:0
 return canWritePaint()?usbInfo.port:0
}
function cancelLight(){
 clearTimeout(lightTimer);lightRevision++
}
function lightStatus(msg,style=''){
 if(!$('lightStatus'))return
 if(style==='error')trackIssue(msg)
 $('lightStatus').textContent=msg
 $('lightStatus').className='push '+style
}
function lightConnection(){
 if(!$('lightStatus'))return
 const port=lightTarget()
 if(lightPort!==port){cancelLight();lightLast='';lightPort=port}
 if(!native)lightStatus('离线预览')
 else if(!port)lightStatus('未连接可用的 F98 · 仅预览','warn')
 else if(!autoLight)lightStatus('仅预览 · 未写入')
 else if(!$('lightStatus').textContent||$('lightStatus').classList.contains('warn'))lightStatus('自动写入已开启')
}
function initLight(){
 if(native){$('autoLight').checked=autoLight;$('syncLight').hidden=autoLight}
 const v=lightValues||p().backlight||[11,5,4,'#ff8030',false,true]
 $('fx').dataset.mode=v[0];$('bright').value=v[1];$('speed').value=v[2]
 $('hue').value=v[3];$('dir').checked=v[4];$('rain').checked=v[5]
 for(const id of ['bright','speed','hue','rain','dir']){
  const input=$(id)
  input.oninput=()=>{
   if(id==='hue')$('rain').checked=false
   updateLight()
   // Wait for release on sliders, including a long pause mid-drag.
   if(input.type==='range'){cancelLight();return}
   if(input.type==='color')queueLight(650)
  }
  input.onchange=()=>{
   if(id==='hue')$('rain').checked=false
   updateLight();queueLight(id==='hue'?650:380)
  }
 }
 updateLight();animateLight();lightConnection()
}
function selectEffect(mode){
 $('fx').dataset.mode=mode;updateLight();queueLight(320)
}
let autoLight=true
function switchAuto(){
 autoLight=$('autoLight').checked;$('syncLight').hidden=autoLight
 cancelLight();lightStatus(autoLight?'自动写入已开启':'仅预览 · 未写入')
}
function queueLight(delay,force=false){
 cancelLight();p().backlight=lightValues.slice();save()
 if(!autoLight&&!force){lightStatus('仅预览 · 未写入');return}
 const rev=lightRevision,port=lightTarget()
 if(!port){lightConnection();return}
 const [mode,b,s,c,d,r]=lightValues
 const value=[mode,b,s,c.slice(1),+d,+r].join(',')
 const packet=(wireless?'rf':'usb')+':'+port+':'+value
 if(!force&&packet===lightLast){lightStatus('已发送 · '+modes[mode],'ok');return}
 lightStatus('准备写入 · '+modes[mode])
 lightTimer=setTimeout(()=>{
  if(busy||rev!==lightRevision||port!==lightTarget()||document.hidden)return
  lightLast='';lightNext=Date.now()+1200
  lightStatus('正在写入 · '+modes[mode])
  stopPreview();releaseMusic()
  native.postMessage('backlight:'+rev+':'+packet)
 },Math.max(delay,lightNext-Date.now()))
}
function lightDone(rev,status){
 if(rev!==lightRevision)return
 if(tab!==2){if(status)notify('内置灯效未写入，请检查 F98 连接。');return}
 const name=modes[lightValues[0]]
 if(status===0){
  const [mode,b,s,c,d,r]=lightValues
  lightLast=(wireless?'rf':'usb')+':'+lightPort+':'+[mode,b,s,c.slice(1),+d,+r].join(',')
  lightStatus('已发送 · '+name,'ok')
 }else{
  lightLast=''
  lightStatus(status===1?'连接已变更，未写入':'发送失败，请检查 F98 连接','error')
 }
}
function updateLight(){
 const off=+$('fx').dataset.mode===0,still=+$('fx').dataset.mode===1
 $('brightText').textContent=$('bright').value+' / 5'
 $('speedText').textContent=$('speed').value+' / 5'
 for(const id of ['bright','speed','rain','hue','dir'])$(id).disabled=off||still&&['speed','rain','dir'].includes(id)
 if(still)$('rain').checked=false
 const mode=+$('fx').dataset.mode
 Array.from($('fx').children).forEach((btn,i)=>btn.setAttribute('aria-pressed',i===mode))
 lightValues=[mode,+$('bright').value,+$('speed').value,$('hue').value,!still&&$('dir').checked,$('rain').checked]
 $('fxHint').textContent=off?'关闭主背光，侧灯和小屏不受此设置控制。':still?'点颜色方块选择常亮颜色。想给每个键设置不同颜色，请到「固定图案」。':'选取单色会自动关闭彩虹色。部分灯效由键盘自行决定颜色或方向。'
}
function animateLight(){
 if(tab!==2||!$('fx'))return
 const f=+$('fx').dataset.mode,t=Date.now()/1600*+$('speed').value,sign=lightValues[4]?1:-1
 for(const [id,n,x,y] of keys){
  const e=$('k'+id),phase=t*sign
  const color=$('rain').checked?'hsl('+((x*.45+phase*60)%360)+' 90% 62%)':$('hue').value
  const motion=f===1?1:f===7?.5+.5*Math.cos(t):f===4?(Math.sin(t+x*y)>.5?1:.15):.6+.4*Math.sin((f===5?y:x)/65+phase)
  const pct=f?Math.round(+$('bright').value*motion*20):0
  e.style.background='color-mix(in srgb,'+color+' '+pct*.46+'%,#1b1c23)'
  e.style.color='color-mix(in srgb,'+color+' '+pct+'%,#b4b6bf)'
  e.style.borderColor='color-mix(in srgb,'+color+' '+pct*.76+'%,#393b43)'
 }
}
Object.assign(glyph,{
 clock:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M12 6v6l4 2',
 app:'M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2M3 9h18M7 6.5h.1m3 0h.1',
 reset:'M3 4v6h6M3 10a9 9 0 119 11 9 9 0 01-8-5',
 chevron:'M9 6l6 6-6 6',
 check:'M5 12l4 4 10-10'
})
function settingGroup(id,symbol,title,hint,controls){
 return `<details class=settingGroup id="${id}" name="preferences" ontoggle="if(this.open)this.scrollIntoView({block:'nearest'})">
 <summary><span class=settingIcon>${icon(symbol)}</span><span class=settingText><strong>${title}</strong><small>${hint}</small></span>${icon('chevron')}</summary>
 <div class=settingControls>${controls}</div></details>`
}
function settingsUI(){
 const connection=native?`<section class="settingsBlock essentials">
  <div class=settingLine id=connectionSummary>
   <span class=settingIcon>${icon('device')}</span>
   <span class=settingText role=status><strong id=connectionTitle>正在检测键盘…</strong><small id=connectionHint></small></span>
   <button id=checkConnection onclick="checkConnection()">检查连接</button>
  </div>
  ${wireless?'':`<div class=settingLine>
   <span class=settingIcon>${icon('clock')}</span>
   <span class=settingText><strong>小屏时间</strong><small>让键盘显示和 Mac 一样的日期和时间。</small></span>
   <button id=syncClock disabled onclick="cancelLight();stopPreview();releaseMusic();native.postMessage('usb:clock')">同步时间</button>
  </div>`}
 </section>`:'<p class=offlineHint>离线编辑器只能保存草稿，连接键盘请使用 Mac 应用。</p>'
 const app=`<label class=optionLine>界面语言<select id=language onchange="changeLanguage(this.value)"><option value=zh>简体中文</option><option value=hk>繁體中文</option><option value=en>English</option></select></label>
 ${native?`<label class=optionLine><span>登录 Mac 时自动打开</span><input id=login type=checkbox role=switch onchange="native.postMessage('desktop:login'+(+this.checked))"></label>
 <label class=optionLine><span>关闭窗口后保留在菜单栏</span><input id=tray type=checkbox role=switch onchange="native.postMessage('desktop:tray'+(+this.checked))"></label><small id=loginNote></small>`:''}`
 const diagnostics=`<div id=usbDetails></div><div class=row><button onclick="showIssues()">最近设备异常</button><button onclick="capabilities()">功能对照</button></div>`
 const maintenance=`<div class=optionLine><span class=settingText><strong>重置本地配置</strong><small>只清空当前配置，键盘保持不变。</small></span><button onclick="resetProfile()">重置当前配置</button></div>
 ${native?`<div class=optionLine><span class=settingText><strong>恢复键盘默认键位</strong><small>清除普通层和 Fn 层的改键，请先备份。</small></span><button class=dangerAction onclick="sendBoard('defaults')">恢复默认键位</button></div>`:''}
 <div class=optionLine><span>恢复出厂和更新说明</span><button onclick="showMaintenance()">查看说明</button></div>`
 return `<div id=settingsPage>${connection}
 <section class=settingsBlock>
 ${settingGroup('keyboardSettings',5,'键盘设置','休眠时间、按键响应和快捷键锁定',systemOptions())}
 ${settingGroup('appSettings','app','应用偏好',native?'语言、登录时启动和菜单栏':'界面语言',app)}
 ${native?settingGroup('connectionDetails',9,'连接诊断','查看设备信息和最近的错误',diagnostics):''}
 ${settingGroup('resetSettings','reset','重置与更新','重置配置、恢复键位或查看更新说明',maintenance)}
 </section></div>`
}
function checkConnection(){
 if(!native||!$('checkConnection'))return
 if(keepMusic()){$('connectionHint').textContent='请先暂停后台律动，再检查连接。';return}
 cancelLight();stopPreview()
 $('connectionHint').textContent='正在检查，不会更改设置…'
 native.postMessage(wireless?'rf:check':'usb:check')
}
function settingsStatus(ok){
 if(!$('connectionSummary'))return
 const s=usbInfo,t=usbTest
 let title='正在检测键盘…',hint=''
 if(wireless){
  title=ok?'接收器已连接':'未检测到接收器'
  hint=ok?'F98 Pro V3 · 2.4G':'插好接收器，再按一下键盘唤醒设备。'
  $('usbDetails').textContent=ok?'F98Pro V3 Dongle · 端口 '+locationID+' · 输出 '+outputSize+' 字节':'未检测到接收器'
 }else{
  if(s){
   if(ok){title='键盘已连接';hint=t?'检查通过，按键、灯光和小屏接口正常。':'F98 Pro V3 · USB 有线'}
   else if(!s.scanned||s.ambiguous){title='无法确认键盘';hint=s.ambiguous?'请只连接一把 F98 Pro V3。':'请点「检查连接」，或展开「连接诊断」。'}
   else if(!s.present){title='未检测到键盘';hint='请插好 USB 数据线，并切换到有线模式。'}
   else{title='部分功能不可用';hint='请点「检查连接」，或展开「连接诊断」。'}
  }
  $('syncClock').disabled=!canWritePaint()||!s?.present||!!s.ambiguous
 }
 $('connectionTitle').textContent=title
 $('connectionHint').textContent=hint
 $('connectionSummary').classList.toggle('connected',!!ok)
}
function showIssues(){
 modal('最近设备异常','<p>只保留本次运行中最近的八条提示，退出后自动清空。</p><div id=diagnosticLog></div>')
 $('diagnosticLog').textContent=recentIssues.join('\n')||'本次运行未记录到设备异常。'
}
function showMaintenance(){
 modal('恢复出厂和更新说明','<p>F98Pro V3 的恢复默认组合键是 Fn + Esc。请按随附说明书操作，恢复可能清空键盘上的自定义内容。请先导出本机配置，并备份小屏动画原文件。本工具无法读取已有板载数据。恢复默认需要在键盘上手动完成。</p><p>此型号的官方 V3 安装包没有提供固件镜像、更新地址或可核实的版本查询接口。USB 设备版本不能替代固件版本。请仅使用与 F98Pro V3 完全匹配的官方升级工具。</p><hr><div class=row><button onclick="native?.postMessage(&quot;official&quot;)" '+(!native?'disabled':'')+'>访问狼蛛官方下载页</button><small>本机为非官方 Mac 工具，不会运行 Windows 安装器。</small></div>')
}
function resetProfile(){
 if(!confirm('重置当前配置的按键、宏和图案？已启用的规则保持不变。'))return
 cancelLight();stopPreview();data[idx]={};lightValues=null;drafts[idx]=null;save();switchP(idx);notify('已重置当前本地配置。')
}
