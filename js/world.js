'use strict';
/* Everything you see in 3D. Every shape and texture is made here in code. */
const C=h=>new THREE.Color(h), V=(x,y,z)=>new THREE.Vector3(x,y,z);
/* Cel shading: one hard edge between light and shadow, a tinted shadow, a thin rim of light, and a shine band for hair. */
const eyeAt={value:new THREE.Vector3()},noEye={value:new THREE.Vector3()};
/* 'sway' lets hair trail behind the head. */
const PLACE={
  '':`mat4 wm=modelMatrix;
      #ifdef USE_INSTANCING
        wm=modelMatrix*instanceMatrix;
      #endif
      vec3 q=vec3(dot(wm[0].xyz,wm[0].xyz),dot(wm[1].xyz,wm[1].xyz),dot(wm[2].xyz,wm[2].xyz)),wn=normalize(mat3(wm)*(normal/q)),wp=(wm*vec4(position,1.)).xyz;`,
  sway:`mat4 wm=instanceMatrix;vec3 lag=vec3(wm[0][3],wm[1][3],wm[2][3]);wm[0][3]=wm[1][3]=wm[2][3]=0.;
      vec3 q=vec3(dot(wm[0].xyz,wm[0].xyz),dot(wm[1].xyz,wm[1].xyz),dot(wm[2].xyz,wm[2].xyz)),wn=normalize(mat3(wm)*(normal/q)),wp=(wm*vec4(position+lag*smoothstep(1.,2.3,length(position))*(1.+.35*smoothstep(1.7,2.6,length(position))),1.)).xyz;`
};
PLACE.drape=PLACE.sway.replace(/position\+lag.*?,1\.\)\)/,'position+lag*smoothstep(-.7,-2.1,position.y),1.))'); // cloth round the neck: only its lower end moves
const uBlow={value:0};
const placed=v=>v.replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;');
function cel(o={},{arms=false,mode='',kind=0,shoe='',ground=1}={}){ // kind: 1 skin, 2 cloth, 3 hair, 4 the ball
  const m=new THREE.MeshBasicMaterial(o),k=[mode,kind,arms,shoe,ground,o.side||0].join();m.extensions={derivatives:true};
  m.onBeforeCompile=s=>{s.uniforms.uEye=arms?noEye:eyeAt;sunWires(s.uniforms);
    s.vertexShader='varying vec3 vN,vW,vL;\n'+placed(s.vertexShader).replace('#include <begin_vertex>',`#include <begin_vertex>
      ${PLACE[mode]}
      vN=wn;vW=wp;vL=position;`);
    s.fragmentShader='varying vec3 vN,vW,vL;uniform vec3 uEye;\n'+LAMPS+(kind<4?MIX_LIGHT:'')+s.fragmentShader.replace('#include <color_fragment>',`${shoe==='dyed'?'vec3 dye=texelColor.rgb;float low=step(.75,vUv.y),thread=smoothstep(.97,.995,dye.r);diffuseColor.rgb=vec3(dye.r)*mix(vColor,vec3(1.),max(low,thread))+max(dye.g-dye.r,0.)*mix(vec3(.93),vColor,low)+max(dye.b-dye.r,0.)*vec3(.80,.52,.27);':shoe?'vec3 dye=texelColor.rgb;diffuseColor.rgb=vec3(dye.r)+max(dye.g-dye.r,0.)*vColor+max(dye.b-dye.r,0.)*vec3(.80,.52,.27);':'#include <color_fragment>'}
      {vec3 n=normalize(vN),v=normalize(uEye-vW);${o.side===THREE.DoubleSide&&kind===2?'if(dot(n,v)<0.)n=-n;':''}diffuseColor.rgb=${kind<4?`mixLight(diffuseColor.rgb,n,v,vW,vL,${kind.toFixed(1)},${arms||!ground?'0.':'1.'})`:'ballLight(diffuseColor.rgb,n,v,vW)'};}`)};
  m.customProgramCacheKey=()=>'cel'+k;return m;
}
const SKIN={kind:1}, HEAD={kind:1,ground:0}, CLOTH={kind:2}, HAIR={kind:3,ground:0};
function paper(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;Object.assign(t,o);return t}
function ink(width=1.1,colour='#1a1420',mode=''){ // the dark outline: a slightly larger copy, seen from inside
  const m=new THREE.MeshBasicMaterial({color:colour,side:THREE.BackSide});
  m.onBeforeCompile=s=>{s.vertexShader=placed(s.vertexShader).replace('#include <begin_vertex>',`#include <begin_vertex>
      ${PLACE[mode]}
      wp+=wn*${width.toFixed(2)};`)};m.customProgramCacheKey=()=>'ink'+width+mode;return m;
}
function merge(list){ // [geometry, matrix?, colour?] joined into one
  const P=[],N=[],K=[];let coloured=false;
  for(const [g0,m,k] of list){const g=(g0.index?g0.toNonIndexed():g0.clone());if(m)g.applyMatrix4(m);const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}const c=C(k||'#ffffff');if(k)coloured=true;for(let i=0;i<p.length/3;i++)K.push(c.r,c.g,c.b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(coloured)g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return g;
}
const at=(x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(sx,sy,sz));
const aim=(a,dir,r,l)=>new THREE.Matrix4().compose(a,new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize()),V(r,l,r)); // stands a shape on a, pointing along dir

