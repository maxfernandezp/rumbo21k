// Decide si a Jo le toca un aviso y se lo manda. Lo ejecuta GitHub (ver workflows/avisos.yml).
// El repositorio es público: nunca imprimir aquí datos de Jo, la clave ni la dirección de sus avisos.
import { writeFileSync } from "node:fs";
const fijo = t => Object.assign(new Error(t), {fijo:true});   // fallas que no se arreglan reintentando
const ZONA = "America/Santiago", BASE = process.env.ICU_URL || "https://intervals.icu/api/v1/athlete/0";
export const TURNOS = [{id:"manana", de:8*60+30, a:11*60+30}, {id:"tarde", de:13*60+30, a:16*60+30}, {id:"noche", de:19*60, a:21*60+30}];

export function ahora(d = new Date()){
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {timeZone:ZONA, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", hourCycle:"h23"}).formatToParts(d).map(x => [x.type, x.value]));
  return {fecha:`${p.year}-${p.month}-${p.day}`, min:+p.hour*60 + +p.minute};
}
export const turno = min => TURNOS.find(t => min >= t.de && min < t.a) || null;

export function mensaje(t, nombre){
  if (/carrera|21K/i.test(nombre)) return t === "manana" ? {titulo:"¡Hoy es el día, Jo!", texto:"Son tus 21K. Parte tranquila y disfruta cada kilómetro. Chicken Jo corre contigo."} : null;
  return {
    manana: {titulo:"¡Buenos días, Jo!", texto:`Hoy toca: ${nombre}. Elige tu hora y prepara las zapatillas.`},
    tarde:  {titulo:"Chicken Jo ya está elongando", texto:`Te queda pendiente: ${nombre}. ¿Lo hacemos hoy en la tarde?`},
    noche:  {titulo:"Última llamada, Jo", texto:`${nombre} todavía está a tiempo. Si hoy no se puede, usa un lifesaver. ¿Ya corriste? Sincroniza tu Garmin.`}
  }[t];
}
export function leerCodigo(c){
  const m = String(c || "").trim().match(/^JO21-([\w-]+)$/); if (!m) throw fijo("El secreto AVISOS_JO no es un código válido: copia el código completo desde la app.");
  const d = JSON.parse(Buffer.from(m[1], "base64url").toString("utf8")); if (!d.sub?.endpoint || !d.pub || !d.priv || !d.icu) throw fijo("Al código AVISOS_JO le faltan datos: genera uno nuevo en la app.");
  return d;
}
async function pide(ruta, clave){
  const r = await fetch(BASE + ruta, {headers:{Authorization:"Basic " + Buffer.from("API_KEY:" + clave).toString("base64")}, signal:AbortSignal.timeout(30000)});
  if (!r.ok) throw r.status === 401 || r.status === 403 ? fijo("Intervals.icu rechazó la clave: Jo tiene que mandar un código nuevo.") : new Error("Intervals.icu respondió " + r.status);
  return r.json();
}
// Lo que falta por correr hoy, o null. Usa el plan de Intervals.icu, que ya incluye los lifesavers.
export async function pendiente(fecha, clave){
  const [plan, hechas] = await Promise.all([pide(`/events?oldest=${fecha}&newest=${fecha}`, clave), pide(`/activities?oldest=${fecha}&newest=${fecha}T23:59:59`, clave)]);
  const e = plan.find(x => x.category === "WORKOUT" && /^rumbo21k-/.test(x.external_id || "") && (x.start_date_local || "").startsWith(fecha));
  if (!e) return null;
  return hechas.some(a => /Run/i.test(a.type || "") && a.distance > 300 && (a.start_date_local || "").startsWith(fecha)) ? null : e.name;
}
export async function principal({prueba, turnoId, fecha, enviar}){
  const d = leerCodigo(process.env.AVISOS_JO); let m;
  if (prueba) m = {titulo:"¡Hola, Jo!", texto:"Los avisos funcionan. Chicken Jo te va a recordar tus entrenamientos."};
  else { const n = await pendiente(fecha, d.icu); m = n && mensaje(turnoId, n); }
  if (m) await enviar(d, m);
}
// Solo el nombre del error que da Apple (una palabra), nunca la respuesta completa
const motivo = b => { try { const m = JSON.parse(b).reason; return /^[A-Za-z]{3,40}$/.test(m) ? ", " + m : ""; } catch(e) { return ""; } };
async function enviarPush(d, m){
  const wp = (await import("web-push")).default;
  try { await wp.sendNotification(d.sub, JSON.stringify(m), {TTL:10800, urgency:"high", timeout:30000, vapidDetails:{subject:"https://maxfernandezp.github.io/rumbo21k/", publicKey:d.pub, privateKey:d.priv}}); }
  catch(e) { throw e.statusCode === 404 || e.statusCode === 410 ? fijo("El iPhone de Jo ya no acepta avisos: tiene que activarlos de nuevo en la app.") : new Error("No se pudo mandar el aviso (código " + (e.statusCode || "de red") + motivo(e.body) + ")."); }
}
if (process.argv[2]) {
  const a = ahora(), t = turno(a.min);
  if (process.argv[2] === "turno") console.log(`clave=${t ? a.fecha + "-" + t.id : ""}`);
  else {
    const prueba = process.argv[2] === "prueba", [, fecha, turnoId] = (process.argv[3] || "").match(/^(\d{4}-\d\d-\d\d)-(\w+)$/) || [];
    try { if (!prueba && !turnoId) throw new Error("Falta el turno."); await principal({prueba, fecha, turnoId, enviar:enviarPush}); if (!prueba) writeFileSync("turno-resuelto", "1"); console.log("Listo."); }
    catch(e) { if (e.fijo && !prueba) writeFileSync("turno-resuelto", "1"); console.log("::error::" + e.message); process.exit(1); }
  }
}
