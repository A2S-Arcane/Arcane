(()=>{
// white badge with gold border for the menu item
document.querySelectorAll('a[href="#constellation"]').forEach(a=>{a.style.cssText+=';display:inline-block;margin:4px 8px;padding:7px 16px;background:#fff;border:1px solid #B8902F;border-radius:20px;color:#6B500D;text-decoration:none;font-weight:600'});
const host=document.createElement('div');document.body.appendChild(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
#sky{position:fixed;inset:0;z-index:50;background:#010106;color:#fff;text-align:center;font-family:Inter,system-ui,sans-serif;overflow:hidden;visibility:hidden;clip-path:circle(0 at var(--x,50%) var(--y,50%));transition:clip-path 1.6s cubic-bezier(.7,0,.2,1),visibility 0s 1.6s}
#sky.on{visibility:visible;clip-path:circle(150% at var(--x,50%) var(--y,50%));transition:clip-path 1.6s cubic-bezier(.7,0,.2,1)}
button{font:inherit;cursor:pointer}canvas,svg{position:absolute;inset:0;width:100%;height:100%}
#map{position:absolute;top:96px;bottom:84px;left:5%;right:5%;max-width:900px;margin:0 auto}
h2{position:absolute;top:14px;left:0;right:0;margin:0;font:600 24px Cinzel,serif;color:#f6e3a1;text-shadow:0 0 16px #b98cff}
.ui{background:#0008;color:#fff;border:1px solid #fff5;border-radius:16px;padding:6px 14px}
#back{position:absolute;top:52px;left:12px;z-index:2}
.arrows{position:absolute;bottom:34px;left:0;right:0;display:flex;justify-content:center;gap:10px;align-items:center;z-index:2}
#hint{position:absolute;bottom:8px;left:0;right:0;margin:0;font-size:13px;color:#c8cdea}
.star{position:absolute;translate:-50% -8px;background:none;border:0;color:#fff;font-size:12px;padding:0 4px;text-shadow:0 0 6px #000;max-width:90px;overflow-wrap:anywhere;z-index:1}
.star i{display:block;width:16px;height:16px;margin:0 auto 4px;border-radius:50%;background:#fff;box-shadow:0 0 10px 4px #ffe27a,0 0 28px 10px #a66bff;animation:tw 2.4s ease-in-out infinite}
@keyframes tw{50%{scale:1.35}}
.empty{position:absolute;width:5px;height:5px;margin:-2px;border-radius:50%;background:#8b90c9}
line{stroke:#b7a6ff;stroke-width:1;opacity:.45;vector-effect:non-scaling-stroke}
#note{position:absolute;left:50%;top:50%;width:min(300px,86vw);max-height:88%;overflow:auto;box-sizing:border-box;translate:-50% -50%;scale:0;visibility:hidden;transition:scale .5s cubic-bezier(.2,1.4,.4,1),visibility .5s;background:#14123af2;border:1px solid #f6e3a1;border-radius:18px;padding:16px;box-shadow:0 0 40px #a66bff;z-index:3}
#note.open{scale:1;visibility:visible}#note img{width:100%;border-radius:12px}
#who{margin:10px 0 2px}#date{margin:0;font-size:12px;color:#b9bddf}#say{white-space:pre-line;line-height:1.5}
#close{background:#f6e3a1;color:#26231c;border:0;border-radius:10px;padding:8px 20px}
@media(prefers-reduced-motion:reduce){#sky,#sky.on{transition:none}.star i{animation:none}}
</style>
<div id="sky" role="dialog" aria-label="Arcane Constellation"><canvas id="c"></canvas><h2 id="title"></h2><button class="ui" id="back">← Back</button>
<div id="map"></div><div class="arrows" id="arrows"><button class="ui" id="prev" aria-label="Previous constellation">‹</button><span id="page"></span><button class="ui" id="next" aria-label="Next constellation">›</button></div>
<p id="hint"></p><div id="note" role="dialog" aria-label="Member message"><img id="pic" alt=""><h3 id="who"></h3><p id="date"></p><p id="say"></p><button id="close">Close</button></div></div>`;
const $=id=>root.getElementById(id);
// 16 points and joining lines for each shape; members fill the points in order
const pairs=s=>s.split(' ').map(p=>p.split('-').map(Number));
const SHAPES=[
['The Bull',[[14,8],[86,8],[50,90],[50,32],[24,30],[76,30],[32,44],[68,44],[5,36],[95,36],[36,70],[64,70],[18,46],[82,46],[40,87],[60,87]],pairs('0-4 4-3 3-5 5-1 4-8 8-12 12-6 5-9 9-13 13-7 6-10 10-14 14-2 2-15 15-11 11-7')],
['The Crown',[[10,72],[90,72],[50,15],[10,25],[90,25],[30,48],[70,48],[30,72],[70,72],[50,72],[20,37],[80,37],[40,31],[60,31],[50,45],[50,58]],pairs('0-3 3-10 10-5 5-12 12-2 2-13 13-6 6-11 11-4 4-1 1-8 8-9 9-7 7-0')],
['The Sword',[[50,4],[59,17],[41,17],[59,34],[41,34],[59,51],[41,51],[59,65],[41,65],[83,65],[17,65],[50,66],[50,78],[50,90],[50,42],[50,24]],pairs('0-1 1-3 3-5 5-7 7-9 9-11 11-10 10-8 8-6 6-4 4-2 2-0 11-12 12-13 0-15 15-14')],
['The Wings',[[50,52],[40,38],[60,38],[26,22],[74,22],[6,14],[94,14],[14,36],[86,36],[20,54],[80,54],[30,68],[70,68],[42,70],[58,70],[50,86]],pairs('0-1 1-3 3-5 5-7 7-9 9-11 11-13 13-0 0-2 2-4 4-6 6-8 8-10 10-12 12-14 14-0 13-15 15-14')]];
const EMBLEM='images/emblem.webp';
let members=[],state='loading',at=0,raf,t0=0,stars=[],last;
function data(){
  return new Promise((ok,no)=>{if(typeof load==='function')return ok();const s=document.createElement('script');s.src='common.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})
  .then(()=>load('stars')).then(r=>{members=r.filter(m=>m.IGN);state='ready'}).catch(()=>state='failed')}
function build(){
  const pages=Math.max(1,Math.ceil(members.length/16));at=(at+pages)%pages;
  const [name,pts,lines]=SHAPES[at%SHAPES.length],map=$('map');
  map.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none">'+lines.map(([a,b])=>`<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}"/>`).join('')+'</svg>';
  pts.forEach(([x,y],i)=>{const m=members[at*16+i],e=document.createElement(m?'button':'span');e.className=m?'star':'empty';e.style.left=x+'%';e.style.top=y+'%';
    if(m){e.innerHTML='<i></i>';e.append(m.IGN);e.onclick=()=>open(m)}map.appendChild(e)});
  $('title').textContent=name;$('page').textContent=(at+1)+' / '+pages;$('arrows').hidden=pages<2;$('arrows').style.display=pages<2?'none':'flex';
  $('hint').textContent=state==='failed'?'Could not load the stars. Go back and try again.':state==='loading'?'Loading…':members.length?'Tap a star to read its message':'No stars yet. PM the Guild Master on Telegram to add yours!'}
function open(m){const p=$('pic');p.onerror=()=>{p.onerror=null;p.src=EMBLEM};p.src=m.Picture?'images/'+encodeURIComponent(m.Picture):EMBLEM;
  $('who').textContent=m.IGN;$('date').textContent=m.Date?'Posted on '+m.Date:'';$('say').textContent=m.Message||'';$('note').classList.add('open')}
const c=$('c'),g=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function draw(now){const w=innerWidth,h=innerHeight;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  const age=(now-t0)/1000,warp=still?0:Math.max(0,1-age/2.2);g.fillStyle='#010106';g.fillRect(0,0,w,h);
  for(const [x,y,r,col] of [[.3,.3,.6,'#5b2a9c'],[.75,.65,.55,'#1c4f9c'],[.55,.45,.4,'#8a2f7a']]){const d=g.createRadialGradient(x*w,y*h,0,x*w,y*h,r*Math.max(w,h));d.addColorStop(0,col+'50');d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(0,0,w,h)}
  const spin=still?0:age*.012+warp*warp*2.5,far=Math.hypot(w,h)/2;g.lineCap='round';
  for(const s of stars){const a=s.a+spin,d=s.d*far*(1+warp*.5),x=w/2+Math.cos(a)*d,y=h/2+Math.sin(a)*d;
    g.strokeStyle=s.col;g.globalAlpha=.4+.6*Math.abs(Math.sin(now/900+s.d*40));g.lineWidth=s.r;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*warp*warp*d*.35+.1,y+Math.sin(a)*warp*warp*d*.35);g.stroke()}
  g.globalAlpha=1;raf=requestAnimationFrame(draw)}
const sky=$('sky');
function close(){$('note').classList.remove('open');sky.classList.remove('on');document.body.style.overflow='';setTimeout(()=>{if(!sky.classList.contains('on'))cancelAnimationFrame(raf)},1700);last&&last.focus()}
document.addEventListener('click',e=>{const link=e.target.closest&&e.target.closest('a[href="#constellation"]');if(!link)return;e.preventDefault();last=link;
  const r=link.getBoundingClientRect();sky.style.setProperty('--x',r.left+r.width/2+'px');sky.style.setProperty('--y',r.top+r.height/2+'px');
  stars=Array.from({length:420},()=>({a:Math.random()*6.28,d:Math.sqrt(Math.random()),r:Math.random()*2+.5,col:['#fff','#fff','#ffe9a8','#b9c8ff'][Math.random()*4|0]}));
  cancelAnimationFrame(raf);t0=performance.now();raf=requestAnimationFrame(draw);at=0;build();sky.classList.add('on');document.body.style.overflow='hidden';data().then(build);$('back').focus({preventScroll:true})});
$('back').onclick=close;$('close').onclick=()=>$('note').classList.remove('open');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sky.classList.contains('on'))close()});
for(const [id,d] of [['prev',-1],['next',1]])$(id).onclick=()=>{at+=d;$('note').classList.remove('open');build()};
})();
