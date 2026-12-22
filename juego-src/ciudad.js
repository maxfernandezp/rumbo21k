// Santiago: edificios, árboles, hitos y paisaje. El eje local: la calle queda hacia +x, x=0 es el borde de la vereda; z a lo largo (40 m).
import * as T from "three";
import { Pieza, M, azar, lienzo } from "./kit.js";
const VID = "#7fb2d6", VID2 = "#5b8fb8", CREMA = "#efe3cb", PIEDRA = "#d9cdb8", BLANCO = "#f6f2ea", TEJA = "#b8583a", TRONCO = "#7a5a41";
const elige = (r,l) => l[Math.floor(r()*l.length)];
// ventana mirando a +x
function ventana(p,x,y,z,w,h,marco,o={}){ p.caja(.16,h+.3,w+.3,x,y-.15,z,marco); p.caja(.1,h,w,x+.06,y,z,o.v||VID,{br:true}); p.caja(.05,h,.07,x+.13,y,z,marco); if (o.alf) p.caja(.4,.12,w+.5,x+.12,y-.24,z,marco); }
function clasico(p,z,w,al,r){     // edificio neoclásico del centro
  const c = elige(r,[CREMA,"#e8d3ae",PIEDRA,"#e6dcd2","#d8c3a0"]), m = BLANCO, n = Math.round(al/3.4), f = Math.max(3,Math.round(w/2.6)), x = -4.5, h1 = 4.4, y0 = h1+.35, H = y0+n*3.4;
  p.caja(9,H,w-.1,x,0,z,c,{v:.06}); p.caja(9.3,.35,w,x+.05,h1,z,m); p.caja(9.7,.5,w,x+.1,H-.2,z,m); p.caja(9.4,.22,w,x+.05,H-.7,z,m);
  for (let i=0;i<f;i++){ const zz = z-w/2+(i+.5)*w/f; p.caja(.2,3.3,w/f*.72,0,0,zz,"#3b3f4a",{br:true}); p.caja(.34,3.6,.36,0,0,zz-w/f/2+.05,m); 
    for (let k=0;k<n;k++){ ventana(p,0,y0+k*3.4+.75,zz,1.15,1.9,m,{alf:true}); if (k%2===0) { p.caja(.75,.12,1.7,.4,y0+k*3.4+.5,zz,m); p.caja(.06,.7,1.7,.74,y0+k*3.4+.62,zz,"#33363f"); } } }
  if (r()>.45){ p.caja(8.6,2.4,w-.6,x,H+.3,z,"#5f6b78"); for (let i=0;i<f;i+=2){ const zz=z-w/2+(i+.5)*w/f; p.caja(.5,1.5,1.2,-.35,H+.6,zz,m); p.caja(.1,1.1,.8,-.06,H+.8,zz,VID,{br:true}); } }
}
function moderno(p,z,w,al,r){     // departamentos con terrazas
  const c = elige(r,["#f3efe8","#e9e4da","#dfe5e8","#e7d9c9"]), ac = elige(r,["#c86b3c","#3f6f7d","#8a4b3a","#5d7a55","#d2a03e"]), n = Math.round(al/3), x=-5.2;
  p.caja(9,al+4,w-.4,x,0,z,c,{v:.05}); p.caja(9.2,3.6,w-.6,x+.1,0,z,"#46505c",{br:true});
  for (let k=0;k<n;k++){ const y=4+k*3; p.caja(1.7,.22,w-.8,0,y,z,BLANCO); p.caja(.07,.85,w-.8,.8,y+.25,z,"#a9cfe0",{br:true}); p.caja(.1,2.1,w-1.6,-.68,y+.35,z,k%3?VID:VID2,{br:true});
    for (let i=0;i<4;i++) p.caja(.14,2.2,.16,-.6,y+.3,z-w/2+1+i*(w-2)/3,c);
    if (r()>.5) p.esf(.34,.35,y+.62,z-w/2+1+r()*(w-2),"#4f8a3f",{n:8}); }
  p.caja(1.8,al,.5,-.1,4,z-w/2+.45,ac); p.caja(5,2.2,4,x,al+4,z,"#cfd3d6"); p.cil(.05,3,x,al+6,z,"#777",{n:5});
}
function vidrio(p,z,w,al,r){      // torre de oficinas
  const c = elige(r,["#6fa5c9","#5d93ad","#7bb3bf","#4f7fa6"]), x=-6; p.caja(10,al,w-1.4,x,0,z,c,{br:true,v:.12});
  for (let y=3.6;y<al;y+=3.4) p.caja(10.14,.26,w-1.26,x,y,z,"#dfe9ee"); for (let i=0;i<6;i++) p.caja(.2,al,.14,-.96,0,z-w/2+1+i*(w-2)/5,"#e9f1f4"); p.caja(8,1.6,w-4,x,al,z,"#56616b"); p.caja(3,.3,w-3,.2,3.6,z,"#e9eef0");
}
function casona(p,z,w,r){         // casonas y palacetes
  const c = elige(r,["#e9b44c","#d9785a","#8fb7b0","#e3c7a0","#c98b8b","#9db4d1","#efe1c6"]), H=elige(r,[4.6,7.6]), f=Math.max(3,Math.round(w/2.5)), x=-4;
  p.caja(7.6,H,w-.3,x,0,z,c,{v:.06}); p.caja(7.9,.6,w-.1,x+.05,0,z,"#8a8177"); p.caja(8.1,.34,w,x+.1,H-.1,z,BLANCO);
  p.prisma(8.6,2.1,w,x,H+.2,z,TEJA); 
  for (let i=0;i<f;i++){ const zz=z-w/2+(i+.5)*w/f; if (i===(f>>1)){ p.caja(.2,2.7,1.3,-.1,.2,zz,"#5a3524"); p.caja(.3,.25,1.8,-.05,2.95,zz,BLANCO); p.caja(.8,.25,1.7,.3,0,zz,"#b9b0a4"); } else ventana(p,-.18,1.35,zz,1,1.9,BLANCO,{alf:true});
    if (H>5){ ventana(p,-.18,4.7,zz,1,1.7,BLANCO); if (i%2) { p.caja(.7,.12,1.6,.2,4.35,zz,BLANCO); p.caja(.05,.65,1.6,.52,4.47,zz,"#2f323a"); } } }
}
const TOLDOS = ["#e2483d","#2f7d5b","#e8a32c","#2e5fae","#c8467a"];
function local(p,z,w,r){          // locales de barrio
  const c = elige(r,["#f0d9a8","#d7e3d2","#e9b9a0","#cfdbe8","#f1ece0"]), H=elige(r,[5,8.2,8.2]), t=elige(r,TOLDOS), x=-4;
  p.caja(8,H,w-.15,x,0,z,c,{v:.06}); p.caja(8.2,.4,w,x+.05,H-.1,z,"#c9c0b2"); p.caja(.14,2.5,w-1.4,0,.4,z,"#8fc0d8",{br:true}); p.caja(.2,2.9,.9,.02,0,z+w/2-1.1,"#6a4733");
  p.caja(.24,.8,w-.9,.08,3.35,z,t); p.caja(.1,.34,w*.5,.18,3.58,z,"#fff6df");
  for (let i=0,n=Math.round((w-1)/.7);i<n;i++) p.caja(1.5,.07,.7,.75,2.85,z-w/2+.85+i*.7,i%2?"#fff8ea":t,{rz:-.3});
  if (H>6) for (let i=0;i<3;i++) ventana(p,.0,5.1,z-w/2+(i+.5)*w/3,1.3,1.7,BLANCO,{alf:true});
  if (r()>.4){ p.suave(1.1,1.05,.8,1.7,0,z-1,elige(r,["#d9543f","#3d9a7a","#f2b53a"]),{ry:Math.PI/2}); p.caja(.7,.3,.8,1.7,1.05,z-1,"#e7a94a"); }
}
export function arbol(p,x,z,r,tipo,fino=2){
  const h = 3.1+r()*1.1; 
  if (tipo==="palma"){ const H=8+r()*2; for (let i=0;i<7;i++) p.cil(.42-i*.02,H/7+.04,x,i*H/7,z,i%2?"#9b8266":"#8a7257",{n:9,t:.9}); p.esf(.62,x,H+.1,z,"#7c6a3f",{n:8});
    for (let i=0;i<14;i++){ const a=i*2.4, inc=.15+(i%3)*.34; for (let k=0;k<4;k++){ const d=.55+k*.75; p.caja(.86,.07,.5-k*.09,x+Math.cos(a)*d,H+.35+Math.sin(1.2-inc)*d*.55-k*k*.17,z+Math.sin(a)*d,k%2?"#4c8a3b":"#3f7a33",{ry:-a,rz:.35-k*.33-inc*.4}); } } return; }
  p.cil(.17,h,x,0,z,TRONCO,{n:8,t:.7}); p.cil(.09,1.5,x+.3,h-1.1,z,TRONCO,{n:6,rz:-.5}); p.caja(1.2,.06,1.2,x,.16,z,"#6b5443");
  const cs = tipo==="jacaranda" ? ["#9a78d6","#8a66c9","#b092e3"] : ["#5c9b45","#4c8a3c","#73b052"];
  [[0,1.1,0,1.55],[.85,.7,.35,1.1],[-.8,.65,-.3,1.15],[.15,.6,-.95,1.05],[-.2,.75,.95,1.1],[.1,2,.1,1.05]].forEach(([a,b,c,s],i)=>p.roca(s,x+a,h+b,z+c,cs[i%3],{n:fino,sy:.86,ry:i,rx:i*.7}));
}
function mobiliario(p,r,x){ // faroles, bancas, basureros, paradero
  for (const z of [-14,6]){ p.cil(.1,5.6,x,0,z,"#2c3a4a",{n:8,t:.6}); p.caja(1.5,.09,.09,x+.65,5.5,z,"#2c3a4a"); p.suave(.9,.16,.3,x+1.3,5.36,z,"#e9edf0"); p.cil(.2,.4,x,0,z,"#2c3a4a",{n:8}); }
  p.caja(.5,.1,1.9,x-1.2,.55,-4,"#a9713f"); p.caja(.1,.5,1.9,x-1.45,.75,-4,"#a9713f"); p.caja(.4,.55,.1,x-1.2,0,-4.7,"#333"); p.caja(.4,.55,.1,x-1.2,0,-3.3,"#333"); p.cil(.26,.8,x-.2,0,-1.6,"#2f7d5b",{n:10});
  if (r()>.45){ const z=13; p.caja(1.5,.1,4.4,x-.4,2.6,z,"#e9eef0"); p.caja(.08,2.1,4,x-1.05,.4,z,"#a8d2e4",{br:true}); for (const s of [-2,2]) p.caja(.1,2.6,.1,x-1.05,0,z+s,"#c8102e"); p.caja(.5,.1,3,x-.75,.55,z,"#c8102e"); p.cil(.05,3.4,x+.5,0,z+2.6,"#555",{n:6}); p.caja(.08,.8,.8,x+.5,2.8,z+2.6,"#c8102e"); }
}
// Un tramo de 40 m de vereda + edificios. Vereda de x=0 a x=-4.6
export function tramo(tema, sem){
  const r = azar(sem*7919+13), p = new Pieza(); p.caja(5,.18,40,-2.3,0,0,"#cfc8bb"); for (let z=-19;z<20;z+=2) p.caja(4.6,.02,.06,-2.35,.18,z,"#b7afa1"); p.caja(.34,.24,40,.05,0,0,"#e6e2d8");
  const fila = f => { let z=-20; while (z<19.5){ let w=Math.min(20-z, 8+r()*5); if (20-z-w<5) w=20-z; const q=new Pieza(); f(q,0,w); for (const k of ["a","b"]) for (const g of q[k]){ g.translate(-4.7,0,z+w/2); p[k].push(g); } z+=w; } };
  const arb = (l,x=-1.1) => l.forEach((z,i)=>arbol(p,x,z,r,Array.isArray(tema.arb)?tema.arb[i%tema.arb.length]:tema.arb));
  if (tema.id==="centro") fila((q,z,w)=> r()>.24 ? clasico(q,z,w,12+r()*15,r) : vidrio(q,z,w,24+r()*18,r));
  if (tema.id==="espana") fila((q,z,w)=> r()>.3 ? casona(q,z,w,r) : clasico(q,z,w,9,r));
  if (tema.id==="matta")  fila((q,z,w)=> r()>.2 ? local(q,z,w,r) : moderno(q,z,w,27,r));
  if (tema.id==="nunoa")  fila((q,z,w)=> { const k=r(); k>.62?casona(q,z,w,r):k>.32?moderno(q,z,w,12,r):local(q,z,w,r); });
  if (tema.id==="provi")  fila((q,z,w)=> { const k=r(); k>.42?moderno(q,z,w,24+r()*18,r):k>.17?vidrio(q,z,w,32+r()*22,r):casona(q,z,w,r); });
  if (tema.id==="parque"){ p.caja(36,.1,40,-22.6,0,0,"#7db35a"); p.caja(3,.04,40,-9,.1,0,"#e0cfa6"); for (let z=-20;z<20;z+=.8) p.caja(.06,1.5,.06,-4.9,.1,z,"#2f4a3c"); p.caja(.08,.08,40,-4.9,1.45,0,"#2f4a3c"); p.caja(.08,.08,40,-4.9,.4,0,"#2f4a3c");
    for (let i=0;i<9;i++) arbol(p,-7.5-r()*18,-18+i*4.4+r(),r,r()>.82?"palma":r()>.8?"jacaranda":"platano",1); for (let i=0;i<16;i++) p.esf(.3+r()*.3,-6-r()*3,.25,-19+r()*38,elige(r,["#5d9c46","#e86a8a","#f3c13f","#4d8a3c"]),{n:7}); }
  arb(tema.id==="centro"?[-10,1.5,17]:[-17,-9,1,10,18]); mobiliario(p,r,-.55); return p.geometria();
}
export const TEMAS = {centro:{id:"centro",arb:["palma","platano"]}, espana:{id:"espana",arb:["platano","palma","platano"]}, parque:{id:"parque",arb:"platano"}, matta:{id:"matta",arb:["platano","jacaranda"]}, nunoa:{id:"nunoa",arb:["platano","jacaranda"]}, provi:{id:"provi",arb:["jacaranda","platano"]}};

