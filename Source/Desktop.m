#import <AppKit/AppKit.h>
#import <WebKit/WebKit.h>
#import <ServiceManagement/ServiceManagement.h>
#import <mach/mach.h>
#import <sys/file.h>
#import <unistd.h>
#import <fcntl.h>
extern void desktopCapture(const char *);
extern void desktopEmit(const char *);
static NSStatusItem *item;
static NSWindow *mainWindow;
static BOOL hideOnClose,background,lighting;
static NSTimer *musicTimer;
void musicBackground(bool enabled);

bool studioLock(void) {
 NSString *file=[NSTemporaryDirectory() stringByAppendingPathComponent:@"local.f98studio.lock"];
 int fd=open(file.fileSystemRepresentation,O_CREAT|O_RDWR|O_CLOEXEC|O_NOFOLLOW,0600);
 if(fd<0||flock(fd,LOCK_NB|LOCK_EX)!=0){
  for(NSRunningApplication *a in [NSRunningApplication runningApplicationsWithBundleIdentifier:NSBundle.mainBundle.bundleIdentifier]){
   if(a.processIdentifier!=getpid())[a activateWithOptions:0];
  }
  return false;
 }
 return true;
}
@interface StudioMenu : NSObject
@end
@implementation StudioMenu
-(void)stopLighting:(id)sender {
 desktopEmit("stopPreview()");
}
-(void)stopMusic:(id)sender {
 desktopCapture("stop");desktopEmit("menuStopMusic()");musicBackground(false);
}
-(void)show:(id)sender {
 [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];[NSApp activate];
 [mainWindow makeKeyAndOrderFront:nil];
}
@end
static StudioMenu *menuOwner;
static void updateTray(void){
 if(item){[NSStatusBar.systemStatusBar removeStatusItem:item];item=nil;}
 if(!hideOnClose&&!background&&!lighting)return;
 item=[NSStatusBar.systemStatusBar statusItemWithLength:NSVariableStatusItemLength];
 item.button.title=background?@"F98 ♫":lighting?@"F98 灯光":@"F98";
 NSMenu *menu=[[NSMenu alloc]initWithTitle:@"F98 Studio"];
 NSMenuItem *show=[menu addItemWithTitle:@"打开 F98 Studio" action:@selector(show:) keyEquivalent:@""];
 show.target=menuOwner;
 if(lighting)[menu addItemWithTitle:@"停止试灯" action:@selector(stopLighting:) keyEquivalent:@""].target=menuOwner;
 if(background)[menu addItemWithTitle:@"停止音乐律动" action:@selector(stopMusic:) keyEquivalent:@""].target=menuOwner;
 [menu addItemWithTitle:@"退出" action:@selector(terminate:) keyEquivalent:@"q"];
 item.menu=menu;
}
static void updateBackground(void){
 BOOL enabled=background||lighting;
 WKWebView *web=(WKWebView *)mainWindow.contentView;
 web.configuration.preferences.inactiveSchedulingPolicy=enabled?WKInactiveSchedulingPolicyNone:WKInactiveSchedulingPolicySuspend;
 [musicTimer invalidate];musicTimer=nil;
 if(enabled){
  musicTimer=[NSTimer scheduledTimerWithTimeInterval:.10 repeats:YES block:^(NSTimer *timer){
   if(!mainWindow.visible||mainWindow.miniaturized||NSApp.hidden)
    desktopEmit("backgroundTick()");
  }];
 }else if(!hideOnClose&&NSApp.activationPolicy==NSApplicationActivationPolicyAccessory){
  [menuOwner show:nil];
 }
 updateTray();
}
void musicBackground(bool enabled){
 if(background==enabled)return;
 background=enabled;updateBackground();
}
void lightingBackground(bool enabled){
 if(lighting==enabled)return;
 lighting=enabled;updateBackground();
}
void desktopInit(void *window){
 mainWindow=(__bridge NSWindow*)window;menuOwner=[StudioMenu new];
 mainWindow.releasedWhenClosed=NO;
 hideOnClose=[NSUserDefaults.standardUserDefaults boolForKey:@"keepTray"];
 updateTray();
 NSMenu *bar=[NSMenu new];NSMenu *main=[NSMenu new];
 [[bar addItemWithTitle:@"F98 Studio" action:NULL keyEquivalent:@""]setSubmenu:main];
 [main addItemWithTitle:@"隐藏 F98 Studio" action:@selector(hide:) keyEquivalent:@"h"];
 [main addItemWithTitle:@"退出 F98 Studio" action:@selector(terminate:) keyEquivalent:@"q"];
 NSMenu *edit=[NSMenu new];[[bar addItemWithTitle:@"编辑" action:NULL keyEquivalent:@""]setSubmenu:edit];
 [edit addItemWithTitle:@"撤销" action:@selector(undo:) keyEquivalent:@"z"];
 [edit addItemWithTitle:@"剪切" action:@selector(cut:) keyEquivalent:@"x"];
 [edit addItemWithTitle:@"复制" action:@selector(copy:) keyEquivalent:@"c"];
 [edit addItemWithTitle:@"粘贴" action:@selector(paste:) keyEquivalent:@"v"];
 [edit addItemWithTitle:@"全选" action:@selector(selectAll:) keyEquivalent:@"a"];
 NSApp.mainMenu=bar;
 NSNotificationCenter *center=NSNotificationCenter.defaultCenter;
 for(NSString *event in @[NSWindowDidMiniaturizeNotification,NSApplicationDidHideNotification]){
  [center addObserverForName:event object:nil queue:NSOperationQueue.mainQueue usingBlock:^(NSNotification *note){
   if(!background&&!lighting&&(note.object==mainWindow||note.object==NSApp)){
    desktopCapture("stop");desktopEmit("stopWhenHidden()");
   }
  }];
 }
}
bool trayClose(void){
 if(!hideOnClose&&!background&&!lighting)return false;
 if(!background&&!lighting){desktopCapture("stop");desktopEmit("stopWhenHidden()");}
 [mainWindow orderOut:nil];[NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory];return true;
}
void desktopStats(void){
 static natural_t last[CPU_STATE_MAX];static BOOL initial=YES;
 host_cpu_load_info_data_t cpu;vm_statistics64_data_t vm;
 mach_msg_type_number_t count=HOST_CPU_LOAD_INFO_COUNT;
 mach_port_t host=mach_host_self();
 kern_return_t result=host_statistics(host,HOST_CPU_LOAD_INFO,(host_info_t)&cpu,&count);
 count=HOST_VM_INFO64_COUNT;
 kern_return_t mr=host_statistics64(host,HOST_VM_INFO64,(host_info64_t)&vm,&count);
 mach_port_deallocate(mach_task_self(),host);
 if(result||mr)return;
 double total=0,idle=0;
 for(int i=0;i<CPU_STATE_MAX;i++){
  natural_t diff=cpu.cpu_ticks[i]-last[i];last[i]=cpu.cpu_ticks[i];total+=diff;if(i==CPU_STATE_IDLE)idle=diff;
 }
 double ram=(double)(vm.active_count+vm.wire_count+vm.compressor_page_count)*vm_page_size/NSProcessInfo.processInfo.physicalMemory;
 char buf[128];snprintf(buf,sizeof buf,"meter(%d,%d)",initial||!total?-1:(int)round(100*(1-idle/total)),(int)round(100*MIN(1,ram)));
 initial=NO;desktopEmit(buf);
}
void desktopSettings(const char *request){
 SMAppService *service=SMAppService.mainAppService;
 if(!strcmp(request,"tray1")||!strcmp(request,"tray0")){
  hideOnClose=request[4]=='1';[NSUserDefaults.standardUserDefaults setBool:hideOnClose forKey:@"keepTray"];updateTray();
 }
 NSError *error=nil;
 if(!strcmp(request,"login1"))[service registerAndReturnError:&error];
 if(!strcmp(request,"login0"))[service unregisterAndReturnError:&error];
 char buf[160];snprintf(buf,sizeof buf,"desktopState(%d,%d,%d,%d)",hideOnClose,service.status==SMAppServiceStatusEnabled,service.status==SMAppServiceStatusRequiresApproval,error!=nil);desktopEmit(buf);
}
void officialPage(void){
 [NSWorkspace.sharedWorkspace openURL:[NSURL URLWithString:@"https://www.aulacn.com/index/index/driverdownload.html"]];
}
void chooseTarget(int type){
 if(type!=320&&type!=322)return;
 NSOpenPanel *panel=[NSOpenPanel openPanel];panel.canChooseDirectories=NO;
 panel.allowsMultipleSelection=NO;panel.treatsFilePackagesAsDirectories=NO;
 if(type==320)panel.directoryURL=[NSURL fileURLWithPath:@"/Applications"];
 if([panel runModal]!=NSModalResponseOK)return;
 NSString *path=panel.URL.path;
 if(!path)return;
 NSData *data=[NSJSONSerialization dataWithJSONObject:@[path] options:0 error:NULL];
 NSString *json=[[NSString alloc]initWithData:data encoding:NSUTF8StringEncoding];
 NSString *code=[NSString stringWithFormat:@"if($('targetValue'))$('targetValue').value=(%@)[0]",json];
 desktopEmit(code.UTF8String);
}
