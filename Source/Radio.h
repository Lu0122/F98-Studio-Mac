#include "RadioPacket.h"
// Match a unique vendor collection. Never match Apple keyboards by IDs alone.
typedef struct {Obj manager,set,dev;long port,width;} Receiver;
static void releaseReceiver(Receiver *x){
 if(x->set)releaseCF(x->set);
 if(x->manager)releaseCF(x->manager);
 memset(x,0,sizeof(*x));
}
static bool receiver(Receiver *x){
 if(!resolveIO())return false;
 x->manager=managerCreate(NULL,0);if(!x->manager)return false;
 Obj dict=newObj("NSMutableDictionary");
 const char*keys[]={"VendorID","ProductID","PrimaryUsagePage"};
 long vals[]={0x05ac,0x024f,0xff60};
 for(int j=0;j<3;j++)M(void,Obj,Obj)(dict,sel("setObject:forKey:"),M(Obj,long)(cls("NSNumber"),sel("numberWithLong:"),vals[j]),str(keys[j]));
 match(x->manager,dict);M(void)(dict,sel("release"));
 x->set=devices(x->manager);
 if(x->set&&M(long)(x->set,sel("count"))==1){
  x->dev=get(x->set,"anyObject");
  Obj name=property(x->dev,str("Product"));
  x->port=prop(x->dev,"LocationID");
  x->width=prop(x->dev,"MaxOutputReportSize");
  if(prop(x->dev,"PrimaryUsage")==0x61&&name&&txt(name)&&!strcasecmp(txt(name),"F98Pro V3 Dongle")&&x->port>0&&x->port<=0xffffffffL)return true;
 }
 releaseReceiver(x);return false;
}
static long radioPort(void){
 Receiver x={0};
 if(!receiver(&x))return 0;
 long port=x.port;releaseReceiver(&x);return port;
}
static void radio(const char *s){
 Receiver x={0};
 if(!receiver(&x)){
  js("foundReceiver(0,0)");return;
 }
 if(!strcmp(s,"check")){
  char status[120];snprintf(status,sizeof status,"foundReceiver(%ld,%ld)",x.port,x.width);js(status);
  releaseReceiver(&x);return;
 }
 releaseReceiver(&x);
}
