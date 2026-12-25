// No IO libraries. Feed the real board dispatcher fake device and report callbacks.
#include <assert.h>
#include <stdlib.h>
#include "Matrix.h"
#include "RadioPacket.h"
typedef unsigned char Byte;
typedef void *Obj;
typedef void (*InputCallback)(void*,int,void*,int,unsigned,unsigned char*,long);
typedef struct {Obj control;long port;} Wired;
typedef struct {Obj dev;long port,width;} Receiver;
static int sending,commands[32],blocks[32],ncmd,npage,failAt=-1;
static Byte last[64],options[64];
static int writeReport(Obj dev,int type,long id,const Byte*buf,long n){
 assert(n==64&&type==2&&id==0);
 if(failAt==npage++)return 1;
 memcpy(last,buf,64);
 if(buf[0]==4){commands[ncmd]=buf[1];blocks[ncmd++]=buf[8];}
 if(buf[0]==0&&buf[1]==1)memcpy(options,buf,64);
 return 0;
}
static int readReport(Obj dev,int type,long id,Byte*buf,long*n){memcpy(buf,last,64);buf[3]=1;return 0;}
#define usleep(n) ((void)0)
#include "DeviceTx.h"
#define locateWired(w) ((w)->port=123,(w)->control=(w),1)
#define releaseWired(w) ((void)0)
#define openDev(d,opt) 0
#define closeDev(d,opt) ((void)0)
#define releaseReceiver(w) ((void)0)
#define receiver(w) 0
#define prop(d,k) 32
#define io NULL
#define RTLD_DEFAULT NULL
#define dlsym(d,s) NULL
#define str(s) (s)
#define alert(s,t) ((s)!=NULL)
#define js(x) ((void)(x))
static long responseSize;
static Byte decoded[3584];
static Obj decode(const char*s){
 const char *abc="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
 unsigned val=0,bits=0;responseSize=0;
 for(;*s&&*s!='=';s++){
  const char *ch=strchr(abc,*s);if(!ch)return NULL;
  val=(val<<6)+(unsigned)(ch-abc);bits+=6;
  if(bits>=8){bits-=8;if(responseSize>=3584)return NULL;decoded[responseSize++]=(val>>bits)&255;}
 }
 return decoded;
}
static bool decodeBlock(const char*encoded,Byte*bytes,long size){
 if(!decode(encoded)||size!=responseSize)return false;
 memcpy(bytes,decoded,size);return true;
}
#include "Board.h"
int main(int argc,char**argv){
 assert(argc==3);Byte rgb[576]={0},stream[512],rf[32];assert(!transientFrame(rgb,stream));assert(radioPacket("light:1,5,4,abcd12,0,0",rf)&&rf[0]==5);assert(commitColors((void*)1,rgb));ncmd=0;
 boardWrite(argv[1]);
 int expected[]={25,21,2,24,17,2,240,24,39,2,240};
 assert(ncmd==11&&!memcmp(commands,expected,sizeof expected));
 assert(blocks[1]==8&&blocks[4]==9&&blocks[8]==9);
 ncmd=0;boardWrite(argv[2]);
 assert(ncmd==3&&commands[1]==23&&options[2]==1&&options[6]==2&&options[8]==2&&options[62]==170);
 ncmd=0;boardWrite("usb:999:defaults:reset");assert(ncmd==0);
 failAt=npage;boardWrite(argv[1]);assert(!ncmd);
 puts("PASS simulated board commands only, 0 hardware writes");
}
