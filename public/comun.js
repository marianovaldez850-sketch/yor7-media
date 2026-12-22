export const $=i=>document.getElementById(i);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const M=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const D=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
export const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Cordoba'}).format(new Date());
export const say=s=>{const d=new Date(s+'T00:00:00Z');return isNaN(d)?'':`${D[d.getUTCDay()]} ${d.getUTCDate()} de ${M[d.getUTCMonth()]}`};
export const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
export const cash=n=>'$'+(+n||0).toLocaleString('es-AR');
export function calendar(ym,cell){
  const[y,m]=ym,P=n=>String(n).padStart(2,'0');
  let g=['L','M','M','J','V','S','D'].map(x=>`<b>${x}</b>`).join('')+'<span></span>'.repeat((new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7);
  for(let i=1,n=new Date(Date.UTC(y,m,0)).getUTCDate();i<=n;i++)g+=cell(`${y}-${P(m)}-${P(i)}`,i);
  return g;
}
export const step=([y,m],n)=>{const d=new Date(Date.UTC(y,m-1+n,1));return[d.getUTCFullYear(),d.getUTCMonth()+1]};

// "27/12 Ana 3415550000 pago $40.000" → reserva. Sin año: la próxima vez que caiga esa fecha.
export function parseList(text,hoy,price){
  const list=[],bad=[];
  for(const line of text.split('\n').map(x=>x.trim()).filter(Boolean)){
    const m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?\s+(.+?)\s+(\+?\d[\d -]{6,}\d)\s*(.*)$/.exec(line);
    if(!m){bad.push(line);continue}
    const P=x=>x.padStart(2,'0'),md=`${P(m[2])}-${P(m[1])}`;
    let y=m[3]?(m[3].length===2?'20'+m[3]:m[3]):hoy.slice(0,4);
    if(!m[3]&&`${y}-${md}`<hoy)y=String(+y+1);
    const from=`${y}-${md}`,d=new Date(from+'T00:00:00Z'),full=/completo|todo/i.test(m[6]),paid=full?price:+((/\$?\s*(\d[\d.]*)/.exec(m[6])||[])[1]||'').replace(/\./g,'');
    if(isNaN(d)||!d.toISOString().startsWith(from)){bad.push(line);continue}
    list.push({from,name:m[4],phone:m[5],total:String(Math.max(price,paid)),paid:paid?String(paid):''});
  }
  return{list,bad};
}
