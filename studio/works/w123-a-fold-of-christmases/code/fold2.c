// Felt distance with shortcuts. Days of 80 years (92 per year, every ~4 days).
// d'(i,j) = d(1-A), A = 0.995*x_i*x_j (x = Christmas presence). Felt distance d* = shortest path
// over: the thread (consecutive days) plus direct links between Christmas-season days (x>0.3).
// Then a stress layout of d* by SGD (Zheng, Pawar & Goodman 2019).
// Usage: fold2 EPOCHS out.xy [mode]   mode 0: d* (shortcuts), 1: d' direct (no shortcuts)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define YEARS 80
#define PER 92
#define N (YEARS*PER+1)
static float tday[N], xm[N];
static float *D;
static unsigned long long rs=88172645463325252ULL;
static inline unsigned long long xr(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs;}
static float presence(float off){
  float peak=expf(-(off/3.0f)*(off/3.0f));
  float lo=1.0f/(1.0f+expf(-(off+24.0f)/1.5f)), hi=1.0f/(1.0f+expf((off-12.0f)/1.5f));
  float plateau=0.35f*lo*hi; return peak>plateau?peak:plateau; }
static float dp(int i,int j){ float d=fabsf(tday[j]-tday[i]); return d*(1-0.995f*xm[i]*xm[j]); }
// heap
static int hp[N], pos[N], hn; static float dist[N];
static void up(int k){ while(k){int p=(k-1)/2; if(dist[hp[p]]<=dist[hp[k]])break; int t=hp[p];hp[p]=hp[k];hp[k]=t; pos[hp[p]]=p;pos[hp[k]]=k;k=p;} }
static void down(int k){ for(;;){int l=2*k+1,r=l+1,m=k; if(l<hn&&dist[hp[l]]<dist[hp[m]])m=l; if(r<hn&&dist[hp[r]]<dist[hp[m]])m=r; if(m==k)break; int t=hp[m];hp[m]=hp[k];hp[k]=t;pos[hp[m]]=m;pos[hp[k]]=k;k=m;} }
static void relax(int v,float nd){ if(nd<dist[v]){ if(pos[v]<0){dist[v]=nd;hp[hn]=v;pos[v]=hn;hn++;up(hn-1);} else {dist[v]=nd;up(pos[v]);} } }
int main(int argc,char**argv){
  int E=atoi(argv[1]); int mode=argc>3?atoi(argv[3]):0;
  double step=365.25/PER;
  for(int i=0;i<N;i++){ tday[i]=i*step; float y=fmodf(tday[i],365.25f); float off=y>182.6f?y-365.25f:y; xm[i]=presence(off); }
  int hub[N],nh=0; for(int i=0;i<N;i++) if(xm[i]>0.3f) hub[nh++]=i;
  fprintf(stderr,"hubs %d\n",nh);
  D=malloc((size_t)N*N*sizeof(float));
  if(mode==1){ for(int i=0;i<N;i++)for(int j=0;j<N;j++) D[(size_t)i*N+j]= i==j?0:dp(i,j); }
  else for(int s=0;s<N;s++){
    for(int i=0;i<N;i++){dist[i]=1e30f;pos[i]=-1;} hn=0; dist[s]=1e30f; relax(s,0);
    static char done[N]; memset(done,0,N);
    while(hn){ int u=hp[0]; done[u]=1; hn--; if(hn){hp[0]=hp[hn];pos[hp[0]]=0;down(0);} pos[u]=-2;
      float du=dist[u];
      if(u>0&&!done[u-1]) relax(u-1,du+dp(u,u-1));
      if(u<N-1&&!done[u+1]) relax(u+1,du+dp(u,u+1));
      if(xm[u]>0.3f) for(int h=0;h<nh;h++){int v=hub[h]; if(!done[v]) relax(v,du+dp(u,v));}
    }
    for(int i=0;i<N;i++) D[(size_t)s*N+i]=dist[i];
  }
  FILE*f=fopen("D.bin","wb"); fwrite(D,sizeof(float),(size_t)N*N,f); fclose(f);
  // layout
  static double X[N][2];
  for(int i=0;i<N;i++){X[i][0]=((xr()%20001)/10000.0-1)*500; X[i][1]=((xr()%20001)/10000.0-1)*500;}
  long long M=(long long)N*(N-1)/2; int*pi=malloc(M*4),*pj=malloc(M*4); long long m=0; double wmin=1e30,wmax=0;
  for(int i=0;i<N;i++)for(int j=i+1;j<N;j++){pi[m]=i;pj[m]=j;m++; double d=D[(size_t)i*N+j]; double w=1/(d*d); if(w<wmin)wmin=w; if(w>wmax)wmax=w;}
  double emax=1/wmin, emin=0.01/wmax, lam=log(emax/emin)/(E-1);
  for(int e=0;e<E;e++){ double eta=emax*exp(-lam*e);
    for(long long k=M-1;k>0;k--){long long r=xr()%(k+1); int a=pi[k];pi[k]=pi[r];pi[r]=a; a=pj[k];pj[k]=pj[r];pj[r]=a;}
    for(long long k=0;k<M;k++){int i=pi[k],j=pj[k]; double d=D[(size_t)i*N+j];
      double dx=X[i][0]-X[j][0],dy=X[i][1]-X[j][1],l=sqrt(dx*dx+dy*dy)+1e-9; double mu=eta/(d*d); if(mu>1)mu=1; double r=mu*(l-d)/(2*l);
      X[i][0]-=r*dx;X[i][1]-=r*dy;X[j][0]+=r*dx;X[j][1]+=r*dy;} }
  double s=0; for(long long k=0;k<M;k++){int i=pi[k],j=pj[k];double d=D[(size_t)i*N+j];double dx=X[i][0]-X[j][0],dy=X[i][1]-X[j][1];double l=sqrt(dx*dx+dy*dy);s+=(l-d)*(l-d)/(d*d);}
  fprintf(stderr,"stress/pair %.4f\n",s/M);
  f=fopen(argv[2],"wb"); fwrite(X,sizeof(X),1,f); fclose(f);
}
