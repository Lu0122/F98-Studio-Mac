// Core Audio only: no display enumeration, microphone or default output changes.
#import <CoreAudio/CoreAudio.h>
#import <CoreAudio/AudioHardwareTapping.h>
#import <CoreAudio/CATapDescription.h>
#import <Foundation/Foundation.h>
#include <stdatomic.h>
#include "Spectrum.h"
extern void desktopEmit(const char *);
typedef struct {
 Spectrum fft;
 _Atomic int bands[18];
 _Atomic unsigned received;
} AudioMeter;
static AudioMeter *meter;
static AudioObjectID tap,aggregate;
static AudioDeviceIOProcID proc;
static NSTimer *timer;

static OSStatus analyze(AudioObjectID dev,const AudioTimeStamp *now,const AudioBufferList *in,const AudioTimeStamp *it,AudioBufferList *out,const AudioTimeStamp *ot,void *context){
 AudioMeter *m=context;
 if(!in||!in->mNumberBuffers)return noErr;
 const AudioBuffer *b=&in->mBuffers[0];
 if(!b->mData||b->mNumberChannels!=1)return noErr;
 int frame[18];
 if(spectrumFeed(&m->fft,b->mData,b->mDataByteSize/sizeof(float),frame)){
  for(int i=0;i<18;i++)atomic_store(&m->bands[i],frame[i]);
  atomic_fetch_add(&m->received,1);
 }
 return noErr;
}
void stopSystemAudio(void){
 [timer invalidate];timer=nil;
 if(proc){AudioDeviceStop(aggregate,proc);AudioDeviceDestroyIOProcID(aggregate,proc);proc=NULL;}
 if(aggregate){AudioHardwareDestroyAggregateDevice(aggregate);aggregate=0;}
 if(@available(macOS 14.2,*)){
  if(tap){AudioHardwareDestroyProcessTap(tap);tap=0;}
 }
 if(meter){if(meter->fft.fft)vDSP_destroy_fftsetup(meter->fft.fft);free(meter);meter=NULL;}
}
static void failAudio(const char *stage,OSStatus code){
 stopSystemAudio();
 char script[384];
 snprintf(script,sizeof script,"captureEnded('系统声音%s失败（%d）。请检查「录屏与系统录音」下的「仅系统录音」，允许后退出并重新打开本应用。')",stage,(int)code);
 desktopEmit(script);
}
void startSystemAudio(void){
 if(@available(macOS 14.2,*)){
  CATapDescription *desc=[[CATapDescription alloc]initMonoGlobalTapButExcludeProcesses:@[]];
  desc.name=@"F98 Studio 音乐律动";desc.privateTap=YES;desc.muteBehavior=CATapUnmuted;
  OSStatus rc=AudioHardwareCreateProcessTap(desc,&tap);
  if(rc||!tap)return failAudio("授权",rc);
  AudioObjectPropertyAddress addr={kAudioTapPropertyFormat,kAudioObjectPropertyScopeGlobal,kAudioObjectPropertyElementMain};
  AudioStreamBasicDescription fmt={0};UInt32 len=sizeof fmt;
  rc=AudioObjectGetPropertyData(tap,&addr,0,NULL,&len,&fmt);
  if(rc||fmt.mFormatID!=kAudioFormatLinearPCM||!(fmt.mFormatFlags&kAudioFormatFlagIsFloat)||fmt.mBitsPerChannel!=32||fmt.mChannelsPerFrame!=1||fmt.mSampleRate<16000){
   stopSystemAudio();desktopEmit("captureEnded('输出音频格式不可用，请确认 Mac 的声音输出设备。')");return;
  }
  NSDictionary *config=@{
   @kAudioAggregateDeviceNameKey:@"F98 Studio 频谱",
   @kAudioAggregateDeviceUIDKey:NSUUID.UUID.UUIDString,
   @kAudioAggregateDeviceIsPrivateKey:@YES,
   @kAudioAggregateDeviceTapAutoStartKey:@YES,
   @kAudioAggregateDeviceTapListKey:@[@{@kAudioSubTapUIDKey:desc.UUID.UUIDString}]
  };
  rc=AudioHardwareCreateAggregateDevice((__bridge CFDictionaryRef)config,&aggregate);
  if(rc||!aggregate)return failAudio("初始化",rc);
  meter=calloc(1,sizeof(*meter));
  if(!meter)return failAudio("分配内存",-1);
  spectrumInit(&meter->fft);meter->fft.rate=fmt.mSampleRate;
  if(!meter->fft.fft)return failAudio("频谱初始化",-1);
  rc=AudioDeviceCreateIOProcID(aggregate,analyze,meter,&proc);
  if(rc)return failAudio("准备",rc);
  rc=AudioDeviceStart(aggregate,proc);
  if(rc)return failAudio("启动",rc);
  desktopEmit("captureReady()");
  __block unsigned last=0,quiet=0;
  timer=[NSTimer scheduledTimerWithTimeInterval:1.0/30 repeats:YES block:^(NSTimer *t){
   if(!meter||t!=timer)return;
   unsigned n=atomic_load(&meter->received);
   BOOL fresh=n!=last;last=n;
   int maxLevel=0;
   NSMutableString *event=[NSMutableString stringWithString:@"audioBands(["];
   for(int i=0;i<18;i++){
    int v=fresh?atomic_load(&meter->bands[i]):0;
    maxLevel=MAX(maxLevel,v);[event appendFormat:@"%s%d",i?",":"",v];
   }
   quiet=maxLevel?0:quiet+1;
   [event appendFormat:@"],%d)",quiet>120];desktopEmit(event.UTF8String);
  }];
 }else desktopEmit("captureEnded('仅系统录音需要 macOS 14.2 或更高版本，请改用本地音频。')");
}
