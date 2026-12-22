import {get,put,head,BlobNotFoundError} from '@vercel/blob';
const FILE='db.json';
const SEED=['26-12-25','26-12-26','26-12-27','26-12-30','27-01-10','27-01-24','27-01-28','27-01-31','27-02-21'];
export const HOUSE={name:'Los Nonos',address:'Magallanes 2390',in:'10:00',out:'20:00',price:140000,max:30,whatsapp:'5493416809647',rules:`Se alquila solo el quincho con la pileta. No incluye casa.
Se alquila por día, sin quedarse a dormir.
La fecha queda reservada recién con la seña.
El saldo se paga al llegar.
En caso de lluvia, se puede cambiar la fecha una sola vez, a un día que esté libre.
No se puede superar el máximo de personas.
En la pileta, los chicos siempre con un adulto.
Música a volumen moderado.
No se aceptan mascotas.
Dejar el quincho ordenado y la basura en bolsas cerradas.
Si algo se rompe, avisar. Los daños corren por cuenta de quien alquila.`};
const fresh=()=>({auth:null,house:{...HOUSE},requests:[],bookings:SEED.map((d,i)=>({id:'seed'+i,from:'20'+d,name:'Reserva anterior',phone:'',people:'',total:'',paid:'',note:'Fecha que ya figuraba alquilada. Completá los datos.'}))});
export async function read(){
  // La versión (etag) se pide a la API: la que llega con la descarga puede venir
  // distinta y entonces Blob rechaza todo guardado con "ETag mismatch".
  // Va antes de la descarga, así un cambio en el medio solo provoca un reintento.
  let etag;
  try{({etag}=await head(FILE))}catch(e){if(e instanceof BlobNotFoundError)return{db:fresh(),etag:null};throw e}
  const r=await get(FILE,{access:'private',useCache:false});
  if(!r||!r.stream)throw new Error('No se pudo leer la agenda');
  const db=JSON.parse(await new Response(r.stream).text());
  if(db.house.name==='Quincho con pileta')db.house.name=HOUSE.name; // nombre nuevo para lo ya guardado
  return{db,etag};
}
export async function update(fn){
  for(let i=0;;i++){
    const{db,etag}=await read();
    const out=await fn(db);
    try{
      await put(FILE,JSON.stringify(db),{access:'private',contentType:'application/json',addRandomSuffix:false,cacheControlMaxAge:60,...(etag?{allowOverwrite:true,ifMatch:etag}:{allowOverwrite:false})});
      return{db,out};
    }catch(e){if(i>=4)throw e;await new Promise(r=>setTimeout(r,150*(i+1)))}
  }
}
export const str=(v,n=200)=>String(v??'').trim().slice(0,n);
export const isDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().startsWith(s);
export const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Cordoba'}).format(new Date());
