#include <time.h>
#include "Matrix.h"
#include <strings.h>
// Only the vendor-defined wired command interface is opened.
static Obj io;
static Obj (*managerCreate)(Obj,unsigned);
static void (*match)(Obj,Obj);
static Obj (*devices)(Obj),(*property)(Obj,Obj);
static int (*openDev)(Obj,unsigned),(*closeDev)(Obj,unsigned);
static int (*writeReport)(Obj,int,long,const void*,long),(*readReport)(Obj,int,long,void*,long*);
static void (*releaseCF)(Obj);
static bool resolveIO(void){
 if(!io)io=dlopen("/System/Library/Frameworks/IOKit.framework/IOKit",RTLD_NOW);
 if(!io)return false;
 #define SYM(f,n) if(!(f=dlsym(io,"IOHID" n)))return false
 SYM(managerCreate,"ManagerCreate");SYM(match,"ManagerSetDeviceMatching");SYM(devices,"ManagerCopyDevices");
 SYM(property,"DeviceGetProperty");SYM(openDev,"DeviceOpen");SYM(closeDev,"DeviceClose");
 SYM(writeReport,"DeviceSetReport");SYM(readReport,"DeviceGetReport");
 #undef SYM
 releaseCF=dlsym(RTLD_DEFAULT,"CFRelease");
 return releaseCF!=NULL;
}
static long prop(Obj d,const char*key){return M(long)(property(d,str(key)),sel("integerValue"));}
typedef unsigned char Byte;
#include "Wired.h"
#include "DeviceTx.h"
static void usb(const char*request){
 Wired w={0};
 if(!locateWired(&w)){js("notify('无法加载 IOKit。')");return;}
 Obj dev=w.control;
 const char*msg="notify('未找到唯一的 F98Pro V3 有线控制接口，请在「连接与设置」中检测。')";
 if(dev){
 Byte body[576]={0};int cmd=0;
 if(!strcmp(request,"clock")){
 time_t now=time(NULL);struct tm t;if(localtime_r(&now,&t)){
 cmd=40;body[1]=1;body[2]=90;body[3]=t.tm_year-100;body[4]=t.tm_mon+1;body[5]=t.tm_mday;body[6]=t.tm_hour;body[7]=t.tm_min;body[8]=t.tm_sec;body[10]=t.tm_wday;body[62]=170;body[63]=85;}
 }
 msg="notify('已取消同步。')";
 if(cmd&&alert(str("将 Mac 的日期和时间同步到键盘小屏？小屏可能会切换到时钟。"),"同步时间")){
 if(openDev(dev,0)!=0)msg="notify('无法打开控制接口，请检查设备权限。')";
 else{
 int ok=transaction(dev,body,cmd,1);closeDev(dev,0);
 msg=ok?"notify('已发送时间，请查看键盘小屏。')":"notify('传输失败或应答异常，已中止。请检查键盘状态，不要反复写入。')";
 }
 }
 }
 releaseWired(&w);js(msg);
}
