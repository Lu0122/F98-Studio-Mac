#import "Desktop.m"
#include <assert.h>
static int ticks,stops;
void desktopCapture(const char *s){abort();}
void desktopEmit(const char *s){
 if(!strcmp(s,"backgroundTick()"))ticks++;
 if(!strcmp(s,"stopPreview()"))stops++;
}
int main(){@autoreleasepool{
 [NSApplication sharedApplication];
 [NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory];
 NSWindow *window=[[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,500,400) styleMask:NSWindowStyleMaskTitled backing:NSBackingStoreBuffered defer:NO];
 window.contentView=[[WKWebView alloc]initWithFrame:window.contentView.bounds];
 desktopInit((__bridge void *)window);
 hideOnClose=NO;
 lightingBackground(true);
 assert(trayClose()&&!window.visible&&lighting&&!background);
 assert([item.button.title isEqualToString:@"F98 灯光"]);
 [[NSRunLoop mainRunLoop]runUntilDate:[NSDate dateWithTimeIntervalSinceNow:0.6]];
 assert(ticks>=2);
 NSMenuItem *stop=[item.menu itemWithTitle:@"停止试灯"];
 assert(stop&&[NSApp sendAction:stop.action to:stop.target from:stop]&&stops==1);
 hideOnClose=YES;
 lightingBackground(false);
 assert(!musicTimer&&!lighting);
 printf("PASS trayClose, %d hidden callbacks, stop from status menu, timer cleanup\n",ticks);
}}
