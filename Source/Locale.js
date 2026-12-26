// UI labels only. Never translate input values, filenames, profile names or rule data.
const localLabels=`
首页|Home
设置你的键盘|Set up your keyboard
按键与宏|Keys & macros
按键映射|Key mapping
按键宏|Macros
键盘灯光|Lighting
内置灯效|Built-in effects
固定图案|Light patterns
实时灯效|Live effects
音乐律动|Audio reactive
屏光联动|Screen sync
设备管理|Device
键盘小屏|LCD screen
实时仪表|Dashboard
连接与设置|Settings
使用帮助|Help
管理配置|Profiles
怎么用|Guide
USB 有线|USB cable
2.4G 接收器|2.4 GHz
F98Pro V3 已连接|Connected
未检测到接收器|No receiver
接收器已连接|Receiver connected
USB 未连接|USB disconnected
功能对照|Features
改按键|Map keys
调灯光|Lighting
画灯效|Patterns
换动图|LCD gallery
单键、快捷键和宏|Keys and shortcuts
切换灯效和亮度|Effects and brightness
选择图案或自由绘制|Presets and drawing
图库、编辑和上传|Choose a GIF or image
按键、灯光和小屏都可以先在这里查看效果。|Preview keys, lighting and animations.
本地草稿与设备独立保存。内置灯效在点选后自动应用。|Local profiles are separate. Built-in effects apply automatically by default.
连接详情|Connection
名称|Name
保存名称|Rename
导出全部配置|Export profiles
导入配置|Import profiles
重置当前草稿|Reset draft
普通层|Standard
Fn 组合层|Fn layer
恢复此键|Reset key
默认按键|Default
复制|Copy
粘贴|Paste
剪切|Cut
截图|Screenshot
切换窗口|Switch apps
搜索|Search
撤销|Undo
重做|Redo
全选|Select all
保存|Save
关闭窗口|Close window
锁屏|Lock
桌面|Desktop
播放 / 暂停|Play / Pause
禁用键|Disable
禁用此键|Disable key
改为|Assign to
保存映射|Save mapping
写入两层按键与宏|Write both layers & macros
仅在 Mac 应用单键|Apply simple keys on Mac
清除 Mac 映射|Clear Mac mapping
安装 Karabiner 规则|Install Karabiner rules
如何在 Mac 启用规则？|How to enable rules on Mac
先点键盘上要改的键，再选择它要变成的按键。|Select a physical key and choose its new function.
添加动作|Action
添加一步|Add step
按住|Hold
间隔|Gap
记录间隔|Record gaps
开始录制|Record
导出宏|Export
导入宏|Import
上方插入|Insert before
下方插入|Insert after
替换选中|Replace
前移|Earlier
后移|Later
删除一步|Remove
清空草稿|Clear
松开停止|While held
播放一次|Once
再按停止|Toggle
固定次数|Repeat
点按播放|Tap
循环|Loop
次|times
保存序列|Save macro
宏库|Library
载入|Load
存入宏库|Save to library
删除|Delete
尚无已命名的宏|No named macros
尚未添加按键|No steps yet
鼠标左键|Left click
鼠标右键|Right click
鼠标中键|Middle click
双击|Double-click
鼠标侧键 4|Mouse 4
鼠标侧键 5|Mouse 5
向上滚动|Scroll up
向下滚动|Scroll down
打开应用|Open app
打开网站|Open website
打开文件|Open file
输入文字|Type text
选择文件|Browse
停止播放|Stop
上一首|Previous track
下一首|Next track
静音|Mute
选择灯效|Choose an effect
自动写入已开启|Auto apply is on
自动写入|Auto apply
发送当前灯效|Apply effect
关闭|Off
常亮|Static
单点亮|Key on
单点灭|Key off
繁星点点|Stars
漫天飞舞|Rain
百花争艳|Bloom
呼吸|Breathe
光谱循环|Spectrum
彩泉涌动|Fountain
多彩纵横|Cross
随波逐流|Wave
峰回路转|Swirl
一触即发|Burst
一石二鸟|Beam
涟漪扩散|Ripple
川流不息|Flow
重峦叠嶂|Pulse
斜风细雨|Drizzle
来回穿梭|Shuttle
亮度|Brightness
速度|Speed
单色|Color
彩虹色|Rainbow
反向|Reverse
默认点选即写入 F98，拖动滑块时松手生效。关闭自动写入即可先预览。|Choose a mode or release a slider to apply the settings to F98.
图案库|Presets
叠加图案|Overlay
画笔|Brush
橡皮擦|Erase
直线|Line
矩形框|Outline
实心矩形|Box
图案换色|Recolor
填满|Fill
清空|Clear
移动|Move
分组上色|Group
方向键|Arrows
数字小键盘|Numpad
功能区|F-keys
数字行|Numbers
恢复上次保存|Restore saved pattern
保存到 Mac|Save on Mac
保存到键盘|Save to F98
导入配色|Import
导出配色|Export
键盘已同步|Synced to keyboard
正在连接键盘…|Connecting…
开始试灯|Start preview
停止试灯|Stop preview
开始联动|Start sync
停止联动|Stop sync
停止显示|Stop
爱心|Heart
闪电|Bolt
蝴蝶|Butterfly
小猫轮廓|Cat
猫爪|Paw
小怪兽|Alien
心电图|ECG
游戏按键|Game
加速|Boost
双翼|Wings
波浪|Waves
选一个图案，再用画笔点按键帽微调。未点亮的按键会熄灭。|Select a pattern. Click or drag to paint keys. Unlit keys turn off.
新建画布|New canvas
导入图片或 GIF|Import image or GIF
内置动图|GIF library
全部|All
萌趣|Cute
风景|Scenic
科技|Tech
缩放方式|Fit
完整显示|Contain
居中裁剪|Cover
每帧时长|Frame time
原始时长|Original
编辑画面与帧时间|Edit frames & timing
显示栅格|Grid
清空当前帧|Clear frame
恢复原图|Revert
文字|Text
粗细|Width
字号|Size
当前帧|This frame
全部帧|All frames
复制帧|Duplicate
新增帧|New
删除帧|Delete
导出 GIF|Export GIF
上传到键盘|Upload to F98
点击动图即可预览，也可以导入自己的 GIF、PNG 或 JPG。|Preview an animation or import a GIF, PNG or JPG.
上传会覆盖小屏原动画。预览和导出不会修改键盘。|Uploading replaces the current animation. Preview and export leave it unchanged.
效果|Effect
配色|Palette
来源|Source
本地音频|Local file
Mac 系统声音|System audio
振幅|Gain
暂停律动|Pause
继续律动|Resume
♫ 律动中|♫ Music active
进入本页自动分析系统声音，并同步到 F98。|Opening this page starts audio analysis and syncs the keyboard.
风格|Style
经典灯柱|Classic bars
柔和频谱|Smooth
低音增强|Bass boost
峰值停留|Peak hold
回落|Decay
自然|Natural
快速|Fast
缓慢|Slow
后台律动|Background mode
正在分析 18 段频谱|Analyzing 18 bands
背景|Background
显示|Display
背景亮度|Background level
开始律动|Start
开始分析声音|Analyze audio
开始取色|Sample screen
停止采集|Stop
预览中|Preview
取色方式|Sampling
按位置映射|Spatial
屏幕平均色|Average
左右分区|Left / right
横向流光|Wave
繁星点点|Stars
漫天飞舞|Snowfall
彩泉涌动|Fountain
多彩纵横|Crosswave
随波逐流|Drift
峰回路转|Spiral
图案呼吸和扫光使用当前固定图案。|These effects use the current light pattern.
关窗后灯效继续运行，可从菜单栏「F98 灯光」停止。|Lighting stays on when the window closes. Stop it from the F98 menu.
中心涟漪|Ripple
逐列扫描|Scan
动态呼吸|Breathe
静态恒亮|Static
关闭灯光|Off
图案呼吸|Pattern pulse
图案扫光|Pattern wave
本机状态|System status
制作小屏快照|Create snapshot
导出 PNG|Export PNG
USB 有线连接|USB connection
只读检测|Check USB
同步 Mac 时间|Sync clock
界面语言|Language
登录 Mac 时启动|Launch at login
关闭窗口时保留在菜单栏|Keep in menu bar after closing
按键响应|Key response
休眠时间|Sleep after
不休眠|Never
禁用 Win|Block Win
禁用 Alt + F4|Block Alt + F4
禁用 Alt + Tab|Block Alt + Tab
Fn 层切换|Toggle Fn
保存在 Mac|Save on Mac
写入键盘设置 · 实验|Apply to F98 · Beta
恢复与维护|Maintenance
检查连接|Check connection
小屏时间|Keyboard clock
让键盘显示和 Mac 一样的日期和时间。|Set the keyboard clock to match this Mac.
同步时间|Sync time
键盘已连接|Keyboard connected
F98 Pro V3 · USB 有线|F98 Pro V3 · USB
正在检测键盘…|Looking for your keyboard…
检查通过，按键、灯光和小屏接口正常。|Keyboard, lighting and LCD connections passed.
未检测到键盘|Keyboard not found
请插好 USB 数据线，并切换到有线模式。|Connect a USB data cable and choose wired mode.
插好接收器，再按一下键盘唤醒设备。|Plug in your receiver and press a key to wake the keyboard.
无法确认键盘|Keyboard not identified
部分功能不可用|Some features unavailable
请点「检查连接」，或展开「连接诊断」。|Check the connection again or expand Diagnostics.
请只连接一把 F98 Pro V3。|Connect only one F98 Pro V3.
正在检查，不会更改设置…|Checking without changing settings…
键盘设置|Keyboard
休眠时间、按键响应和快捷键锁定|Sleep, key response and shortcut locks
应用偏好|App preferences
语言、登录时启动和菜单栏|Language, launch at login and menu bar
登录 Mac 时自动打开|Launch at login
关闭窗口后保留在菜单栏|Stay in the menu bar when the window closes
连接诊断|Diagnostics
查看设备信息和最近的错误|Device details and recent errors
重置与更新|Reset and updates
重置配置、恢复键位或查看更新说明|Reset profiles, restore keys or check update options
重置本地配置|Reset local profile
只清空当前配置，键盘保持不变。|Clear only this Mac profile. Keyboard settings stay unchanged.
重置当前配置|Reset this profile
恢复键盘默认键位|Restore default keys
清除普通层和 Fn 层的改键，请先备份。|Clears both key layers. Make a backup first.
恢复默认键位|Restore keys
查看说明|Read guide
多久不按键后自动休眠。|How long to wait after the last keypress.
如果按一次却输入两次，可调高一档。|If one press registers twice, try a higher level.
防误触|Shortcut locks
勾选后禁用对应按键。|Disable the checked keys.
切换普通按键与 Fn 组合功能。|Switch between standard and Fn functions.
这里显示本地草稿。应用到键盘会一起更改以上设置。|Local draft. Applying it writes all of these settings together.
保存草稿|Save draft
应用到键盘 · 实验|Apply to F98 · Beta
最近设备异常|Recent errors
访问狼蛛官方下载页|AULA downloads
重置当前本地配置|Reset profile
恢复两层默认键位|Reset both key layers
恢复出厂和更新说明|Factory reset & updates
重新检测|Rescan
查看连接状态、同步键盘时间，或管理保存在 Mac 上的配置。|Check connectivity, sync the clock and manage settings.
把一串按键绑定到一个键，按一次就能依次执行。可写入键盘。|Bind a sequence to one key or save it in the macro library.
选择动态效果，调整速度与颜色。应用需要保持在这一页才能持续传输。|Choose an effect and adjust speed and color. Keep this page visible to stream.
使用本地音频或 Mac 系统音量控制灯光。|Use a local audio file or the system audio level as input.
查看 Mac 的处理器、内存和时间。可将当前画面送到小屏编辑器。|View CPU, memory and time. Send a snapshot to the LCD editor.
让按键颜色跟随显示器画面。仅在本页手动启用。|Map the main display to the keys. Start sampling manually on this page.
键盘设置 · USB|USB keyboard settings
键盘设置 · 2.4G|2.4 GHz settings
本地重置不会改变键盘。「恢复两层默认键位」会清除键位绑定，请先备份配置。|Resetting the profile only affects this Mac. Back up key bindings before resetting both layers.
上述值来自本地配置。响应过快可能连击，Fn 层切换会改变硬件组合键的触发方式。|These are local values. Short response times may cause double input. Fn toggle changes layer behavior.
只在此 Mac 上生效。|This Mac only.
每秒更新一次。发送到键盘的是当前静态画面，预览时不会反复写入。|Updates every second. Only a still snapshot can be sent to the LCD.
切换菜单继续显示，停止试灯后恢复原配色。|Preview continues across pages until stopped.
仅预览 · 未写入|Preview only
每帧时长|Frame duration
音量 +|Volume up
音量 −|Volume down
重新启动|Restart
睡眠|Sleep
关机|Shut down
注销|Log out
绿黄红|Green / yellow / red
彩虹|Rainbow
反向彩虹|Reversed
色谱|Spectrum
频谱循环|Cycle
左 Ctrl|Left Ctrl
右 Ctrl|Right Ctrl
左 Shift|Left Shift
右 Shift|Right Shift
左 Alt|Left Alt
右 Alt|Right Alt
左 Win|Left Win
右 Win|Right Win
正在处理…|Loading…
导出 PNG|Export PNG
导出 GIF|Export GIF
萌趣|Cute
从下向上|Rising
中心扩散|Centered
从上向下|Falling
无|None
白色|White
红色|Red
橙色|Orange
黄色|Yellow
绿色|Green
青色|Cyan
蓝色|Blue
紫色|Purple
图案呼吸|Pattern pulse
图案扫光|Pattern sweep
快捷键|Shortcuts
`
const enMap=new Map(localLabels.trim().split('\n').map(row=>row.split('|')))
const traditional=/* traditional letters */
let locale='zh'
const originalText=new WeakMap()
function translateNode(node){
 if(node.nodeType!==3||!node.parentElement||node.parentElement.closest('script,style,#profile,#macroList,#clipTitle,#language,#kb,#steps,.sequence'))return
 let raw=node.nodeValue,prior=originalText.get(node)
 if(prior&&prior.output===raw)raw=prior.raw
 if(!/[\u4e00-\u9fff]/.test(raw))return
 let translated=raw
 if(locale==='hk')translated=raw.replace(/[\u4e00-\u9fff]/g,c=>traditional[c]||c)
 if(locale==='en'){
  const text=raw.trim()
  const label=(node.parentElement.closest('dialog')&&text==='关闭')?'Close':enMap.get(text)
  if(label)translated=raw.replace(text,label)
  else translated=raw.replaceAll('键盘输入','Input').replaceAll('控制接口','Control').replaceAll('屏幕接口','LCD').replaceAll('已识别','Detected').replaceAll('未识别','Missing').replaceAll('分钟','min').replaceAll('毫秒','ms').replaceAll(' 档 ·',' ·').replaceAll('实验版','Beta')
 }
 originalText.set(node,{raw,output:translated})
 if(node.nodeValue!==translated)node.nodeValue=translated
}
function translateTree(node){
 if(node.nodeType===3)return translateNode(node)
 if(node.nodeType!==1)return
 const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
 while(walker.nextNode())translateNode(walker.currentNode)
}
function changeLanguage(value,persist=true){
 locale=value;document.documentElement.lang=value==='hk'?'zh-Hant':value
 if($('language'))$('language').value=value
 translateTree(document.body)
 if(persist&&native)native.postMessage('language:'+value)
}
const captions=new MutationObserver(records=>{
 if(locale==='zh')return
 for(const r of records){
  if(r.type==='characterData')translateNode(r.target)
  else for(const n of r.addedNodes)translateTree(n)
 }
})
captions.observe(document.body,{childList:true,subtree:true,characterData:true})
