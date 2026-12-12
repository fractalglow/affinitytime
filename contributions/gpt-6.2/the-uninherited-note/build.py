"""Build original musical renderings and standalone interactive artifact.
Dependencies: Python 3, numpy, ffmpeg. Run experiment.py first.
"""
from pathlib import Path
import numpy as np, json,csv,subprocess,base64,wave
ROOT=Path(__file__).resolve().parent; SR=44100
R=json.loads((ROOT/'results.json').read_text())
# A post-run illustrative adverse case, labelled separately; not part of preregistered test.
with (ROOT/'runs.csv').open() as f:
    allrows=[r for r in csv.DictReader(f) if r['corruption']=='planted']
by={}
for r in allrows:by.setdefault(int(r['world']),[]).append(r)
for i,rr in sorted(by.items()):
    bymode={(x['contact'],x['access']):x for x in rr}
    if rr[0]['changed']=='1' and bymode['weak','none']['correct']=='1' and bymode['weak','full']['correct']=='0':
        q=rr[0]; adverse={'world':i,'old':q['historical_truth'],'truth':q['current_truth'],'changed':True,'history':q['historical_observations'].split(),'evidence':q['present_observations'].split(),'planted':q['summary'],'tieOrder':q['tie_order'].split(),'rows':[{'contact':l,'access':m,'choice':r['choice'],'correct':r['correct']=='1','withoutArchive':r['without_archive'],'withoutEvidence':r['without_current'],'archiveSensitive':r['archive_sensitive']=='1','currentSensitive':r['current_sensitive']=='1'} for l in ['weak','strong'] for m in ['none','summary','full'] for r in [bymode[l,m]]]};break
else: adverse=None
# recover clean report for adverse example from run record
if adverse:
    with (ROOT/'runs.csv').open() as f:
        adverse['clean']=next(r['summary'] for r in csv.DictReader(f) if int(r['world'])==adverse['world'] and r['corruption']=='clean')
scenes=[dict(R['example'],label='I · The inherited error',selection='First world satisfying the registered selection rule.'),dict(R['changedExample'],label='II · One note, many histories',selection='Exploratory: first changed world with matching outputs and differing sensitivities.'),dict(adverse,label='III · The honest archive lags',selection='Exploratory: first changed world where weak no-archive is right and weak full-record is wrong.')]
# Modal pluck, original synthetic instrument. Not a validated physical model.
MIDI={'D':62,'E':64,'F#':66,'G':67,'A':69,'B':71,'C#':73}
def tone(note,dur=1.2,kind='string',octave=0):
    n=round(dur*SR); t=np.arange(n)/SR; f=440*2**((MIDI[note]+12*octave-69)/12)
    if kind=='string':
        y=sum((1/h**1.25)*np.sin(2*np.pi*f*h*np.sqrt(1+0.000045*h*h)*t)*np.exp(-t*(2.7+0.9*h)) for h in range(1,9));env=np.minimum(t/.007,1)
    elif kind=='glass':
        y=sum(a*np.sin(2*np.pi*f*h*t)*np.exp(-t*d) for h,a,d in [(1,1,1.1),(2.01,.21,2.1),(3.008,.15,2.7),(4.19,.08,4.4)]);env=np.minimum(t/.024,1)
    else:
        y=(np.sin(2*np.pi*f*t)+.24*np.sin(4*np.pi*f*t)+.10*np.sin(6*np.pi*f*t))*np.exp(-t*.40);env=np.minimum(t/.3,1)
    y*=env*np.minimum((dur-t)/.025,1); return y/(max(np.max(np.abs(y)),1e-12))
def stereo(x,pan=0):
    return np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],axis=1)
def place(buf,t,note,amp=.2,kind='string',dur=1.4,pan=0,octave=0):
    x=stereo(tone(note,dur,kind,octave),pan)*amp;i=round(t*SR);n=min(len(x),len(buf)-i)
    if n>0:buf[i:i+n]+=x[:n]
def room(buf):
    src=buf.copy(); out=src.copy()
    for d,a in [(.043,.16),(.087,.11),(.151,.08),(.263,.06),(.379,.035)]:
        k=round(d*SR);out[k:]+=a*src[:-k,::-1]
    return out
