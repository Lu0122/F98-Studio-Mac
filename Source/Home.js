icons[8]='M3 11l9-8 9 8v10h-6v-7H9v7H3z'
icons[9]='M2 12h5l3-8 4 16 3-8h5'
icons[10]='M3 4h18v13H3zM8 21h8m-4-4v4'
panels.push(
 ['设置你的键盘','按键、灯光和小屏都可以先在这里查看效果。','左上角显示 F98 的连接状态，点它可以检查 USB 控制和屏幕接口。','保存到 Mac 只修改本地草稿。内置灯效点选后会直接发给键盘。','在固定图案页试灯，停止试灯后恢复原效果。上传小屏动画会覆盖原动画。'],
 ['实时仪表','查看 Mac 的处理器、内存和时间。可将当前画面送到小屏编辑器。','面板每秒更新。内存估值包含活跃、压缩及有线内存。','键盘小屏只接收静态快照，不持续写入。需要走时可在键盘上切换至内置时钟。'],
 ['屏光联动','让按键颜色跟随显示器画面。点「开始联动」即可同步到 USB 键盘。','使用 macOS 的屏幕录制权限，在本机将主屏幕缩小为颜色网格。','不保存截图。停止联动或切换页面会结束采集和传输。'])
tabs.push('首页','实时仪表','屏光联动')
function homeUI(){
 const links=[[0,'改按键','单键、快捷键和宏'],[2,'调灯光','切换灯效和亮度'],[3,'画灯效','选择图案或自由绘制'],[4,'换动图','图库、编辑和上传']]
 return '<div class=shortcuts>'+links.map(([id,title,hint])=>'<button onclick="go('+id+')"><strong>'+icon(id,title)+'</strong><small>'+hint+'</small></button>').join('')+
 '</div><div class="row homeNotes"><small>本地草稿与设备独立保存。内置灯效在点选后自动应用。</small><button class=push onclick="capabilities()">功能对照</button><button onclick="go(5)">连接与设置</button></div>'
}
function mountHome(){
 for(const [id,n,x,y] of keys){
  const el=$('k'+id),hue=193+x*.2+y*.11
  el.style.setProperty('--glow','hsl('+hue+' 100% 65%)')
  el.onclick=()=>{layer=0;if(id!==175)key=id;else layer=1;go(0)}
  el.tabIndex=0
 }
 if(gallery.length)$('lcd').innerHTML='<img alt="打开小屏图库" src="'+gallery[0].url+'">'
}
function modal(title,body){
 const d=$('dialog')
 d.innerHTML='<div class=row><strong>'+title+'</strong><button class=push onclick="$(\'dialog\').close()">关闭</button></div>'+body
 if(!d.open)d.showModal()
}
function profileLabel(i){return data[i].label||'配置 '+(i+1)}
function refreshProfiles(){
 for(let i=0;i<3;i++)$('profile').options[i].textContent=profileLabel(i)
 $('profile').value=idx
}
function manageProfiles(){
 modal('管理配置','<p>按键、宏和配色分别保存在三套配置中。切换时不会自动写入硬件。</p><hr><div class=row><label>名称 <input id=profileName type=text maxlength=22></label><button onclick="renameProfile()">保存名称</button></div><div class="row copyTo">复制当前配置到 '+[0,1,2].filter(i=>i!==idx).map(i=>'<button onclick="duplicateProfile('+i+')">'+esc(profileLabel(i))+'</button>').join('')+'</div><hr><div class=row><button onclick="backup()">导出全部配置</button><button onclick="$(\'restore\').click()">导入配置</button><button onclick="resetProfile();$(\'dialog\').close()">重置当前草稿</button></div>')
 $('profileName').value=profileLabel(idx)
}
function renameProfile(){
 const label=$('profileName').value.trim()
 if(!label)return $('profileName').focus()
 p().label=label;save();refreshProfiles();$('dialog').close();notify('配置名称已更新。')
}
function duplicateProfile(i){
 if(!confirm('覆盖「'+profileLabel(i)+'」的本地草稿？'))return
 const label=profileLabel(i)
 data[i]={...structuredClone(p()),label};drafts[i]=null;save();refreshProfiles();$('dialog').close();notify('已复制到「'+label+'」。')
}
let cpu=-1,ram=-1
function meter(c,m){
 cpu=c;ram=m
 const canvas=$('dashboardScreen')
 if(!canvas)return
 const g=canvas.getContext('2d'),d=new Date(),pad=n=>String(n).padStart(2,'0')
 g.fillStyle='#09101e';g.fillRect(0,0,240,135)
 g.fillStyle='#f2f6ff';g.font='bold 31px Menlo,monospace'
 g.fillText([d.getHours(),d.getMinutes(),d.getSeconds()].map(pad).join(':'),12,37)
 g.fillStyle='#92a9d0';g.font='14px Menlo';g.fillText(pad(d.getMonth()+1)+'/'+pad(d.getDate()),182,35)
 ;[[c,'CPU','#60dfcc'],[m,'RAM','#ffa461']].forEach(([v,n,color],i)=>{
  const y=65+i*40
  g.fillStyle=color;g.font='bold 16px Menlo';g.fillText(n,13,y);g.fillText(v<0?'—':v+'%',186,y)
  for(let j=0;j<36;j++){g.fillStyle=j<Math.round(.36*v)?color:'#203044';g.fillRect(14+6*j,y+7,4,9)}
 })
 $('toDisplay').disabled=cpu<0||ram<0
}
function statsUI(){
 return '<section class="statsPane row"><canvas width=240 height=135 id=dashboardScreen></canvas><div><h2>本机状态</h2><p>'+(native?'每秒更新一次。发送到键盘的是当前静态画面，预览时不会反复写入。':'离线版只显示时间，打开 Mac 应用以查看系统负载。')+'</p><hr><div class=row><button onclick="saveStats()">导出 PNG</button><button class=primary id=toDisplay disabled onclick="toDisplay()">制作小屏快照</button></div></div></section>'
}
function statsTick(){
 if(tab!==9||document.hidden)return
 meter(cpu,ram);if(native)native.postMessage('stats')
}
setInterval(statsTick,1000)
function saveStats(){
 const url=$('dashboardScreen').toDataURL()
 if(native)return native.postMessage('png:'+url.split(',')[1])
 const a=document.createElement('a');a.href=url;a.download='F98.png';a.click()
}
function toDisplay(){
 const url=$('dashboardScreen').toDataURL()
 const f=new File([Uint8Array.from(atob(url.split(',')[1]),v=>v.charCodeAt(0))],'F98.png',{type:'image/png'})
 go(4);loadScreen(f,-1,'Mac 状态快照','contain')
}
function capabilities(){
 const rows=[
 ['设备','USB 有线、2.4G 接收器。蓝牙只能打字。'],
 ['按键','默认层与 Fn 层独立编排。硬件写入覆盖整层，保留原键位时请选择 Mac 方案。'],
 ['宏','支持键鼠动作、按住时长、延迟与循环。录制仅在本应用内进行。'],
 ['背光','20 个内置选项，固定图案、分区上色与实时试灯。'],
 ['小屏','动图预览、帧编辑、导入导出、USB 上传。仪表可生成静态快照。'],
 ['系统','按键响应、休眠、快捷键锁定与时钟。无法读取键盘上原有的完整配置。'],
 ['更新','官方 V3 安装包未提供更新地址和固件文件。不执行未知固件刷写。']]
 modal('功能对照 · F98Pro V3',rows.map(([a,b])=>'<div class=cap><b>'+a+'</b><div>'+b+'</div></div>').join(''))
}
function desktopState(tray,login,approval,error){
 if(!$('tray'))return
 $('tray').checked=!!tray;$('login').checked=!!login
 $('loginNote').textContent=error?'系统未接受登录项变更，请检查设置。':approval?'请在系统设置的登录项中允许 F98 Studio。':''
}
