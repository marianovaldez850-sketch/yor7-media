import {scryptSync,randomBytes,timingSafeEqual} from 'crypto';
import {read,update,str,isDate} from '../lib/store.js';
const hash=(p,s)=>scryptSync(p,s,32).toString('hex');
const ok=(auth,p)=>auth&&p&&timingSafeEqual(Buffer.from(hash(p,auth.salt),'hex'),Buffer.from(auth.hash,'hex'));
const safe=db=>({bookings:db.bookings,requests:db.requests,house:db.house});
const say=f=>f.slice(8)+'/'+f.slice(5,7);
const fail=(m,c=400)=>Object.assign(new Error(m),{code:c});
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).end();
  const{action,data={}}=req.body||{};let pass='';
  try{pass=decodeURIComponent(req.headers['x-clave']||'')}catch{}
  try{
    const{db}=await read();
    if(action==='status')return res.json({hasPassword:!!db.auth});
    if(action==='setup'){
      if(pass.length<8)throw fail('La clave tiene que tener 8 caracteres o más');
      const r=await update(d=>{if(d.auth)throw fail('Ya hay una clave creada',403);const salt=randomBytes(16).toString('hex');d.auth={salt,hash:hash(pass,salt)}});
      return res.json(safe(r.db));
    }
    if(!ok(db.auth,pass)){await new Promise(r=>setTimeout(r,800));throw fail('Clave incorrecta',401)}
    if(action==='load')return res.json(safe(db));
    const skipped=[];
    const r=await update(d=>{
      skipped.length=0;
      if(action==='import'){
        for(const x of (Array.isArray(data.list)?data.list:[]).slice(0,100)){
          const b={from:str(x.from,10),name:str(x.name,80),phone:str(x.phone,30),people:'',total:str(x.total,12),paid:str(x.paid,12),note:''};
          if(!b.name||!isDate(b.from))throw fail('Hay una línea sin nombre o sin día válido');
          const c=d.bookings.find(y=>y.from===b.from);
          if(c&&c.name!=='Reserva anterior'){skipped.push(say(b.from)+' ('+c.name+')');continue}
          b.id=c?.id||Date.now().toString(36)+randomBytes(3).toString('hex');
          d.bookings=[...d.bookings.filter(y=>y.from!==b.from),b];
        }
      }else if(action==='save'){
        const b={id:str(data.id,30)||Date.now().toString(36)+randomBytes(3).toString('hex'),from:str(data.from,10),name:str(data.name,80),phone:str(data.phone,30),people:str(data.people,3),total:str(data.total,12),paid:str(data.paid,12),note:str(data.note,500)};
        if(!b.name||!isDate(b.from))throw fail('Falta el nombre o el día');
        const c=d.bookings.find(x=>x.id!==b.id&&x.from===b.from);
        if(c)throw fail('Ese día ya lo tiene '+c.name);
        d.bookings=[...d.bookings.filter(x=>x.id!==b.id),b];
        if(data.requestId)d.requests=d.requests.filter(x=>x.id!==data.requestId);
      }else if(action==='del')d.bookings=d.bookings.filter(x=>x.id!==data.id);
      else if(action==='delRequest')d.requests=d.requests.filter(x=>x.id!==data.id);
      else if(action==='house'){
        for(const k of ['name','address','in','out','rules'])if(k in data)d.house[k]=str(data[k],4000);
        if(+data.price>=0)d.house.price=+data.price;
        if(+data.max>0)d.house.max=+data.max;
        const w=str(data.whatsapp,20).replace(/\D/g,'');if(w.length>=10)d.house.whatsapp=w;
      }else throw fail('Acción desconocida');
    });
    res.json({...safe(r.db),skipped});
  }catch(e){if(!e.code||typeof e.code!=='number')console.error(e);res.status(typeof e.code==='number'?e.code:500).json({error:typeof e.code==='number'?e.message:'No se pudo guardar. Probá de nuevo.'})}
}
