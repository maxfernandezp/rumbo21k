// Herramientas: materiales con curva de mundo y un constructor que junta piezas en una sola malla
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
// La calle se modela derecha (x = lado, -z = distancia) y se curva al dibujar siguiendo el trazado real, visto desde donde va Jo.
export const VIA = {n:72, paso:4, atras:40, s:{value:0}, p:{value:[...Array(72)].map((_,i)=>new T.Vector3(0,i*4-40,0))}};
export function doblar(m){
  m.onBeforeCompile = s => { s.uniforms.uS = VIA.s; s.uniforms.uVia = VIA.p;
    s.vertexShader = "uniform float uS; uniform vec3 uVia[72];\n" + s.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
      vec4 mundo = vec4(transformed,1.0);
      #ifdef USE_INSTANCING
        mundo = instanceMatrix*mundo;
      #endif
      mundo = modelMatrix*mundo; float dist = -mundo.z - uS, iv = clamp((dist+40.0)/4.0, 0.0, 70.999); int k = int(iv); vec3 via = mix(uVia[k], uVia[k+1], iv-float(k));
      float lejos = max(0.0, dist); mundo = vec4(via.x + mundo.x*cos(via.z), mundo.y - .0007*lejos*lejos, -uS - via.y + mundo.x*sin(via.z), 1.0);
      mvPosition = viewMatrix*mundo; gl_Position = projectionMatrix*mvPosition;`).replace("#include <fog_vertex>", `#ifdef USE_FOG
        vFogDepth = max(lejos+7.0, -mvPosition.z);
      #endif`); };
  return m;
}
export const M = {
  base: doblar(new T.MeshStandardMaterial({vertexColors:true, roughness:.82, metalness:0, envMapIntensity:.3})),
  brillo: doblar(new T.MeshStandardMaterial({vertexColors:true, roughness:.16, metalness:.4, envMapIntensity:.85})),
  lejos: new T.MeshBasicMaterial({vertexColors:true, fog:false})
};
const C = new T.Color(), MX = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3();
const CACHE = {};
const geo = (k,f) => { if (!CACHE[k]) { let g = f(); if (g.index) g = g.toNonIndexed(); g.deleteAttribute("uv"); CACHE[k] = g; } return CACHE[k]; };
export class Pieza {
  constructor(){ this.a = []; this.b = []; }
  add(g, col, x, y, z, sx=1, sy=1, sz=1, rx=0, ry=0, rz=0, br=false, var_=0){
    g = g.clone(); MX.compose(V.set(x,y,z), Q.setFromEuler(E.set(rx,ry,rz)), S.set(sx,sy,sz)); g.applyMatrix4(MX);
    const n = g.attributes.position.count, c = new Float32Array(n*3); C.set(col);
    const mn = g.attributes.position; let lo = 1e9, hi = -1e9; if (var_) for (let i=0;i<n;i++){ const yy = mn.getY(i); lo = Math.min(lo,yy); hi = Math.max(hi,yy); }
    for (let i=0;i<n;i++){ const k = var_ ? 1 - var_ + 2*var_*(mn.getY(i)-lo)/(hi-lo||1) : 1; c[i*3]=Math.min(1,C.r*k); c[i*3+1]=Math.min(1,C.g*k); c[i*3+2]=Math.min(1,C.b*k); }
    g.setAttribute("color", new T.BufferAttribute(c,3)); (br ? this.b : this.a).push(g); return this;
  }
  caja(w,h,d,x,y,z,col,o={}){ const nz=d>5&&!o.ry?Math.min(28,Math.ceil(d/3)):1; return this.add(geo("caja"+nz,()=>new T.BoxGeometry(1,1,1,1,1,nz)), col, x, y+h/2, z, w,h,d, o.rx||0,o.ry||0,o.rz||0, o.br, o.v||0); }     // y = base
  cil(r,h,x,y,z,col,o={}){ const n=o.n||14, t=o.t??1; return this.add(geo("cil"+n+"_"+t,()=>new T.CylinderGeometry(t,1,1,n)), col, x,y+h/2,z, r,h,o.r2||r, o.rx||0,o.ry||0,o.rz||0, o.br, o.v||0); }
  esf(r,x,y,z,col,o={}){ const n=o.n||16; return this.add(geo("esf"+n,()=>new T.SphereGeometry(1,n,Math.max(6,n*.7|0))), col, x,y,z, r*(o.sx||1),r*(o.sy||1),r*(o.sz||1), o.rx||0,o.ry||0,o.rz||0, o.br, o.v||0); }
  roca(r,x,y,z,col,o={}){ return this.add(geo("roca"+(o.n??1),()=>new T.IcosahedronGeometry(1,o.n??1)), col, x,y,z, r*(o.sx||1),r*(o.sy||1),r*(o.sz||1), o.rx||0,o.ry||0,o.rz||0, o.br, o.v??.22); }
  toro(r,t,x,y,z,col,o={}){ return this.add(geo("toro"+(t/r).toFixed(2)+(o.arc||0),()=>new T.TorusGeometry(1,t/r,10,28,o.arc||Math.PI*2)), col, x,y,z, r,r,r, o.rx||0,o.ry||0,o.rz||0, o.br); }
  prisma(w,h,d,x,y,z,col,o={}){ const nz=d>5&&!o.ry?Math.min(28,Math.ceil(d/3)):1; return this.add(geo("prisma"+nz,()=>{ const s=new T.Shape([new T.Vector2(-.5,0),new T.Vector2(.5,0),new T.Vector2(0,1)]); const g=new T.ExtrudeGeometry(s,{depth:1,steps:nz,bevelEnabled:false}); g.translate(0,0,-.5); return g; }), col, x,y,z, w,h,d, 0,o.ry||0,0); }
  suave(w,h,d,x,y,z,col,o={}){ const k = Math.min(w,h,d)*(o.r||.22); return this.add(geo(["su",w,h,d,o.r].join(), ()=>{ const s=new T.Shape(), a=w/2-k, b=h/2-k; s.absarc(a,b,k,0,Math.PI/2); s.absarc(-a,b,k,Math.PI/2,Math.PI); s.absarc(-a,-b,k,Math.PI,1.5*Math.PI); s.absarc(a,-b,k,1.5*Math.PI,2*Math.PI);
      const g=new T.ExtrudeGeometry(s,{depth:Math.max(.01,d-k),steps:d>5?Math.ceil(d/2.5):1,bevelEnabled:true,bevelSize:k*.5,bevelThickness:k*.5,bevelSegments:3,curveSegments:5}); g.translate(0,0,-(d-k)/2); return g; }), col, x,y+h/2,z, 1,1,1, o.rx||0,o.ry||0,o.rz||0, o.br, o.v||0); }
  geometria(){ const g=[], m=[]; if (this.a.length){ g.push(mergeGeometries(this.a)); m.push(M.base);} if (this.b.length){ g.push(mergeGeometries(this.b)); m.push(M.brillo);} this.a=this.b=null;
    return g.length === 1 ? {g:g[0], m:m[0]} : {g:mergeGeometries(g,true), m}; }
  malla(o={}){ const r = this.geometria(), x = new T.Mesh(r.g, r.m); x.castShadow = o.s !== false; x.receiveShadow = o.r !== false; x.frustumCulled = false; return x; }
}
export function lienzo(w,h,f){ const c=document.createElement("canvas"); c.width=w; c.height=h; f(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; return t; }
export function azar(s){ return () => (s = s*16807 % 2147483647) / 2147483647; }
