// Only light packets are allowed here. Bind each edit to the detected port
// again at send time, even if the device was unplugged during the debounce.
static int applyBacklight(const char *bus,long port,const char *args){
 unsigned char packet[32];
 if(port<=0||port>0xffffffffL||!radioPacket(args,packet)||packet[0]!=5)return 1;
 if(!strcmp(bus,"usb")){
  Wired w={0};
  int result=1;
  if(locateWired(&w)&&w.control&&w.port==port){
   result=2;
   if(openDev(w.control,0)==0){
    Byte body[64]={0};
    // Both interfaces encode the same 14 lighting bytes, then AA 55.
    memcpy(body,packet+3,16);
    if(transaction(w.control,body,19,1))result=0;
    closeDev(w.control,0);
   }
  }
  releaseWired(&w);
  return result;
 }
 if(!strcmp(bus,"rf")){
  Receiver x={0};
  if(!receiver(&x))return 1;
  int result=1;
  if(x.port==port&&x.width==32){
   result=2;
   if(openDev(x.dev,0)==0){
    unsigned char begin[32]={15};tagPacket(begin);
    if(!writeReport(x.dev,1,0,begin,sizeof begin)){
     usleep(50000);
     if(!writeReport(x.dev,1,0,packet,sizeof packet))result=0;
    }
    closeDev(x.dev,0);
   }
  }
  releaseReceiver(&x);
  return result;
 }
 return 1;
}
static void backlight(const char *request){
 unsigned revision=0;long port=0;char bus[4]={0},args[48]={0},script[80];
 int used=0;
 if(sscanf(request,"%10u:%3[a-z]:%10ld:%41[0-9A-Fa-f,]%n",&revision,bus,&port,args+6,&used)!=4||!used||request[used])return;
 memcpy(args,"light:",6);
 int result=applyBacklight(bus,port,args);
 snprintf(script,sizeof script,"lightDone(%u,%d)",revision,result);js(script);
}