// ---- Hitos (40 a 80 m de largo, mismos ejes) ----
function plaza(p,l,col="#d9d2c4"){ p.caja(40,.18,l,-20,0,0,col); p.caja(.34,.24,l,.05,0,0,"#e6e2d8"); for (let z=-l/2+2;z<l/2;z+=4) p.caja(38,.02,.08,-20,.18,z,"#bfb7a8"); }
function columnas(p,x,y,z0,z1,n,h,rr,c){ for (let i=0;i<n;i++){ const z=z0+(z1-z0)*i/(n-1); p.cil(rr,h,x,y,z,c,{n:12,t:.86}); p.caja(rr*2.6,.25,rr*2.6,x,y,z,c); p.caja(rr*2.6,.25,rr*2.6,x,y+h-.2,z,c); } }
function bandera(p,x,z,h=12){ p.cil(.12,h,x,0,z,"#e8e8e8",{n:8}); p.caja(.06,1.2,4.2,x,h-2.6,z+2.1,"#d52b1e"); p.caja(.06,1.2,2.8,x,h-1.4,z+2.8,"#ffffff"); p.caja(.07,1.2,1.4,x,h-1.4,z+.7,"#0039a6"); p.esf(.24,x+.05,h-.8,z+.7,"#fff",{n:6,sx:.3}); }
export const EDIF = {
  moneda(p){ plaza(p,80,"#d8d1c0"); const x=-20,c="#f4efe4",k="#e2dac8"; p.caja(16,9,64,x,0,0,c,{v:.05}); p.caja(16.6,.6,64.6,x,4.4,0,k); p.caja(16.8,.7,64.8,x,8.8,0,k);
    for (let i=0;i<32;i++){ p.caja(.3,1.3,.12,x+8.2,9.5,-31+i*2,k); } p.caja(16.4,.2,64.4,x,10.7,0,k);
    for (let i=0;i<17;i++){ const z=-30.4+i*3.8; if (Math.abs(z)>5){ ventana(p,x+8,1.1,z,1.4,2.4,k); ventana(p,x+8,5.7,z,1.3,2.2,k,{alf:true}); } p.caja(.4,8.6,.5,x+8,0,z+1.9,k); }
    p.caja(3,11.4,12,x+7.6,0,0,c); columnas(p,x+9.6,0,-5,5,6,8.4,.45,c); p.caja(3.4,.8,13,x+7.8,8.4,0,k); p.caja(.4,4,3,x+9.15,0,0,"#6b4a33"); p.caja(5,2.6,7,x+5,11.4,0,c); p.esf(.8,x+7.4,13,0,k,{n:12,sx:.3});
    for (const z of [-26,-13,13,26]) bandera(p,-5.5,z,13); for (const z of [-33,33,-20,20]) { p.caja(5,.5,8,-8.6,.1,z,"#79b356"); } p.caja(7,.3,14,-8.6,.1,0,"#7cc4dd",{br:true}); for (let i=0;i<5;i++) p.cil(.12,2.2,-8.6,.3,-5+i*2.5,"#e8f7fc",{n:6,t:.2}); },
  entel(p){ plaza(p,40); const x=-16; p.caja(14,8,24,x,0,0,"#c9ccd0"); for (let i=0;i<8;i++) ventana(p,x+7,2,-10.5+i*3,2,4,"#e6e9ec"); p.cil(3,88,x,8,0,"#dfe1e2",{n:20,t:.82}); for (let i=0;i<9;i++) p.cil(3.12-.05*i,.5,x,18+i*7,0,"#c0c5c9",{n:20});
    for (let i=0;i<5;i++){ p.cil(5.4-i*.35,2.2,x,72+i*4.4,0,"#f3f5f6",{n:24}); p.cil(5.5-i*.35,.9,x,73+i*4.4,0,"#4f86ad",{n:24,br:true}); } p.cil(.5,22,x,95,0,"#d8402f",{n:8,t:.2}); for (let i=0;i<3;i++) p.cil(.55,2.4,x,98+i*5,0,"#fff",{n:8}); for (const z of [-15,15]) arbol(p,-4,z,Math.random,"palma"); },
  francisco(p){ plaza(p,40,"#d6c9b2"); const x=-16,c="#c9563c",k="#f3ead8"; p.caja(20,10,15,x-2,0,2,c,{v:.05}); p.prisma(15.6,4,20.4,x-2,10,2,TEJA,{ry:Math.PI/2}); p.caja(.5,11,15.4,x+8.1,0,2,c); p.caja(.6,5,3.4,x+8.3,0,2,k); p.caja(.4,4.2,2.4,x+8.5,0,2,"#5a3524"); p.caja(.8,.5,15.8,x+8.2,10.4,2,k); p.cil(1.2,.5,x+8.5,7.3,2,k,{n:18,rz:Math.PI/2}); 
    p.caja(5,14,5,x+5,0,-9,c); [["5.6",.6,14],[4,5,14.6],["4.7",.5,19.6],[2.9,4,20.1],["3.5",.4,24.1]].forEach(([w,h,y],i)=>p.caja(+w,h,+w,x+5,y,-9,i%2?c:k)); p.caja(3,3,1.4,x+5.8,15.4,-9,"#3a2a24"); p.cil(1.7,4.5,x+5,24.5,-9,"#4a5560",{n:4,t:.05,ry:Math.PI/4}); p.caja(.15,1.6,.15,x+5,28.6,-9,"#222"); p.caja(.15,.15,.9,x+5,29.4,-9,"#222"); for (const z of [-17,16]) arbol(p,-3.4,z,azar(z+99),"palma"); },
  uchile(p){ plaza(p,40,"#d8d1c0"); const x=-15,c="#f0c75e",k="#fbf6e8"; p.caja(16,11,34,x,0,0,c,{v:.05}); p.caja(16.6,.6,34.6,x,5.2,0,k); p.caja(17,.9,35,x,10.8,0,k); for (let i=0;i<10;i++){ const z=-14.8+i*3.3; if (Math.abs(z)>4){ ventana(p,x+8,1.1,z,1.4,2.8,k); ventana(p,x+8,6.4,z,1.3,2.8,k,{alf:true}); } p.caja(.4,10.6,.5,x+8,0,z+1.65,k); }
    p.caja(1.6,11.8,9.6,x+8,0,0,c); columnas(p,x+9.3,5.6,-3.8,3.8,4,5,.4,k); p.caja(.4,3.6,2.6,x+9,0,0,"#6b4a33"); p.prisma(10.4,2.4,1.9,x+8.2,11.6,0,k,{ry:Math.PI/2}); p.caja(3,2.2,3,-5,0,0,"#c9c0b0"); p.caja(1.1,1.5,1.1,-5,2.2,0,"#5f6f66"); p.esf(.45,-5,4.1,0,"#5f6f66",{n:10}); bandera(p,x+2,-12,18); },
  uc(p){ plaza(p,40,"#d8d1c0"); const x=-15,c="#d8cdb9",k="#efe7d8"; p.caja(16,13,36,x,0,0,c,{v:.05}); p.caja(16.6,.6,36.6,x,4.8,0,k); p.caja(16.9,.8,37,x,12.8,0,k); for (let i=0;i<11;i++){ const z=-15.5+i*3.1; if (Math.abs(z)>3){ ventana(p,x+8,1,z,1.4,2.8,k); ventana(p,x+8,5.8,z,1.2,2.4,k); ventana(p,x+8,9.4,z,1.2,2.2,k); } } p.caja(3,18,7,x+7.6,0,0,c); p.caja(3.6,.7,7.6,x+7.6,17.6,0,k); p.caja(.4,5,3,x+9.2,0,0,"#5a3524"); columnas(p,x+9.4,6,-2.6,2.6,4,6,.32,k); p.caja(1.2,3.4,1.2,x+7.6,18.3,0,k); p.cil(.5,2.6,x+7.6,21.7,0,"#e9e4da",{n:10,t:.6}); p.esf(.4,x+7.6,24.5,0,"#e9e4da",{n:10}); },
  biblio(p){ plaza(p,40,"#d8d1c0"); const x=-15,c="#d3cbbd",k="#ece6da"; p.caja(18,14,38,x,0,0,c,{v:.05}); p.caja(18.6,1,38.6,x,4,0,k); p.caja(19,1.1,39,x,13.4,0,k); columnas(p,x+10,5,-9,9,8,8.2,.55,k); p.caja(3,1,21,x+9.4,13.2,0,k); p.prisma(20,3,2,x+10,14.3,0,k,{ry:Math.PI/2}); for (let i=0;i<4;i++) p.caja(1.2,.4*(4-i),16,x+10+i*1.1,0,0,"#bdb5a6"); for (let i=0;i<4;i++) for (const s of [-1,1]) { ventana(p,x+9,6,s*(11.6+i*2.2),1.1,5.4,k); ventana(p,x+9,1,s*(11.6+i*2.2),1.1,2.2,k); } p.esf(4.5,x,14.5,0,"#7fa79a",{n:20,sy:.7}); },
  lucia(p){ plaza(p,80,"#d6c9b2"); const r=azar(77); [[ -20,0,17,14],[-26,-18,14,11],[-25,20,14,12],[-13,-13,8,7],[-13,14,8,8],[-24,2,13,22]].forEach(([x,z,a,h],i)=>p.roca(a,x,0,z,i===5?"#8f8a6a":["#5f8a4a","#6b9650","#557f43"][i%3],{n:2,sy:h/a,ry:i*2})); for (let i=0;i<34;i++){ const a=r()*6.28,d=5+r()*13; const x=-21+Math.cos(a)*d*.8,z=Math.sin(a)*d*1.8; p.roca(1.3+r()*1.3,x,Math.max(1.5,15-d*.75)+r()*2,z,elige(r,["#4c8a3c","#3f7a35","#73b052","#9a78d6"]),{n:1}); }
    const c="#edc987",k="#fbf3e0"; p.caja(5,6,26,-8,0,0,c); p.caja(5.6,.5,26.6,-8,6,0,k); for (let i=0;i<7;i++){ p.caja(.3,3.6,2.2,-5.45,.6,-10.5+i*3.5,"#8a6a45"); p.caja(.6,5.8,.5,-5.4,0,-12.2+i*3.5,k); } p.caja(4,5,8,-10,6.5,0,c); columnas(p,-7.8,6.5,-3.2,3.2,4,4,.3,k); p.caja(4.6,.5,8.8,-9.8,11.3,0,k); p.esf(2.6,-10,11.8,0,"#7fa79a",{n:16}); p.cil(2.2,4.4,-23,20,2,"#c98f63",{n:10}); for (let i=0;i<8;i++) p.caja(.7,.8,.7,-23+Math.cos(i*.785)*2,24.4,2+Math.sin(i*.785)*2,"#c98f63"); bandera(p,-23,2,31); for (const z of [-32,-22,22,32]) arbol(p,-3.4,z,r,"palma"); },
  gam(p){ plaza(p,40,"#cfc6b6"); const x=-14; p.caja(14,9,34,x,3.4,0,"#a65a35"); for (let i=0;i<34;i++) p.caja(.1,9,.4,x+7.05,3.4,-16.6+i,i%3?"#8b4526":"#c47747"); p.caja(.1,3.2,32,x+5,.2,0,VID,{br:true}); p.caja(24,1.1,40,x+3,12.8,0,"#3e4247"); for (let i=0;i<6;i++) p.cil(.5,12.8,-3.6,0,-16+i*6.4,"#d8d8d6",{n:12}); p.caja(10,40,14,x-14,0,8,"#7f8790",{v:.1}); for (let y=4;y<40;y+=3) p.caja(10.1,1.3,13,x-14,y,8,VID2,{br:true}); },
  telefonica(p){ plaza(p,40,"#d2cdc4"); const x=-17; p.caja(20,7,30,x,0,0,"#c5ccd2"); p.caja(20.2,2.6,28,x,1.4,0,VID2,{br:true}); p.suave(11,104,13,x,7,0,"#7ea3b8",{br:true,r:.2,ry:Math.PI/2}); for (let i=0;i<30;i++) p.suave(11.3,.35,13.3,x,9+i*3.3,0,"#e3e9ec",{r:.2,ry:Math.PI/2}); p.caja(3.4,8,5,x+3,111,0,"#c5ccd2"); p.cil(.5,20,x+3,117,0,"#e9eef0",{n:8,t:.3}); for (const z of [-16,-8,8,16]) arbol(p,-3,z,azar(z+77),"jacaranda"); },
  arena(p){ p.caja(60,.12,80,-30,0,0,"#7db35a"); p.caja(5,.18,80,-2.3,.02,0,"#cfc8bb"); p.caja(.34,.24,80,.05,0,0,"#e6e2d8"); p.cil(20,8,-31,0,0,"#e8ecef",{n:36}); for (let i=0;i<36;i++){ const a=i*Math.PI/18; p.caja(1,9,.5,-31+Math.cos(a)*20.4,0,Math.sin(a)*20.4,"#c3342b",{ry:-a}); } p.cil(20.2,2.6,-31,3,0,"#2f5d86",{n:36,br:true}); p.esf(21.5,-31,8,0,"#d9e0e4",{n:32,sy:.34}); for (let i=0;i<12;i++) p.caja(21,.4,.3,-31,14.6,0,"#aab5bd",{ry:i*Math.PI/6,}); const r=azar(5); for (let i=0;i<14;i++) arbol(p,-5-r()*4,-38+i*5.8,r,i%4?"platano":"palma"); },
  hipico(p){ p.caja(80,.12,80,-40,0,0,"#86bd5c"); p.caja(5,.18,80,-2.3,.02,0,"#cfc8bb"); p.caja(.34,.24,80,.05,0,0,"#e6e2d8"); p.caja(16,.06,80,-32,.12,0,"#d9b27c"); for (const x of [-24,-40]) { p.caja(.12,.12,80,x,1.2,0,"#fff"); for (let z=-38;z<40;z+=4) p.caja(.12,1.2,.12,x,.1,z,"#fff"); } const c="#f4ead2",k="#fff"; p.caja(9,6,46,-14,0,0,c); p.caja(12,.4,48,-13,6,0,k); for (let i=0;i<12;i++){ p.cil(.2,5,-8,6.3,-22+i*4,k,{n:8}); ventana(p,-9.5,1.4,-22+i*4,1.6,3,k); } for (let i=0;i<5;i++) p.caja(1.4,.9*(i+1),44,-10-i*1.4,6.3,0,i%2?"#d8d2c4":"#e8e2d4"); p.caja(12,.5,50,-13,11.4,0,"#4f7a6a"); p.prisma(12,2.6,50,-13,11.8,0,"#5f8f7c"); for (const z of [-25,25]){ p.caja(6,14,6,-13,0,z,c); p.cil(4.6,5,-13,14,z,"#4f7a6a",{n:4,t:.05,ry:Math.PI/4}); } for (let i=0;i<4;i++){ const z=-24+i*14,x=-30-(i%2)*4; p.esf(.75,x,1.7,z,["#6b3f24","#3a2a22","#a8703f","#e6e0d6"][i],{n:10,sz:1.7}); p.caja(.4,.9,.5,x,2,z-1.3,["#6b3f24","#3a2a22","#a8703f","#e6e0d6"][i],{rx:.6}); for (const a of [-.35,.35]) for (const b of [-.8,.8]) p.caja(.16,1.3,.16,x+a,.15,z+b,"#2b211c"); p.esf(.34,x,2.9,z,TOLDOS[i],{n:8}); p.caja(.4,.6,.4,x,2.2,z,TOLDOS[i]); } const r=azar(9); for (let i=0;i<10;i++) arbol(p,-3.4,-37+i*8.2,r,"platano"); },
  estadio(p){ p.caja(80,.12,80,-40,0,0,"#c9c3b5"); p.caja(.34,.24,80,.05,0,0,"#e6e2d8"); p.caja(8,.14,80,-9,.02,0,"#7db35a"); const x=-40; for (let i=0;i<48;i++){ const a=i*Math.PI/24, cx=Math.cos(a)*26, cz=Math.sin(a)*34; p.caja(1.2,13,1,x+cx,0,cz,"#dcd8cf",{ry:-a,rz:-.16}); for (let k=0;k<4;k++) p.caja(1.2,2.7,4.6,x+cx*(.94-k*.08),7+k*-1.4+4,cz*(.94-k*.08),["#d0342c","#f2f2ef","#2c4f9e","#d0342c"][k],{ry:-a}); p.caja(1.6,1.1,4.8,x+cx*1.02,12.6,cz*1.02,"#f4f1ea",{ry:-a}); p.caja(.6,6,3.2,x+cx*.985,1,cz*.985,"#8d877b",{ry:-a}); }
    for (const [a,b] of [[-14,-30],[-14,30],[-66,-30],[-66,30]]){ p.cil(.6,30,a,0,b,"#cfd4d8",{n:8,t:.6}); p.caja(1,5,8,a,29,b,"#e9eef2"); for (let i=0;i<8;i++) p.esf(.5,a+.6*(a>-40?-1:1),30.4+(i>>2)*2,b-3+(i%4)*2,"#fffbe0",{n:8,br:true}); } const r=azar(3); for (let i=0;i<10;i++) arbol(p,-8-r()*2,-37+i*8.2,r,i%3?"platano":"jacaranda"); bandera(p,-11,0,15); }
};
export const LARGO_HITO = {moneda:80,lucia:80,arena:80,hipico:80,estadio:80};
export function hito(id){ const p = new Pieza(); EDIF[id](p); return p.geometria(); }

