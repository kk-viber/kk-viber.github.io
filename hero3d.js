{
// Custom hero: documents drift in, split into vectors, and orbit an agent core (RAG).
const canvas=document.getElementById('scene');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(canvas&&window.THREE){
  try{
  const T=THREE,small=innerWidth<760;
  const renderer=new T.WebGLRenderer({canvas,antialias:!small,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,100);cam.position.set(0,0,11);
  const world=new T.Group();scene.add(world);
  const PINK=0xff5c8a,SKY=0x8fd3ff,GOLD=0xffd27a,GREEN=0x5cf2a1,LILAC=0xc792ff;
  // agent core
  const core=new T.Mesh(new T.IcosahedronGeometry(.9,1),new T.MeshBasicMaterial({color:PINK,wireframe:true,transparent:true,opacity:.85}));
  const coreFill=new T.Mesh(new T.IcosahedronGeometry(.82,1),new T.MeshBasicMaterial({color:PINK,transparent:true,opacity:.16}));
  const coreGlow=new T.Mesh(new T.SphereGeometry(1.5,24,16),new T.MeshBasicMaterial({color:PINK,transparent:true,opacity:.07,blending:T.AdditiveBlending,depthWrite:false}));
  world.add(core,coreFill,coreGlow);
  // orbiting vectors: small points on tilted shells
  const NP=small?70:130,orb=[];
  const pts=new Float32Array(NP*3),pcol=new Float32Array(NP*3),cols=[SKY,SKY,SKY,GREEN,LILAC].map(c=>new T.Color(c));
  for(let i=0;i<NP;i++){const c=cols[i%cols.length];pcol.set([c.r,c.g,c.b],i*3);
    orb.push({r:2+Math.random()*1.6,a:Math.random()*Math.PI*2,s:(.08+Math.random()*.12)*(Math.random()<.5?1:-1),tilt:(Math.random()-.5)*1.1,yaw:Math.random()*Math.PI,y:(Math.random()-.5)*.5})}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pts,3));pg.setAttribute('color',new T.BufferAttribute(pcol,3));
  world.add(new T.Points(pg,new T.PointsMaterial({size:.07,vertexColors:true,transparent:true,opacity:.9})));
  const orbitPos=(o,v)=>{const x=Math.cos(o.a)*o.r,z=Math.sin(o.a)*o.r;v.set(x,o.y+z*Math.sin(o.tilt),z*Math.cos(o.tilt));v.applyAxisAngle(new T.Vector3(0,1,0),o.yaw);return v};
  // faint orbit rings
  const ringMat=new T.MeshBasicMaterial({color:GOLD,transparent:true,opacity:.18});
  [2.3,3.1].forEach((r,k)=>{const m=new T.Mesh(new T.TorusGeometry(r,.006,6,140),ringMat);m.rotation.set(Math.PI/2+(k?.35:-.25),k?.6:-.4,0);world.add(m)});
  // project vectors: bigger glowing nodes with labels
  const PROJ=["Golden image remediation agent","TestLab","Padaku.AI","Enterprise RAG assistant (under NDA)","Knowledgebase-Vector-ETL","aws-finops-agent","AI prospecting pipeline","Contract management agents","MCP integrations for CRM and support","CI/CD quality pipeline","Hybrid retrieval tuning","AI copilots for operators"];
  const pcols=[GREEN,SKY,GOLD,LILAC,SKY,GREEN,PINK,LILAC,SKY,GOLD,GREEN,PINK];
  const ball=new T.SphereGeometry(.1,14,10),halo=new T.SphereGeometry(.22,14,10),hitG=new T.SphereGeometry(.32,8,6),hitM=new T.MeshBasicMaterial({visible:false});
  const projs=PROJ.map((name,i)=>{const c=pcols[i];const g=new T.Group();
    const m=new T.Mesh(ball,new T.MeshBasicMaterial({color:c}));const h=new T.Mesh(halo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false}));
    const hit=new T.Mesh(hitG,hitM);hit.userData={name,color:'#'+new T.Color(c).getHexString()};g.add(m,h,hit);world.add(g);
    return {g,h,hit,o:{r:2.4+(i%3)*.45,a:i/PROJ.length*Math.PI*2,s:.06*(i%2?1:-1)*(1+(i%4)*.15),tilt:((i%5)-2)*.22,yaw:i*.5,y:((i%3)-1)*.25}}});
  // retrieval links from the core
  const linkMat=new T.LineBasicMaterial({color:PINK,transparent:true,opacity:0});
  const linkGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]);const link=new T.Line(linkGeo,linkMat);world.add(link);
  let linkT=0,linkTo=null;
  // document cards drifting in
  const docs=[],chunks=[];
  const mkDoc=()=>{const g=new T.Group();
    const plane=new T.Mesh(new T.PlaneGeometry(.62,.8),new T.MeshBasicMaterial({color:0x123d66,transparent:true,opacity:.55,side:T.DoubleSide}));
    const edge=new T.LineSegments(new T.EdgesGeometry(plane.geometry),new T.LineBasicMaterial({color:SKY,transparent:true,opacity:.8}));
    g.add(plane,edge);
    for(let k=0;k<5;k++){const l=new T.Mesh(new T.PlaneGeometry(k===0?.3:.42-(k%2)*.1,.025),new T.MeshBasicMaterial({color:k?SKY:GOLD,transparent:true,opacity:.6}));l.position.set(-.08+(k===0?-.05:0),.28-k*.12,.001);g.add(l)}
    const side=Math.random()<.5?-1:1,from=new T.Vector3(side*(6.5+Math.random()),(Math.random()-.5)*4,(Math.random()-.5)*2);
    const to=from.clone().setLength(3.4+Math.random()*.4);
    g.position.copy(from);g.rotation.set((Math.random()-.5)*.6,side*-.5,(Math.random()-.5)*.4);world.add(g);
    docs.push({g,from,to,t:0})};
  const burst=(p)=>{for(let k=0;k<7;k++){const o=orb[(Math.random()*NP)|0];
    const m=new T.Mesh(new T.SphereGeometry(.04,6,5),new T.MeshBasicMaterial({color:SKY,transparent:true,opacity:1}));m.position.copy(p);world.add(m);chunks.push({m,from:p.clone(),o,t:0})}};
  // hover labels
  const hero=canvas.parentElement,tip=document.createElement('div');tip.className='g3tip';tip.hidden=true;hero.appendChild(tip);
  const ray=new T.Raycaster(),ndc=new T.Vector2(),hits=projs.map(p=>p.hit);let hot=null,mx=0,my=0;
  const pick=e=>{const b=canvas.getBoundingClientRect();if(!b.width)return;const fx=(e.clientX-b.left)/b.width,fy=(e.clientY-b.top)/b.height;mx=fx-.5;my=fy-.5;
    if(fx<0||fx>1||fy<0||fy>1){hot=null;tip.hidden=true;return}
    ndc.set(fx*2-1,1-fy*2);ray.setFromCamera(ndc,cam);const h=ray.intersectObjects(hits)[0];hot=h?h.object:null;
    if(hot){tip.innerHTML='';const d=document.createElement('span');d.textContent='Project';const t=document.createElement('b');t.textContent=hot.userData.name;tip.append(d,t);tip.style.setProperty('--c',hot.userData.color);
      tip.style.left=fx*canvas.clientWidth+14+'px';tip.style.top=fy*canvas.clientHeight-10+'px';tip.hidden=false;canvas.style.cursor='pointer'}
    else{tip.hidden=true;canvas.style.cursor=''}};
  hero.addEventListener('pointermove',pick,{passive:true});hero.addEventListener('pointerdown',pick,{passive:true});
  hero.addEventListener('pointerleave',()=>{hot=null;tip.hidden=true});
  canvas.addEventListener('click',()=>{if(hot)location.href='projects.html'});
  const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    const wide=w>900;world.position.set(wide?3.3:0,wide?0:-1.4,0);world.scale.setScalar(wide?1:.62)};
  new ResizeObserver(size).observe(canvas);size();
  // pause when the hero is off screen
  let visible=true;new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)requestAnimationFrame(frame)}).observe(canvas);
  const v=new T.Vector3();let last=performance.now(),nextDoc=reduce?1e12:600,nextLink=1500;const t0=last;
  for(let i=0;i<(reduce?0:2);i++)mkDoc();
  function frame(t){if(!visible)return;const dt=Math.min(50,t-last)/1000,s=(t-t0)/1000;last=t;
    const sp=reduce?0:1;
    world.rotation.y+=((mx*.5)-world.rotation.y)*.03;world.rotation.x+=((my*.3)-world.rotation.x)*.03;
    core.rotation.y=s*.5*sp;core.rotation.x=s*.25*sp;const k=1+Math.sin(s*2)*.05*sp;core.scale.setScalar(k);coreFill.scale.setScalar(k);coreGlow.material.opacity=.06+Math.sin(s*2)*.02*sp;
    orb.forEach((o,i)=>{o.a+=o.s*dt*sp;orbitPos(o,v);pts[i*3]=v.x;pts[i*3+1]=v.y;pts[i*3+2]=v.z});pg.attributes.position.needsUpdate=true;
    projs.forEach(p=>{if(p.hit!==hot)p.o.a+=p.o.s*dt*sp;orbitPos(p.o,v);p.g.position.copy(v);const on=p.hit===hot;p.g.scale.setScalar(on?1.5:1);p.h.material.opacity=on?.5:.18+Math.sin(s*2+p.o.yaw)*.06*sp});
    // documents
    if(t-t0>nextDoc&&docs.length<(small?2:3)){mkDoc();nextDoc=t-t0+2200+Math.random()*1800}
    for(let i=docs.length-1;i>=0;i--){const d=docs[i];d.t+=dt*.22;const e=1-Math.pow(1-Math.min(d.t,1),3);d.g.position.lerpVectors(d.from,d.to,e);d.g.lookAt(0,0,0);
      if(d.t>=1){d.g.scale.multiplyScalar(.86);d.g.children.forEach(c=>c.material.opacity*=.86);if(d.g.scale.x<.25){burst(d.g.position);world.remove(d.g);docs.splice(i,1)}}}
    for(let i=chunks.length-1;i>=0;i--){const c=chunks[i];c.t+=dt*.9;orbitPos(c.o,v);c.m.position.lerpVectors(c.from,v,Math.min(c.t,1));if(c.t>=1){c.m.material.opacity-=.05;if(c.m.material.opacity<=0){world.remove(c.m);chunks.splice(i,1)}}}
    // retrieval
    if(!reduce&&t-t0>nextLink){linkTo=Math.random()<.4?projs[(Math.random()*projs.length)|0].g.position:null;linkT=1;nextLink=t-t0+1600+Math.random()*1400;if(!linkTo){orbitPos(orb[(Math.random()*NP)|0],v);linkTo=v.clone()}}
    if(linkTo&&linkT>0){linkT-=dt*.8;const a=linkGeo.attributes.position;a.setXYZ(1,linkTo.x,linkTo.y,linkTo.z);a.needsUpdate=true;linkMat.opacity=Math.max(0,linkT)*.6}
    renderer.render(scene,cam);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
  }catch(e){canvas.style.display='none'}
}
}
