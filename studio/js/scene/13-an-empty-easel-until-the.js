/* ================= an empty easel until the first work loads ================= */
P.eng=new Engine({createCanvas:mkCanvas,format:'portrait',ground:'linen',longPx:mobile()?1024:1280});
buildSupport(P.eng);
P.tip.copy(canvasPoint(400,900,0.08));
setTool('brush',[60,60,60],8);
resize(); setView('shoulder',true);