/* ---------- Scene ---------- */
let renderer,scene,armScene,camera,armCam;
let stage=[];const sky='#0b1a24';
function backdrop(col){for(const o of stage)o.visible=!col&&(!o.userData.place||o.userData.place===place);hallView();renderer.setClearColor(col?C(col).lerp(C('#1c212b'),.68):PLACES[place].sky)} // line-ups stand on a plain colour
function initWorld(canvas){
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.autoClear=false;renderer.setClearColor(sky);
  scene=new THREE.Scene();scene.fog=new THREE.Fog(sky,1500,4200);armScene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(75,1,4,6000);armCam=new THREE.PerspectiveCamera(75,1,1,400);
  for(const s of [scene,armScene]){s.add(new THREE.HemisphereLight('#fff6e6','#5b6f88',.62));const d=new THREE.DirectionalLight('#fff4df',.62);d.position.set(-300,900,420);s.add(d)}
  const n0=scene.children.length;buildArena();{const sheet=crowdSheet();buildSchoolHall(sheet);buildOutdoor(sheet)}buildNet();stage=scene.children.slice(n0);buildBall();buildPeople();buildArms();buildFx();buildMirror();buildGlow();for(const o of stage)if(!o.userData.cast2&&o!==floorMesh&&!fans.includes(o))o.layers.enable(1);ballMesh.layers.enable(1);setPlace('arena');setLight();
}
function resize(w,h,ratio){mirrorRT.setSize(Math.max(2,w*Math.min(ratio,1.5)*.5|0),Math.max(2,h*Math.min(ratio,1.5)*.5|0));renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);const a=w/h;for(const c of [camera,armCam]){c.aspect=a;c.updateProjectionMatrix()}}

