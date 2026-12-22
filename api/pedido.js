import {update,str,isDate,today} from '../lib/store.js';
export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).end();
  const b=req.body||{};
  const r={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:today(),name:str(b.name,80),phone:str(b.phone,30),from:str(b.from,10),people:str(b.people,3),note:str(b.note,400)};
  if(b.web||!r.name||r.phone.replace(/\D/g,'').length<8||!isDate(r.from)||r.from<today()||!(+r.people>0))return res.status(400).json({error:'Datos incompletos'});
  try{await update(db=>{
    if(db.requests.some(x=>x.from===r.from&&x.phone===r.phone))return;
    db.requests=[...db.requests,r].slice(-200)});res.json({ok:true})}
  catch(e){console.error(e);res.status(500).json({error:'No se pudo anotar'})}
}
