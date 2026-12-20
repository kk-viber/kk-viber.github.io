{
// 3D git graph of Kk's career: built from the Story map on this page
const canvas=document.getElementById('scene');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rows=[...document.querySelectorAll('.graph .g-row')];
if(canvas&&window.THREE&&rows.length){
  try{
  const T=THREE,renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,100);cam.position.set(0,0,10);
  const world=new T.Group();scene.add(world);
  // read steps and chapters from the Story graph
  const steps=[],chapters=[];
  rows.forEach(r=>{
    if(r.classList.contains('g-ch')){chapters.push({at:steps.length,name:(r.querySelector('.ct')||{}).textContent||''});return}
    const n=r.querySelector('.node');if(!n)return;
    steps.push({k:+n.style.getPropertyValue('--k'),c:n.style.getPropertyValue('--c').trim()||'#ffffff',
      date:(r.querySelector('.g-meta')||{}).textContent||'',title:(r.querySelector('summary b')||{}).textContent||''});
  });
  const N=steps.length,H=6.4,yOf=i=>-H/2+H*i/Math.max(1,N-1);
  const lanes=Math.max(...steps.map(s=>s.k))+1,R=1.45;
  const laneXZ=k=>{if(!k)return[0,0];const a=(k-1)/(lanes-1)*Math.PI*2;return[Math.cos(a)*R,Math.sin(a)*R]};
  const col=c=>new T.Color(c);
  // trunk
  const trunkMat=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.75});
  world.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0,yOf(0)-.4,0),new T.Vector3(0,yOf(N-1)+.4,0)]),trunkMat));
  // branches: fork from trunk, run up, merge back
  for(let k=1;k<lanes;k++){
    const idx=steps.map((s,i)=>s.k===k?i:-1).filter(i=>i>=0);if(!idx.length)continue;
    const [x,z]=laneXZ(k),y0=yOf(idx[0]),y1=yOf(idx[idx.length-1]),d=Math.min(.45,H/N*1.2);
    const curve=new T.CatmullRomCurve3([new T.Vector3(0,y0-d*1.6,0),new T.Vector3(x*.55,y0-d*.6,z*.55),new T.Vector3(x,y0,z),new T.Vector3(x,(y0+y1)/2,z),new T.Vector3(x,y1,z),new T.Vector3(x*.55,y1+d*.6,z*.55),new T.Vector3(0,y1+d*1.6,0)],false,'centripetal');
    const c=col(steps[idx[0]].c);
    world.add(new T.Mesh(new T.TubeGeometry(curve,80,.018,6,false),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85})));
  }
  // chapter rings on the trunk
  const ringMat=new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.55});
  chapters.forEach(ch=>{if(ch.at>=N)return;const y=ch.at?((yOf(ch.at-1)+yOf(ch.at))/2):yOf(0)-.25;const m=new T.Mesh(new T.TorusGeometry(.22,.012,6,40),ringMat);m.position.y=y;m.rotation.x=Math.PI/2;world.add(m)});
  // commits: glowing spheres
  const ball=new T.SphereGeometry(.085,16,12),halo=new T.SphereGeometry(.19,16,12),hits=[];
  steps.forEach((s,i)=>{const [x,z]=laneXZ(s.k),y=yOf(i),c=col(s.c);
    const m=new T.Mesh(ball,new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);m.userData=s;
    const h=new T.Mesh(halo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.18,depthWrite:false,blending:T.AdditiveBlending}));h.position.copy(m.position);
    world.add(m,h);hits.push(m);s.halo=h;s.mesh=m});
  // a soft starfield for depth
  const P=220,sp=new Float32Array(P*3);for(let i=0;i<P;i++){sp[i*3]=(Math.random()-.5)*18;sp[i*3+1]=(Math.random()-.5)*12;sp[i*3+2]=(Math.random()-.5)*10-3}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));
  scene.add(new T.Points(sg,new T.PointsMaterial({color:0x8fd3ff,size:.035,transparent:true,opacity:.55})));
  // hover labels
  const hero=canvas.parentElement,tip=document.createElement('div');tip.className='g3tip';tip.hidden=true;hero.appendChild(tip);
  const ray=new T.Raycaster(),ndc=new T.Vector2();let hot=null,mx=0,my=0;
  const pick=e=>{const b=canvas.getBoundingClientRect();if(!b.width)return;
    const fx=(e.clientX-b.left)/b.width,fy=(e.clientY-b.top)/b.height;mx=fx-.5;my=fy-.5;
    if(fx<0||fx>1||fy<0||fy>1){hot=null;tip.hidden=true;return}
    ndc.set(fx*2-1,-(fy*2-1));ray.setFromCamera(ndc,cam);const h=ray.intersectObjects(hits)[0];
    hot=h?h.object:null;
    if(hot){const s=hot.userData;tip.innerHTML='';const d=document.createElement('span');d.textContent=s.date;const t=document.createElement('b');t.textContent=s.title;tip.append(d,t);tip.style.setProperty('--c',s.c);
      tip.style.left=fx*canvas.clientWidth+14+'px';tip.style.top=fy*canvas.clientHeight-10+'px';tip.hidden=false;canvas.style.cursor='pointer'}
    else{tip.hidden=true;canvas.style.cursor=''}};
  hero.addEventListener('pointermove',pick,{passive:true});
  hero.addEventListener('pointerdown',pick,{passive:true});
  hero.addEventListener('pointerleave',()=>{hot=null;tip.hidden=true});
  canvas.addEventListener('click',()=>{if(!hot)return;const j=document.getElementById('journey');if(j)j.scrollIntoView({behavior:reduce?'auto':'smooth'})});
  const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    const wide=w>900;world.position.set(wide?3.1:0,wide?0:-.6,0);world.scale.setScalar(wide?1:.7)};
  new ResizeObserver(size).observe(canvas);size();
  world.rotation.x=.18;
  const t0=performance.now();
  const frame=t=>{const s=(t-t0)/1000;
    if(!reduce&&!hot)world.rotation.y+=.0022;
    world.rotation.x+=((.18+my*.35)-world.rotation.x)*.05;world.rotation.z+=((-mx*.12)-world.rotation.z)*.05;
    steps.forEach((st,i)=>{const on=st.mesh===hot,k=on?1.7:1+(reduce?0:Math.sin(s*2+i*.6)*.12);st.halo.scale.setScalar(k);st.halo.material.opacity=on?.45:.18;st.mesh.scale.setScalar(on?1.5:1)});
    renderer.render(scene,cam);requestAnimationFrame(frame)};
  requestAnimationFrame(frame);
  }catch(e){canvas.style.display='none'}
}
}
