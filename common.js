// Paste your published Google Sheet CSV links here. Left empty, the .csv files are used.
const SHEETS={members:'',memories:''};
async function load(name){
  const r=await fetch(SHEETS[name]||name+'.csv',{cache:'no-store'});
  if(!r.ok)throw new Error(r.status);
  const rows=[[]];let cell='',q=false;const t=(await r.text()).replace(/^\uFEFF/,'').replace(/\r/g,'');
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c=='"'){if(t[i+1]=='"'){cell+='"';i++}else q=false}else cell+=c}
    else if(c=='"')q=true;else if(c==','){rows.at(-1).push(cell);cell=''}
    else if(c=='\n'){rows.at(-1).push(cell);cell='';rows.push([])}else cell+=c}
  rows.at(-1).push(cell);
  const head=rows.shift().map(h=>h.trim());
  return rows.filter(x=>x.some(v=>v.trim())).map(x=>Object.fromEntries(head.map((h,i)=>[h,(x[i]||'').trim()])));
}
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
