/* ---------- snapshots of each medium's own state (for undo while someone is taking a turn) ---------- */
Engine.prototype.snapMedia=function(){ const o={};
  if(this.dent) o.dent=this.dent.slice();
  if(this.pf) o.pf=this.pf.slice();
  if(this.cy){ const c=this.cy; o.cy={coat:c.coat.slice(),dose:c.dose.slice(),D:c.D.slice(),resid:c.resid.slice(),objs:c.objs.map(q=>Object.assign({},q)),phase:c.phase,base:c.base}; }
  if(this.mb){ const m=this.mb; o.mb={polys:m.polys.map(p=>({col:p.col,xs:p.xs.slice(),ys:p.ys.slice()})),bath:m.bath.slice(),phase:m.phase,base:m.base}; }
  if(this.et){ const e=this.et, pc=this.cc(this.pw,this.ph); pc.getContext('2d').drawImage(e.printC,0,0);
    o.et={Dl:e.Dl.slice(),Dq:e.Dq.slice(),B:e.B.slice(),G:e.G.slice(),SO:e.SO.slice(),R:e.R.slice(),AQ:e.AQ.slice(),view:e.view,inked:e.inked,film:e.film,ink:e.ink.slice(),proofs:e.proofs,rect:e.rect.slice(),print:pc,active:e.active,paper:e.paper}; }
  return o; };
Engine.prototype.loadMedia=function(o){ if(!o) return;
  this.dent=o.dent?o.dent.slice():null;
  if(this.pf){ if(o.pf) this.pf.set(o.pf); else this.pf.fill(0); }
  if(o.cy&&this.cy){ const c=this.cy; c.coat.set(o.cy.coat); c.dose.set(o.cy.dose); c.D.set(o.cy.D); c.resid.set(o.cy.resid); c.objs=o.cy.objs.map(q=>Object.assign({},q)); c.phase=o.cy.phase; c.base=o.cy.base; c.dirty=true; }
  if(o.mb&&this.mb){ const m=this.mb; m.polys=o.mb.polys.map(p=>({col:p.col,xs:p.xs.slice(),ys:p.ys.slice()})); m.bath=o.mb.bath.slice(); m.phase=o.mb.phase; m.base=o.mb.base; }
  if(o.et&&this.et){ const e=this.et, s=o.et; ['Dl','Dq','B','G','SO','R','AQ'].forEach(k=>e[k].set(s[k])); e.view=s.view; e.inked=s.inked; e.film=s.film; e.ink=s.ink.slice(); e.proofs=s.proofs; e.rect=s.rect.slice(); e.active=s.active; e.paper=s.paper;
    const p=e.prctx; p.save(); p.setTransform(1,0,0,1,0,0); p.globalCompositeOperation='copy'; p.drawImage(s.print,0,0); p.restore(); this._etchCompose(0,0,this.pw,this.ph); }
};

