#include "Transfer.h"

static volatile bool sending=false;
typedef struct{
 Obj ctl,bulk,loop,mode;
 unsigned char input[64];
 bool ack;
 void (*schedule)(Obj,Obj,Obj),(*unschedule)(Obj,Obj,Obj);
 int (*run)(Obj,double,bool);
 double (*now)(void);
} UploadState;
typedef void (*InputCallback)(void*,int,void*,int,unsigned,unsigned char*,long);
static void receiveAck(void *context,int err,void*sender,int kind,unsigned rid,unsigned char*bytes,long size){
 UploadState *st=context;
 if(err==0&&kind==0&&bytes&&size>=3&&bytes[0]==1&&bytes[1]==90&&bytes[2]==2)st->ack=true;
}
static bool commandOut(void*ctx,Byte*msg){
 UploadState*st=ctx; Byte answer[64]={0};long len=64;
 if(writeReport(st->ctl,2,0,msg,64)!=0)return false;
 usleep(35000);
 return readReport(st->ctl,2,0,answer,&len)==0&&len>=4&&answer[0]==4&&answer[1]==msg[1]&&answer[3]==1;
}
static bool pageOut(void*ctx,const Byte*page,int i,int n){
 UploadState*st=ctx;st->ack=false;
 if(writeReport(st->bulk,1,0,page,4096)!=0)return false;
 double until=st->now()+1.0;
 while(!st->ack&&st->now()<until)st->run(st->mode,0.005,true);
 if(!st->ack)return false;
 if(i%16==0||i==n){
 char progress[180];snprintf(progress,sizeof progress,"transferProgress(%d,%d)",i,n);js(progress);}
 usleep(5000);return true;
}
static void screenUpload(const char*base64){
 const char*result="notify('未找到唯一匹配的 F98Pro V3 的两个 USB 接口，未写入。')";
 Obj data=M(Obj,Obj,long)(get(cls("NSData"),"alloc"),sel("initWithBase64EncodedString:options:"),str(base64),0);
 size_t n=M(size_t)(data,sel("length"));
 const Byte*payload=M(const Byte*)(data,sel("bytes"));
 if(!validPayload(payload,n)||!resolveIO()){js("notify('图片包无效或无法加载 USB 支持。')");if(data) M(void)(data,sel("release"));return;}
 Wired w={0};Obj dev[2]={0};bool opened[2]={false};
 UploadState st={0};
 void (*listen)(Obj,Byte*,long,InputCallback,void*)=dlsym(io,"IOHIDDeviceRegisterInputReportCallback");
 st.schedule=dlsym(io,"IOHIDDeviceScheduleWithRunLoop");st.unschedule=dlsym(io,"IOHIDDeviceUnscheduleFromRunLoop");
 st.run=dlsym(RTLD_DEFAULT,"CFRunLoopRunInMode");st.now=dlsym(RTLD_DEFAULT,"CFAbsoluteTimeGetCurrent");
 Obj (*current)(void)=dlsym(RTLD_DEFAULT,"CFRunLoopGetCurrent");
 Obj *mode=dlsym(RTLD_DEFAULT,"kCFRunLoopDefaultMode");
 if(!mode||!current||!listen||!st.run||!st.now||!st.schedule||!st.unschedule)goto done;
 st.loop=current();st.mode=*mode;
 if(!locateWired(&w)||!w.control||!w.screen)goto done;
 dev[0]=w.control;dev[1]=w.screen;
 st.ctl=dev[0];st.bulk=dev[1];
 result="notify('已取消，未上传。')";
 if(!alert(str("确认覆盖键盘的唯一动画槽？原动画无法从键盘回读。完整动图可能需要数分钟，写入期间不要关闭应用或断开连接。"),"开始上传"))goto done;
 result="notify('无法打开有线设备，请检查连接和权限。')";
 for(int i=0;i<2;i++){if(openDev(dev[i],0)!=0)goto done;opened[i]=true;}
 listen(st.bulk,st.input,sizeof st.input,receiveAck,&st);
 st.schedule(st.bulk,st.loop,st.mode);
 ScreenSink sink={&st,commandOut,pageOut};
 int status=upload(sink,payload,n);
 st.unschedule(st.bulk,st.loop,st.mode);
 listen(st.bulk,NULL,0,NULL,NULL);
 result=status==0?"notify('全部数据已应答，请在键盘上检查显示效果。')":
 status>0?"notify('数据页未收到预期应答，已中止。原动画可能已被部分替换，请检查键盘。')":
 "notify('控制指令未获预期应答，已停止。请检查键盘，勿反复写入。')";
 done:
 for(int i=1;i>=0;i--){
  if(opened[i])closeDev(dev[i],0);
 }
 releaseWired(&w);
 M(void)(data,sel("release"));js(result);
}
static bool canClose(Obj self,Obj cmd,Obj sender){return !sending&&!trayClose();}
static long canTerminate(Obj self,Obj cmd,Obj sender){return sending?0:1;}
