// Recorrido del 21K (edición 2026) por sus calles, en coordenadas reales aproximadas [lat, lon]. Cada tramo parte donde termina el anterior.
export const TRAMOS = [
  {n:"Alameda", t:"centro", p:[[-33.4449,-70.6540],[-33.4463,-70.6607],[-33.4477,-70.6672],[-33.4483,-70.6700]]},
  {n:"Avenida España", t:"espana", p:[[-33.4530,-70.6692],[-33.4574,-70.6685]]},
  {n:"Blanco Encalada", t:"espana", p:[[-33.4578,-70.6640]]},
  {n:"Beaucheff", t:"parque", p:[[-33.4640,-70.6652],[-33.4697,-70.6660]]},
  {n:"Rondizzoni", t:"parque", p:[[-33.4699,-70.6572]]},
  {n:"Viel", t:"parque", p:[[-33.4650,-70.6574],[-33.4598,-70.6570]]},
  {n:"Avenida Matta", t:"matta", p:[[-33.4588,-70.6430],[-33.4585,-70.6285]]},
  {n:"Avenida Grecia", t:"nunoa", p:[[-33.4605,-70.6180],[-33.4623,-70.6070]]},
  {n:"Campos de Deportes", t:"nunoa", p:[[-33.4540,-70.6106]]},
  {n:"Antonio Varas", t:"nunoa", p:[[-33.4480,-70.6120],[-33.4415,-70.6132]]},
  {n:"Pocuro", t:"provi", p:[[-33.4390,-70.6050],[-33.4365,-70.5968]]},
  {n:"Roberto del Río", t:"provi", p:[[-33.4293,-70.5997]]},
  {n:"Eliodoro Yáñez", t:"provi", p:[[-33.4312,-70.6100],[-33.4333,-70.6245]]},
  {n:"Providencia", t:"provi", p:[[-33.4350,-70.6300],[-33.4373,-70.6345]]},
  {n:"Alameda", t:"centro", p:[[-33.4406,-70.6400],[-33.4426,-70.6450],[-33.4440,-70.6505],[-33.4449,-70.6540]]}
];
export const HITOS = [
  {id:"moneda", n:"La Moneda", c:[-33.4430,-70.6539]}, {id:"entel", n:"Torre Entel", c:[-33.4440,-70.6568]},
  {id:"arena", n:"Parque O'Higgins", c:[-33.4627,-70.6620]}, {id:"hipico", n:"Club Hípico", c:[-33.4650,-70.6695]},
  {id:"estadio", n:"Estadio Nacional", c:[-33.4646,-70.6106]}, {id:"telefonica", n:"Plaza Baquedano", c:[-33.4379,-70.6327]},
  {id:"gam", n:"GAM", c:[-33.4391,-70.6388]}, {id:"uc", n:"Universidad Católica", c:[-33.4415,-70.6404]},
  {id:"lucia", n:"Cerro Santa Lucía", c:[-33.4405,-70.6437]}, {id:"biblio", n:"Biblioteca Nacional", c:[-33.4420,-70.6456]},
  {id:"francisco", n:"Iglesia San Francisco", c:[-33.4440,-70.6474]}, {id:"uchile", n:"Universidad de Chile", c:[-33.4449,-70.6511]}
];
export const LEJOS = {costanera:[-33.4169,-70.6066], cristobal:[-33.4253,-70.6330], entel:[-33.4440,-70.6568]};
const KX = 111320*Math.cos(33.45*Math.PI/180), KY = 110900;
export const xy = ([la,lo]) => [(lo+70.63)*KX, (la+33.445)*KY];     // metros reales, x al este, y al norte
export const PTS = []; let acum = 0;
TRAMOS.forEach((t,i) => t.p.forEach(c => { const q = xy(c), a = PTS[PTS.length-1];
  if (a) acum += Math.hypot(q[0]-a.x, q[1]-a.y); PTS.push({x:q[0], y:q[1], d:acum, tramo:i}); }));
export const LARGO = acum;
TRAMOS.forEach((t,i) => { const k = PTS.findIndex(p => p.tramo === i); t.d = i ? PTS[k-1].d : 0; });
export function en(d){                         // posición y rumbo (radianes desde el norte, horario) a d metros de la partida
  d = ((d % LARGO) + LARGO) % LARGO; let i = 1; while (i < PTS.length-1 && PTS[i].d < d) i++;
  const a = PTS[i-1], b = PTS[i], f = (d-a.d)/(b.d-a.d);
  return {x:a.x+(b.x-a.x)*f, y:a.y+(b.y-a.y)*f, r:Math.atan2(b.x-a.x, b.y-a.y), tramo:b.tramo};
}
// Dónde pasa la ruta frente a cada hito y a qué lado queda (1 derecha, -1 izquierda)
export const PARADAS = [];
HITOS.forEach(h => { const q = xy(h.c), c = [];
  for (let d = 0; d < LARGO; d += 10) { const e = en(d); c.push([d, Math.hypot(q[0]-e.x, q[1]-e.y)]); }
  for (let i = 0; i < c.length; i++) { const w = c.slice(Math.max(0,i-60), i+61); if (c[i][1] < 520 && c[i][1] === Math.min(...w.map(z => z[1]))) {
    const e = en(c[i][0]), cr = Math.sin(e.r)*(q[1]-e.y) - Math.cos(e.r)*(q[0]-e.x);
    PARADAS.push({id:h.id, n:h.n, d:c[i][0], lado: cr < 0 ? 1 : -1}); } } });
PARADAS.sort((a,b) => a.d-b.d);
