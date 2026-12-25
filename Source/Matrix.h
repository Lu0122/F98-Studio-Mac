static const unsigned char indices[]={1,2,3,4,5,6,7,8,9,10,11,12,13,119,19,20,21,22,23,24,25,26,27,28,29,30,31,103,32,33,34,122,37,38,39,40,41,42,43,44,45,46,47,48,49,67,50,51,52,123,55,56,57,58,59,60,61,62,63,64,65,66,85,68,69,70,73,74,75,76,77,78,79,80,81,82,83,84,101,86,87,88,106,91,92,93,94,95,96,98,99,100,102,104,105};
#include <stdbool.h>
#include <string.h>
#include <stdio.h>
static bool matrix(const char*s,unsigned char dst[576]){

 if(strlen(s)!=6*sizeof(indices)||strspn(s,"0123456789ABCDEFabcdef")!=strlen(s))return false;
 memset(dst,0,576);
 for(size_t i=0;i<sizeof(indices);i++){
  unsigned r,g,b;
  if(sscanf(s+i*6,"%2x%2x%2x",&r,&g,&b)!=3)return false;
  unsigned j=indices[i]*4;
  dst[j]=indices[i];dst[j+1]=r;dst[j+2]=g;dst[j+3]=b;
 }
 dst[574]=0xaa;dst[575]=0x55;return true;
}

static bool transientFrame(const unsigned char slots[576],unsigned char frame[512]){
 memset(frame,0,512);
 for(size_t i=0;i<sizeof(indices);i++){
  int j=indices[i]*4;if(slots[j]!=indices[i])return false;
  memcpy(frame+i*4,slots+j,4);
 }
 return true;
}
