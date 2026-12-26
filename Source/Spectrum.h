// 2048 samples at 48 kHz, Hann window, 50% overlap, 18 independent columns.
#include <Accelerate/Accelerate.h>
#include <math.h>
#include <string.h>
typedef struct {
 FFTSetup fft;
 float samples[2048],window[2048],work[2048],re[1024],im[1024],power[1024];
 size_t used;float rate;
} Spectrum;
static void spectrumInit(Spectrum *s){
 s->rate=48000;
 s->fft=vDSP_create_fftsetup(11,kFFTRadix2);
 vDSP_hann_window(s->window,2048,vDSP_HANN_DENORM);
}
static void spectrumRead(Spectrum *s,int bands[18]){
 static const float edges[]={35,70,106,155,215,295,400,540,720,960,1280,1700,2250,3000,4000,5400,7200,9600,12000};
 DSPSplitComplex z={s->re,s->im};
 vDSP_vmul(s->samples,1,s->window,1,s->work,1,2048);
 vDSP_ctoz((DSPComplex*)s->work,2,&z,1,1024);
 vDSP_fft_zrip(s->fft,&z,1,11,FFT_FORWARD);
 s->im[0]=0;
 vDSP_zvmags(&z,1,s->power,1,1024);
 for(int i=0;i<18;i++){
  float peak=0;
  for(int j=ceilf(edges[i]*2048/s->rate);j<1024&&j<ceilf(edges[i+1]*2048/s->rate);j++)peak=fmaxf(peak,s->power[j]);
  float db=10*log10f(peak/(1024*1024)+1e-12f);
  bands[i]=lroundf(1000*fminf(1,fmaxf(0,(db+67)/57)));
 }
}
static int spectrumFeed(Spectrum *s,const float *input,size_t n,int output[18]){
 if(!s->fft)return 0;
 int frames=0;
 while(n){
  size_t take=n<2048-s->used?n:2048-s->used;
  memcpy(s->samples+s->used,input,take*sizeof(float));
  n-=take;input+=take;s->used+=take;
  if(s->used==2048){
   spectrumRead(s,output);frames++;
   memmove(s->samples,s->samples+1024,1024*sizeof(float));s->used=1024;
  }
 }
 return frames;
}
