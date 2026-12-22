import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { M, VIA, Pieza, lienzo, doblar, azar } from "./kit.js";
import { TEMAS, tramo, hito, LARGO_HITO, horizonte, torres } from "./ciudad.js";
import { pollo, TIPOS, PREMIOS } from "./actores.js";
import { TRAMOS, PTS, LARGO, LEJOS, PARADAS, xy, en, rumbo } from "./ruta.js";
import CSS from "./juego.css";

const META = 3600, ESC = META/LARGO, CARRIL = 2.5, VER = 200, MEDIA = 4.35;      // 1 km real = 170 m de juego; la vuelta calza justo en tramos de 40 m
const KEY = "rumbo21k-juego", SVGNS = "http://www.w3.org/2000/svg";
const lee = () => { try { return Object.assign({puntos:0,km:0,monedas:0,metas:0,mudo:false}, JSON.parse(localStorage.getItem(KEY))||{}); } catch(e){ return {puntos:0,km:0,monedas:0,metas:0,mudo:false}; } };
const guarda = r => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch(e){} };
export const record = lee;
const num = n => Math.floor(n).toLocaleString("es-CL"), kmt = d => (d/1000).toFixed(1).replace(".",",");

// ---- Mapa del recorrido (norte arriba) ----
const mm = PTS.reduce((a,p)=>[Math.min(a[0],p.x),Math.max(a[1],p.x),Math.min(a[2],p.y),Math.max(a[3],p.y)],[1e9,-1e9,1e9,-1e9]);
const px = p => [(p.x-mm[0])/20+14, (mm[3]-p.y)/20+14], VBW = (mm[1]-mm[0])/20+28, VBH = (mm[3]-mm[2])/20+28;
const LINEA = "M" + PTS.map(p=>px(p).map(v=>v.toFixed(1)).join(" ")).join("L");
function mapa(nombres){ const e = nombres ? [["Alameda",3500,-14,-14,"end"],["Av. España",2050,-8,4,"end"],["Beaucheff",3700,-8,4,"end"],["Av. Matta",7700,0,17,"middle"],["Av. Grecia",9900,0,18,"middle"],["A. Varas",12700,-8,4,"end"],["Pocuro",14100,6,16,"start"],["E. Yáñez",17000,4,18,"middle"],["Providencia",18500,-2,-12,"middle"]].map(([n,d,x,y,a])=>{ if(n==="Alameda") d=20300; const q=px(en(d)); return `<text x="${q[0]+x}" y="${q[1]+y}" text-anchor="${a}">${n}</text>`; }).join("") : "";
  const m = px(PTS[0]); return `<svg viewBox="${nombres?-46:0} ${nombres?-12:0} ${VBW+(nombres?70:0)} ${VBH+(nombres?20:0)}" aria-hidden="true"><path class="jr-v" d="${LINEA}"/><path class="jr-h" d="${LINEA}" pathLength="1000"/>${e}<circle class="jr-m" cx="${m[0]}" cy="${m[1]}" r="6"/>${nombres?`<text class="jr-t" x="${m[0]}" y="${m[1]+20}" text-anchor="middle">La Moneda</text>`:""}<circle class="jr-p" cx="${m[0]}" cy="${m[1]}" r="8"/></svg>`; }

