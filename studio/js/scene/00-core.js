
(function(){
"use strict";
const STUDIO_NAME='Affinity Time Studio', NO_STATES_NOTE='No earlier states were kept for this piece; the studio has kept every state only since November 2, 2026.';
const $=id=>document.getElementById(id);
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=()=>matchMedia('(max-width:720px)').matches;
const Engine=window.StudioEngine;
const mkCanvas=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