/* ---------- Arena ---------- */
let fans=[],supporters=[],others=[],cube,cubeCtx,cubeTex;
function buildArena(){
  const f=new THREE.Mesh(new THREE.PlaneGeometry(2600,2000),floorMat(floors.arena=woodFloor(PAINTS.arena)));floorMesh=f;f.rotation.x=-Math.PI/2;scene.add(f);
  const BX=990,BZ=700;hall=buildHall(BX,BZ);castsToo(hall.children[hall.children.length-1]);
  const n1=scene.children.length; // from here on, everything belongs to the national arena
  // stands on all four sides, and the crowd in them
  const steps=[],seats=[[],[],[],[]],rows=15;let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<rows;i++){
    const up=i>7?70:0,y=74+i*33+up,o=i*38+up*.5,hx=BX+24+o,hz=BZ+24+o;
    for(const e of [-1,1]){steps.push([new THREE.BoxGeometry(hx*2+76,33,40),at(0,y-16,e*(hz+20))],[new THREE.BoxGeometry(40,33,hz*2),at(e*(hx+20),y-16,0)])}
    const add=(x,z,ry,home)=>{if(r()<.09)return;seats[r()*4|0].push([x,y+17,z,ry,home])};
    for(let x=-hx;x<hx;x+=39)if(Math.abs(((x+3000)%440)-220)>26)for(const e of [-1,1])add(x+r()*7,e*(hz+16),e<0?0:Math.PI,x<0);
    for(let z=-hz;z<hz;z+=39)if(Math.abs(((z+3000)%440)-220)>26)for(const e of [-1,1])add(e*(hx+16),z+r()*7,e<0?Math.PI/2:-Math.PI/2,e<0);
  }
  for(const e of [-1,1]){steps.push([new THREE.BoxGeometry(3400,26,14),at(0,74+8*33+20,e*(BZ+330))],[new THREE.BoxGeometry(14,26,2300),at(e*(BX+330),74+8*33+20,0)])}
  scene.add(new THREE.Mesh(merge(steps),new THREE.MeshLambertMaterial({color:'#343b47'})));
  const sheet=crowdSheet();seats.forEach((list,k)=>{
    const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(32,48),crowdMat(sheet),list.length);m.geometry.setAttribute('cell',new THREE.InstancedBufferAttribute(Float32Array.from(list,(_,i)=>((i*7+k*5+(i*i>>3)*3)%29)%16),1));
    list.forEach(([x,y,z,ry,home],i)=>{m.setMatrixAt(i,at(x,y,z,1,1,1,0,ry,0));const q=r();m.setColorAt(i,hue('#888888'));if(q<.55)supporters.push([m,i,home]);else others.push([m,i,q])});scene.add(m);fans.push(m)});
  // roof: dark dome of trusses with rings of light
  scene.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(2500,32,14,0,TAU,0,Math.PI*.5),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,color:'#5d4b49',map:paper(1024,512,(c,w,h)=>{c.fillStyle=(()=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1d4a58');g.addColorStop(.55,'#12303c');g.addColorStop(1,sky);return g})();c.fillRect(0,0,w,h);c.strokeStyle='#2c6676';for(let i=0;i<32;i++){c.lineWidth=i&1?2:5;c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,h);c.stroke()}for(let i=1;i<9;i++){c.lineWidth=3;c.beginPath();c.moveTo(0,i*44);c.lineTo(w,i*44);c.stroke()}})})),{name:'dome'}));scene.children[scene.children.length-1].scale.y=.56;
  const glow=paper(64,64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,250,225,1)');g.addColorStop(.22,'rgba(255,246,205,.85)');g.addColorStop(.5,'rgba(255,240,190,.18)');g.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
  const bars=[[new THREE.TorusGeometry(1,.012,6,64),at(0,876,0,900,560,810,Math.PI/2)],[new THREE.TorusGeometry(1,.012,6,64),at(0,956,0,520,300,468,Math.PI/2)]];
  lamps=new THREE.Group();{const P=[],L=[];for(let i=0;i<6;i++)for(let k=0;k<4;k++){const x=-650+i*260,z=-450+k*300;P.push(x,896,z);L.push([new THREE.BoxGeometry(104,6,28),at(x,905,z),'#fffaf0'],[new THREE.BoxGeometry(116,16,40),at(x,917,z),'#22282c'])}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));lamps.add(new THREE.Mesh(merge(L),new THREE.MeshBasicMaterial({vertexColors:true,fog:false})),new THREE.Points(q,new THREE.PointsMaterial({map:glow,size:230,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})));scene.add(lamps)}
  for(const x of [-700,-350,0,350,700])bars.push([new THREE.BoxGeometry(12,12,2300),at(x,1010,0)],[new THREE.BoxGeometry(8,8,2300),at(x,960,0)]);scene.add(new THREE.Mesh(merge(bars),new THREE.MeshBasicMaterial({color:'#23282f',fog:false})));
  // scoreboard above the net
  const cc=document.createElement('canvas');cc.width=512;cc.height=256;cubeCtx=cc.getContext('2d');cubeTex=new THREE.CanvasTexture(cc);const dark=new THREE.MeshBasicMaterial({color:'#20262c'}),face=new THREE.MeshBasicMaterial({map:cubeTex});
  cube=new THREE.Mesh(new THREE.BoxGeometry(230,115,230),[face,face,dark,dark,face,face]);cube.position.set(0,800,0);scene.add(cube);for(const o of scene.children.slice(n1))o.userData.place='arena';for(const m of leds.slice(4)){m.userData.place='arena';hall.remove(m);scene.add(m)}
}
function paintArena(home,foe){ // supporters and courtside boards in the colours of the two teams
  const d=[home,foe].map(t=>[C(t.kit),C(t.kit),C(t.trim)]),plain=['#4b5362','#2a2e38','#8a8f98','#6b5a4c','#39465e','#a9a49b','#6d2f33','#3f4f45'].map(C);for(const [m,i,u] of others)m.setColorAt(i,plain[u*977%8|0]);
  for(const [m,i,h] of supporters){m.setColorAt(i,d[h?0:1][i*7%3]);m.instanceColor.needsUpdate=true}
  paintLeds(home,foe);
  for(const s of ['L','R']){const dark=apart(home.kit,'#1a1420')<.25;ARMS[s].w[0].material.color.set(dark?home.trim:home.kit);ARMS[s].s[0].material.color.set(dark?WHITE:home.trim)}
}
function drawCube(a,b,kitA,kitB){const c=cubeCtx;c.fillStyle='#0a2029';c.fillRect(0,0,512,256);c.textAlign='center';c.textBaseline='middle';[[a,kitA,134],[b,kitB,378]].forEach(([n,k,x])=>{c.fillStyle=k;c.fillRect(x-108,26,216,204);c.fillStyle=inkOn(k);c.font='700 190px "Barlow Condensed",sans-serif';c.fillText(n,x,138)});cubeTex.needsUpdate=true}
function cheerCrowd(t,on){uTime.value=uBlow.value=t;uCheer.value+=((on?1:0)-uCheer.value)*.08;leds.forEach((m,i)=>m.material.map.offset.x=place==='arena'?t*(i<4?.012:-.02):0);stirPlace(t,.016)}

