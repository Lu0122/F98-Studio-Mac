// 64-byte feature reports on the vendor-defined interface only.
// Data pages have no opcode. The V3 sender requests an ACK for headers,
// not a GET_FEATURE for every intermediate page.
static bool featureCmd(Obj d,Byte op,Byte arg,Byte count,bool ack){
 Byte buf[64]={4,op,arg},answer[64]={0};buf[8]=count;
 if(writeReport(d,2,0,buf,64))return false;
 usleep(35000);
 if(!ack)return true;
 long len=64;
 return !readReport(d,2,0,answer,&len)&&len==64&&answer[0]==4&&answer[1]==op&&answer[3]==1;
}
static int transaction(Obj d,const Byte*body,int op,int pages){
 if(!body||pages<1||pages>56)return 0;
 const bool macro=op==0x15;
 if(!featureCmd(d,macro?0x19:0x18,0,0,true))return 0;
 if(!featureCmd(d,op,op==0x17?1:0,pages,true))return 0;
 for(int i=0;i<pages;i++){
  if(writeReport(d,2,0,body+i*64,64))return 0;
  usleep(35000);
 }
 if(!featureCmd(d,2,0,0,true))return 0;
 if(macro||op==0x17||op==0x28)return 1;
 return featureCmd(d,0xf0,0,0,false);
}
static bool commitColors(Obj dev,const Byte table[576]){
 Byte pre[64]={0x80};pre[9]=5;pre[14]=170;pre[15]=85;
 if(!transaction(dev,pre,0x13,1))return false;
 usleep(900000);
 return transaction(dev,table,0x23,9);
}
