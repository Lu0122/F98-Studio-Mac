// No HID dependencies here: use the same state machine for simulation and USB.
#include <stdint.h>
#include <string.h>
#include <stdbool.h>
#include <stddef.h>
typedef struct {
 void *ctx;
 bool (*command)(void*,unsigned char*);
 bool (*page)(void*,const unsigned char*,int,int);
} ScreenSink;
static bool validPayload(const unsigned char*data,size_t len){
 if(!data||len<4096||len%4096||data[0]<1||data[0]>141)return false;
 size_t used=256+64800u*data[0];
 if(len!=((used+4095)/4096)*4096)return false;
 for(int i=1;i<=data[0];i++)if(!data[i])return false;
 for(int i=data[0]+1;i<256;i++)if(data[i])return false;
 for(size_t i=used;i<len;i++)if(data[i])return false;
 return true;
}
static int upload(ScreenSink sink,const unsigned char*data,size_t len){
 if(!validPayload(data,len))return -1;
 int pages=(int)(len/4096);
 unsigned char begin[64]={4,24},header[64]={4,114,1},end[64]={4,2};
 header[8]=(unsigned char)pages;header[9]=(unsigned char)(pages>>8);
 if(!sink.command(sink.ctx,begin))return -2;
 int status=-3;
 if(sink.command(sink.ctx,header)){
  status=0;
  for(int i=0;i<pages;i++){
   // The V3 driver pads the unused header bytes and final page with FF.
   // Keep the editor representation zero-filled for validation and editing.
   unsigned char wire[4096];size_t used=256+64800u*data[0];
   memcpy(wire,data+(size_t)i*4096,sizeof wire);
   if(i==0)memset(wire+1+data[0],0xff,255-data[0]);
   if(i==pages-1&&used<len)memset(wire+4096-(len-used),0xff,len-used);
   if(!sink.page(sink.ctx,wire,i+1,pages)){status=i+1;break;}
  }
 }
 if(!sink.command(sink.ctx,end)&&!status)status=-4;
 return status;
}