/* ---------- Net ---------- */
let netMesh,netRest,netHit={t:9,k:0,y:0,z:0};
function netCloth(){netRest=netMesh.geometry.attributes.position.array.slice()}
function pokeNet(v,y,z,dir){netHit={t:0,k:clamp(v/900,.15,1)*dir,y:y-(NETH-48),z:-z}}
function drawNet(dt){ // the mesh gives where the ball meets it, then swings back
  if(netHit.t>1.4)return;netHit.t+=dt;const p=netMesh.geometry.attributes.position,t=netHit.t,a=netHit.k*46*Math.exp(-t*3.4)*Math.cos(t*13)*Math.min(1,t*22);
  for(let i=0;i<p.count;i++){const x=netRest[i*3],y=netRest[i*3+1],e=1-Math.pow(Math.abs(y)/44,4);p.setZ(i,a*e*Math.exp(-Math.pow((x-netHit.z)/75,2)-Math.pow((y-netHit.y)/60,2)))}p.needsUpdate=true;
}
function buildNet(){
  const W=ZH*2+50,mesh=paper(64,64,(c)=>{c.clearRect(0,0,64,64);c.strokeStyle='#0d1c22';c.lineWidth=7;c.strokeRect(0,0,64,64)},{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping});mesh.repeat.set(W/11,8);
  const n=netMesh=new THREE.Mesh(new THREE.PlaneGeometry(W,88,48,8),new THREE.MeshBasicMaterial({map:mesh,transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:.85}));n.rotation.y=Math.PI/2;n.position.set(0,NETH-48,0);n.renderOrder=2;scene.add(n);
  const parts=[[new THREE.BoxGeometry(3,8,W),at(0,NETH-3,0),'#fffdf5'],[new THREE.BoxGeometry(2,4,W),at(0,NETH-93,0),'#fffdf5']];
  for(const e of [-1,1]){const z=e*(ZH+46);parts.push([new THREE.CylinderGeometry(5,5,NETH+14,12),at(0,(NETH+14)/2,z),'#2c3b44'],[new THREE.BoxGeometry(26,150,26),at(0,76,z),'#2347b5'],[new THREE.BoxGeometry(27,10,27),at(0,118,z),'#fffdf5']);
    for(let i=0;i<8;i++)parts.push([new THREE.CylinderGeometry(1.3,1.3,10,6),at(0,NETH-78+i*10+80,e*ZH),i&1?'#fffdf5':'#ff2f4f']);parts.push([new THREE.BoxGeometry(3.4,90,6),at(0,NETH-47,e*ZH),'#fffdf5'])}
  // referee's stand
  const z=-(ZH+96);for(const a of [-20,20])for(const b of [-20,20])parts.push([new THREE.CylinderGeometry(2.4,2.4,128,6),at(a,64,z+b),'#31434d']);parts.push([new THREE.BoxGeometry(56,7,56),at(0,128,z),'#ffe35c']);for(let i=0;i<4;i++)parts.push([new THREE.BoxGeometry(42,4,4),at(0,24+i*26,z+20),'#31434d']);
  {const q=new THREE.Mesh(merge(parts),cel({vertexColors:true},{...CLOTH,kind:0}));scene.add(q);castsToo(q)}
}

