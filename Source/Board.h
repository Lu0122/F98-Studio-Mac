// F98Pro V3 only. App-side messages never specify arbitrary HID opcodes.
#include <stdint.h>
static bool validKeyTable(const Byte *table){
 if(table[574]!=170||table[575]!=85||table[572]||table[573])return false;
 for(int i=0;i<143;i++){
  const Byte *k=table+i*4;
  if(!k[0]){if(k[1]||k[2]||k[3])return false;continue;}
  if(!memchr(indices,i,sizeof indices)||i==96)return false;
  switch(k[0]){
   case 1:if(k[1]!=1&&k[1]!=3)return false;break;
   case 2:if(k[2]>103)return false;break;
   case 3:if(k[2]>2)return false;break;
   case 5:if(k[1]!=3)return false;break;
   case 6:if(k[1]>=100||k[2]>4||!k[3])return false;break;
   default:return false;
  }
 }
 return true;
}
static bool validMacros(const Byte *v,size_t used,size_t n){
 if(used<400||used>3100||n!=((used+63)/64+1)*64||v[n-2]!=170||v[n-1]!=85)return false;
 size_t at=400;
 for(int i=0;i<400;i+=4){
  unsigned offset=v[i]+256u*v[i+1];if(offset==65535)continue;
  if(offset!=at||at+8>used)return false;
  unsigned count=v[at]+256u*v[at+1];at+=8;
  if(!count||at+count*4>used)return false;
  for(unsigned j=0;j<count;j++,at+=4){
   unsigned code=v[at+2],flag=v[at+3];
   if(flag==0x50){if(code)return false;}
   else if(flag==0x10||flag==0x90){if(code!=1&&code!=2&&code!=4)return false;}
   else if(flag==0xb0||flag==0x30){if(code<4||(code>103&&code<224)||code>231)return false;}
   else return false;
  }
 }
 return at==used;
}
typedef struct {
 unsigned char start[3],input[64];bool received;
} RadioAck;
static void radioResponse(void*context,int err,void*sender,int kind,unsigned rid,unsigned char*bytes,long size){
 RadioAck *a=context;
 if(!err&&!kind&&size>=3&&!memcmp(a->start,bytes,3))a->received=true;
}
static bool radioChunks(Receiver *x,Byte cmd,const Byte *data,int len,bool macro){
 if(len<=0||len>3584||prop(x->dev,"MaxInputReportSize")>64)return false;
 void (*listen)(Obj,Byte*,long,InputCallback,void*)=dlsym(io,"IOHIDDeviceRegisterInputReportCallback");
 void (*schedule)(Obj,Obj,Obj)=dlsym(io,"IOHIDDeviceScheduleWithRunLoop");
 void (*unschedule)(Obj,Obj,Obj)=dlsym(io,"IOHIDDeviceUnscheduleFromRunLoop");
 int (*run)(Obj,double,bool)=dlsym(RTLD_DEFAULT,"CFRunLoopRunInMode");
 double (*now)(void)=dlsym(RTLD_DEFAULT,"CFAbsoluteTimeGetCurrent");
 Obj (*current)(void)=dlsym(RTLD_DEFAULT,"CFRunLoopGetCurrent");Obj *mode=dlsym(RTLD_DEFAULT,"kCFRunLoopDefaultMode");
 if(!listen||!schedule||!unschedule||!run||!now||!current||!mode)return false;
 RadioAck ack={0};Obj loop=current();
 listen(x->dev,ack.input,sizeof ack.input,radioResponse,&ack);
 schedule(x->dev,loop,*mode);
 int n=(len+27)/28+(macro?1:0);bool complete=true;
 for(int j=0;j<n;j++){
  int size=(j==n-1?(macro?len%28:len-j*28):28);
  Byte p[32]={cmd,size,j};
  if(j*28<len)memcpy(p+3,data+j*28,(len-j*28)<28?(len-j*28):28);
  if(macro&&j==n-1){p[29]=170;p[30]=85;}
  tagPacket(p);ack.received=false;memcpy(ack.start,p,3);
  if(writeReport(x->dev,1,0,p,32)){complete=false;break;}
  double until=now()+0.4;
  while(!ack.received&&now()<until)run(*mode,.005,true);
  if(!ack.received){complete=false;break;}
  usleep(5000);
 }
 unschedule(x->dev,loop,*mode);listen(x->dev,NULL,0,NULL,NULL);
 return complete;
}
static void boardWrite(const char *request){
 if(strlen(request)>8192)return;
 char message[8193];strcpy(message,request);
 char *tail=message,*bus=strsep(&tail,":"),*location=strsep(&tail,":"),*kind=strsep(&tail,":");
 if(!bus||!location||!kind||!tail)return;
 bool rf=!strcmp(bus,"rf"),system=!strcmp(kind,"system"),paint=!strcmp(kind,"colors"),defaults=!strcmp(kind,"defaults");
 if((!rf&&strcmp(bus,"usb"))||(!system&&!paint&&!defaults&&strcmp(kind,"keys")))return;
 long port=strtol(location,NULL,10);if(port<=0||port>0xffffffffL)return;
 Byte top[576]={0},fn[576]={0},macro[3584]={0},config[64]={0};
 int used=0,pages=0;
 if(system){
  unsigned a,b,c,d,e,f;int last=0;
  if(sscanf(tail,"%1u,%1u,%1u,%1u,%1u,%1u%n",&a,&b,&c,&d,&e,&f,&last)!=6||tail[last]||a>1||b>1||c>1||d>1||e>3||f>4)return;
  Byte options[9]={0,1,a,b,c,d,e,0,f};memcpy(config,options,9);config[62]=170;config[63]=85;
 }else if(paint){
  if(!matrix(tail,top))return;
 }else if(defaults){
  if(strcmp(tail,"reset"))return;
  top[574]=fn[574]=170;top[575]=fn[575]=85;
 }else{
  char *a=strsep(&tail,":"),*b=strsep(&tail,":"),*c=strsep(&tail,":");
  if(!a||!b||!c||!tail||!decodeBlock(a,top,576)||!decodeBlock(b,fn,576)||!validKeyTable(top)||!validKeyTable(fn))goto invalid;
  used=atoi(c);
  if(used){
   if(used<400||used>3100)return;
   pages=(used+63)/64+1;
   if(!decodeBlock(tail,macro,pages*64)||!validMacros(macro,used,pages*64))goto invalid;
  }
  for(int k=0;k<2;k++){
   const Byte *keys=k?fn:top;
   for(int i=0;i<572;i+=4)if(keys[i]==6&&(!used||(macro[keys[i+1]*4]==255&&macro[keys[i+1]*4+1]==255)))goto invalid;
  }
 }
 const char *question=system?"确认替换 F98 的响应、休眠、Fn 模式和锁键设置？此操作会写入整组参数。":
  paint?"确认保存逐键配色？将切换至自定义灯光并覆盖原配色。":
  defaults?"恢复 F98 的普通层和 Fn 层默认按键？现有两层映射会被清除，键盘内存中的宏不删除。":
  used?"写入两层全部按键和宏？原有两层按键和宏表将被替换，无法从键盘回读。":
  "写入两层全部按键？未设置的键会恢复默认，两层原有映射无法回读。";
 if(!alert(str(question),"确认写入"))return;
 bool ok=false;sending=true;
 if(rf){
  Receiver x={0};
  if(receiver(&x)&&x.width==32&&x.port==port&&openDev(x.dev,0)==0){
   if(system){config[14]=170;config[15]=85;ok=radioChunks(&x,7,config,16,false);}
   else if(paint){
    Byte pre[16]={128};pre[9]=5;pre[14]=170;pre[15]=85;
    ok=radioChunks(&x,5,pre,16,false)&&radioChunks(&x,20,top,576,false);
   }else ok=(!used||radioChunks(&x,9,macro,used,true))&&radioChunks(&x,16,top,576,false)&&radioChunks(&x,18,fn,576,false);
   closeDev(x.dev,0);
  }
  releaseReceiver(&x);
 }else{
  Wired w={0};
  if(locateWired(&w)&&w.port==port&&w.control&&!openDev(w.control,0)){
   if(system)ok=transaction(w.control,config,0x17,1);
   else if(paint)ok=commitColors(w.control,top);
   else{
    ok=!used||transaction(w.control,macro,0x15,pages);
    if(ok&&used)usleep(800000);
    if(ok)ok=transaction(w.control,top,0x11,9);
    if(ok){usleep(900000);ok=transaction(w.control,fn,0x27,9);}
   }
   closeDev(w.control,0);
  }
  releaseWired(&w);
 }
 sending=false;
 js(ok?"notify('传输完成，请在 F98 上检查效果。')":"notify('未收到完整应答或连接已改变。已停止，部分设置可能已生效。')");
 return;
 invalid:js("notify('按键或宏数据校验失败，未写入。')");
}
