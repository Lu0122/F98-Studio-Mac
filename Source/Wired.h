// Share one snapshot across both vendor interfaces. The keyboard input
// collection is only counted for presence. Never open it or read keystrokes.
typedef struct {
 Obj manager, devices, control, screen;
 long port;
 bool ambiguous, keyboard;
} Wired;
static void releaseWired(Wired *w){
 if(w->devices)releaseCF(w->devices);
 if(w->manager)releaseCF(w->manager);
 *w=(Wired){0};
}
static bool locateWired(Wired *w){
 if(!resolveIO()||!(w->manager=managerCreate(NULL,0)))return false;
 Obj dict=newObj("NSMutableDictionary");
 const char *keys[]={"VendorID","ProductID"};
 long values[]={0x0c45,0x800a};
 for(int i=0;i<2;i++)
  M(void,Obj,Obj)(dict,sel("setObject:forKey:"),M(Obj,long)(cls("NSNumber"),sel("numberWithLong:"),values[i]),str(keys[i]));
 match(w->manager,dict);M(void)(dict,sel("release"));
 w->devices=devices(w->manager);
 Obj list=get(w->devices,"allObjects");
 for(long i=0;i<M(long)(list,sel("count"));i++){
  Obj d=M(Obj,long)(list,sel("objectAtIndex:"),i);
  Obj name=property(d,str("Product")),bus=property(d,str("Transport"));
  if(!name||!txt(name)||strcasecmp(txt(name),"AULA-F98Pro V3")||
     !bus||!txt(bus)||strcmp(txt(bus),"USB"))continue;
  long port=prop(d,"LocationID");
  if(port<=0||port>0xffffffffL||(w->port&&w->port!=port)){w->ambiguous=true;break;}
  w->port=port;
  long page=prop(d,"PrimaryUsagePage"),usage=prop(d,"PrimaryUsage");
  if(page==1&&usage==6)w->keyboard=true;
  if(page==0xff13&&usage==1&&prop(d,"MaxFeatureReportSize")==64){
   if(w->control)w->ambiguous=true;
   w->control=d;
  }
  if(page==0xff68&&usage==0x61&&prop(d,"MaxInputReportSize")==64&&prop(d,"MaxOutputReportSize")==4096){
   if(w->screen)w->ambiguous=true;
   w->screen=d;
  }
 }
 if(w->ambiguous){w->port=0;w->control=w->screen=NULL;w->keyboard=false;}
 return true;
}
static long wiredPort(void){
 Wired w={0};
 locateWired(&w);
 long port=w.keyboard?w.port:0;
 releaseWired(&w);return port;
}

typedef struct {
 bool scanned, present, ambiguous, keyboard, control, screen, tested;
 long port, length;
 int controlError, screenError;
} WiredStatus;
static WiredStatus inspectWired(bool test){
 Wired w={0};
 WiredStatus s={0};
 s.scanned=locateWired(&w);
 s.port=w.port;s.present=w.port!=0;s.ambiguous=w.ambiguous;s.keyboard=w.keyboard;
 s.control=w.control!=NULL;s.screen=w.screen!=NULL;s.tested=test;
 if(test&&w.control){
  s.controlError=openDev(w.control,0);
  if(!s.controlError){
   Byte report[64]={0};long n=sizeof report;
   s.controlError=readReport(w.control,2,0,report,&n);
   if(!s.controlError)s.length=n;
   closeDev(w.control,0);
  }
 }
 if(test&&w.screen){
  s.screenError=openDev(w.screen,0);
  if(!s.screenError)closeDev(w.screen,0);
 }
 releaseWired(&w);return s;
}
static void showWired(WiredStatus s){
 char script[400];
 snprintf(script,sizeof script,
  "wiredStatus({port:%ld,scanned:%d,present:%d,ambiguous:%d,keyboard:%d,control:%d,screen:%d,"
  "tested:%d,length:%ld,controlError:%u,screenError:%u})",
  s.port,s.scanned,s.present,s.ambiguous,s.keyboard,s.control,s.screen,s.tested,s.length,
  (unsigned)s.controlError,(unsigned)s.screenError);
 js(script);
}
