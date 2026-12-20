{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// reveal on scroll
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12}):null;
document.querySelectorAll('.reveal').forEach(el=>io?io.observe(el):el.classList.add('in'));
// 3D tilt
if(!reduce&&matchMedia('(hover:hover)').matches){
  document.querySelectorAll('.card3d,.tile,.bdg').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      el.style.transform=`rotateX(${(.5-y)*10}deg) rotateY(${(x-.5)*12}deg) translateZ(6px)`;el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%')});
    el.addEventListener('pointerleave',()=>{el.style.transform=''});
  });
}
// project filters
const chips=document.querySelectorAll('.chips button');
const CONAME={tcs:'my time at TCS',deeprunner:'my time at DeepRunner.AI',encap:'my time at Encap Techno',gna:'my time at GNA University',cloudintern:'my AWS Cloud Trainee internship'};
let cat='all',co='';
const grid=document.querySelector('.cards');let divider=null;
const feats=[...document.querySelectorAll('.feature[data-co]')],featAnchor=document.querySelector('.chips');
if(grid){divider=document.createElement('div');divider.className='cdivider';divider.hidden=true;divider.textContent='Other projects';grid.appendChild(divider)}
const applyF=()=>{
  let hitsShown=0,othersShown=0;
  document.querySelectorAll('.cards .card3d').forEach(c=>{
    const show=cat==='all'||c.dataset.k.split(' ').includes(cat);c.hidden=!show;
    const hit=!!co&&(c.dataset.co||'').split(' ').includes(co);c.classList.toggle('co-hit',hit);c.classList.toggle('co-dim',!!co&&!hit);
    if(show){hit?hitsShown++:othersShown++}});
  feats.forEach(f=>{const hit=!!co&&(f.dataset.co||'').split(' ').includes(co),dim=!!co&&!hit;f.classList.toggle('co-hit',hit);f.classList.toggle('co-dim',dim);
    if(dim&&grid)grid.after(f);else if(featAnchor)featAnchor.before(f)});
  if(divider)divider.hidden=!co||!othersShown;
  const nb=document.getElementById('nextbtn');
  if(nb){if(!nb.dataset.t){nb.dataset.t=nb.textContent;nb.dataset.h=nb.getAttribute('href')}
    if(co){nb.textContent='See all projects ↑';nb.setAttribute('href','#top')}else{nb.textContent=nb.dataset.t;nb.setAttribute('href',nb.dataset.h)}}
  const bk=document.getElementById('coback');if(bk&&co)bk.setAttribute('href','experience.html#job-'+co);
  const bar=document.getElementById('cofilter');
  if(bar){bar.hidden=!co;if(co){const n=[...document.querySelectorAll('.card3d,.feature[data-co]')].filter(x=>(x.dataset.co||'').split(' ').includes(co)).length;bar.querySelector('span').textContent=`${n} projects from ${CONAME[co]||co} are shown first, with all my other projects below.`}}
};
chips.forEach(b=>b.addEventListener('click',()=>{chips.forEach(c=>c.setAttribute('aria-pressed',c===b));cat=b.dataset.f;applyF()}));
const readHash=()=>{const m=location.hash.match(/^#co=([a-z]+)$/);if(m&&CONAME[m[1]]){co=m[1];history.replaceState(null,'',location.pathname)}applyF()};
if(chips.length){const nb0=document.getElementById('nextbtn');if(nb0)nb0.addEventListener('click',e=>{if(co){e.preventDefault();co='';applyF();scrollTo({top:0,behavior:'smooth'})}});
readHash();addEventListener('hashchange',readHash);
  const cl=document.getElementById('coclear');if(cl)cl.addEventListener('click',()=>{co='';applyF();scrollTo({top:0,behavior:'smooth'})});}
// 3D book
const bk=document.querySelector('.book3d'),stage=document.querySelector('.stage');
if(bk&&stage){
  let ry=-28,rx=6,drag=false,sx=0,sy=0,vy=reduce?0:.18,last=performance.now();
  const draw=()=>{bk.style.transform=`rotateY(${ry}deg) rotateX(${rx}deg)`};
  stage.addEventListener('pointerdown',e=>{drag=true;sx=e.clientX;sy=e.clientY;vy=0;stage.setPointerCapture(e.pointerId)});
  stage.addEventListener('pointermove',e=>{if(!drag)return;ry+=(e.clientX-sx)*.5;rx=Math.max(-25,Math.min(25,rx-(e.clientY-sy)*.3));sx=e.clientX;sy=e.clientY;draw()});
  const up=()=>{if(drag){drag=false;vy=reduce?0:.18}};
  stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
  const flip=document.getElementById('flip');
  if(flip)flip.addEventListener('click',()=>{ry=Math.round((ry+180)/180)*180-28;draw()});
  const tick=t=>{const dt=Math.min(50,t-last);last=t;if(!drag&&vy){ry+=vy*dt/16;draw()}requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
}
}
{
// 3D photo + lightbox
const ph=document.getElementById('photo'),lb=document.getElementById('lightbox');
if(ph&&lb){
  const card=ph.querySelector('.pcard');
  if(matchMedia('(hover:hover)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    ph.addEventListener('pointermove',e=>{const r=ph.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.transform=`rotateX(${(.5-y)*28}deg) rotateY(${(x-.5)*28}deg)`;card.style.setProperty('--gx',x*100+'%');card.style.setProperty('--gy',y*100+'%')});
    ph.addEventListener('pointerleave',()=>{card.style.transform=''});
  }
  const open=()=>{lb.hidden=false;lb.querySelector('.lbclose').focus()};
  const close=()=>{lb.hidden=true;ph.focus()};
  ph.addEventListener('click',open);
  lb.addEventListener('click',close);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!lb.hidden)close()});
}
// load LinkedIn posts only when opened
document.querySelectorAll('details.post').forEach(d=>d.addEventListener('toggle',()=>{const f=d.querySelector('iframe');if(d.open&&f&&!f.src)f.src=f.dataset.src}));
}
document.querySelectorAll('[data-u][data-d]').forEach(a=>{const m=a.dataset.u+'@'+a.dataset.d;a.href='mailto:'+m;if(a.classList.contains('idmail'))a.textContent=m});
{
const chs=document.querySelectorAll('.g-chap');
const set=(b,open)=>{b.setAttribute('aria-expanded',open);document.querySelectorAll(`.g-row[data-in="${b.dataset.ch}"]`).forEach(r=>r.hidden=!open);b.dataset.state=open?'open':'closed'};
chs.forEach(b=>b.addEventListener('click',()=>set(b,b.getAttribute('aria-expanded')!=='true')));
const all=document.getElementById('expandall');
if(all)all.addEventListener('click',()=>{const open=all.textContent.startsWith('Open');chs.forEach(b=>set(b,open));all.textContent=open?'Close all chapters':'Open all chapters'});
}
{
// keep git-map lanes connected across collapsed chapters
const graph=document.querySelector('.graph');
if(graph){
  const relane=()=>{
    const rows=[...graph.querySelectorAll('.g-row')].filter(r=>!r.hidden);
    const byK={};
    rows.forEach(r=>r.querySelectorAll('.seg').forEach(s=>{const k=s.style.getPropertyValue('--k').trim();(byK[k]=byK[k]||[]).push(s);s.classList.remove('s','e')}));
    const live=new Set();rows.forEach(r=>{const nd=r.querySelector('.node');if(nd)live.add(nd.style.getPropertyValue('--k').trim())});
    graph.querySelectorAll('.seg').forEach(x=>x.style.display='');
    Object.entries(byK).forEach(([k,list])=>{if(k==='0')return;if(!live.has(k)){list.forEach(x=>x.style.display='none');return}
      const first=list.findIndex(x=>x.parentElement.querySelector('.node')&&x.parentElement.querySelector('.node').style.getPropertyValue('--k').trim()===k);
      let last=-1;list.forEach((x,i)=>{const nd=x.parentElement.querySelector('.node');if(nd&&nd.style.getPropertyValue('--k').trim()===k)last=i});
      list.forEach((x,i)=>{if(i<first||i>last)x.style.display='none'});
      list[first].classList.add('s');list[last].classList.add('e')});
  };
  relane();
  graph.addEventListener('click',e=>{if(e.target.closest('.g-chap'))requestAnimationFrame(relane)});
  const all=document.getElementById('expandall');if(all)all.addEventListener('click',()=>requestAnimationFrame(relane));
}
}
{
// story steps: one click opens a step, the next click anywhere on it closes it
const setStep=(c,open)=>{c.classList.toggle('is-open',open);const t=c.querySelector('.g-txt');if(t)t.hidden=!open;const sb=c.querySelector('.g-sum');if(sb)sb.setAttribute('aria-expanded',open)};
document.querySelectorAll('.g-card').forEach(c=>c.addEventListener('click',e=>{
  if(e.target.closest('a'))return;
  if(String(getSelection&&getSelection()).length&&!e.target.closest('.g-sum'))return;
  setStep(c,!c.classList.contains('is-open'));
}));
window.__closeSteps=sel=>document.querySelectorAll(sel).forEach(c=>setStep(c,false));
// keep the open/close-all button in step with the chapters
const chs=[...document.querySelectorAll('.g-chap')],all=document.getElementById('expandall');
const sync=()=>{if(all)all.textContent=chs.every(b=>b.getAttribute('aria-expanded')==='true')?'Close all chapters':'Open all chapters'};
chs.forEach(b=>b.addEventListener('click',()=>requestAnimationFrame(sync)));
sync();
}
{
// closing a chapter also folds any open step inside it
document.querySelectorAll('.g-chap').forEach(b=>b.addEventListener('click',()=>{if(b.getAttribute('aria-expanded')==='false')window.__closeSteps(`.g-row[data-in="${b.dataset.ch}"] .g-card.is-open`)}));
const all=document.getElementById('expandall');
if(all)all.addEventListener('click',()=>{if(all.textContent.startsWith('Open'))window.__closeSteps('.graph .g-card.is-open')});
}
{
// project cards: Read more
document.querySelectorAll('.more-btn').forEach(b=>b.addEventListener('click',()=>{const m=b.nextElementSibling;const open=m.hidden;m.hidden=!open;b.setAttribute('aria-expanded',open);b.textContent=open?'Show less':'Read more'}));
}
