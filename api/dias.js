import {read} from '../lib/store.js';
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  try{const{db}=await read();res.json({busy:db.bookings.map(b=>b.from),house:db.house})}
  catch(e){console.error(e);res.status(500).json({error:'No se pudo leer el calendario'})}
}
