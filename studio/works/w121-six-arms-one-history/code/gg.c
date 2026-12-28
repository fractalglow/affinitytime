/* Six Arms, One History: Gravner & Griffeath's mesoscopic snow crystal model (Physica D 237, 2008),
   two-dimensional version, on a triangular lattice in axial coordinates (i,j); neighbours
   (i±1,j), (i,j±1), (i+1,j-1), (i-1,j+1).  Steps per time unit, as in the paper:
     i   diffusion   d' = mean of d over x and its 6 neighbours, attached neighbours replaced by d(x)
     ii  freezing    on the boundary: b += (1-kappa) d, c += kappa d, d = 0
     iii attachment  n = attached neighbours: n=1,2 needs b>=beta; n=3 needs b>=1, or (sum of d over
                     the neighbourhood < theta and b>=alpha); n>=4 always.  On attaching, c += b, b = 0
     iv  melting     on the boundary: d += mu b + gamma c, b *= (1-mu), c *= (1-gamma)
     v   noise       d *= 1 +/- sigma, each with probability 1/2
   The history (the environment the flake falls through) is a list of (time, factor): at that time
   the vapour everywhere off the crystal is multiplied by the factor, as in the paper's Fig. 15(d)-(f).
   usage: gg N steps every outdir   -> outdir/f_%05d.bin (uint16 c*20000 where attached, else 0),
   and outdir/log.txt (time, radius, rho_far) */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
