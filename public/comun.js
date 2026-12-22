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
