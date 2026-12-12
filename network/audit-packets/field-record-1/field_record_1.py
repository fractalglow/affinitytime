import numpy as np, pandas as pd, json, os
from PIL import Image
raw='./raw/'  # put the two CSVs here
out='field_station'; os.makedirs(out,exist_ok=True)
rng=np.random.default_rng(20261211)

def wins(x,w):
    X=np.lib.stride_tricks.sliding_window_view(x,w)
    X=X-X.mean(1,keepdims=True); n=np.linalg.norm(X,axis=1,keepdims=True); n[n==0]=1
    return X/n
def affinity(X): return np.clip(X@X.T,0,1)          # correlation of windows, negatives to 0
def lagprof(A):
    n=len(A); return np.array([np.mean(np.diagonal(A,k)) for k in range(n)])
def det(A,rate=0.10,L=4,excl=2):
    n=len(A); iu=np.triu_indices(n,excl+1); thr=np.quantile(A[iu],1-rate)
    R=(A>=thr); R=np.triu(R,excl+1)
    tot=R.sum(); on=0
    for k in range(excl+1,n):
        d=np.diagonal(R,k).astype(int)
        if d.sum()==0: continue
        e=np.diff(np.r_[0,d,0]); s=np.where(e==1)[0]; t=np.where(e==-1)[0]
        ln=t-s; on+=ln[ln>=L].sum()
    return on/tot if tot else 0
def block_shuffle(x,b):
    nb=len(x)//b; blocks=[x[i*b:(i+1)*b] for i in range(nb)]
    idx=rng.permutation(nb); return np.concatenate([blocks[i] for i in idx]+[x[nb*b:]])
def save_map(A,path,col):
    img=(np.clip(A,0,1)**1.2*255).astype(np.uint8)
    c=np.array(col,float)/255
    rgb=(img[...,None]*c).astype(np.uint8)
    Image.fromarray(rgb).resize((600,600),Image.BILINEAR).save(path)

res={}
# ---- sunspots: monthly 1749-1983 -> quarterly means, 13-quarter? use 2-year windows
s=pd.read_csv(raw+'monthly-sunspots.csv'); s['t']=pd.to_datetime(s['Month'])
q=s.set_index('t')['Sunspots'].resample('QS').mean().values
X=wins(q,8)            # 8 quarters = 2 years per moment
A=affinity(X); lp=lagprof(A)
lags_q=np.arange(len(lp)); yrs=lags_q/4
m=(yrs>=6)&(yrs<=16); k=lags_q[m][np.argmax(lp[m])]
Ak=lp[k]; d=k/4
D=det(A); Ds=[det(affinity(wins(block_shuffle(q,8),8))) for _ in range(10)]
save_map(A,out+'/sunspots_map.png',(255,196,92))
res['sunspots']=dict(source='monthly mean sunspot number, 1749-01 to 1983-12, public copy github.com/jbrownlee/Datasets (monthly-sunspots.csv)',
  months=len(s),moments=len(X),moment='2-year window of quarterly means',
  return_years=round(d,2),return_A=round(float(Ak),3),folded_years=round(d*(1-Ak),2),
  DET=round(D,3),DET_shuffled_mean=round(float(np.mean(Ds)),3),DET_shuffled_max=round(float(np.max(Ds)),3),
  lag_profile=[round(float(v),4) for v in lp[:4*40]], lag_unit_years=0.25)
# ---- CO2 at Mauna Loa: monthly
c=pd.read_csv(raw+'co2-mm-mlo.csv')
v=c['Average'].astype(float).where(lambda x:x>0).interpolate().values
tr=c['Trend'].astype(float).where(lambda x:x>0).interpolate().values
first,last=c['Date'].iloc[0],c['Date'].iloc[-1]
# level map: affinity by closeness of level, scale = one year's seasonal swing
sw=np.median([np.ptp(v[i:i+12]) for i in range(0,len(v)-12,12)])
Al=np.exp(-np.abs(v[:,None]-v[None,:])/sw)
lpl=lagprof(Al)
# seasonal map: detrended, 12-month windows
Xd=wins(v-tr,6); Ad=affinity(Xd); lpd=lagprof(Ad)
kd=6+np.argmax(lpd[6:24])
Dd=det(Ad); Dds=[det(affinity(wins(block_shuffle(v-tr,12),6))) for _ in range(10)]
save_map(Al,out+'/co2_level_map.png',(120,210,255))
save_map(Ad,out+'/co2_season_map.png',(140,255,190))
res['co2']=dict(source='NOAA GML Mauna Loa monthly mean CO2, via github.com/datasets/co2-ppm',first=first,last=last,months=len(v),
  ppm_first=round(float(v[0]),2),ppm_last=round(float(v[-1]),2),seasonal_swing_ppm=round(float(sw),2),
  level_A_1yr=round(float(lpl[12]),3),level_A_10yr=round(float(lpl[120]),3),level_A_30yr=round(float(lpl[360]),3),
  season_return_months=int(kd),season_return_A=round(float(lpd[kd]),3),season_folded_months=round(kd*(1-lpd[kd]),2),
  season_DET=round(Dd,3),season_DET_shuffled_mean=round(float(np.mean(Dds)),3))
json.dump(res,open(out+'/field_station_1.json','w'),indent=1)
for k_,r in res.items(): print(k_,{a:b for a,b in r.items() if a!='lag_profile'})