typedef unsigned char u8;
static int N; static double *d,*b,*c,*d2; static u8 *a,*bd;
#define I(i,j) ((i)*N+(j))
static uint64_t rs=0x5eed2026ULL; static inline double rnd(){ rs^=rs<<13; rs^=rs>>7; rs^=rs<<17; return (rs>>11)*(1.0/9007199254740992.0); }
static int HX; static inline int hexd(int i,int j,int ci){ int q=i-ci, r=j-ci, s_=-q-r; int m=abs(q); if(abs(r)>m)m=abs(r); if(abs(s_)>m)m=abs(s_); return m; }
static u8 *in;
static const int DI[6]={1,-1,0,0,1,-1}, DJ[6]={0,0,1,-1,-1,1};
int main(int argc,char**argv){
  N=atoi(argv[1]); int steps=atoi(argv[2]), every=atoi(argv[3]); const char*out=argv[4];
  /* the stellar-dendrite attachment set of the paper's Fig. 15(d) */
  double rho=0.66, beta=1.6, alpha=0.4, theta=0.025, kappa=0.075, mu=0.015, gamma_=0.00005, sigma=getenv("SIGMA")?atof(getenv("SIGMA")):0.00001;
  if(getenv("SEED")) rs=strtoull(getenv("SEED"),0,10);
  /* the history: moist air; at 3000 a drier layer (vapour x0.6); at 6400 moist again (x1/0.6 * 0.95) */
  int ht[]={3600,8600}; double hf[]={0.60, 0.95/0.60}; int nh=getenv("NOHIST")?0:2;
  size_t M=(size_t)N*N;
  d=malloc(M*8); d2=malloc(M*8); b=calloc(M,8); c=calloc(M,8); a=calloc(M,1); bd=calloc(M,1);
  for(size_t k=0;k<M;k++) d[k]=rho;
  int cI=N/2, cJ=N/2; HX=N/2-3; in=calloc(M,1); for(int i=0;i<N;i++) for(int j=0;j<N;j++) in[I(i,j)]=hexd(i,j,cI)<=HX; a[I(cI,cJ)]=1; c[I(cI,cJ)]=1; d[I(cI,cJ)]=0;
  double rhofar=rho; int R=1; char fn[512]; snprintf(fn,512,"%s/log.txt",out); FILE*lg=fopen(fn,"w");
  uint16_t*buf=malloc(M*2); int fr=0;
  for(int t=0;t<=steps;t++){
    for(int h=0;h<nh;h++) if(t==ht[h]){ for(size_t k=0;k<M;k++) if(!a[k]) d[k]*=hf[h]; rhofar*=hf[h]; }
    int lo=2, hi=N-3; if(lo<1) lo=1; if(hi>N-2) hi=N-2;
    /* boundary flags */
    for(int i=lo;i<=hi;i++) for(int j=lo;j<=hi;j++){ int k=I(i,j); if(!in[k]) continue; bd[k]=0; if(a[k]) continue;
      for(int q=0;q<6;q++) if(a[I(i+DI[q],j+DJ[q])]){ bd[k]=1; break; } }
    /* i diffusion (off the crystal), reflecting at the crystal */
    for(int i=lo;i<=hi;i++) for(int j=lo;j<=hi;j++){ int k=I(i,j); if(!in[k]) continue; if(a[k]){ d2[k]=0; continue; }
      double s=d[k]; for(int q=0;q<6;q++){ int n=I(i+DI[q],j+DJ[q]); s+= a[n]? d[k] : d[n]; } d2[k]=s/7.0; }
    for(int i=lo;i<=hi;i++) for(int j=lo;j<=hi;j++){ int k=I(i,j); if(in[k]) d[k]=d2[k]; }
    /* the ring just outside the box keeps the far-field vapour */

    /* ii freezing */
    for(int i=lo;i<=hi;i++) for(int j=lo;j<=hi;j++){ int k=I(i,j); if(!in[k]) continue; if(!bd[k]) continue;
      b[k]+=(1-kappa)*d[k]; c[k]+=kappa*d[k]; d[k]=0; }
    /* iii attachment (decided on the state before any site in this step attaches) */
    static int *att=NULL; static int cap=0; int na=0; if(!att){ cap=1<<20; att=malloc(cap*sizeof(int)); }
    for(int i=lo;i<=hi;i++) for(int j=lo;j<=hi;j++){ int k=I(i,j); if(!in[k]) continue; if(!bd[k]) continue;
      int n=0; double sd=d[k]; for(int q=0;q<6;q++){ int m=I(i+DI[q],j+DJ[q]); if(a[m]) n++; else sd+=d[m]; }
      int ok = (n>=4) || ((n==1||n==2) && b[k]>=beta) || (n==3 && (b[k]>=1.0 || (sd<theta && b[k]>=alpha)));
      if(ok && na<cap) att[na++]=k; }
    for(int q=0;q<na;q++){ int k=att[q]; a[k]=1; c[k]+=b[k]; b[k]=0; d[k]=0;
      int i=k/N, j=k%N; int r=(int)ceil(sqrt((double)((i-cI)*(i-cI)+(j-cJ)*(j-cJ)+(i-cI)*(j-cJ))))+1; if(r>R) R=r; }
    /* iv melting, on sites that are still boundary */
    for(int i=lo;i<=hi;i++) for(int j=lo;j<=hi;j++){ int k=I(i,j); if(!in[k]) continue; if(!bd[k]||a[k]) continue;
      d[k]+=mu*b[k]+gamma_*c[k]; b[k]*=(1-mu); c[k]*=(1-gamma_); }
    /* v noise */
    if(sigma>0) for(int i=lo;i<=hi;i++) for(int j=lo;j<=hi;j++){ int k=I(i,j); if(!in[k]) continue; if(a[k]) continue; d[k]*= (rnd()<0.5)?(1+sigma):(1-sigma); }
    if(t%every==0 || 1.16*R>N/2-40){ for(size_t k=0;k<M;k++){ double v=a[k]?c[k]*20000.0:0; buf[k]=(uint16_t)(v>65535?65535:v); if(a[k]&&buf[k]==0) buf[k]=1; }
      snprintf(fn,512,"%s/f_%05d.bin",out,fr++); FILE*f=fopen(fn,"wb"); fwrite(buf,2,M,f); fclose(f);
      fprintf(lg,"%d %d %.5f\n",t,R,rhofar); fflush(lg); }
    if(1.16*R>N/2-40){ fprintf(stderr,"edge reached at t=%d\n",t); break; }
  }
  fclose(lg); return 0;
}