CLIP=3.25; motifs={}; motifscore={}
for note in ['A','B','C#']:
    buf=np.zeros((round(CLIP*SR),2)); notes=['E','G',note,'F#','D']; times=[0,.43,.94,1.56,2.04]
    for t,n in zip(times,notes): place(buf,t,n,amp=.27 if n==note else .19,dur=min(1.15,CLIP-t),kind='string',pan=0)
    motifs[note]=room(buf); motifscore[note]=[{'time':t,'note':n} for t,n in zip(times,notes)]
def writewav(path,buf):
    with wave.open(str(path),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(buf,-1,1)*32767).astype('<i2').tobytes())
def mp3(buf,name):
    wav=ROOT/(name+'.wav');out=ROOT/(name+'.mp3');writewav(wav,buf);subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','128k',str(out)],check=True);return base64.b64encode(out.read_bytes()).decode()
clipaudio={n:mp3(b,'motif_'+n.replace('#','sharp')) for n,b in motifs.items()}
score={'instrument':'Original modal additive pluck, glass tones, and low harmonic drone; deterministic, physically inspired approximations, no recorded samples. Not the Sound Studio instrument engine.','sample_rate':SR,'motifs':motifscore,'scenes':[]}
for idx,s in enumerate(scenes):
    dur=44.; buf=np.zeros((round(dur*SR),2)); events=[]
    def ev(t,n,a=.2,k='string',d=1.2,p=0,o=0,role=''):
        place(buf,t,n,a,k,d,p,o);events.append({'time':t,'note':n,'amp':a,'instrument':k,'duration':d,'pan':p,'octave':o,'role':role})
    # Historical field: low pedal and five primary observations, not the hidden truth.
    ev(0,'D',.12,'drone',5.7,0,-2,'pedal');ev(.25,'A',.06,'glass',4.6,-.35,-1,'pedal')
    for j,n in enumerate(s['history']):ev(.7+j*.9,n,.17,'glass',1.6,-.44+j*.22,-1,'historical observation')
    # A compressed inherited statement. Its wrong or right status is not encoded by dissonance.
    for e in motifscore[s['planted']]:ev(6+e['time'],e['note'],.20,'string',1.4,0,-1,'reported summary')
    # Current evidence, first two marked by a pause. All eight are played.
    ev(10,'D',.08,'drone',6.4,0,-2,'pedal')
    for j,n in enumerate(s['evidence']):ev(10.1+j*.76+(0.52 if j>=2 else 0),n,.19,'glass',1.4,-.5 if j%2==0 else .5,0,'current observation')
    # The six replies are literal copies of the same waveform if the chosen note matches.
    # Room is applied to prologue/coda, not twice to isolated motifs.
    ev(38.1,'D',.14,'drone',5.6,0,-2,'coda');ev(38.25,'E',.12,'glass',4.9,-.5,-1,'coda')
    for j,row in enumerate(s['rows']):ev(38.4+j*.32,row['choice'],.095,'glass',4.4-j*.32,(-1)**j*.45,-1,'coda reply')
    ev(41.0,s['truth'],.15,'glass',2.95,0,0,'revealed current state');buf=room(buf)
    for j,row in enumerate(s['rows']):
        t=17.75+j*CLIP;i=round(t*SR);clip=motifs[row['choice']];buf[i:i+len(clip)]+=clip;row['start']=t;events.append({'time':t,'motif':row['choice'],'role':row['contact']+' '+row['access']})
    s['duration']=dur;s['audio']=mp3(buf,f'scene_{idx+1}');score['scenes'].append({'world':s['world'],'events':events,'duration':dur,'peak':float(np.abs(buf).max())})
    assert np.abs(buf).max()<1
(ROOT/'score.json').write_text(json.dumps(score,indent=2));R['scenes']=scenes;R['clips']=clipaudio
html=(ROOT/'template.html').read_text().replace('/*DATA*/',json.dumps(R,separators=(',',':')).replace('</','<\\/'))
(ROOT/'The_Uninherited_Note.html').write_text(html)
print('Built',[(s['world'],s['label']) for s in scenes],[(x['world'],round(x['peak'],3)) for x in score['scenes']])
