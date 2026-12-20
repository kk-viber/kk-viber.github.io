{
const canvas=document.getElementById('scene');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(canvas&&window.THREE){
  try{
  const T=THREE,renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,100);cam.position.set(0,0,9);
  const world=new T.Group();scene.add(world);
  // core: glowing icosahedron
  const core=new T.Mesh(new T.IcosahedronGeometry(1.15,1),new T.MeshBasicMaterial({color:0xff5c8a,wireframe:true,transparent:true,opacity:.9}));
  const coreFill=new T.Mesh(new T.IcosahedronGeometry(1.05,1),new T.MeshBasicMaterial({color:0xff5c8a,transparent:true,opacity:.18}));
  world.add(core,coreFill);
  // outer shell of nodes
  const N=150,R=3.2,pos=[],pts=new Float32Array(N*3);
  for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),th=i*2.39996;const v=new T.Vector3(Math.cos(th)*r,y,Math.sin(th)*r).multiplyScalar(R*(0.85+Math.random()*.3));pos.push(v);pts.set([v.x,v.y,v.z],i*3)}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pts,3));
  world.add(new T.Points(pg,new T.PointsMaterial({color:0x8fd3ff,size:.07})));
  const lines=[];for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)if(pos[i].distanceTo(pos[j])<1.05)lines.push(pos[i].x,pos[i].y,pos[i].z,pos[j].x,pos[j].y,pos[j].z);
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  world.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:0x8fd3ff,transparent:true,opacity:.22})));
  // spokes from core to a few nodes (agent reaching out)
  const sp=[];for(let i=0;i<N;i+=9)sp.push(0,0,0,pos[i].x,pos[i].y,pos[i].z);
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));
  world.add(new T.LineSegments(sg,new T.LineBasicMaterial({color:0xff5c8a,transparent:true,opacity:.28})));
  // orbit rings
  const ringMat=new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.5});
  const rings=[0,1,2].map(k=>{const m=new T.Mesh(new T.TorusGeometry(2+k*.55,.01,8,160),ringMat);m.rotation.set(Math.PI/2+k*.5,k*.7,0);world.add(m);return m});
  // travelling pulses
  const pulses=[...Array(14)].map(()=>{const m=new T.Mesh(new T.SphereGeometry(.05,10,10),new T.MeshBasicMaterial({color:0xffffff}));m.userData={to:pos[(Math.random()*N)|0],t:Math.random()};world.add(m);return m});
  let mx=0,my=0;
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
  const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();world.position.x=w>900?2.6:0;world.position.y=w>900?0:-1.2;world.scale.setScalar(w>900?1:.8)};
  const ro=new ResizeObserver(size);ro.observe(canvas);size();
  let t0=performance.now();
  const frame=t=>{const s=(t-t0)/1000;
    world.rotation.y+=reduce?0:.0025;world.rotation.x+=((my*.4)-world.rotation.x)*.04;world.rotation.z+=((-mx*.2)-world.rotation.z)*.04;
    core.rotation.y=s*.6;core.rotation.x=s*.3;const k=1+Math.sin(s*2)*.04;core.scale.setScalar(k);coreFill.scale.setScalar(k);
    rings.forEach((r,i)=>r.rotation.z=s*(.1+i*.05));
    pulses.forEach(p=>{p.userData.t+=reduce?0:.008;if(p.userData.t>1){p.userData.t=0;p.userData.to=pos[(Math.random()*N)|0]}p.position.copy(p.userData.to).multiplyScalar(p.userData.t)});
    renderer.render(scene,cam);requestAnimationFrame(frame)};
  requestAnimationFrame(frame);
  }catch(e){canvas.style.display='none'}
}
}
