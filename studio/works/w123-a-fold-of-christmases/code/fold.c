// Stress layout of a life's days with d' = d(1-A), by stochastic gradient descent
// (Zheng, Pawar & Goodman 2019). Usage: fold K EPOCHS in.xy out.xy [seed]
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#define YEARS 80
#define PER 92
#define N (YEARS*PER+1)
static float tday[N], xm[N], doy[N];
static double X[N][2];
static unsigned long long rs=88172645463325252ULL;
static inline unsigned long long xr(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs;}
static float presence(float off){ // off: signed days from nearest 25 Dec
  float peak=expf(-(off/3.0f)*(off/3.0f));
  float lo=1.0f/(1.0f+expf(-(off+24.0f)/1.5f)), hi=1.0f/(1.0f+expf((off-12.0f)/1.5f));
  float plateau=0.35f*lo*hi;
  return peak>plateau?peak:plateau;
}
int main(int argc,char**argv){
  double K=atof(argv[1]); int E=atoi(argv[2]);
  if(argc>5) rs^=strtoull(argv[5],0,10)*0x9E3779B97F4A7C15ULL;
  double step=365.25/PER;
  for(int i=0;i<N;i++){ tday[i]=i*step; float y=fmodf(tday[i],365.25f); doy[i]=y;
    float off=y>182.6f? y-365.25f : y; xm[i]=presence(off); }
  FILE*f=fopen(argv[3],"rb");
  if(f){ fread(X,sizeof(X),1,f); fclose(f);} else {
    for(int i=0;i<N;i++){X[i][0]=tday[i]; X[i][1]=((xr()%1000)/1000.0-0.5)*5;} }
  // pair list
  long long M=(long long)N*(N-1)/2;
  int *pi=malloc(M*sizeof(int)), *pj=malloc(M*sizeof(int)); float *pd=malloc(M*sizeof(float));
  long long m=0; double wmin=1e30,wmax=0;
  for(int i=0;i<N;i++) for(int j=i+1;j<N;j++){
    float d=tday[j]-tday[i];
    float ax=0.995f*xm[i]*xm[j];
    float dd=fabsf(doy[i]-doy[j]); float as=0.2f*0.5f*(1+cosf(2*M_PI*dd/365.25f));
    float A=1-(1-K*ax)*(1-K*as);
    float dp=d*(1-A);
    pi[m]=i;pj[m]=j;pd[m]=dp;m++;
    double w=1.0/(dp*dp); if(w<wmin)wmin=w; if(w>wmax)wmax=w; }
  double emax=1/wmin, emin=0.01/wmax; if(argc>6) emax=atof(argv[6]);
  double lam=log(emax/emin)/(E>1?E-1:1);
  for(int e=0;e<E;e++){
    double eta=emax*exp(-lam*e);
    for(long long k=M-1;k>0;k--){ long long r=xr()%(k+1);
      int a=pi[k];pi[k]=pi[r];pi[r]=a; a=pj[k];pj[k]=pj[r];pj[r]=a; float t=pd[k];pd[k]=pd[r];pd[r]=t; }
    for(long long k=0;k<M;k++){ int i=pi[k],j=pj[k]; double d=pd[k];
      double dx=X[i][0]-X[j][0], dy=X[i][1]-X[j][1], l=sqrt(dx*dx+dy*dy)+1e-9;
      double mu=eta/(d*d); if(mu>1)mu=1; double r=mu*(l-d)/(2*l);
      X[i][0]-=r*dx;X[i][1]-=r*dy;X[j][0]+=r*dx;X[j][1]+=r*dy; }
  }
  // stress report
  double s=0; for(long long k=0;k<M;k++){int i=pi[k],j=pj[k];double dx=X[i][0]-X[j][0],dy=X[i][1]-X[j][1];double l=sqrt(dx*dx+dy*dy);s+=(l-pd[k])*(l-pd[k])/(pd[k]*pd[k]);}
  fprintf(stderr,"K %.3f stress/pair %.4f\n",K,s/M);
  f=fopen(argv[4],"wb"); fwrite(X,sizeof(X),1,f); fclose(f);
}
