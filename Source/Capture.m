// On-demand display colour and system level sampling. Do not retain media buffers.
#import <ScreenCaptureKit/ScreenCaptureKit.h>
#import <AVFoundation/AVFoundation.h>
#import <AppKit/AppKit.h>
extern void desktopEmit(const char *);
@interface StudioSampler:NSObject<SCStreamOutput,SCStreamDelegate>
@property(nonatomic,strong) SCStream *stream;
@property(nonatomic) BOOL sound;
@property(nonatomic) CFTimeInterval last;
@end
static StudioSampler *active;
static void endCapture(StudioSampler *s,BOOL error){
 if(!s||s!=active)return;
 active=nil;
 [s.stream stopCaptureWithCompletionHandler:^(NSError *e){}];s.stream=nil;
 if(error)desktopEmit("captureEnded('无法采集。请在系统设置中检查屏幕与系统音频录制权限。')");
}
@implementation StudioSampler
-(void)stream:(SCStream*)stream didStopWithError:(NSError*)error {
 dispatch_async(dispatch_get_main_queue(),^{endCapture(self,YES);});
}
-(void)stream:(SCStream*)stream didOutputSampleBuffer:(CMSampleBufferRef)buf ofType:(SCStreamOutputType)type {
 if(!CMSampleBufferIsValid(buf)||!CMSampleBufferDataIsReady(buf))return;
 CFTimeInterval now=CFAbsoluteTimeGetCurrent();if(now-_last<.045)return;
 NSString *event=nil;
 if(type==SCStreamOutputTypeAudio&&_sound){
  const AudioStreamBasicDescription *fmt=CMAudioFormatDescriptionGetStreamBasicDescription(CMSampleBufferGetFormatDescription(buf));
  if(!fmt||fmt->mFormatID!=kAudioFormatLinearPCM||fmt->mBitsPerChannel!=32||!(fmt->mFormatFlags&kAudioFormatFlagIsFloat))return;
  AudioBufferList list={0};CMBlockBufferRef retained=NULL;
  OSStatus rc=CMSampleBufferGetAudioBufferListWithRetainedBlockBuffer(buf,NULL,&list,sizeof list,NULL,NULL,0,&retained);
  if(rc!=noErr||!list.mNumberBuffers){if(retained)CFRelease(retained);return;}
  const float *v=list.mBuffers[0].mData;size_t count=list.mBuffers[0].mDataByteSize/sizeof(float);
  double sum=0;
  for(size_t i=0;i<count;i++)sum+=v[i]*v[i];
  if(retained)CFRelease(retained);
  double rms=count?sqrt(sum/count):0;
  int level=(int)round(1000*fmin(1.0,rms*5));
  event=[NSString stringWithFormat:@"audioLevel(%d)",level];
 }else if(type==SCStreamOutputTypeScreen&&!_sound){
  CVPixelBufferRef pix=CMSampleBufferGetImageBuffer(buf);
  if(!pix||CVPixelBufferGetPixelFormatType(pix)!=kCVPixelFormatType_32BGRA||CVPixelBufferLockBaseAddress(pix,kCVPixelBufferLock_ReadOnly)!=kCVReturnSuccess)return;
  size_t width=CVPixelBufferGetWidth(pix),height=CVPixelBufferGetHeight(pix),stride=CVPixelBufferGetBytesPerRow(pix);
  const uint8_t *p=CVPixelBufferGetBaseAddress(pix);
  char text[18*6*6+1];int at=0;
  if(p&&width>=18&&height>=6){
   for(int y=0;y<6;y++)for(int x=0;x<18;x++){
    uint64_t r=0,g=0,b=0,k=0;
    for(size_t j=y*height/6;j<(y+1)*height/6;j++)
    for(size_t i=x*width/18;i<(x+1)*width/18;i++){
     const uint8_t *q=p+j*stride+i*4;b+=q[0];g+=q[1];r+=q[2];k++;
    }
    at+=snprintf(text+at,sizeof text-at,"%02x%02x%02x",(unsigned)(r/k),(unsigned)(g/k),(unsigned)(b/k));
   }
  }
  CVPixelBufferUnlockBaseAddress(pix,kCVPixelBufferLock_ReadOnly);
  if(at==648)event=[NSString stringWithFormat:@"screenColors('%s')",text];
 }
 if(event){
  _last=now;
  dispatch_async(dispatch_get_main_queue(),^{if(active==self)desktopEmit(event.UTF8String);});
 }
}
@end
void desktopCapture(const char*request){
 endCapture(active,NO);
 if(!strcmp(request,"stop"))return;
 if(strcmp(request,"screen")&&strcmp(request,"audio"))return;
 StudioSampler *s=[StudioSampler new];active=s;s.sound=!strcmp(request,"audio");
 [SCShareableContent getShareableContentExcludingDesktopWindows:NO onScreenWindowsOnly:YES completionHandler:^(SCShareableContent *content,NSError *error){
  dispatch_async(dispatch_get_main_queue(),^{
   if(s!=active)return;
   SCDisplay *d=content.displays.firstObject;
   for(SCDisplay *display in content.displays)if(display.displayID==CGMainDisplayID())d=display;
   if(error||!d){endCapture(s,YES);return;}
   SCContentFilter *filter=[[SCContentFilter alloc]initWithDisplay:d excludingWindows:@[]];
   SCStreamConfiguration *config=[SCStreamConfiguration new];
   config.width=180;config.height=96;config.showsCursor=NO;config.pixelFormat=kCVPixelFormatType_32BGRA;
   config.minimumFrameInterval=CMTimeMake(1,10);config.queueDepth=3;
   config.capturesAudio=s.sound;config.excludesCurrentProcessAudio=YES;config.channelCount=1;config.sampleRate=48000;
   SCStream *stream=[[SCStream alloc]initWithFilter:filter configuration:config delegate:s];
   s.stream=stream;NSError *err=nil;
   if(![stream addStreamOutput:s type:s.sound?SCStreamOutputTypeAudio:SCStreamOutputTypeScreen sampleHandlerQueue:dispatch_queue_create("f98.colours",DISPATCH_QUEUE_SERIAL) error:&err]){endCapture(s,YES);return;}
   [stream startCaptureWithCompletionHandler:^(NSError *failure){
    dispatch_async(dispatch_get_main_queue(),^{
     if(active!=s){[stream stopCaptureWithCompletionHandler:^(NSError *e){}];return;}
     if(failure)endCapture(s,YES);else desktopEmit("captureReady()");
    });
   }];
  });
 }];
}
