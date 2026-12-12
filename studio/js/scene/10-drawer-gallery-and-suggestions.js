/* ================= drawer: gallery and suggestions ================= */
let galFilter='all'; try{ galFilter=localStorage.getItem('nls-gal')||'all'; }catch(e){}
function fillGalFilter(){ const sel=$('galFilter'); const keep=galFilter; const meds=new Map();
  for(const w of store.works.values()){ const ms=new Set([w.medium].concat(Array.isArray(w.media)?w.media:[])); ms.forEach(m=>{ if(m && m!=='mixed' && Engine.MEDIUM_NAMES[m]) meds.set(m,Engine.MEDIUM_NAMES[m]); }); }
  [...sel.querySelectorAll('option[data-m]')].forEach(o=>o.remove());
  [...meds.entries()].sort((a,b)=>a[1].localeCompare(b[1])).forEach(([m,l])=>{ const o=document.createElement('option'); o.value='m:'+m; o.dataset.m=m; o.textContent=l; sel.append(o); });
  sel.value=[...sel.options].some(o=>o.value===keep)?keep:'all'; galFilter=sel.value; }
$('galFilter').addEventListener('change',()=>{ galFilter=$('galFilter').value; try{ localStorage.setItem('nls-gal',galFilter); }catch(e){} renderGallery(); });
function renderGallery(){
  const ul=$('works'); ul.textContent=''; fillGalFilter();
  let list=[...store.works.values()].sort((a,b)=>(b.started||0)-(a.started||0));
  if(galFilter.startsWith('m:')){ const m=galFilter.slice(2); list=list.filter(w=>w.medium===m||(Array.isArray(w.media)&&w.media.includes(m))); }
  const heads=new Map();
  if(galFilter==='series'){ const ser=list.filter(w=>w.series), rest=list.filter(w=>!w.series), order=[...new Set(ser.sort((a,b)=>(a.started||0)-(b.started||0)).map(w=>w.series))];
    list=[]; order.forEach(sname=>{ const g=ser.filter(w=>w.series===sname); heads.set(g[0].id,{name:sname,n:g.length}); list.push(...g); });
    if(rest.length){ heads.set(rest[0].id,{name:'Other works',n:rest.length}); list.push(...rest); } }
  $('galleryNote').textContent=list.length?'Every painting keeps every stroke, so you can replay it from the first mark.':'Nothing here yet. Paintings appear here as soon as Claude starts them.';
  for(const w of list){
    if(heads.has(w.id)){ const h=heads.get(w.id), hl=document.createElement('li'); hl.className='serieshead'; hl.textContent=h.name; const sp=document.createElement('span'); sp.textContent=h.n+(h.n===1?' work':' works'); hl.append(sp); ul.append(hl); }
    const li=document.createElement('li'); li.className='work'; li.setAttribute('aria-current',String(w.id===P.workId));
    const b=document.createElement('button'); b.type='button'; b.className='work-open'; b.id='work-'+w.id;
    const t=document.createElement('span'); t.className='t'; t.textContent=w.title||'Untitled';
    const m=document.createElement('span'); m.className='m'; m.textContent=[workMeta(w),fmtDate(w.started)].filter(Boolean).join(' · ');
    const pill=document.createElement('span'); const live=store.now&&store.now.work===w.id&&w.status==='painting'; pill.className='pill'+(live?' live':''); pill.textContent=live?'Painting now':(w.status==='finished'?'Finished':'In progress');
    if(w.thumb){ const im=document.createElement('img'); im.className='thumb'; im.alt=''; im.src=w.thumb; im.loading='lazy'; b.append(im); }
    b.append(t,m);
    if(Array.isArray(w.palette)&&w.palette.length){ const s=document.createElement('span'); s.className='strip'; w.palette.slice(0,10).forEach(c=>{ const x=document.createElement('span'); x.style.background=/^#[0-9a-f]{3,8}$/i.test(c)?c:'#888'; s.append(x); }); b.append(s); }
    b.addEventListener('click',()=>{ const isLive=store.now&&store.now.work===w.id; selectWork(w.id,{follow:!!isLive}); if(mobile()) closeDrawer(); });
    const act=document.createElement('div'); act.className='work-actions'; act.append(pill);
    if(store.dl){ const d=document.createElement('button'); d.type='button'; d.className='btn small'; d.id='dl-'+w.id; const msg=document.createElement('span'); msg.className='dlmsg'; msg.setAttribute('role','status');
      const busy=exporting.get(w.id); d.textContent=busy?busy:'Download image'; d.disabled=!!busy;
      d.addEventListener('click',()=>exportWork(w,d,msg)); act.append(d,msg); }
    const pb=document.createElement('button'); pb.type='button'; pb.className='btn small'; pb.textContent='States'; pb.addEventListener('click',()=>openProcess(w)); act.append(pb);
    li.append(b);
    if(w.concept){ const txt=String(w.concept), c=document.createElement('p'); c.className='concept'; c.textContent=txt; c.id='concept-'+w.id; li.append(c);
      if(txt.length>200){ c.classList.add('clamped'); const t=document.createElement('button'); t.type='button'; t.className='linkbtn more'; t.textContent='Read the whole note'; t.setAttribute('aria-expanded','false'); t.setAttribute('aria-controls',c.id);
        t.addEventListener('click',()=>{ const open=c.classList.toggle('clamped')===false; t.textContent=open?'Show less':'Read the whole note'; t.setAttribute('aria-expanded',String(open)); }); li.append(t); } }
    li.append(act); ul.append(li);
  }
}
const exporting=new Map();
function slug(t){ return (String(t||'painting').normalize('NFKD').replace(/[^\w\s-]/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'painting').slice(0,60); }
async function exportWork(w,btn,msg){
  if(exporting.has(w.id) || !store.dl) return;
  const set=t=>{ exporting.set(w.id,t); const el=document.getElementById('dl-'+w.id)||btn; el.textContent=t; el.disabled=true; };
  const done=(t,note)=>{ exporting.delete(w.id); const el=document.getElementById('dl-'+w.id)||btn; el.textContent=t||'Download image'; el.disabled=false; const m=el.nextElementSibling; if(m) m.textContent=note||''; };
  /* objects (stones, pots, steel) and pieces with things set into them are photographs, not replays: save the photograph */
  const photo=w.hires||w.thumb;
  const savePhoto=async()=>{ const r=await fetch(photo); if(!r.ok) throw {code:'bad_request'}; const blob=await r.blob();
    const head=new Uint8Array(await blob.slice(0,4).arrayBuffer()); const png=head[0]===0x89&&head[1]===0x50;
    const typed=png?blob:(blob.type?blob:new Blob([blob],{type:'image/jpeg'}));
    await store.dl.save({filename:slug(w.title)+(png?'.png':'.jpg'),data:typed}); };
  try{
    set('Preparing…');
    if(photo && (w.obj||w.inlay)){ await savePhoto(); done('Download image','Saved the photograph.'); return; }
    let passes;
    if(w.id===P.workId && passCache.length) passes=passCache.slice();
    else { const snap=await passesOf(w).orderBy('seq').get(); passes=snap.docs.map(d=>({id:d.id,...d.data()})); }
    passes.sort((a,b)=>(a.seq||0)-(b.seq||0));
    const items=[]; passes.forEach(p=>itemsFromPass(p).forEach(it=>{ if(it.surf!=='canvas') return; if(it.type==='stroke'||it.type==='pass') items.push(it); }));
    if(!items.some(it=>it.type==='stroke')){ if(photo){ await savePhoto(); done('Download image','Saved the photograph.'); } else done('Download image','This piece has nothing to save yet.'); return; }
    await new Promise(r=>setTimeout(r,30));
    const eng=new Engine({createCanvas:mkCanvas,format:w.format||'portrait',ground:w.ground||'linen',tone:w.tone||undefined,longPx:w.medium==='etch'?1500:(mobile()?1800:2400),seed:w.seed||7,physics:w.physics||1,medium:w.medium,metal:isMetal(w)});
    let t0=performance.now();
    for(let i=0;i<items.length;i++){
      if(items[i].type==='pass') eng.beginPass(items[i]); else eng.paintStroke(items[i].s,items[i].idx);
      if(performance.now()-t0>30){ set('Rendering '+Math.round(100*i/items.length)+'%'); await new Promise(r=>setTimeout(r,0)); t0=performance.now(); }
    }
    set('Saving…');
    const blob=await new Promise(r=>eng.paint.toBlob(r,'image/png'));
    if(!blob) throw {code:'bad_request'};
    await store.dl.save({filename:slug(w.title)+'.png',data:blob});
    done('Download image','Saved '+eng.pw+' × '+eng.ph+' px.');
  }catch(err){
    const code=err&&err.code;
    if(code==='declined') done('Download image','');
    else if(code==='rate_limited') done('Download image','A save prompt is already open. Finish it, then try again.');
    else if(code==='too_large') done('Download image','The file was too large for this destination.');
    else if(code==='unavailable'||code==='not_granted'||code==='capability_disabled'||code==='capability_removed') { store.dl=null; done('Download image',''); renderGallery(); }
    else done('Download image','The image could not be prepared. Try again.');
  }
}
const STATUS_LABEL={new:'New',seen:'Read by Claude',planned:'Planned',painting:'Being painted',done:'Painted',declined:'Not this time'};
async function renderReqs(){
  const ul=$('reqs'); ul.textContent='';
  if(!store.reqs.length){ const li=document.createElement('li'); li.className='note'; li.textContent='No suggestions yet. Yours will appear here with Claude’s reply.'; ul.append(li); return; }
  let names={};
  try{ if(store.user){ const ids=[...new Set(store.reqs.map(r=>r.by).filter(Boolean))].slice(0,60); if(ids.length) names=await store.user.profiles(ids)||{}; } }catch(e){}
  for(const r of store.reqs){ if(r.kind==='reading') continue;
    const li=document.createElement('li'); li.className='req';
    const p=document.createElement('p'); p.className='txt'; p.textContent=String(r.text||'').slice(0,600);
    const by=document.createElement('div'); by.className='by';
    const who=document.createElement('span'); who.textContent=(r.by&&r.by===store.uid)?'You':((names[r.by]&&names[r.by].name)||'Someone');
    const extras=document.createElement('span'); extras.textContent=[r.medium,r.format,r.mood].filter(Boolean).map(x=>String(x).slice(0,80)).join(' · ');
    const pill=document.createElement('span'); pill.className='pill'; pill.textContent=STATUS_LABEL[r.status]||'New';
    by.append(who,pill); if(extras.textContent) by.append(extras);
    li.append(p,by);
    if(r.reply){ const rp=document.createElement('p'); rp.className='reply'; rp.textContent='Claude: '+String(r.reply).slice(0,600); li.append(rp); }
    ul.append(li);
  }
}
$('suggestForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const text=$('idea').value.trim(); const msg=$('formMsg');
  if(!text){ msg.textContent='Write an idea first, even a few words.'; $('idea').focus(); return; }
  if(!store.db){ msg.textContent='Suggestions need a signed-in claude.ai viewer.'; return; }
  $('sendIdea').disabled=true; msg.textContent='Sending…';
  try{
    await store.db.collection('requests').add({text:text.slice(0,600),medium:$('sMedium').value||null,format:$('sFormat').value||null,mood:$('sMood').value.trim().slice(0,160)||null,by:store.uid||null,at:Date.now(),status:'new'});
    $('idea').value=''; $('sMood').value=''; msg.textContent='Sent. Claude will see it in the studio’s suggestion list.';
  }catch(err){
    msg.textContent=(err&&err.code==='invalid_argument')?'This page doesn’t accept suggestions from your account. Ask the owner for Contributor access.':'That didn’t go through. Try again in a moment.';
  }
  $('sendIdea').disabled=store.canWrite===false;
});
function openDrawer(tab){ $('drawer').hidden=false; document.body.classList.add('drawer-open'); setTab(tab); if(!mobile()) resize(); }
function closeDrawer(){ $('drawer').hidden=true; document.body.classList.remove('drawer-open'); if(!mobile()) resize(); }
function setTab(tab){ ['gallery','suggest'].forEach(t=>{ $('pane-'+t).hidden=(t!==tab); $('tab-'+t).setAttribute('aria-pressed',String(t===tab)); }); }
$('openGallery').addEventListener('click',()=>openDrawer('gallery'));
$('openSuggest').addEventListener('click',()=>openDrawer('suggest'));
$('closeDrawer').addEventListener('click',closeDrawer);
$('tab-gallery').addEventListener('click',()=>setTab('gallery'));
$('tab-suggest').addEventListener('click',()=>setTab('suggest'));
addEventListener('keydown',e=>{ if(e.key==='Escape' && !$('drawer').hidden) closeDrawer(); });
$('replay').addEventListener('click',replay);
$('skip').addEventListener('click',skipAhead);
$('toLive').addEventListener('click',()=>{ if(store.now&&store.now.work) selectWork(store.now.work,{follow:true}); });
document.querySelectorAll('#speed button').forEach(b=>b.addEventListener('click',()=>{ P.speed=+b.dataset.s; document.querySelectorAll('#speed button').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); }));

