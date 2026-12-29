/* Edition IV: immutable digital material descriptions. Colors are chosen, not measured spectra. */
const studioMaterials=[
 {id:"celadon-v1",name:"Celadon / river stone",author:"Lumenarium · founding material",base:"#9fbab0",pattern:"#173e39",highlight:"#f3d8a4",gloss:.77,description:"A cool green body with a deep jade mark and warm reflected light."},
 {id:"opal-v1",name:"Opal / dusk",author:"Lumenarium · founding material",base:"#afcbe3",pattern:"#453d76",highlight:"#f4d4a2",gloss:.91,description:"Pale blue, violet and amber; a stylized glaze with a bright specular highlight."},
 {id:"iron-v1",name:"Iron / ember",author:"Lumenarium · founding material",base:"#c0794e",pattern:"#381b23",highlight:"#ffd5a0",gloss:.48,description:"Iron-rich earth tones, darker marks and a broad, low-gloss highlight."},
 {id:"bone-v1",name:"Porcelain / ink",author:"Lumenarium · founding material",base:"#eae0c9",pattern:"#233a5b",highlight:"#fff1cc",gloss:.34,description:"Warm pale ground with blue ink-like marks; deliberately matte in appearance."}
];
const surfaceColorOK=s=>typeof s==="string"&&/^#[0-9a-f]{6}$/i.test(s);
function materialSpec(data){
 const s=(v,n)=>String(v??"").trim().slice(0,n);
 const name=s(data.name,90),author=s(data.author,120),description=s(data.description,1000);
 if(!name||!author||!description)throw Error("Material name, maker and description are required.");
 if(![data.base,data.pattern,data.highlight].every(surfaceColorOK))throw Error("Material colors must be six-digit hexadecimal RGB.");
 const gloss=Number(data.gloss);
 if(!Number.isFinite(gloss)||gloss<0||gloss>1)throw Error("Gloss must be between 0 and 1.");
 return {name,author,description,base:data.base.toLowerCase(),pattern:data.pattern.toLowerCase(),highlight:data.highlight.toLowerCase(),gloss};
}