/* ---------- Ball ---------- */
const stars=[];
function impact(p,size){if(lineup())return;size*=.62;const s=stars.reduce((a,b)=>b.t>a.t?b:a);s.t=0;s.k=size;s.m.position.set(p.x,p.y,p.z);s.m.material.rotation=rnd(0,1)}
function drawFlight(dt,eye){ // the burst at each hit, and the streak behind a hard ball
  Arc.draw(dt);Power.draw(dt);for(const s of stars){s.t+=dt;const u=s.t/.2;s.m.visible=u<1;if(u<1){const k=s.k*(.55+.75*Math.sqrt(u));s.m.scale.set(k,k,1);s.m.material.opacity=u<.5?1:2-2*u}}
  const big=(M.super||M.attack?.combo)&&glowing;trailPts.material.color.copy(big||C('#ffffff'));trailPts.material.opacity=big?1:.6;const a=trailPts.geometry.attributes.position;for(let i=0;i<14;i++){const q=trail[Math.min(i,trail.length-1)],r=trail[Math.min(i+1,trail.length-1)]||q;_a.set(q[0],q[1],q[2]);_b.set(q[0]-r[0],q[1]-r[1],q[2]-r[2]);_d.copy(eye).sub(_a);const close=clamp((_d.length()-60)/300,0,1);_d.cross(_b);const l=_d.length()||1,w=R*(big?2.3:.95)*(1-i/14)*close/l; // thin near the eye, so it never fills the picture
    a.setXYZ(i*2,q[0]+_d.x*w,q[1]+_d.y*w,q[2]+_d.z*w);a.setXYZ(i*2+1,q[0]-_d.x*w,q[1]-_d.y*w,q[2]-_d.z*w)}a.needsUpdate=true;
}
/* How a fast ball looks to the eye: streaks that whirl round the axis it turns on. The axis is the ball's own, the speed is one the eye can follow */
function showSpin(x,y,z,on,hot){
  const w=Math.hypot(x,y,z),k=clamp((w-15)/26,0,1);spinMesh.visible=whirl.visible=!!on&&k>.02;coil.visible=spinMesh.visible&&k>.5&&trail.length>3&&!calm.matches;if(!spinMesh.visible)return;
  spinTurn=(spinTurn+(calm.matches?0:.5+k*.28))%TAU;spinMesh.position.copy(ballMesh.position);spinMesh.quaternion.setFromUnitVectors(UP,_d.set(x/w,y/w,z/w));spinMesh.rotateY(spinTurn);
  const s=hot?1.16:1;spinMesh.scale.set(s,s,s);spinMesh.material.opacity=.35+.6*k;if(hot&&glowing)spinMesh.material.color.copy(glowing).lerp(WHITE3,.45);else spinMesh.material.color.set('#fffdf5');
  whirl.position.copy(ballMesh.position);whirl.quaternion.setFromUnitVectors(FACE3,_d);whirl.rotateZ(spinTurn*1.3);const q=s*(.86+.14*k);whirl.scale.set(q,q,q);whirl.material.opacity=(.25+.6*k)*(calm.matches?.5:1);whirl.material.color.copy(spinMesh.material.color);if(coil.visible)winds(hot?1.5:1)
}
/* Two ribbons that wind themselves round the path of the ball, like the thread of a screw */
function winds(s){
  const P=coil.geometry.attributes.position,c=camera.position,L=trail.length-1,at=f=>{const i=Math.min(L-1,f|0),u=f-i;return[0,1,2].map(j=>lerp(trail[i][j],trail[i+1][j],u))},d=V(trail[0][0]-trail[L][0],trail[0][1]-trail[L][1],trail[0][2]-trail[L][2]);if(d.length()<30){coil.visible=false;return}
  d.normalize();const a=V().crossVectors(d,UP).normalize(),b=V().crossVectors(a,d),near=Math.max(1,c.distanceTo(ballMesh.position)/520);
  for(let k=0;k<2;k++)for(let i=0;i<COIL;i++){const f=i/(COIL-1),p=at(f*L*.8),h=spinTurn*1.3+k*Math.PI+f*15,r=R*(1.15+.5*f)*s,x=p[0]+(a.x*Math.cos(h)+b.x*Math.sin(h))*r,y=p[1]+(a.y*Math.cos(h)+b.y*Math.sin(h))*r,z=p[2]+(a.z*Math.cos(h)+b.z*Math.sin(h))*r,w=(1-f)*1.9*near*s,n=(k*COIL+i)*2;P.setXYZ(n,x-b.x*w,y-b.y*w,z-b.z*w);P.setXYZ(n+1,x+b.x*w,y+b.y*w,z+b.z*w)}
  P.needsUpdate=true;coil.material.color.copy(spinMesh.material.color);
}
const COIL=34,FACE3=new THREE.Vector3(0,0,1),WHITE3=new THREE.Color('#ffffff');
let glowing=null;const trailGlow=t=>{glowing=C([t.trim,t.kit,'#ffe35c'].find(v=>!pale(v)&&lum(v)>.12)||'#ffe35c')}; // the streak behind a special move: wide, in the team's colour
function pointer(col){ // the arrow over somebody's head
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.lineJoin='round';g.beginPath();g.moveTo(10,14);g.lineTo(54,14);g.lineTo(32,50);g.closePath();g.lineWidth=11;g.strokeStyle='#0a0d14';g.stroke();g.fillStyle=col;g.fill();const m=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));m.renderOrder=9;m.visible=false;scene.add(m);return m}
let printMark,pairMarks=[],whirl,coil,spinMesh,spinTurn=0,ballMesh,ballShade,landing,aimMark,spotMark,headMark,aimHead,goalMark,goalBeam,trailPts,trail=[];
function buildBall(){
  const tex=paper(1024,512,(c,w,h)=>{ // blue and yellow panels that curl round the ball
    const im=c.createImageData(w,h),d=im.data,blue=[28,58,190],gold=[255,200,24],seam=[16,20,60];
    for(let y=0,o=0;y<h;y++)for(let x=0;x<w;x++,o+=4){
      const t=y/h*Math.PI,f=x/w*TAU,p=[Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)],q=p.map(Math.abs),k=q[0]>q[1]&&q[0]>q[2]?0:q[1]>q[2]?1:2,s=Math.sign(p[k]);
      const u=p[(k+1)%3]/q[k],v=p[(k+2)%3]/q[k]*s,e=v+.3*Math.sin(u*2.3)*(1-v*v),b=(e+1)*1.5,i=Math.min(2,Math.max(0,Math.floor(b))),near=Math.min(Math.abs(b-1),Math.abs(b-2),(1-Math.max(Math.abs(u),Math.abs(v)))*1.6);
      const col=near<.035?seam:(i+(s>0?0:1))%2?gold:blue;d[o]=col[0];d[o+1]=col[1];d[o+2]=col[2];d[o+3]=255}
    c.putImageData(im,0,0)});
  const g=new THREE.SphereGeometry(R,28,20);ballMesh=new THREE.Mesh(g,cel({map:tex},{kind:4}));const bc=new THREE.Mesh(g,cast2('')),bi=new THREE.Mesh(g,ink(.45));bc.layers.set(2);ballMesh.add(bc,bi);scene.add(ballMesh);netCloth();
  const sw=paper(512,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.lineCap='round';for(let i=0;i<20;i++){const y=h*(.14+.72*((i*.618)%1)),x=w*((i*.381)%1),l=w*(.20+.22*((i*.77)%1)),t=5+11*((i*.53)%1);for(const q of [0,-w]){const g=c.createLinearGradient(x+q,0,x+q+l,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.85,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=g;c.lineWidth=t;c.beginPath();c.moveTo(x+q,y);c.lineTo(x+q+l,y);c.stroke()}}}); // streaks that run round the ball when it spins fast
  spinMesh=new THREE.Mesh(new THREE.SphereGeometry(R*1.07,28,18),new THREE.MeshBasicMaterial({map:sw,transparent:true,depthWrite:false,fog:false}));spinMesh.visible=false;spinMesh.renderOrder=2;scene.add(spinMesh);
  const wh=paper(256,256,c=>{c.clearRect(0,0,256,256);c.translate(128,128);for(let i=0;i<5;i++){c.rotate(TAU/5);for(const [r,w,a,l] of [[92,15,.95,.95],[112,7,.7,.7]]){const n=22;for(let j=0;j<n;j++){const u=j/n;c.strokeStyle=`rgba(255,255,255,${a*u})`;c.lineWidth=w*Math.sin(Math.PI*Math.min(1,u*.9+.06));c.beginPath();c.arc(0,0,r-10*(1-u),u*l,(u+1.25/n)*l);c.stroke()}}}}); // blades of wind round the ball, seen along its axis
  whirl=new THREE.Mesh(new THREE.PlaneGeometry(R*4.1,R*4.1),new THREE.MeshBasicMaterial({map:wh,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));whirl.visible=false;whirl.renderOrder=2;scene.add(whirl);
  {const q=new THREE.BufferGeometry(),n=COIL,I=[],K=[];q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*12),3));for(let s=0;s<2;s++)for(let i=0;i<n;i++){const f=Math.pow(1-i/(n-1),1.2);K.push(f,f,f,f,f,f);const a=(s*n+i)*2;if(i<n-1)I.push(a,a+1,a+3,a,a+3,a+2)}q.setAttribute('color',new THREE.Float32BufferAttribute(K,3));q.setIndex(I);
  coil=new THREE.Mesh(q,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));coil.frustumCulled=false;coil.visible=false;scene.add(coil)}
  ballShade=flat(blurry('rgba(50,10,0,.62)'),60);landing=flat(ringTex('#fffdf5'),110);printMark=flat(paper(128,128,c=>{c.beginPath();c.arc(64,64,60,0,TAU);c.fillStyle='#fffdf5';c.fill();c.beginPath();c.arc(64,64,53,0,TAU);c.fillStyle='#1b2a6b';c.fill()}),R*1.2);printMark.visible=false;landing.material.opacity=.75;aimMark=flat(ringTex('#ffe35c'),150);spotMark=flat(ringTex('#ffe35c',true),120);spotMark.material.opacity=.5;pairMarks=[0,1].map(()=>{const m=flat(ringTex('#ff7a1a'),150);m.material.opacity=.95;m.visible=false;return m});headMark=pointer('#ffd84a');aimHead=pointer('#ff7a1a');aimHead.visible=false;
  goalMark=flat(paper(256,256,c=>{for(const [r,col] of [[124,'#fffdf5'],[112,'#e0342c'],[87,'#fffdf5'],[62,'#2f62e0'],[43,'#ffe35c']]){c.fillStyle=col;c.beginPath();c.arc(128,128,r,0,TAU);c.fill()}}),2);goalBeam=new THREE.Mesh(new THREE.CylinderGeometry(1,1,150,36,1,true).translate(0,75,0),new THREE.MeshBasicMaterial({color:'#ffe35c',transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}));scene.add(goalBeam);goalMark.visible=goalBeam.visible=false;
  const p=new THREE.BufferGeometry(),n=14,I=[],K=[];p.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));for(let i=0;i<n;i++){const f=Math.pow(1-i/(n-1),1.3),c=C('#fff3b0').lerp(C('#ff7a3c'),i/n).multiplyScalar(f*.85);K.push(c.r,c.g,c.b,c.r,c.g,c.b);if(i<n-1)I.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2)}
  p.setAttribute('color',new THREE.Float32BufferAttribute(K,3));p.setIndex(I);trailPts=new THREE.Mesh(p,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));trailPts.frustumCulled=false;scene.add(trailPts);
  const star=paper(256,256,c=>{const shape=(R1,R2)=>{c.beginPath();for(let i=0;i<28;i++){const a=i/28*TAU,r=i&1?R2:R1*(i%4?.72:1);c.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}c.closePath();c.fill()};c.fillStyle='#1a1420';shape(126,58);c.fillStyle='#ffe35c';shape(114,50);c.fillStyle='#fffdf5';shape(82,34)});
  for(let i=0;i<4;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:star,transparent:true,depthWrite:false,fog:false}));m.visible=false;m.renderOrder=3;scene.add(m);stars.push({m,t:9})}
}
const blurry=col=>paper(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,col);g.addColorStop(.45,col);g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));c.fillStyle=g;c.fillRect(0,0,64,64)});
const ringTex=(col,feet)=>paper(128,128,c=>{c.strokeStyle=col;c.lineWidth=9;c.setLineDash(feet?[22,14]:[]);c.beginPath();c.arc(64,64,54,0,TAU);c.stroke();if(!feet){c.lineWidth=5;c.beginPath();c.arc(64,64,30,0,TAU);c.stroke()}});
let layer=0;function flat(map,s){const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.6+layer*.25;m.renderOrder=layer++;scene.add(m);return m}

