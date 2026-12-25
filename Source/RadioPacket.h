#include <stdio.h>
#include <string.h>
#include <stdbool.h>
static void tagPacket(unsigned char *p){
 unsigned int sum=0;
 for(int i=0;i<31;i++)sum+=p[i];
 p[31]=(unsigned char)sum;
}
static bool radioPacket(const char *s,unsigned char *p){
 int end=-1;unsigned fx,b,v,r,g,bl,d,rain;
 memset(p,0,32);
 if(sscanf(s,"light:%2u,%1u,%1u,%2x%2x%2x,%1u,%1u%n",&fx,&b,&v,&r,&g,&bl,&d,&rain,&end)==8&&end>0&&!s[end]&&fx<20&&b<=5&&v<=5&&d<2&&rain<2){
  p[0]=5;p[3]=fx;
  if(fx){p[4]=r;p[5]=g;p[6]=bl;p[11]=rain;p[12]=b;p[13]=v;p[14]=d;}
 }else return false;
 p[1]=16;p[17]=170;p[18]=85;tagPacket(p);return true;
}
