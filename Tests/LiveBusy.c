// Exercise the actual USB state machine with no device access.
#include <assert.h>
#include <stdlib.h>
#include "Matrix.h"
typedef unsigned char Byte;
typedef void *Obj;
typedef struct{Obj control;long port;} Wired;
typedef struct{Obj dev;long port,width;} Receiver;
static bool sending;
static int busyOp,op,writes,reads;
static char message[400];
static void js(const char*s){snprintf(message,sizeof message,"%s",s);}
#define closeDev(a,b) ((void)0)
#define openDev(a,b) 0
#define releaseWired(w) ((void)0)
#define releaseReceiver(x) ((void)0)
#define locateWired(w) ((w)->port=123,(w)->control=(w),true)
#define receiver(x) false
#define radioChunks(...) false
#define usleep(n) ((void)0)
static int writeReport(Obj d,int type,long id,const Byte *buf,long size){
 ++writes;
 if(buf[0]==4)op=buf[1];
 return 0;
}
static int readReport(Obj d,int type,long id,Byte *buf,long *n){
 reads++;buf[0]=4;buf[1]=op;buf[3]=op==busyOp?255:op==-busyOp?0:1;
 if(busyOp==-1)buf[1]=99;
 return 0;
}
#include "Live.h"
int main(void){
 char frame[571];memset(frame,'0',570);frame[570]=0;
 beginLighting("live:start:456:4");assert(!liveDev&&!writes&&strstr(message,"streamID===4"));
 beginLighting("live:music:123:5");assert(liveDev&&musicStream&&strstr(message,"streamID===5"));
 livePages=167;busyOp=32;
 liveFrame(frame);
 assert(liveDev&&writes==1&&reads==2&&strstr(message,"musicSkipped(80)"));
 liveFrame(frame);assert(strstr(message,"musicSkipped(160)"));
 busyOp=0;liveFrame(frame);assert(liveDev&&livePages==168&&skipped==0);
 busyOp=2;liveFrame(frame);assert(liveDev&&skipped==1);
 busyOp=0;liveFrame(frame);assert(liveDev&&livePages==169);
 busyOp=-2;liveFrame(frame);assert(liveDev&&skipped==1&&livePages==169);
 busyOp=-32;liveFrame(frame);assert(liveDev&&skipped==2);
 busyOp=0;liveFrame(frame);assert(liveDev&&livePages==170&&!skipped);
 busyOp=32;for(int i=0;i<9;i++)liveFrame(frame);
 assert(!liveDev&&strstr(message,"04 20 00 FF"));
 startLive(true,123);busyOp=-1;liveFrame(frame);assert(!liveDev);
 startLive(false,123);busyOp=32;liveFrame(frame);assert(!liveDev);
 puts("PASS busy at frame 168, bounded recovery, invalid replies stop");
}