/* ---------- Your own arms, seen from your eyes ---------- */
const ARMS={L:null,R:null},armNow={};
const POSE={ // elbow, wrist, finger direction, palm direction; for the right arm (x mirrors on the left)
  idle:[[25,-33,-10],[13,-17.5,-37],[-.35,.62,-.7],[-.5,.35,-.78]],
  run:[[25,-34,-8],[15,-21,-34],[-.2,.35,-.92],[-.98,0,.1]],
  dig:[[13,-27,-7],[2.9,-17,-41],[-.05,-.3,-.95],[-.3,.94,-.1]],
  set:[[21,-13,-20],[10,9,-34],[-.45,.85,-.2],[-.5,.3,-.8]],
  wind:[[27,-6,-20],[18,11.5,-31],[-.12,.95,.3],[-.25,.25,-.93]],
  swing:[[17,4,-20],[4,15,-42],[-.12,.72,-.68],[0,-.65,-.75]],
  after:[[17,-25,-15],[1,-25,-36],[-.35,-.6,-.72],[-.1,-.8,.55]],
  block:[[19,-30,-15],[10.5,13,-36],[-.05,.97,-.2],[0,.15,-1]],
  toss:[[18,-30,-10],[5,-15,-38],[-.2,.12,-.97],[0,1,.1]],
  point:[[22,-6,-18],[13,15,-36],[-.1,.95,-.3],[-.2,.2,-.95]],
  gone:[[30,-60,-5],[20,-55,-20],[0,0,-1],[0,1,0]]
};
function buildArms(){
  handFlat=realHand(.06,.27);handEasy=realHand(.42,.27);const foreShape=foreGeo();
  for(const side of ['L','R']){const g=new THREE.Group(),inks=[],A={...SKIN,arms:true},skin=cel({},A),band=cel({color:'#f5832a'},{...CLOTH,arms:true}),stripe=cel({color:'#fffdf5'},{...CLOTH,arms:true}),add=(geo,mat,m,w=.42)=>{const a=new THREE.Mesh(geo,mat),b=new THREE.Mesh(geo,ink(w*.5));inks.push(b);for(const q of [a,b]){q.matrixAutoUpdate=false;g.add(q)}return[a,b]};
    const fore=add(foreShape,skin),handSkin=cel({vertexColors:true,side:THREE.DoubleSide},A),h=add(handEasy,handSkin,.3),cuff=(...p)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),48),w=add(cuff([.9,-.02],[1,.02],[1.06,.09],[1.07,.2],[1.05,.5],[1.03,.8],[1.02,.91],[.97,.98],[.86,1.02]),band),s=add(cuff([.97,0],[1.01,.12],[1.015,.5],[1.01,.88],[.97,1]),stripe,.0);
    if(side==='R')for(const m of [...w,...s])m.visible=false; // one wristband is enough
    armScene.add(g);ARMS[side]={g,inks,skin,handSkin,fore,h,w,s};armNow[side]=POSE.gone.map(v=>V(...v))}
}
const clasp={};
/* want: a named pose for each arm. real: where the joints truly are, as the camera sees them, when the ball is about to be played */
function drawArms(want,dt,speed,sway,aspect,real={}){
  const wide=clamp(aspect,.6,1.25)/.75,pass=want.L==='dig'&&want.R==='dig';
  for(const side of ['L','R']){const A=ARMS[side],e=side==='L'?-1:1,p=POSE[want[side]],now=armNow[side],r=real[side],k=1-Math.exp(-dt*(r&&r.speed||speed));
    p.forEach((v,i)=>{if(r&&r[i])_a.copy(r[i]);else _a.set(v[0]*e*(i<2&&want[side]!=='dig'?wide:1),v[1],v[2]);now[i].lerp(_a,k)});
    const el=now[0].clone(),wr=now[1].clone();if(!pass){el.y+=sway*e;wr.y+=sway*e*.8}const d=wr.clone().sub(el),l=d.length();d.normalize();
    const set=(pair,m)=>pair.forEach(q=>q.matrix.copy(m)),q=new THREE.Quaternion().setFromUnitVectors(UP,d);
    set(A.fore,_m.compose(el,q,pass?_s.set(4.3,l,3.5):_s.set(4.9,l,4.1)));set(A.w,_m.compose(el.clone().addScaledVector(d,l-6.6),q,_s.set(3.75,5.2,3.35)));set(A.s,_m.compose(el.clone().addScaledVector(d,l-4.7),q,_s.set(3.9,1.3,3.5)));
    const y=now[2].clone().normalize(),z=now[3].clone();z.sub(y.clone().multiplyScalar(z.dot(y))).normalize();const x=y.clone().cross(z);if(e>0)x.multiplyScalar(-1); // thumbs point inward on both hands
    _m.makeBasis(x,y,z).setPosition(wr);set(A.h,_m);A.h[0].geometry=A.h[1].geometry=/dig|block|set|swing/.test(want[side])?handFlat:handEasy}
  // for a pass the two hands are one
  if(!clasp.m){clasp.m=new THREE.Mesh(claspGeo(.36),ARMS.R.handSkin);clasp.o=new THREE.Mesh(clasp.m.geometry,ink(.15));for(const q of [clasp.m,clasp.o]){q.matrixAutoUpdate=false;armScene.add(q)}}
  const a=armNow.L[1],b=armNow.R[1],one=pass&&a.distanceTo(b)<9.5;clasp.m.visible=one;clasp.o.visible=one&&!cfg.light;clasp.m.material=ARMS.R.handSkin;for(const s of ['L','R'])for(const m of ARMS[s].h)m.visible=!one&&(!ARMS[s].inks.includes(m)||!cfg.light);
  if(one){const y=b.clone().sub(armNow.R[0]).normalize().add(a.clone().sub(armNow.L[0]).normalize()).normalize(),z=armNow.R[3].clone().add(armNow.L[3]);z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z),g=1.34;_m.makeBasis(x.multiplyScalar(g),y.multiplyScalar(g),z.multiplyScalar(g)).setPosition(a.clone().add(b).multiplyScalar(.5));clasp.m.matrix.copy(_m);clasp.o.matrix.copy(_m)}
}
/* The ball rests on the forearms, so for a moment it is drawn in front of them */
function ballInFront(){
  if(!ballInFront.on){ballInFront.on=true;scene.traverse(q=>{if(q.isLight)q.layers.enable(3)})}ballMesh.layers.enable(3);ballMesh.children[1].layers.enable(3);
  const bg=scene.background,auto=renderer.shadowMap.autoUpdate;scene.background=null;renderer.shadowMap.autoUpdate=false;camera.layers.set(3);renderer.clearDepth();renderer.render(scene,camera);camera.layers.set(0);scene.background=bg;renderer.shadowMap.autoUpdate=auto;
}
const armSkin=(h,sleeve)=>{for(const s of ['L','R']){ARMS[s].skin.color.set(sleeve||h);ARMS[s].handSkin.color.set(h)}};