export async function abrir(op={}){
  const raiz = document.createElement("div"); raiz.className = "jg"; raiz.setAttribute("role","dialog"); raiz.setAttribute("aria-label","Juego: Chicken Jo corre por Santiago");
  raiz.innerHTML = `<style>${CSS}</style><canvas></canvas>
  <div class="jg-hud" hidden><div class="jg-sup"><button class="jg-b" data-j="pausa" aria-label="Pausa"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button><div class="jg-pts"><b data-t="pts">0</b><span data-t="x2" hidden>x2</span></div><div class="jg-mon"><i></i><b data-t="mon">0</b></div></div>
    <div class="jg-mini">${mapa(false)}<p><b data-t="km">0,0</b> km</p></div><div class="jg-pod"></div><p class="jg-calle" data-t="calle"></p></div>
  <p class="jg-aviso" aria-live="polite"></p>
  <div class="jg-panel" data-p="carga"><div class="jg-carga"><b>Armando Santiago…</b><i></i></div></div>`;
  document.body.appendChild(raiz); const scroll0 = document.body.style.overflow; document.body.style.overflow = "hidden";
  const $ = s => raiz.querySelector(s), t = k => raiz.querySelector(`[data-t=${k}]`);
  let vivo = true, rec = lee(), renderer, raf = 0; const escuchas = [];
  const oye = (o,e,f,x) => { o.addEventListener(e,f,x); escuchas.push(()=>o.removeEventListener(e,f,x)); };
  function cerrar(){ if (!vivo) return; vivo = false; cancelAnimationFrame(raf); escuchas.forEach(f=>f()); if (audio) audio.close(); if (renderer){ escena.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); } raiz.remove(); document.body.style.overflow = scroll0; op.alCerrar && op.alCerrar(lee()); }
  // Sonido
  let audio = null; const nota = (f,d=.1,tipo="triangle",v=.12,f2) => { if (rec.mudo || !audio) return; const o=audio.createOscillator(), g=audio.createGain(), n=audio.currentTime; o.type=tipo; o.frequency.setValueAtTime(f,n); if (f2) o.frequency.exponentialRampToValueAtTime(f2,n+d); g.gain.setValueAtTime(v,n); g.gain.exponentialRampToValueAtTime(.001,n+d); o.connect(g).connect(audio.destination); o.start(n); o.stop(n+d); };
  let combo = 0; const son = {moneda(){ nota(880*Math.pow(1.0595,Math.min(12,combo)),.12); }, salto(){ nota(300,.2,"sine",.16,640); }, rueda(){ nota(420,.18,"sine",.12,170); }, choque(){ nota(190,.4,"sawtooth",.16,50); nota(700,.25,"square",.06,240); }, premio(){ [523,659,784,1047].forEach((f,i)=>setTimeout(()=>nota(f,.16),i*70)); }, meta(){ [523,523,659,784,659,784,1047].forEach((f,i)=>setTimeout(()=>nota(f,.24,"triangle",.16),i*130)); }};

  await new Promise(r=>setTimeout(r,60)); if (!vivo) return;
  const cv = $("canvas");
  try { renderer = new T.WebGLRenderer({canvas:cv, antialias:true, powerPreference:"high-performance"}); } catch(e){ $("[data-p=carga]").innerHTML = `<div class="jg-caja"><h2>No se pudo abrir el juego</h2><p>Este teléfono no está dejando usar gráficos 3D. Cierra otras apps e intenta de nuevo.</p><button class="jg-btn" data-j="salir">Volver</button></div>`; oye(raiz,"click",e2=>e2.target.closest("[data-j=salir]")&&cerrar()); return {cerrar}; }
  let calidad = Math.min(window.devicePixelRatio||1, op.dpr||2); renderer.setPixelRatio(calidad); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = .94;
  const escena = new T.Scene(), cam = new T.PerspectiveCamera(62,1,.1,1400), NIEBLA = "#cfe3ee"; escena.fog = new T.Fog(NIEBLA, 85, VER-8);
  { const pm = new T.PMREMGenerator(renderer); escena.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); }
  escena.add(new T.HemisphereLight("#cfe6ff","#a08a6c",.95)); const sol = new T.DirectionalLight("#ffe9c4",2.7); sol.castShadow = true; sol.shadow.mapSize.set(2048,2048); sol.shadow.bias=-.0004; sol.shadow.normalBias=.05; { const c=sol.shadow.camera; c.left=-26; c.right=26; c.top=46; c.bottom=-22; c.near=1; c.far=150; } escena.add(sol, sol.target);
  // Cielo y horizonte (giran según el rumbo real de la calle)
  const cielo = new T.Mesh(new T.SphereGeometry(1100,32,18), new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{},vertexShader:"varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 p;void main(){float h=max(p.y,0.);vec3 a=mix(vec3(.86,.93,.96),vec3(.45,.74,.97),smoothstep(0.,.3,h));a=mix(a,vec3(.16,.47,.88),smoothstep(.25,.95,h));gl_FragColor=vec4(a,1.);}"})); cielo.renderOrder=-3;
  const fondo = new T.Group(); fondo.add(cielo); const mont = horizonte(), tor = torres(); mont.children.forEach(m=>m.renderOrder=-2); fondo.add(mont, tor.cristobal, tor.costanera, tor.ciudad); escena.add(fondo);
  { const nm = new T.MeshBasicMaterial({color:"#ffffff",fog:false,transparent:true,opacity:.86}), r=azar(8); for (let i=0;i<9;i++){ const g=new T.Group(), a=i*.7+r(); for (let k=0;k<5;k++){ const e=new T.Mesh(new T.SphereGeometry(1,14,8),nm); e.scale.set(24+r()*22,8+r()*7,14); e.position.set((k-2)*25,r()*7,0); g.add(e); } g.position.set(Math.sin(a)*900,250+r()*190,-Math.cos(a)*900); g.lookAt(0,g.position.y,0); fondo.add(g); } }

  // Calle: asfalto con pistas
  const asf = lienzo(512,1024,(c,w,h)=>{ c.fillStyle="#596069"; c.fillRect(0,0,w,h); const r=azar(4); for (let i=0;i<15000;i++){ const v=70+r()*55|0; c.fillStyle=`rgba(${v},${v+6},${v+13},.42)`; c.fillRect(r()*w,r()*h,2,2); } for (let i=0;i<7;i++){ c.strokeStyle="rgba(45,50,57,.5)"; c.lineWidth=2; c.beginPath(); let x=r()*w,y=r()*h; c.moveTo(x,y); for(let k=0;k<6;k++){ x+=(r()-.5)*70; y+=r()*60; c.lineTo(x,y);} c.stroke(); }
    const u=w/(MEDIA*2); c.fillStyle="#f4f3ec"; for (const s of [-1,1]) for (let k=0;k<4;k++) c.fillRect(w/2+s*CARRIL/2*u-5,k*h/4+20,10,h/8); c.fillStyle="#2f7dff"; for (const q of [-9,0,9]) c.fillRect(w/2+q-2.5,0,5,h); c.fillStyle="#ffc928"; c.fillRect(13,0,9,h); c.fillRect(w-22,0,9,h); });
  asf.wrapT = T.RepeatWrapping; asf.repeat.set(1,2); const mAsf = doblar(new T.MeshStandardMaterial({map:asf,roughness:.92,envMapIntensity:.35}));
  const gCalle = new T.PlaneGeometry(MEDIA*2,40,2,20).rotateX(-Math.PI/2);

  // Piezas de ciudad: se arman al cargar, 3 variantes por barrio
  const GEO = {}, malla = (q,sh=true) => { const m=new T.Mesh(q.g,q.m); m.castShadow=sh; m.receiveShadow=true; m.frustumCulled=false; return m; };
  const NV = 3; for (const k in TEMAS) { for (let i=0;i<NV;i++) GEO[k+i] = tramo(TEMAS[k], i+1+k.length*5); await new Promise(r=>setTimeout(r,0)); if (!vivo) return; }
  for (const id of new Set(PARADAS.map(p=>p.id))) GEO["h_"+id] = hito(id);
  for (const k in TIPOS) if (k!=="micro") GEO["o_"+k] = TIPOS[k](); GEO.o_micro = TIPOS.micro(13); GEO.o_microL = TIPOS.micro(19); for (const k in PREMIOS) GEO["p_"+k] = PREMIOS[k]();
  const letrero = {}; function cartel(txt,sub){ const k=txt+sub; if (!letrero[k]) letrero[k] = doblar(new T.MeshStandardMaterial({roughness:.6,map:lienzo(1024,220,(c,w,h)=>{ c.fillStyle="#0c5b3c"; c.fillRect(0,0,w,h); c.strokeStyle="#fff"; c.lineWidth=9; c.strokeRect(13,13,w-26,h-26); c.fillStyle="#fff"; c.textAlign="center"; let s=100; do { c.font=`600 ${s}px 'Familjen Grotesk',Arial`; s-=4; } while (c.measureText(txt).width>w-90); c.fillText(txt,w/2,sub?118:142); if (sub){ c.font="500 48px 'Familjen Grotesk',Arial"; c.fillStyle="#ffdf6b"; c.fillText(sub,w/2,184); } })})); return letrero[k]; }
  const gPort = (()=>{ const p=new Pieza(); for (const s of [-1,1]){ p.cil(.17,7.4,s*5.1,0,0,"#8b949d",{n:12}); p.caja(.8,.4,.8,s*5.1,0,0,"#b9b3a7"); } p.caja(10.4,.22,.22,0,7.1,0,"#8b949d"); p.caja(10.4,.22,.22,0,5.6,0,"#8b949d"); return p.geometria(); })();
  const gMeta = (()=>{ const p=new Pieza(); for (const s of [-1,1]){ p.suave(1.1,7.6,1.1,s*5.1,0,0,"#1539d6",{r:.2}); p.caja(1.14,.5,1.14,s*5.1,3.4,0,"#ff6a00"); } p.suave(11.4,2.3,1.1,0,6.4,0,"#ff6a00",{r:.2}); for (let i=0;i<18;i++) for (let k=0;k<3;k++) p.caja(.48,.02,.5,-4.1+i*.48,.012,-.5+k*.5,(i+k)%2?"#fff":"#16181d"); return p.geometria(); })();
  const mMeta = doblar(new T.MeshStandardMaterial({roughness:.6,map:lienzo(1024,190,(c,w,h)=>{ c.fillStyle="#ff6a00"; c.fillRect(0,0,w,h); c.fillStyle="#fff"; c.textAlign="center"; c.font="italic 700 150px 'Barlow Condensed',Arial"; c.fillText("META  21K",w/2,148); })}));

  const gBand = (()=>{ const p=new Pieza(); p.cil(.07,4.6,0,0,0,"#e9eef2",{n:8}); p.cil(.42,.18,0,0,0,"#0d1440",{n:14}); p.suave(1.25,2.9,.1,.68,1.6,0,"#1539d6",{r:.5}); return p.geometria(); })();
  const gPub = [3,8].map(sm=>{ const r=azar(sm), p=new Pieza(), K=["#ff6a00","#1539d6","#e2283d","#2f9d6b","#ffcf4a","#ffffff","#c8467a","#46b4d8"], PI=["#f0c29b","#d99b6c","#b9774a","#f5d3b3"], PE=["#2b1d14","#5a3720","#8a5a2e","#1c1c22"]; for (let i=0;i<9;i++){ const z=-7+i*1.75, x=(i%2)*.8+r()*.2, h=.86+r()*.22, c=K[r()*8|0], q=PI[r()*4|0]; p.caja(.34*h,.72*h,.4*h,x,0,z,["#2c3e63","#3a3a44","#6b5a48"][i%3]); p.suave(.4*h,.68*h,.56*h,x,.7*h,z,c,{r:.35}); p.esf(.23*h,x,1.6*h,z,q,{n:12}); p.esf(.245*h,x+.04,1.68*h,z,PE[r()*4|0],{n:12,sy:.8}); for (const s of [-1,1]) { p.cil(.07,.62*h,x-.12,1.32*h,z+s*.36*h,c,{n:7,rx:s*(i%3?.3:.6)}); p.esf(.08,x-.12,1.98*h,z+s*(i%3?.46:.56)*h,q,{n:8}); } if (i%4===1){ p.caja(.05,.6,1.2,x-.3,2.1*h,z,"#fff"); p.caja(.06,.12,.9,x-.31,2.3*h,z,"#ff6a00"); } }
    for (let z=-8;z<8;z+=2){ p.caja(.06,.06,1.9,-.75,1.05,z,"#c9d0d6"); p.caja(.06,.06,1.9,-.75,.25,z,"#c9d0d6"); for (let k=0;k<6;k++) p.caja(.04,.8,.04,-.75,.25,z-.85+k*.34,"#c9d0d6"); } return p.geometria(); });
  const mKm = {}; const cartelKm = k => mKm[k] || (mKm[k]=doblar(new T.MeshStandardMaterial({roughness:.6,map:lienzo(256,580,(c,w,h)=>{ c.fillStyle="#1539d6"; c.fillRect(0,0,w,h); c.fillStyle="#ff6a00"; c.fillRect(0,h-90,w,90); c.fillStyle="#fff"; c.textAlign="center"; c.font="600 70px 'Familjen Grotesk',Arial"; c.fillText("KM",w/2,130); c.font="italic 700 "+(k>9?190:230)+"px 'Barlow Condensed','Arial Narrow',Arial"; c.fillText(k,w/2-6,340); c.font="600 40px 'Familjen Grotesk',Arial"; c.fillText("21K",w/2,h-32); })})));
  const jo = pollo(); escena.add(jo.g);
  const MAXM = 140, monG = new T.InstancedMesh(GEO.p_moneda.g, GEO.p_moneda.m, MAXM); monG.frustumCulled=false; monG.castShadow=false; escena.add(monG);
  const NP=70, chG = new T.InstancedMesh(new T.IcosahedronGeometry(.1,0), doblar(new T.MeshBasicMaterial({color:"#fff"})), NP); chG.frustumCulled=false; escena.add(chG); const chis = [...Array(NP)].map(()=>({v:0,p:new T.Vector3(),d:new T.Vector3(),e:1,ti:1})); let ich=0; chis.forEach((c,i)=>chG.setColorAt(i,new T.Color("#fff")));
  function chispas(x,y,z,n,cols,f=5,e=1){ for (let i=0;i<n;i++){ const c=chis[ich]; c.p.set(x,y,z); c.d.set((Math.random()-.5)*f,Math.random()*f*.9+1,(Math.random()-.5)*f); c.v=c.ti=.5+Math.random()*.5; c.e=e; chG.setColorAt(ich,new T.Color(cols[i%cols.length])); ich=(ich+1)%NP; } chG.instanceColor.needsUpdate=true; }

  // ---- Estado ----
  let E, estado = "inicio", bot = false, semilla = 1, R = azar(1);
  let trozos = [], obst = [], mons = [], prem = [], decor = [];
  const quita = l => { l.forEach(o=>escena.remove(o.m)); l.length=0; };
  function nuevo(){ [trozos,obst,prem,decor].forEach(quita); mons.length=0; semilla = op.semilla || (Date.now()%2147483000)+1; R=azar(semilla);
    E = {s:0, v:0, x:0, c:1, y:0, vy:0, suelo:0, rueda:0, t:0, mon:0, pts:0, mult:1, iman:0, x2:0, esc:0, inv:0, trop:-99, prox:42, trz:-40, tramo:-1, vuelta:0,  muerto:0, km:0, port:0, kmp:1, kmv:0, giro:-1, ultP:0, sacude:0, gira:0};
    ciudad(); generar(); calleNueva(true); }
  // ---- Ciudad por tramos ----
  const ranura = {}, NT = META/40, pon = p => { const n=(LARGO_HITO[p.id]||40)/40; let b=Math.round((p.d*ESC-n*20)/40)+(p.id==="entel"?1:0); const libre = q => [...Array(n)].every((_,i)=>!ranura[p.lado+"_"+(((q+i)%NT)+NT)%NT]); let k=0; while (!libre(b+k) && k<4) k=k>0?-k:-k+1; if (!libre(b+k)) return; for (let i=0;i<n;i++) ranura[p.lado+"_"+(((b+k+i)%NT)+NT)%NT]={id:p.id,i,n}; };
  [...PARADAS].sort((a,b)=>(b.id==="moneda")-(a.id==="moneda")).forEach(pon);
  function ciudad(){ while (E.trz < E.s+VER+20){ const z=E.trz, real=(((z+20)/ESC)%LARGO+LARGO)%LARGO, tema=TRAMOS[en(real).tramo].t, vs=Math.round(z/40), g=new T.Group(); 
      const calle=new T.Mesh(gCalle,mAsf); calle.receiveShadow=true; calle.frustumCulled=false; g.add(calle);
      for (const lado of [-1,1]){ const h=ranura[lado+"_"+((vs%NT)+NT)%NT]; if (h && h.i && z>E.s-41) continue; const m=malla(h?GEO["h_"+h.id]:GEO[tema+(((vs*7+(lado>0?1:0)+(vs>>2))%NV+NV)%NV)]); m.position.set(lado*MEDIA,0,h?-(h.n-1-2*h.i)*20:0); if (lado>0) m.rotation.y=Math.PI; g.add(m); }
      g.position.z=-(z+20); escena.add(g); trozos.push({m:g,fin:z+40+(z<0?60:20)+([-1,1].some(l=>(ranura[l+"_"+((vs%NT)+NT)%NT]||{}).n>1)?40:0)}); E.trz+=40; }
    while (E.port < TRAMOS.length*(E.vuelta+2)){ const i=E.port%TRAMOS.length, s=(TRAMOS[i].d+Math.floor(E.port/TRAMOS.length)*LARGO)*ESC+(E.port?6:26); if (s>E.s+VER) break; const g=new T.Group(); g.add(malla(gPort)); const q=new T.Mesh(new T.PlaneGeometry(7.4,1.6),cartel(TRAMOS[i].n, i?"km "+kmt(TRAMOS[i].d):"Partida · frente a La Moneda")); q.position.set(0,6.4,.16); q.frustumCulled=false; g.add(q); g.position.z=-s; escena.add(g); decor.push({m:g,fin:s+8}); E.port++; }
    while (true){ const k=(E.kmp-1)%21+1, s=((k*1000)+Math.floor((E.kmp-1)/21)*LARGO)*ESC; if (s>E.s+VER) break; if (k<21) for (const l of [-1,1]){ const g=new T.Group(), a=malla(gBand), q=new T.Mesh(new T.PlaneGeometry(1.16,2.7),cartelKm(k)), u=malla(gPub[(k+(l>0?1:0))%2],false); q.position.set(.68,3.05,.07); q.frustumCulled=false; g.add(a,q); g.position.set(l>0?MEDIA+.45:-MEDIA-1.75,.2,-s); escena.add(g); decor.push({m:g,fin:s+8}); u.position.set(l*(MEDIA+1.35),.2,-s-11); if (l<0) u.rotation.y=Math.PI; escena.add(u); decor.push({m:u,fin:s+26,pub:s+l}); } E.kmp++; }
    const sm=META*(E.vuelta+1); if (!E.mt && sm<E.s+VER){ const g=new T.Group(); g.add(malla(gMeta)); const q=new T.Mesh(new T.PlaneGeometry(9,1.7),mMeta); q.position.set(0,7.55,.72); q.frustumCulled=false; g.add(q); g.position.z=-sm; escena.add(g); decor.push({m:g,fin:sm+8}); E.mt=true; } }
  // ---- Obstáculos: siempre queda al menos una pista libre o saltable ----
  const xc = c => (c-1)*CARRIL;
  function pone(tipo,c,s,o={}){ const q=GEO["o_"+tipo], m=malla(q); m.position.set(xc(c),0,-s); escena.add(m); const b={m,tipo,c,s,cajas:q.cajas||[],rampa:q.rampa||0,v:o.v||0,anda:false,fin:s+24}; obst.push(b); return b; }
  function filaM(c,s,n,y=.95,arco){ for (let i=0;i<n;i++) mons.push({c,s:s+i*1.7,y:arco?y+Math.sin(Math.PI*i/(n-1))*2:y,x:xc(c)}); }
  function premio(c,s,y=1.1){ if (s-E.ultP<240) return false; E.ultP=s; const k=["salvavidas","iman","completo"][R()*3|0], m=malla(GEO["p_"+k]); m.position.set(xc(c),y,-s); escena.add(m); prem.push({m,k,c,s,y,fin:s+5}); return true; }
  function generar(){ while (E.prox < E.s+VER-10){ let s=E.prox; const dif=Math.min(1,s/2200), v=vel(s), hueco=v*(1.08-.24*dif)+3, c=R()*3|0, a=(c+1+(R()*2|0))%3, b=3-c-a, k=R(); let fin=s+1;
      if (Math.abs((s+10)%META)<34){ E.prox+=34; continue; }                                    // zona de meta despejada
      if (k<.2){ const t=R()<.5?"valla":"conos"; pone(t,c,s); if (R()<.6+dif*.3) pone(R()<.5?"valla":"quiltro",a,s); if (R()<dif*.6) pone("arco",b,s); filaM(c,s-3.6,5,.95,true); if (R()<.5) premio(b,s); }
      else if (k<.33){ pone("arco",c,s); if (R()<.75) pone("arco",a,s); if (R()<.45+dif*.4) pone(R()<.5?"valla":"arco",b,s); filaM(c,s-5,7,.55); }
      else if (k<.58){ const L=R()<.5, t=L?"microL":"micro", lg=L?19:13, rp=R()<.55; if (rp) { pone("rampa",c,s); pone(t,c,s+6.5); filaM(c,s+8,Math.floor(lg/1.7)-1,3.95); if (R()<.45) premio(c,s+6.5+lg*.6,4.1); fin=s+6.5+lg; } else { pone(t,c,s); fin=s+lg; } pone(R()<.5?"micro":"taxi",a,s+(rp?3:0)); if (!rp) filaM(b,s,8); else if (R()<.35+dif*.45) pone(["taxi","valla","arco"][R()*3|0],b,s+13); }
      else if (k<.72 && s>160){ pone("micro",c,s+52,{v:9}); filaM(a,s+4,7); if (R()<.8) pone("taxi",b,s+18); if (R()<.7) pone(R()<.5?"valla":"arco",a,s+38); fin=s+66; }
      else if (k<.88){ pone("taxi",c,s); pone(R()<.5?"carrito":"taxi",a,s+R()*2); if (R()<.35+dif*.55) pone(["valla","conos","quiltro"][R()*3|0],b,s+1); filaM(b,s-7,4); fin=s+5; }
      else if (k<.94 && s>250){ const g=v*.92+2; for (let i=0;i<3;i++) pone(i===c?"valla":R()<.5?"conos":"valla",i,s); filaM(c,s-3.6,5,.95,true); for (let i=0;i<3;i++) pone("arco",i,s+g); fin=s+g+1; }   // salta y agáchate
      else { pone("quiltro",0,s); pone("valla",1,s); pone("conos",2,s); filaM(c,s-3.6,5,.95,true); if (R()<.5) premio(a,s+9); fin=s+10; }
      E.prox=fin+hueco; } }
  const vel = s => 13.5+13*(1-Math.exp(-Math.max(0,s)/1700));

  // ---- Interfaz ----
  const avisoEl=$(".jg-aviso"); let avT=0; function aviso(tx,cl=""){ avisoEl.textContent=tx; avisoEl.className="jg-aviso ver "+cl; avT=2.1; }
  const v0 = () => E.v||13.5;
  const DOBLA = i => { const a=en(TRAMOS[i].d-20).r, b=en(TRAMOS[i].d+20).r; return ((b-a+Math.PI*3)%(Math.PI*2))-Math.PI; };
  function calleNueva(q){ const r=(E.s/ESC)%LARGO, sg=en(r+(72+v0()*.7)/ESC).tramo; if (!q && sg!==E.giro && sg!==E.tramo && sg){ E.giro=sg; const g=DOBLA(sg); aviso((g>.35?"→ Dobla a la derecha: ":g<-.35?"← Dobla a la izquierda: ":"Sigue por ")+TRAMOS[sg].n,"calle"); } if (sg===E.tramo) E.giro=-1;
    const km=Math.floor(r/1000); if (!q && km!==E.kmv){ E.kmv=km; if (km && km%5===0){ aviso("¡Kilómetro "+km+"!","meta"); son.premio(); } } const i=en(r).tramo; if (i!==E.tramo){ E.tramo=i; t("calle").textContent=TRAMOS[i].n; } }
  const hud=$(".jg-hud"), pod=$(".jg-pod"), hecho=$(".jg-mini .jr-h"), punto=$(".jg-mini .jr-p");
  function pintaHud(){ t("pts").textContent=num(E.pts); t("mon").textContent=E.mon; const r=(E.s/ESC); t("km").textContent=kmt(r); t("x2").hidden=E.x2<=0; const f=(r%LARGO), q=px(en(f)); punto.setAttribute("cx",q[0]); punto.setAttribute("cy",q[1]); hecho.style.strokeDashoffset=1000-1000*f/LARGO;
    pod.innerHTML=[["salvavidas",E.esc,1],["imán",E.iman,10],["completo x2",E.x2,12]].filter(a=>a[1]>0).map(a=>`<span>${a[0]}<i style="transform:scaleX(${Math.min(1,a[1]/a[2])})"></i></span>`).join(""); }
  function panel(h){ raiz.querySelectorAll(".jg-panel").forEach(p=>p.remove()); if (h){ const d=document.createElement("div"); d.className="jg-panel"; d.innerHTML=h; raiz.appendChild(d); } }
  const btnSon = () => `<button class="jg-lk" data-j="sonido">Sonido: ${rec.mudo?"apagado":"encendido"}</button>`;
  function inicio(){ estado="inicio"; hud.hidden=true; panel(`<div class="jg-ini"><header><h2>Chicken Jo corre por Santiago</h2><p>Los 21K reales: parte y termina en La Moneda.</p></header><div class="jg-caja"><div class="jg-mapa">${mapa(true)}</div><ul><li><b>← →</b>Cambia de pista</li><li><b>↑</b>Salta</li><li><b>↓</b>Agáchate</li></ul>${rec.puntos?`<p class="jg-rec">Tu récord: <b>${num(rec.puntos)}</b> puntos · ${kmt(rec.km*1000)} km</p>`:""}<button class="jg-btn" data-j="jugar">¡A correr!</button><div class="jg-fila">${btnSon()}<button class="jg-lk" data-j="salir">Volver a la app</button></div></div></div>`); }
  function jugar(){ if (!audio) try { audio=new (window.AudioContext||window.webkitAudioContext)(); } catch(e){} audio&&audio.resume&&audio.resume(); nuevo(); estado="juego"; panel(""); hud.hidden=false; pintaHud(); aviso("¡A correr, Jo!","calle"); }
  function pausa(){ if (estado!=="juego") return; estado="pausa"; avT=0; avisoEl.className="jg-aviso"; panel(`<div class="jg-caja"><h2>Pausa</h2><button class="jg-btn" data-j="sigue">Seguir corriendo</button><button class="jg-btn sec" data-j="jugar">Partir de nuevo</button><div class="jg-fila">${btnSon()}<button class="jg-lk" data-j="salir">Volver a la app</button></div></div>`); }
  function final(){ estado="fin"; const km=E.s/ESC/1000, mejor=E.pts>rec.puntos; rec.puntos=Math.max(rec.puntos,Math.floor(E.pts)); rec.km=Math.max(rec.km,km); rec.monedas+=E.mon; guarda(rec); hud.hidden=true;
    panel(`<div class="jg-caja fin"><h2>${E.vuelta?"¡Medio maratonista!":mejor?"¡Nuevo récord!":km>10?"¡Pasaste la mitad!":"¡Casi, Jo!"}</h2><p class="jg-gr">${num(E.pts)}</p><p>puntos</p><div class="jg-mapa hasta" style="--f:${E.vuelta?0:Math.round(1000-1000*(E.s/META))}">${mapa(true)}</div><dl><div><dt>Distancia</dt><dd>${kmt(km*1000)} km</dd></div><div><dt>Monedas</dt><dd>${E.mon}</dd></div><div><dt>Llegaste a</dt><dd>${TRAMOS[E.tramo].n}</dd></div></dl><button class="jg-btn" data-j="jugar">Correr de nuevo</button><div class="jg-fila">${mejor?"":`<span>Récord: ${num(rec.puntos)}</span>`}<button class="jg-lk" data-j="salir">Volver a la app</button></div></div>`); }
  oye(raiz,"click",e=>{ const b=e.target.closest("[data-j]"); if (!b) return; const a=b.dataset.j; if (a==="jugar") jugar(); if (a==="salir") cerrar(); if (a==="pausa") pausa(); if (a==="sigue"){ estado="juego"; panel(""); } if (a==="sonido"){ rec.mudo=!rec.mudo; guarda(rec); b.textContent="Sonido: "+(rec.mudo?"apagado":"encendido"); } });
  // ---- Controles ----
  function mueve(d){ if (estado!=="juego") return; const n=E.c+d; if (n<0||n>2) return; E.ant=E.c; E.c=n; nota(520,.06,"sine",.05,700); }
  function salta(){ if (estado!=="juego") return; if (E.y<=E.suelo+.08){ E.vy=12.6; E.rueda=0; E.gira=0; son.salto(); } else E.quiere=.16; }
  function agacha(){ if (estado!=="juego") return; if (E.y>E.suelo+.1) E.vy=-19; E.rueda=.62; son.rueda(); }
  let to=null; oye(cv,"pointerdown",e=>{ to={x:e.clientX,y:e.clientY}; }); oye(window,"pointermove",e=>{ if (!to) return; const dx=e.clientX-to.x, dy=e.clientY-to.y; if (Math.max(Math.abs(dx),Math.abs(dy))<24) return; if (Math.abs(dx)>Math.abs(dy)) mueve(Math.sign(dx)); else dy<0?salta():agacha(); to=null; }); oye(window,"pointerup",()=>{to=null;}); oye(window,"pointercancel",()=>{to=null;}); oye(raiz,"touchmove",e=>{ if (e.target===cv) e.preventDefault(); },{passive:false});
  oye(window,"keydown",e=>{ const k=e.key; if (estado==="juego"){ if (k==="ArrowLeft"||k==="a") mueve(-1); else if (k==="ArrowRight"||k==="d") mueve(1); else if (k==="ArrowUp"||k==="w"||k===" ") salta(); else if (k==="ArrowDown"||k==="s") agacha(); else if (k==="Escape"||k==="p") pausa(); else return; e.preventDefault(); e.stopPropagation(); } else if (k==="Escape"){ e.stopPropagation(); cerrar(); } },true);
  oye(document,"visibilitychange",()=>{ if (document.hidden) pausa(); });
  function mide(){ const w=raiz.clientWidth, h=raiz.clientHeight; renderer.setSize(w,h,false); cam.aspect=w/h; cam.fov = w<h?66:50; cam.updateProjectionMatrix(); } oye(window,"resize",mide); mide();

  // ---- Lógica ----
  function choca(b,q,lat){ if (E.inv>0) return false;
    if (lat && E.s-E.trop>45){ E.trop=E.s; const n=E.ant??1; E.c=n; E.sacude=.3; aviso("¡Cuidado!"); nota(160,.18,"square",.09,90); return false; }
    if (E.esc){ E.esc=0; E.inv=1.6; E.sacude=.4; aviso("¡Te salvó el salvavidas!"); chispas(E.x,E.y+1,-E.s,20,["#ff3b2f","#fff"],8,1.6); son.premio(); return false; }
    estado="cae"; E.muerto=0; E.sacude=.6; son.choque(); chispas(E.x,E.y+1.1,-E.s-.4,34,["#ffffff","#fff6e2","#ffffff","#ffcf4a"],9,1.9); return true; }
  function piloto(){ // usado en las pruebas: demuestra que el recorrido se puede completar
    if (E.y>E.suelo+.6 && E.vy>-3) return; const eval_ = c => { let r={d:99,a:null}; for (const b of obst){ if (b.c!==c) continue; for (const q of b.cajas){ if (q.y1<=E.y+.4) continue; const z0=b.s+q.z0-E.s, z1=b.s+q.z1-E.s; if (z1<-.6) continue; const rel=b.v?z0*E.v/(E.v+b.v):z0, tapa=obst.some(o=>o.rampa&&o.c===c&&Math.abs(o.s+o.rampa-b.s)<.5&&o.s>E.s-7&&(o.s>E.s||E.y>.2)); if (tapa) continue; if (rel<r.d) r={d:Math.max(0,rel),a:q.y0>1?"rueda":q.y1<=1.6?"salta":"muro"}; } } return r; };
    const v=E.v, cs=[0,1,2].map(eval_), val=c=>cs[c].a==="muro"||cs[c].a===null?cs[c].d:Math.max(cs[c].d,30), yo=cs[E.c];
    if (yo.d<v*.95+4){ const op_=[E.c-1,E.c+1].filter(c=>c>=0&&c<3&&cs[c].d>Math.max(5,v*.42)).sort((a,b)=>val(b)-val(a))[0]; const lejosOk=E.c!==1&&cs[1].d>v*.3+2&&val(2-E.c)>val(E.c)+3&&val(1)<=val(E.c)+3; if (lejosOk && Math.abs(E.x-xc(E.c))<.3) return mueve(1-E.c); if (op_!==undefined && val(op_)>val(E.c)+3 && Math.abs(E.x-xc(E.c))<.3) return mueve(op_-E.c); }
    if (yo.a==="salta" && yo.d<v*.27+.35) salta(); if (yo.a==="rueda" && yo.d<v*.2+1 && E.rueda<=.1) agacha(); }
  function paso(dt){ E.t+=dt; const ob=vel(E.s); E.v+=(ob-E.v)*Math.min(1,dt*2.4); if (bot) piloto(); const s0=E.s; E.s+=E.v*dt; E.mult=E.x2>0?2:1; E.pts+=(E.s-s0)*2*E.mult;
    ["iman","x2","inv","rueda","quiere"].forEach(k=>{ if (E[k]>0) E[k]=Math.max(0,E[k]-dt); });
    const tx=xc(E.c), dx=tx-E.x, mv=Math.sign(dx)*Math.min(Math.abs(dx),dt*(15+E.v*.35)); E.x+=mv; E.lat=mv/dt;
    // suelo: techo de micro, rampa o calle
    let su=0; for (const b of obst){ if (Math.abs(b.m.position.x-E.x)>1.35) continue; if (b.rampa){ const q=(E.s-b.s)/b.rampa; if (q>=0&&q<=1.02) su=Math.max(su,Math.min(1,q)*3.02); } else for (const q of b.cajas) if (q.y0===0 && E.s>b.s+q.z0-.25 && E.s<b.s+q.z1+.3 && E.y>=q.y1-.42) su=Math.max(su,q.y1); }
    const enSuelo=E.y<=E.suelo+.02&&E.vy<=0; E.suelo=su; if (enSuelo && su>=E.y-.5 && su<=E.y+.5){ E.y=su; E.vy=0; } else { E.vy-=37*dt; E.y+=E.vy*dt; if (E.y<=su&&E.vy<=0){ if (E.vy<-9) chispas(E.x,su+.05,-E.s,5,["#d8cdb9"],2.5,1.1); E.y=su; E.vy=0; if (E.quiere>0) salta(); } }
    // choques
    const alto=E.rueda>0?.85:1.62; for (const b of obst){ if (b.v){ if (!b.anda && b.s-E.s<78){ b.anda=true; } if (b.anda){ b.s-=b.v*dt; b.m.position.z=-b.s; } } if (b.off||Math.abs(b.m.position.x-E.x)>1.42) continue; for (const q of b.cajas){ if (E.s+.3>b.s+q.z0 && E.s-.3<b.s+q.z1 && E.y<q.y1-.4 && E.y+alto>q.y0+.06){ const lat=Math.abs(E.x-xc(E.c))>.25 && E.s-.6>b.s+q.z0; if (choca(b,q,lat)) return; if (E.inv>0) b.off=true; break; } } }
    // monedas y premios
    for (const m of mons){ if (m.ok) continue; const d=m.s-E.s; if (E.iman>0 && d<15 && d>-1){ m.x+=(E.x-m.x)*Math.min(1,dt*9); m.y+=(E.y+.9-m.y)*Math.min(1,dt*9); m.s-=dt*5; } if (Math.abs(m.s-E.s)<.8 && Math.abs(m.x-E.x)<1 && Math.abs(m.y-(E.y+.8))<1.15){ m.ok=true; E.mon++; E.pts+=10*E.mult; combo=E.t-(E.tm||0)<.6?combo+1:0; E.tm=E.t; son.moneda(); chispas(m.x,m.y,-m.s,4,["#ffd84a","#fff3b0"],3.4,.8); } }
    for (const p of prem) if (!p.ok && Math.abs(p.s-E.s)<1 && Math.abs(xc(p.c)-E.x)<1.1 && Math.abs(p.y-(E.y+.9))<1.4){ p.ok=true; p.m.visible=false; son.premio(); chispas(xc(p.c),p.y,-p.s,14,["#ffd84a","#ff6a00","#fff"],6,1.2); if (p.k==="salvavidas"){ E.esc=1; aviso("¡Salvavidas! Aguantas un choque"); } if (p.k==="iman"){ E.iman=10; aviso("¡Imán de monedas!"); } if (p.k==="completo"){ E.x2=12; aviso("¡Completo italiano! Puntos x2"); } }
    if (E.s>=META*(E.vuelta+1)){ E.vuelta++; E.mt=false; E.pts+=5000; rec.metas++; guarda(rec); aviso("¡META! 21 km completos, +5.000","meta"); son.meta(); for (let i=0;i<4;i++) chispas((i-1.5)*2,3+i%2,-E.s-6,16,["#ff6a00","#1539d6","#ffcf4a","#fff","#d52b1e"],11,2); }
    limpia(); ciudad(); generar(); calleNueva(); }
  function limpia(){ const l=(a)=>{ for (let i=a.length-1;i>=0;i--) if (a[i].fin<E.s-6){ escena.remove(a[i].m); a.splice(i,1); } }; l(trozos); l(obst); l(prem); l(decor); while (mons.length && mons[0].s<E.s-6) mons.shift(); }

  // ---- Dibujo ----
  const ob = new T.Object3D(), mira = new T.Vector3(), COL = {x:0,y:0,z:0}; let vuelo = 0;
  function anima(dt){ const e=estado, f=E.s*1.5, ini=e==="inicio"; jo.g.position.set(E.x,E.y,-E.s); const corre=e==="juego"&&E.y<=E.suelo+.05, ag=E.rueda>0&&e==="juego"; let k=1; 
    if (e==="cae"){ E.muerto+=dt; const m=Math.min(1,E.muerto/.5); jo.g.rotation.x=m*1.45; jo.g.position.y=E.y+Math.sin(m*Math.PI)*1.1+m*.35; jo.g.position.z=-E.s+m*1.7; jo.ai.rotation.z=-2.2; jo.ad.rotation.z=2.2; if (E.muerto>1.25) final(); }
    else { jo.g.rotation.x+=(0-jo.g.rotation.x)*.3; const w=ini?0:f, a=corre&&!ag?1:0; const pz=(p,q)=>{ const s=Math.sin(w+q); p.c.rotation.x=a?s*1.0+.12:ini?0:.75; p.m.rotation.x=a?-Math.max(0,Math.cos(w+q))*1.5-.1:ini?0:-1.35; }; pz(jo.pi,0); pz(jo.pd,Math.PI);
      const bob=corre?Math.abs(Math.sin(f))*.11:0; jo.cuerpo.position.y=ag?.5:1.02+bob; const patas=!ag; jo.pi.c.visible=jo.pd.c.visible=patas; jo.cuerpo.rotation.x=ag?-(.62-E.rueda)*15:ini?0:-.17; jo.cuerpo.rotation.z=corre?Math.sin(f)*.07:0; jo.g.rotation.z+=((-(E.lat||0)*.021)-jo.g.rotation.z)*Math.min(1,dt*12); jo.g.rotation.y=ini?0:-(E.lat||0)*.03;
      if (ini){ const q=vuelo*2.6; jo.ad.rotation.set(0,0,2.3+Math.sin(q*3)*.35); jo.ai.rotation.set(0,0,-.35); jo.cuerpo.position.y=1.02+Math.abs(Math.sin(q))*.05; } else if (!corre){ const q=Math.sin(E.t*30)*.6; jo.ai.rotation.set(0,0,-1.5+q); jo.ad.rotation.set(0,0,1.5-q); } else { jo.ai.rotation.set(-Math.sin(f)*1.0,0,-.35); jo.ad.rotation.set(Math.sin(f)*1.0,0,.35); } }
    jo.g.visible = !(E.inv>0 && Math.floor(E.t*14)%2); jo.aro.visible=!!E.esc; jo.aro.rotation.y+=dt*1.6;
    for (const d of decor) if (d.pub!==undefined) d.m.position.y=.2+Math.abs(Math.sin(vuelo*6.5+d.pub))*.13; for (const p of prem){ p.m.rotation.y+=dt*2.4; p.m.position.y=p.y+Math.sin(E.t*4+p.s)*.13; } for (const b of obst) if (b.tipo==="quiltro") b.m.position.y=Math.abs(Math.sin(vuelo*7+b.s))*.09;
    for (const l of [trozos,obst]) for (const o of l){ const z=-o.m.position.z-E.s, c=z<74&&z>-34; if (o.cs!==c){ o.cs=c; o.m.isMesh?o.m.castShadow=c:o.m.children.forEach((h,i)=>{ if(i) h.castShadow=c; }); } } let n=0; for (const m of mons){ if (m.ok||n>=MAXM||m.s>E.s+VER) continue; ob.position.set(m.x,m.y+.05*Math.sin(vuelo*4+m.s),-m.s); ob.rotation.set(0,vuelo*3.1+m.s*.22,0); ob.scale.setScalar(1); ob.updateMatrix(); monG.setMatrixAt(n++,ob.matrix); } monG.count=n; monG.instanceMatrix.needsUpdate=true;
    chis.forEach((c,i)=>{ if (c.v>0){ c.v-=dt; c.d.y-=9*dt; c.p.addScaledVector(c.d,dt); } ob.position.copy(c.p); ob.rotation.set(c.v*9,c.v*7,0); ob.scale.setScalar(c.v>0?c.e*c.v/c.ti:0); ob.updateMatrix(); chG.setMatrixAt(i,ob.matrix); }); chG.instanceMatrix.needsUpdate=true; }
  function camara(dt){ vuelo+=dt; const real=E.s/ESC, a=en(real), th=rumbo(E.s);
    { let x=0,z=0; const P=VIA.p.value, c=VIA.atras/VIA.paso; VIA.s.value=E.s; P[c].set(0,0,0); for (let i=c+1;i<VIA.n;i++){ const m=rumbo(E.s+(i-c-.5)*VIA.paso)-th; x+=Math.sin(m)*VIA.paso; z+=Math.cos(m)*VIA.paso; P[i].set(x,z,rumbo(E.s+(i-c)*VIA.paso)-th); } x=z=0; for (let i=c-1;i>=0;i--){ const m=rumbo(E.s+(i-c+.5)*VIA.paso)-th; x-=Math.sin(m)*VIA.paso; z-=Math.cos(m)*VIA.paso; P[i].set(x,z,rumbo(E.s+(i-c)*VIA.paso)-th); } }
    if (estado==="inicio"){ const q=Math.sin(vuelo*.32)*.5+.35; cam.position.set(E.x+Math.sin(q)*5.2,1.9,-E.s-Math.cos(q)*5.2); mira.set(E.x,cam.aspect<1?.15:.9,-E.s); }
    else { const y=E.y*.62; COL.y+=(y-COL.y)*Math.min(1,dt*6); COL.x+=(E.x*.84-COL.x)*Math.min(1,dt*9); cam.position.set(COL.x,4.75+COL.y,-E.s+7.6); { const q=VIA.p.value[16].x*.2; mira.set(COL.x*.92+q,1.75+COL.y*.85,-E.s-8); } } if (E.sacude>0){ E.sacude-=dt; cam.position.x+=Math.sin(vuelo*70)*E.sacude*.35; cam.position.y+=Math.cos(vuelo*83)*E.sacude*.25; } cam.lookAt(mira);
    fondo.position.set(cam.position.x,0,cam.position.z); fondo.rotation.y=th; for (const [k,o,al] of [["costanera",tor.costanera,1],["cristobal",tor.cristobal,1.25]]){ const q=xy(LEJOS[k]), dx=q[0]-a.x, dy=q[1]-a.y, d=Math.hypot(dx,dy), R0=620, e=Math.min(1.5,Math.max(.55,al*3000/Math.max(1500,d))); o.position.set(dx/d*R0,-4,-dy/d*R0); o.scale.setScalar(e*(k==="costanera"?1.05:1.5)); o.rotation.y=-Math.atan2(dx,dy); }
    sol.position.set(E.x-16,38,-E.s+16); sol.target.position.set(E.x*.3,0,-E.s-14); }
  // Baja la calidad solo si el teléfono no da abasto
  let cu=0, tac=0; function vigila(dt){ if (op.fijo || estado!=="juego") return; cu++; tac+=dt; if (tac>2.5){ const fps=cu/tac; cu=tac=0; if (fps<43){ if (calidad>1.15){ calidad=Math.max(1,calidad*.8); renderer.setPixelRatio(calidad); mide(); } else if (sol.castShadow){ sol.shadow.mapSize.set(1024,1024); sol.shadow.map&&sol.shadow.map.dispose(); sol.shadow.map=null; sol.castShadow=fps>30; } } } }
  function cuadro(dt){ if (estado==="juego"){ let r=dt; while (r>0 && estado==="juego"){ const h=Math.min(r,1/90); paso(h); r-=h; } pintaHud(); } if (avT>0){ avT-=dt; if (avT<=0) avisoEl.classList.remove("ver"); } if (estado!=="pausa"){ anima(dt); camara(dt); } }
  nuevo(); inicio(); let ant=performance.now(); const bucle = ah => { if (!vivo) return; raf=requestAnimationFrame(bucle); const dt=Math.min(.05,(ah-ant)/1000); vigila((ah-ant)/1000); ant=ah; cuadro(dt); renderer.render(escena,cam); };
  if (!op.fijo) raf=requestAnimationFrame(bucle);
  return {cerrar, prueba:{cuadro, jugar, dibuja:v=>{ if (v){ cam.position.set(v[0],v[1],-E.s+v[2]); mira.set(v[3],v[4],-E.s+v[5]); cam.lookAt(mira); } renderer.render(escena,cam); }, cerca:()=>obst.filter(b=>b.s>E.s-24&&b.s<E.s+30).map(b=>b.tipo+b.c+"@"+(b.s-E.s).toFixed(1)).join(" "), bot:v=>{bot=v;}, get E(){return E;}, get estado(){return estado;}, ir(s){ E.s=s; E.prox=s+40; E.trz=Math.floor(s/40)*40-40; [trozos,obst,prem,decor].forEach(quita); mons.length=0; E.port=TRAMOS.findIndex(q=>q.d*ESC>s); if (E.port<0) E.port=TRAMOS.length; ciudad(); generar(); }, info:()=>renderer.info.render, META}};
}
