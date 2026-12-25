// Read-only self-test. Only open vendor interfaces. Never send configuration commands.
#include <signal.h>
static bool diagnostics;
static void timeoutCheck(int sig){
 const char msg[]="WebKit or device scan timed out\n";
 write(1,msg,sizeof msg-1);_exit(20);
}
static int checkResult;
static void checkBridge(const char*s){
 if(!strcmp(s,"desktop:get")||!strcmp(s,"stats"))return;
 if(!strcmp(s,"load")){
  js("(async()=>{try{window.studioChecking=true;let ok=keys.length===95&&document.querySelectorAll('#kb button').length===95&&typeof TFT.encode==='function';"
     "tab=4;render();if(document.querySelectorAll('#gallery button').length!==gallery.length||typeof TFT.GIFEncoder!=='function')ok=false;"
     "for(let i=0;i<gallery.length;i++){await chooseClip(i);if(!art||art.preset!==i||art.data[0]<2||art.data.length!==Math.ceil((256+64800*art.data[0])/4096)*4096)ok=false}"
     "for(let i=0;i<tabs.length;i++){tab=i;render();if(!$('body').childElementCount)ok=false}"
     "tab=3;render();if(document.querySelectorAll('#nav button').length!==tabs.length||patterns.length!==12)ok=false;"
     "for(let i=0;i<patterns.length;i++){let paint=makePattern(i);editPaint(paint);"
     "if(!validProfile({paint})||matrixText(paint).length!==570||document.querySelectorAll('#kb .lit').length!==Object.keys(paint).length)ok=false}"
     "historyPaint(false);if(!samePaint(draft().paint,makePattern(patterns.length-2)))ok=false;"
     "historyPaint(true);if(!samePaint(draft().paint,makePattern(patterns.length-1)))ok=false;"
     "tab=5;render();"
     "const mock={scanned:1,present:1,keyboard:1,control:1,screen:1,tested:1,length:64,controlError:0,screenError:0};"
     "for(const change of [{},{present:0},{ambiguous:1},{screen:0},{length:0},{controlError:1},{screenError:1},{}]){"
     "wiredStatus({...mock,...change});if($('connection').classList.contains('ready')!==(Object.keys(change).length===0))ok=false}"
     "usbInfo=usbTest=null;showConnection();native.postMessage(ok&&$('usbDetails')?'ui-ready':'ui-error')}catch(e){native.postMessage('ui-error:'+e.message)}})()");
  return;
 }
 if(!strcmp(s,"status-ready")){puts("连接状态已显示");exit(checkResult);}
 if(strcmp(s,"ui-ready")){printf("界面检测失败 %.130s\n",s);exit(21);}
 puts("界面正常 · AppKit / WebKit · 95 个键位 · 11 个页面 · 12 个固定图案 · 小屏编辑器");
 WiredStatus w=inspectWired(true);
 if(!w.scanned){puts("无法访问 IOKit");exit(22);}
 if(w.ambiguous)puts("USB 端口不唯一或无效");
 else if(!w.present)puts("未检测到 USB 有线键盘");
 else{
  printf("AULA-F98Pro V3 · USB 0C45:800A · 键盘输入 %s\n",w.keyboard?"已识别":"未识别");
  if(w.control)printf("控制 FF13:0001 · 读取 %ld 字节 · 状态 0x%08x\n",w.length,(unsigned)w.controlError);
  else puts("未匹配 FF13 控制接口");
  if(w.screen)printf("屏幕 FF68:0061 · 输入 64 / 输出 4096 字节 · 打开状态 0x%08x\n",(unsigned)w.screenError);
  else puts("未匹配 FF68 屏幕接口");
 }
 Receiver x={0};
 if(receiver(&x)){
  printf("F98Pro V3 Dongle · 2.4G · 输出 %ld 字节\n",x.width);
  releaseReceiver(&x);
 }else puts("未检测到 2.4G 接收器（有线模式无需接收器）");
 if(!w.present)checkResult=25;
 else if(!w.keyboard||!w.control||!w.screen)checkResult=26;
 else if(w.controlError||w.length!=64||w.screenError)checkResult=27;
 showWired(w);
 const char *validate="try{const ok=$('connection').classList.contains('ready')&&$('usbDetails').textContent.includes('已读取 64 字节')&&$('usbDetails').textContent.includes('4096');"
  "native.postMessage(usbInfo&&usbInfo.tested&&ok===%s?'status-ready':'ui-error')}catch(e){native.postMessage('ui-error')}";
 char script[512];snprintf(script,sizeof script,validate,checkResult?"false":"true");
 js(script);
}