/* ---------- Sparks and dust ---------- */
let bits,bitList=[];
function buildFx(){bits=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),new THREE.MeshBasicMaterial(),120);bits.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(360),3);bits.frustumCulled=false;bits.count=0;scene.add(bits)}
function burst(p,col,n,v=360,r=4){if(lineup())return;if(screen==='play'&&M.mode!=='target'){n=Math.ceil(n*.4);r*=.55}for(let i=0;i<n&&bitList.length<120;i++){const a=rnd(0,TAU),b=rnd(-.6,1);bitList.push({x:p.x,y:p.y||4,z:p.z,vx:Math.cos(a)*v*rnd(.3,1),vy:b*v,vz:Math.sin(a)*v*rnd(.3,1),l:rnd(.25,.6),r:rnd(.5,1)*r,c:col})}}
function drawBits(dt){bitList=bitList.filter(q=>(q.l-=dt)>0);bitList.forEach((q,i)=>{q.vy-=700*dt;q.x+=q.vx*dt;q.y=Math.max(2,q.y+q.vy*dt);q.z+=q.vz*dt;bits.setMatrixAt(i,_m.makeScale(q.r,q.r,q.r).setPosition(q.x,q.y,q.z));bits.setColorAt(i,hue(q.c))});bits.count=bitList.length;bits.instanceMatrix.needsUpdate=bits.instanceColor.needsUpdate=true}
