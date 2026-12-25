// Ask only Studio processes built in this project to quit. Respect a refused quit
// (such as an upload in progress). Never force-quit or act on a name alone.
#import <AppKit/AppKit.h>
int main(int argc, const char **argv) {
 @autoreleasepool {
  if(argc!=2)return 2;
  NSString *dir=[[NSString stringWithUTF8String:argv[1]] stringByResolvingSymlinksInPath];
  NSMutableArray *pending=[NSMutableArray array];
  for(NSRunningApplication *app in NSWorkspace.sharedWorkspace.runningApplications){
   NSString *path=app.bundleURL.path.stringByResolvingSymlinksInPath;
   if (![path.stringByDeletingLastPathComponent isEqual:dir] ||
       ![app.executableURL.lastPathComponent isEqual:@"F98Studio"] ||
       ![app.bundleIdentifier hasPrefix:@"local.f98studio."]) continue;
   printf("正在退出 %s\n",path.lastPathComponent.UTF8String);
   [app terminate];[pending addObject:app];
  }
  for(int i=0;i<100;i++){
   BOOL done=YES;
   for(NSRunningApplication *app in pending)if(!app.terminated)done=NO;
   if(done)return 0;
   [NSRunLoop.currentRunLoop runUntilDate:[NSDate dateWithTimeIntervalSinceNow:0.1]];
  }
  fprintf(stderr,"旧版仍在运行，请先完成上传或保存编辑。此次不会启动其他版本。\n");
  return 1;
 }
}
