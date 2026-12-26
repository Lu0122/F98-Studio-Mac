#include "Spectrum.h"
#include <assert.h>
#include <stdio.h>
int main(void){
 Spectrum s={0};spectrumInit(&s);assert(s.fft);
 int result[18],frequencies[]={100,1000,4000,0};
 for(int i=0;i<4;i++){
  int hz=frequencies[i];float input[4096];
  for(int j=0;j<4096;j++)input[j]=hz?.1*sin(2*M_PI*hz*j/48000):0;
  spectrumFeed(&s,input,480,result);spectrumFeed(&s,input+480,3616,result);
  int top=0;
  for(int j=1;j<18;j++)if(result[j]>result[top])top=j;
  printf("%d Hz -> band %d level %d\n",hz,top+1,result[top]);
  if(hz)assert((top==(int[]){1,9,14}[i] && result[top]>700));
  else assert(result[top]==0);
 }
 vDSP_destroy_fftsetup(s.fft);
}