// ---- Horizonte real: la cordillera al oriente, San Cristóbal, Costanera. x = este, z = -norte (radio unitario en metros de escena)
export function horizonte(){
  const g = new T.Group(), dom = (r0,al,cBase,cAlt,nieve,sem,f) => { const N=640,K=16,pos=[],idx=[],r=azar(sem); const val=[...Array(4096)].map(()=>r()), rui=(x,y,per)=>{ const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,s=q=>q*q*(3-2*q),h=(i,j)=>val[((((i%per)+per)%per)*131+((j%64)+64)*57)%4096]; const a=h(X,Y),b=h(X+1,Y),c=h(X,Y+1),d=h(X+1,Y+1); return a+(b-a)*s(u)+(c-a)*s(v)+(a-b-c+d)*s(u)*s(v); };
    const cr=(a,t)=>{ let n=0,w=.56,per=14; for (let o=0;o<5;o++){ const q=1-Math.abs(rui(a/(Math.PI*2)*per,t*per*.16+o*7,per)*2-1); n+=q*q*w; w*=.52; per*=2; } return n; };
    for (let i=0;i<=N;i++){ const a=i/N*Math.PI*2, h=al*f(a)*(.42+.85*cr(a,0)); for (let k=0;k<=K;k++){ const t=k/K, rr=r0-(1-t)*150, y=-18+(h+18)*Math.pow(t,1.25)*(k<K?.72+.5*cr(a,(1-t)*3.2):1); pos.push(Math.sin(a)*rr,y,-Math.cos(a)*rr); } }
    for (let i=0;i<N;i++) for (let k=0;k<K;k++){ const a=i*(K+1)+k,b=a+K+1; idx.push(a,b,a+1,b,b+1,a+1); }
    const m=new T.BufferGeometry(); m.setAttribute("position",new T.Float32BufferAttribute(pos,3)); m.setIndex(idx); m.computeVertexNormals(); const nn=m.attributes.normal,col=[],A=new T.Color(cBase),B=new T.Color(cAlt),W=new T.Color("#ffffff"),H=new T.Color("#a9cdea"),c=new T.Color();
    for (let i=0;i<nn.count;i++){ const y=pos[i*3+1], a=Math.atan2(pos[i*3],-pos[i*3+2]); let sg=(nn.getX(i)*-Math.sin(a)+nn.getZ(i)*Math.cos(a))<0?-1:1; const tx=nn.getX(i)*Math.cos(a)+nn.getZ(i)*Math.sin(a), l=Math.max(0,Math.min(1,.5+sg*(-tx*.95+nn.getY(i)*.12))), t=Math.max(0,Math.min(1,y/al)); c.copy(A).lerp(B,t); const nv=nieve?Math.max(0,Math.min(1,(y-nieve-(l-.5)*26)/9)):0; c.lerp(W,nv*.96); c.multiplyScalar(.5+.62*l); if (nv>.3) c.lerp(H,.2*(1-l)); c.lerp(H,.5*Math.pow(1-t,3)+.1); col.push(c.r,c.g,c.b); }
    m.setAttribute("color",new T.Float32BufferAttribute(col,3)); const q=new T.Mesh(m,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide,toneMapped:false})); q.frustumCulled=false; return q; };
  const este = (a,c,w) => { let d=Math.abs(((a-c+Math.PI*3)%(Math.PI*2))-Math.PI); return Math.exp(-d*d/w); };
  g.add(dom(780,190,"#54709c","#66799f",92,11,a=>.13+este(a,1.35,.9)));                // Andes
  g.add(dom(700,84,"#5f8478","#7b8a78",0,23,a=>.12+.8*este(a,1.5,.8)+.34*este(a,4.6,.9))); // precordillera y cordillera de la Costa
  return g;
}
export function torres(){  // siluetas lejanas: Costanera Center, San Cristóbal (se ubican según dónde va Jo)
  const c = new Pieza(); c.caja(20,150,20,0,0,0,"#7fa9cc",{v:.12}); for (let y=6;y<150;y+=6) c.caja(20.4,.8,20.4,0,y,0,"#b4d0e2"); for (const s of [-1,1]) for (const q of [-1,1]) c.caja(1.6,166,1.6,s*9.4,0,q*9.4,"#cfe1ec"); c.caja(17,10,17,0,150,0,"#94b8d2"); for (let i=0;i<5;i++) c.caja(19,.7,.7,0,154+i*3,-9.4,"#dbe8f0"); c.caja(16,72,16,40,0,8,"#8fb0c6",{v:.1}); c.caja(15,58,15,-34,0,-6,"#9bbace",{v:.1}); c.caja(14,84,14,66,0,-8,"#86a9c2",{v:.1}); c.caja(90,14,34,8,0,0,"#b9ccd8");
  const s = new Pieza(); [[0,0,62,50],[-52,6,48,32],[50,4,50,34],[-92,8,36,18],[92,8,36,20]].forEach(([x,z,r,h],i)=>s.roca(r,x,0,z,["#5f8f5a","#6a9a62","#588753"][i%3],{n:3,sy:h/r,ry:i})); s.cil(1.6,5,0,49,0,"#e9e4da",{n:8}); s.cil(1.7,8,0,53,0,"#ffffff",{n:10,t:.45}); s.esf(1,0,62,0,"#ffffff",{n:8}); s.caja(5,.9,.9,0,58,0,"#ffffff"); s.cil(.4,24,16,42,3,"#d8402f",{n:5}); s.cil(.4,18,24,40,3,"#d8402f",{n:5});
  const f = q => { const r=q.geometria(), sol=new T.Vector3(-.4,.7,.5).normalize(), n=r.g.attributes.normal, k=r.g.attributes.color; for (let i=0;i<n.count;i++){ const l=.78+.3*Math.max(0,n.getX(i)*sol.x+n.getY(i)*sol.y+n.getZ(i)*sol.z); k.setXYZ(i,k.getX(i)*l*.86+.1,k.getY(i)*l*.86+.13,k.getZ(i)*l*.86+.16); } const m=new T.Mesh(r.g,M.lejos); m.frustumCulled=false; return m; };
  const q = new Pieza(), r = azar(31); for (let i=0;i<520;i++){ const a=r()*6.283, d=235+Math.pow(r(),.7)*330, h=(5+Math.pow(r(),3)*34)*(1+d/700), w=8+r()*16; q.caja(w,h+40,w,Math.sin(a)*d,-46,-Math.cos(a)*d,new T.Color(elige(r,["#c9cfd0","#b9c6cd","#d6cfc2","#a9bcc8","#c6a596","#9fb79d"])).lerp(new T.Color("#bcd8ea"),Math.min(.72,d/760)),{ry:r()*3}); } q.cil(620,1,0,-24,0,"#b4cbb6",{n:40});
  return {costanera:f(c), cristobal:f(s), ciudad:f(q)};
}
