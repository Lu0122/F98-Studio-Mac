// F98 Studio. Darwin arm64. System AppKit/WebKit loaded at launch.
#include <dlfcn.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#include <stdbool.h>
#include <unistd.h>
#include <spawn.h>
#include <sys/wait.h>
#include <errno.h>
#include <sys/stat.h>
typedef void *Obj;
typedef struct {double x,y,w,h;} Rect;
typedef struct {double w,h;} Size;
static Obj (*cls)(const char*),(*sel)(const char*),(*sub)(Obj,const char*,size_t);
static void (*reg)(Obj);
static bool (*add)(Obj,Obj,void*,const char*);
static void *send;
static Obj view,window,delegate;
#define M(t,...) ((t(*)(Obj,Obj,##__VA_ARGS__))send)
#define get(a,b) M(Obj)(a,sel(b))
#define call(a,b,c) M(Obj,Obj)(a,sel(b),c)
#define set(a,b,c) M(void,Obj)(a,sel(b),c)
#define num(a,b,c) M(void,long)(a,sel(b),c)
#define str(s) M(Obj,const char*)(cls("NSString"),sel("stringWithUTF8String:"),s)
#define txt(s) M(const char*)(s,sel("UTF8String"))
#define newObj(s) get(cls(s),"new")
static void js(const char*script){M(void,Obj,Obj)(view,sel("evaluateJavaScript:completionHandler:"),str(script),NULL);}
extern void officialPage(void);
extern void musicBackground(bool),lightingBackground(bool);
extern void desktopCapture(const char*),chooseTarget(int);
extern bool studioLock(void),trayClose(void);
extern void desktopInit(Obj),desktopStats(void),desktopSettings(const char*);
void desktopEmit(const char *script){js(script);}
static long alert(Obj msg,const char*button){
 Obj a=newObj("NSAlert");set(a,"setMessageText:",msg);call(a,"addButtonWithTitle:",str("取消"));call(a,"addButtonWithTitle:",str(button));
 return M(long)(a,sel("runModal"))==1001;
}
typedef struct {void*isa; int flags,res;void(*invoke)(void*,Obj); } Block;
static void choose(Obj self,Obj cmd,Obj w,Obj params,Obj frame,Block*b){
 Obj panel=get(cls("NSOpenPanel"),"openPanel");long ok=M(long)(panel,sel("runModal"));
 b->invoke(b,ok==1?get(panel,"URLs"):NULL);
}
static void confirm(Obj self,Obj cmd,Obj w,Obj msg,Obj frame,Block*b){
 bool ok=alert(msg,"确定");((void(*)(void*,bool))b->invoke)(b,ok);
}
static bool quit(Obj self,Obj cmd,Obj app){return true;}
static int hid(const char *pairs,long port,bool wifi){
 char payload[16000]="{\"UserKeyMapping\":[";
 int count=0;
 while(*pairs){
  unsigned a,b;int used=0;
  if(sscanf(pairs,"%u:%u;%n",&a,&b,&used)!=2||used<=0||++count>95)return -1;
  if(a<4||b<4||a>231||b>231||(a>103&&a<224)||(b>103&&b<224))return -1;
  pairs+=used;
  size_t n=strlen(payload);
  snprintf(payload+n,sizeof(payload)-n,"%s{\"HIDKeyboardModifierMappingSrc\":%llu,\"HIDKeyboardModifierMappingDst\":%llu}",count>1?",":"",0x700000000ULL+a,0x700000000ULL+b);
 }
 strcat(payload,"]}");
 char filter[180];
 snprintf(filter,sizeof filter,"{\"VendorID\":%d,\"ProductID\":%d,\"LocationID\":%ld,\"Product\":\"%s\"}",
          wifi?1452:3141,wifi?591:32778,port,wifi?"F98Pro V3 Dongle":"AULA-F98Pro V3");
 char *args[]={"/usr/bin/hidutil","property","--matching",filter,"--set",payload,NULL};
 char *env[]={"PATH=/usr/bin:/bin",NULL};
 pid_t pid;int status=0;
 if(posix_spawn(&pid,args[0],NULL,NULL,args,env)!=0)return -1;
 while(waitpid(pid,&status,0)<0){if(errno!=EINTR)return -1;}
 return WIFEXITED(status)?WEXITSTATUS(status):-1;
}
#include "Device.h"
#include "Screen.h"
#include "Radio.h"
#include "Backlight.h"
static bool decodeBlock(const char *encoded,Byte *bytes,long size){
 if(!encoded||size<=0||size>3584||strlen(encoded)>4800)return false;
 Obj data=M(Obj,Obj,long)(get(cls("NSData"),"alloc"),sel("initWithBase64EncodedString:options:"),str(encoded),0);
 if(!data)return false;
 bool ok=M(long)(data,sel("length"))==size;
 if(ok)memcpy(bytes,M(const Byte*)(data,sel("bytes")),size);
 M(void)(data,sel("release"));return ok;
}
#include "Board.h"
#include "Diagnostics.h"
#include "Live.h"
static void message(Obj self,Obj cmd,Obj controller,Obj message){
 Obj frame=get(message,"frameInfo");
 if(!M(bool)(frame,sel("isMainFrame")))return;
 Obj body=get(message,"body");
 if(!M(bool,Obj)(body,sel("isKindOfClass:"),cls("NSString")))return;
 const char*s=txt(body);if(!s||sending)return;
 if(!strcmp(s,"usb:status")||!strcmp(s,"usb:check")){
  if(!liveDev&&!diagnostics)showWired(inspectWired(!strcmp(s,"usb:check")));
  return;
 }
 if(diagnostics){checkBridge(s);return;}
 if(!strncmp(s,"music:save:",11)){
  if(strlen(s)<1024)M(void,Obj,Obj)(get(cls("NSUserDefaults"),"standardUserDefaults"),sel("setObject:forKey:"),str(s+11),str("musicOptions"));
  return;
 }
 if(!strcmp(s,"music:bg")||!strcmp(s,"music:fg")){musicBackground(s[6]=='b');return;}
 if(!strcmp(s,"official")){officialPage();return;}
 if(!strncmp(s,"capture:",8)){desktopCapture(s+8);return;}
 if(!strncmp(s,"target:",7)){chooseTarget(atoi(s+7));return;}
 if(!strcmp(s,"stats")){desktopStats();return;}
 if(!strncmp(s,"desktop:",8)){desktopSettings(s+8);return;}
 if(!strncmp(s,"viz:start:",10)||!strncmp(s,"live:start:",11)||!strncmp(s,"live:music:",11)||!strncmp(s,"live:color:",11)){
  beginLighting(s);
  lightingBackground(liveDev&&!strncmp(s,"live:start:",11));
  return;
 }
 if(!strncmp(s,"viz:frame:",10)){sendRadioViz(s+10);return;}
 if(!strcmp(s,"live:stop")){stopLive();lightingBackground(false);return;}
 if(!strncmp(s,"live:frame:",11)){liveFrame(s+11);if(!liveDev)lightingBackground(false);return;}
 if(liveDev&&(!strncmp(s,"board:",6)||!strncmp(s,"backlight:",10)||!strncmp(s,"usb:",4)||!strncmp(s,"tft:",4))){stopLive();lightingBackground(false);streamReply("liveEnded('已停止传输。')");}
 if(!strncmp(s,"board:",6)){boardWrite(s+6);return;}
 if(!strncmp(s,"backlight:",10)){backlight(s+10);return;}
 if(!strncmp(s,"gif:",4)||!strncmp(s,"png:",4)){
  bool png=s[0]=='p';
  if(strlen(s)>32000000){js("notify('文件过大，未导出。')");return;}
  Obj raw=M(Obj,Obj,long)(get(cls("NSData"),"alloc"),sel("initWithBase64EncodedString:options:"),str(s+4),0);
  if(!raw||M(long)(raw,sel("length"))<10||memcmp(M(const char*)(raw,sel("bytes")),png?"\x89PNG":"GIF8",4)){if(raw)M(void)(raw,sel("release"));js("notify('GIF 数据异常。')");return;}
  Obj panel=get(cls("NSSavePanel"),"savePanel");set(panel,"setNameFieldStringValue:",str(png?"F98-status.png":"F98.gif"));
  if(M(long)(panel,sel("runModal"))==1){
   bool ok=M(bool,Obj,bool)(raw,sel("writeToURL:atomically:"),get(panel,"URL"),true);
   js(ok?"notify('文件已导出。')":"notify('无法写入文件。')");
  }else js("notify('已取消导出。')");
  M(void)(raw,sel("release"));return;
 }
 if(!strncmp(s,"tft:",4)){
  if(strlen(s)>12300000){js("notify('文件超限。')");return;}
  sending=true;screenUpload(s+4);sending=false;js("finishScreen()");return;
 }
 if(strlen(s)>16000010){return;}
 Obj prefs=get(cls("NSUserDefaults"),"standardUserDefaults");
 if(!strncmp(s,"language:",9)){
 if(!strcmp(s+9,"zh")||!strcmp(s+9,"en")||!strcmp(s+9,"hk"))M(void,Obj,Obj)(prefs,sel("setObject:forKey:"),str(s+9),str("language"));
 }else if(!strcmp(s,"load")){
 Obj music=call(prefs,"stringForKey:",str("musicOptions"));
 if(music){
  Obj bytes=M(Obj,long)(music,sel("dataUsingEncoding:"),4);
  Obj encoded=M(Obj,long)(bytes,sel("base64EncodedStringWithOptions:"),0);
  char script[1800];snprintf(script,sizeof script,"restoreMusic(atob('%s'))",txt(encoded));js(script);
 }
 Obj language=call(prefs,"stringForKey:",str("language"));
 if(language&&txt(language)){
  if(!strcmp(txt(language),"hk"))js("changeLanguage('hk',false)");
  if(!strcmp(txt(language),"en"))js("changeLanguage('en',false)");
 }
 Obj d=call(prefs,"stringForKey:",str("profiles"));
 if(!d)d=call(call(prefs,"persistentDomainForName:",str("local.f98studio.release")),"objectForKey:",str("profiles"));
 if(!d)d=call(call(prefs,"persistentDomainForName:",str("local.f98studio.mac10")),"objectForKey:",str("profiles"));
 if(!d)d=call(call(prefs,"persistentDomainForName:",str("local.f98studio.mac9")),"objectForKey:",str("profiles"));
 if(!d)d=call(call(prefs,"persistentDomainForName:",str("local.f98studio.mac82")),"objectForKey:",str("profiles"));
 if(!d)d=call(call(prefs,"persistentDomainForName:",str("local.f98studio.mac81")),"objectForKey:",str("profiles"));
 if(!d)d=call(call(prefs,"persistentDomainForName:",str("local.f98studio.mac8")),"objectForKey:",str("profiles"));
 if(!d)d=call(call(prefs,"persistentDomainForName:",str("local.f98studio.mac")),"objectForKey:",str("profiles"));
 if(!d)d=call(call(prefs,"persistentDomainForName:",str("local.f98studio.local")),"objectForKey:",str("profiles"));
 if(!d)d=call(call(prefs,"persistentDomainForName:",str("local.f98studio.desktop")),"objectForKey:",str("profiles"));
 if(d){
 Obj data=M(Obj,long)(d,sel("dataUsingEncoding:"),4);
 Obj encoded=M(Obj,long)(data,sel("base64EncodedStringWithOptions:"),0);
 Obj a=call(str("try{load(JSON.parse(decodeURIComponent(escape(atob('"),"stringByAppendingString:",encoded);
 Obj script=call(a,"stringByAppendingString:",str("')))))}catch{}"));
 js(txt(script));}
 }else if(!strncmp(s,"save",4)){
 M(void,Obj,Obj)(prefs,sel("setObject:forKey:"),str(s+4),str("profiles"));
 }else if(!strncmp(s,"usb:",4)){
 usb(s+4);
 }else if(!strncmp(s,"rf:",3)){
 radio(s+3);
 }else if(!strncmp(s,"hid:",4)||!strncmp(s,"rfd:",4)){
 bool wifi=s[0]=='r';
 long port=wifi?radioPort():wiredPort();
 if(!wifi&&!port){js("notify('未找到唯一的 F98Pro V3 有线键盘，未更改系统映射。')");return;}
 if(wifi&&!port){js("foundReceiver(0,0)");return;}
 if(!alert(str(wifi?"将替换已匹配的 F98Pro V3 接收器的系统映射。拔插后可能失效，请先保留原有映射。":"将替换匹配 AULA-F98Pro V3 的系统单键映射。请确保只有目标键盘连接，原有 hidutil 映射已备份。拔插或重启后可能失效。"),s[4]?"应用单键":"清除单键"))return;
 if(wifi&&radioPort()!=port){js("foundReceiver(0,0)");return;}
 if(!wifi&&wiredPort()!=port){js("notify('键盘连接已变化，未更改系统映射。')");return;}
 js(hid(s+4,port,wifi)==0?"notify('系统命令已执行，请在文本编辑中试键。未连接设备时也可能返回成功。')":"notify('系统拒绝或无法应用，请检查设备与权限。')");
 }else if(!strncmp(s,"colors",6)||!strncmp(s,"backup",6)||!strncmp(s,"macroF",6)||((!strncmp(s,"rules",5)||!strncmp(s,"radio",5))&&s[5]>='0'&&s[5]<='2')){
 Obj path=NULL;
 if(s[0]=='b'||s[0]=='m'||s[0]=='c'){
 Obj panel=get(cls("NSSavePanel"),"savePanel");set(panel,"setNameFieldStringValue:",str(s[0]=='c'?"F98-colors.json":s[0]=='m'?"F98-macro.json":"F98-profiles.json"));
 if(M(long)(panel,sel("runModal"))!=1)return;
 path=get(get(panel,"URL"),"path");
 }else{
 if(!alert(str("将替换规则库中同编号的 F98 Studio 规则文件。已有的其他规则和当前启用状态不变。"),"安装规则"))return;
 Obj dir=get(str("~/.config/karabiner/assets/complex_modifications"),"stringByExpandingTildeInPath");
 M(bool,Obj,bool,Obj,Obj)(get(cls("NSFileManager"),"defaultManager"),sel("createDirectoryAtPath:withIntermediateDirectories:attributes:error:"),dir,true,NULL,NULL);
 char n[40];snprintf(n,sizeof n,s[1]=='a'?"F98Studio-RF-%d.json":"F98Studio-%d.json",s[5]-'0'+1);path=call(dir,"stringByAppendingPathComponent:",str(n));
 }
 bool ok=M(bool,Obj,bool,unsigned long,Obj)(str(s+6),sel("writeToFile:atomically:encoding:error:"),path,true,4,NULL);
 js(ok?((s[0]=='b'||s[0]=='m'||s[0]=='c')?"notify('文件已导出。')":"notify('规则已保存。请在 Karabiner 的 Complex Modifications → Add predefined rule 启用。')"):"notify('写入失败，请检查文件夹权限。')");
 }
}
int main(int argc,char**argv){
 diagnostics=argc==2&&!strcmp(argv[1],"--self-test");
 if(!studioLock())return 30;
 if(diagnostics){setbuf(stdout,NULL);puts("ARM64 self-test start");signal(SIGALRM,timeoutCheck);alarm(25);}
 void*o=dlopen("/usr/lib/libobjc.A.dylib",RTLD_NOW);
 if(!o||!dlopen("/System/Library/Frameworks/AppKit.framework/AppKit",RTLD_NOW)||!dlopen("/System/Library/Frameworks/WebKit.framework/WebKit",RTLD_NOW))return 1;
 cls=dlsym(o,"objc_getClass");sel=dlsym(o,"sel_registerName");sub=dlsym(o,"objc_allocateClassPair");reg=dlsym(o,"objc_registerClassPair");add=dlsym(o,"class_addMethod");send=dlsym(o,"objc_msgSend");
 newObj("NSAutoreleasePool");
 Obj app=get(cls("NSApplication"),"sharedApplication");num(app,"setActivationPolicy:",diagnostics?1:0);
 Obj c=sub(cls("NSObject"),"F98Controller",0);
 add(c,sel("userContentController:didReceiveScriptMessage:"),message,"v@:@@");
 add(c,sel("webView:runOpenPanelWithParameters:initiatedByFrame:completionHandler:"),choose,"v@:@@@@?");
 add(c,sel("webView:runJavaScriptConfirmPanelWithMessage:initiatedByFrame:completionHandler:"),confirm,"v@:@@@@?");
 add(c,sel("applicationShouldTerminateAfterLastWindowClosed:"),quit,"B@:@");
 add(c,sel("windowShouldClose:"),canClose,"B@:@");
 add(c,sel("applicationShouldTerminate:"),canTerminate,"q@:@");
 reg(c);delegate=get(c,"new");set(app,"setDelegate:",delegate);
 Obj config=newObj("WKWebViewConfiguration");
 M(void,Obj,Obj)(get(config,"userContentController"),sel("addScriptMessageHandler:name:"),delegate,str("studio"));
 Rect r={0,0,1120,820};
 window=M(Obj,Rect,long,long,bool)(get(cls("NSWindow"),"alloc"),sel("initWithContentRect:styleMask:backing:defer:"),r,15,2,false);
 M(void,Size)(window,sel("setContentMinSize:"),(Size){950,550});
 view=M(Obj,Rect,Obj)(get(cls("WKWebView"),"alloc"),sel("initWithFrame:configuration:"),r,config);
 set(window,"setDelegate:",delegate);set(view,"setUIDelegate:",delegate);set(window,"setContentView:",view);set(window,"setTitle:",str("F98 Studio  ·  F98Pro V3  ·  1.6.1"));
 Obj url=M(Obj,Obj,Obj)(get(cls("NSBundle"),"mainBundle"),sel("URLForResource:withExtension:"),str("F98"),str("html"));
 if(!url)return 2;
 M(Obj,Obj,Obj)(view,sel("loadFileURL:allowingReadAccessToURL:"),url,url);
 if(!diagnostics){desktopInit(window);M(void)(window,sel("center"));set(window,"makeKeyAndOrderFront:",NULL);num(app,"activateIgnoringOtherApps:",1);}
 M(void)(app,sel("run"));desktopCapture("stop");stopLive();return diagnostics?24:0;
}
