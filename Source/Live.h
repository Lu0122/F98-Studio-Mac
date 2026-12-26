// Transient RGB mode. Never issue a flash commit while streaming.
static Wired liveWired;
static Obj liveDev;
static unsigned long streamSerial;
static void streamReply(const char *call){
 char script[512];
 snprintf(script,sizeof script,"if(streamID===%lu){%s}",streamSerial,call);
 js(script);
}
static Receiver liveRadio;
static int livePages,lastRejected,skipped;
static bool musicStream;
static void stopLive(void){
 if(liveDev)closeDev(liveDev,0);
 releaseWired(&liveWired);releaseReceiver(&liveRadio);liveDev=NULL;
}
static void startLive(bool music,long port){
 stopLive();
 if(!locateWired(&liveWired)||!liveWired.control||liveWired.port!=port)goto failed;
 Obj dev=liveWired.control;
 if(openDev(dev,0)!=0)goto failed;
 liveDev=dev;
 livePages=0;lastRejected=-100;musicStream=music;skipped=0;
 streamReply("liveReady()");return;
 failed:
 stopLive();streamReply("liveEnded('无法打开 F98 有线控制接口，请检查连接。')");
}
// Report the exact stage. A late reply gets one extra read, never another write.
static bool liveCmd(Byte op,Byte value,char reason[128],bool *rejected){
 Byte cmd[64]={4,op},reply[64]={0};cmd[8]=value;
 int rc=writeReport(liveDev,2,0,cmd,64);
 if(rc){snprintf(reason,128,"发送 %02X 失败 (0x%08X)",op,(unsigned)rc);return false;}
 for(int attempt=0;attempt<2;attempt++){
  usleep(attempt||!musicStream?35000:12000);
  long n=64;memset(reply,0,sizeof reply);
  rc=readReport(liveDev,2,0,reply,&n);
  if(rc){snprintf(reason,128,"读取 %02X 失败 (0x%08X)",op,(unsigned)rc);return false;}
  if(n>=4&&reply[0]==4&&reply[1]==op&&reply[3]==1)return true;
  // An echoed 00 is not a successful commit. Drop this transient
  // sample just like FF, but only on a complete, matching music reply.
  bool matching=n==64&&reply[0]==4&&reply[1]==op&&reply[2]==0;
  if(attempt==1&&matching){
   if(musicStream&&(op==2||op==32)&&(reply[3]==0xff||reply[3]==0))*rejected=true;
   if(!musicStream&&op==2&&reply[3]==0xff)*rejected=true;
  }
  snprintf(reason,128,"等待 %02X 时收到 %02X %02X %02X %02X (%ld 字节)",op,reply[0],reply[1],reply[2],reply[3],n);
 }
 return false;
}
static bool sendTemporaryFrame(const Byte frame[512],char reason[128],bool *rejected){
 if(!liveCmd(32,8,reason,rejected))return false;
 for(int i=0;i<8;i++){
  int rc=writeReport(liveDev,2,0,frame+64*i,64);
  if(rc){
   snprintf(reason,128,"第 %d 个数据包失败 (0x%08X)",i+1,(unsigned)rc);
   return false;
  }
  usleep(musicStream?1500:3000);
 }
 return liveCmd(2,0,reason,rejected);
}
static void liveFrame(const char*colors){
 Byte slots[576],frame[512];
 char reason[128]="灯光帧或连接无效",script[384];
 bool rejected=false;
 if(!liveDev||liveRadio.dev||!matrix(colors,slots)||!transientFrame(slots,frame))goto fail;
 if(!sendTemporaryFrame(frame,reason,&rejected)){
  if(musicStream&&rejected){
   // A late music frame is obsolete. Keep the newest sample instead of queuing it.
   if(++skipped>=9)goto fail;
   int delay=80 << (skipped>4?3:skipped-1);
   snprintf(script,sizeof script,"musicSkipped(%d)",delay);
   streamReply(script);return;
  }
  // Only repeat a complete, non-persistent RGB frame on this specific NACK.
  // Stop on transport, packet, or other reply errors and clustered rejections.
  if(!rejected||livePages-lastRejected<12)goto fail;
  lastRejected=livePages;
  usleep(150000);
  if(!sendTemporaryFrame(frame,reason,&rejected))goto fail;
 }
 skipped=0;++livePages;streamReply("liveAck()");return;
 fail:
 snprintf(script,sizeof script,"liveEnded('第 %d 帧已停止。%s。请检查连接和键盘状态。')",livePages+1,reason);
 stopLive();streamReply(script);
}
// Dongle music mode uses column heights (18 used, up to 25 supported).
static void startRadioViz(long port){
 stopLive();
 if(!receiver(&liveRadio)||liveRadio.port!=port||liveRadio.width!=32||openDev(liveRadio.dev,0)){
  stopLive();streamReply("liveEnded('未找到匹配的 F98 接收器或无法打开输出接口。')");return;
 }
 liveDev=liveRadio.dev;livePages=0;
 streamReply("liveReady()");
}
static void sendRadioViz(const char *values){
 if(!liveDev||liveRadio.dev!=liveDev||strlen(values)!=56||strspn(values,"0123456789abcdefABCDEF")!=56)goto failed;
 Byte data[28];
 for(int i=0;i<28;i++){
  unsigned v;if(sscanf(values+2*i,"%2x",&v)!=1||v>(i==2?100:i<2?13:6))goto failed;
  data[i]=(Byte)v;
 }
 sending=true;
 bool ok=radioChunks(&liveRadio,11,data,28,false);
 sending=false;
 if(ok){livePages++;streamReply("liveAck()");return;}
 failed:
 stopLive();streamReply("liveEnded('无线律动未获应答，已停止。')");
}

// Bind WebKit's asynchronous replies to the request that opened this device.
static void beginLighting(const char *s){
 long port=0;unsigned long serial=0;char extra;
 if(sscanf(s+(s[0]=='v'?10:11),"%ld:%lu%c",&port,&serial,&extra)!=2||port<=0||port>0xffffffffL||!serial)return;
 streamSerial=serial;
 if(!strncmp(s,"viz:",4))startRadioViz(port);
 else startLive(!strncmp(s,"live:music:",11),port);
}
