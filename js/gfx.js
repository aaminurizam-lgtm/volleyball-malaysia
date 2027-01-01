'use strict';
/* Second half of the realistic look: hands, fitted kit, shoes, the crowd, LED boards, courtside furniture and the camera glow. */

/* ---------- Hands, modelled as one soft solid and then skinned with triangles ---------- */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
function rod(p,a,b,ra,rb){const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2],t=clamp((px*x+py*y+pz*z)/(x*x+y*y+z*z),0,1);return Math.hypot(px-x*t,py-y*t,pz-z*t)-ra-(rb-ra)*t}
function handSolid(curl){ // palm toward +z, fingers up, thumb toward +x
  const F=[[2.62,6.7,.13,3.75,1.0],[.92,7.05,.03,4.15,1.03],[-.8,6.85,-.06,3.85,.98],[-2.42,6.2,-.17,2.95,.86]].map(([x,y,lean,len,r],i)=>{const pts=[[x,y,0]],bend=[.10+curl*.45,.22+curl*.95,.34+curl*1.35],L=[len*.98,len*.66,len*.52];bend.forEach((b,k)=>{const q=pts[k],c=Math.cos(b),s=Math.sin(b);pts.push([q[0]+lean*L[k]*c,q[1]+L[k]*c,q[2]+L[k]*s])});return{pts,r}});
  const T=[[2.2,1.4,.7],[3.45,3.7,1.15],[4.75,5.8,1.55+curl*.8],[5.25,7.75,1.95+curl*1.6]];
  const sd=p=>{
    const q=[Math.abs(p[0]+.05)-(2.55+p[1]*.07),Math.abs(p[1]-3.6)-2.7,Math.abs(p[2]*1.05)-.35];let d=Math.hypot(Math.max(q[0],0),Math.max(q[1],0),Math.max(q[2],0))+Math.min(Math.max(q[0],q[1],q[2]),0)-1.0;
    d=smin(d,rod([p[0],p[1],p[2]*1.32],[0,-3,0],[0,1.6,0],2.35,2.5),1.6);d=smin(d,rod(p,T[0],T[1],1.35,1.15),1.3);d=smin(d,rod(p,[-2.35,1.2,.55],[-2.5,4,.45],1.05,.95),1.2);
    let f=9;for(const {pts,r} of F){let g=rod(p,pts[0],pts[1],r*1.04,r*.95);g=smin(g,rod(p,pts[1],pts[2],r*.97,r*.88),.28);g=smin(g,rod(p,pts[2],pts[3],r*.88,r*.72),.25);g=smin(g,rod(p,[pts[0][0],pts[0][1]-.2,-.3],[pts[0][0],pts[0][1]+.1,-.35],r*.9,r*.9),.5);f=smin(f,g,.16);
      d=smin(d,rod(p,[pts[0][0]*.4,1.6,-1.12],[pts[0][0],pts[0][1]-.4,-.98],.16,.26),.42)}
    d=smin(d,f,.85);return smin(d,smin(rod(p,T[1],T[2],1.12,.98),rod(p,T[2],T[3],.98,.74),.3),.6)};
  return{sd,F,T};
}
function solidMesh(sd,lo,hi,h){ // surface nets: one point per cell the skin passes through
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[X,Y,Z]=n,S=new Float32Array(X*Y*Z),id=(x,y,z)=>x+X*(y+Y*z);
  for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++)S[id(x,y,z)]=sd([lo[0]+x*h,lo[1]+y*h,lo[2]+z*h]);
  const cell=new Int32Array(X*Y*Z).fill(-1),P=[],N=[],I=[];
  for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){let sx=0,sy=0,sz=0,c=0;const v=(a,b,d)=>S[id(x+a,y+b,z+d)];
    for(let e=0;e<12;e++){const ax=e>>2,u=e&1,w=e>>1&1,p=ax===0?[0,u,w]:ax===1?[u,0,w]:[u,w,0],q=p.slice();q[ax]=1;const a=v(...p),b=v(...q);if(a<0!==b<0){const t=a/(a-b);sx+=p[0]+(q[0]-p[0])*t;sy+=p[1]+(q[1]-p[1])*t;sz+=p[2]+(q[2]-p[2])*t;c++}}
    if(c){cell[id(x,y,z)]=P.length/3;const p=[lo[0]+(x+sx/c)*h,lo[1]+(y+sy/c)*h,lo[2]+(z+sz/c)*h],e=.06,g=[0,1,2].map(i=>{const a=p.slice(),b=p.slice();a[i]+=e;b[i]-=e;return sd(a)-sd(b)}),l=Math.hypot(...g)||1;P.push(...p);N.push(g[0]/l,g[1]/l,g[2]/l)}}
  const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){const s=S[id(x,y,z)]<0;
    if(s!==S[id(x+1,y,z)]<0)quad(cell[id(x,y-1,z-1)],cell[id(x,y,z-1)],cell[id(x,y,z)],cell[id(x,y-1,z)],s);
    if(s!==S[id(x,y+1,z)]<0)quad(cell[id(x-1,y,z-1)],cell[id(x-1,y,z)],cell[id(x,y,z)],cell[id(x,y,z-1)],s);
    if(s!==S[id(x,y,z+1)]<0)quad(cell[id(x-1,y-1,z)],cell[id(x,y-1,z)],cell[id(x,y,z)],cell[id(x-1,y,z)],s)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g;
}
function realHand(curl,h){
  const {sd,F,T}=handSolid(curl),g=solidMesh(sd,[-4.6,-2.6,-2.4],[6.8,16,9*Math.min(1,curl+.45)],h),p=g.attributes.position,K=[],near=(v,q)=>Math.hypot(v[0]-q[0],v[1]-q[1],v[2]-q[2]);
  for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)];let red=0,dark=0;for(const {pts} of F){red+=.55*hill(near(v,pts[3]),1.3)+.4*hill(near(v,pts[0]),1.2);for(const k of [1,2]){red+=.3*hill(near(v,pts[k]),1);dark+=.3*hill(v[1]-pts[k][1],.13)*hill(near(v,pts[k]),1.25)}}red+=.5*hill(near(v,T[3]),1.2)+(v[2]>.6?.22:0);
    for(const x of [1.8,.08,-1.62])dark+=.35*hill(v[0]-x,.16)*(v[1]>6.6&&v[1]<9.5?1:0);red=Math.min(1,red);dark=Math.min(.5,dark);K.push((1.02+(v[2]>.6?.05:0))*(1-dark*.55),(1-.13*red)*(1-dark*.8),(1-.15*red)*(1-dark*.85))}
  g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));if(h>.5)return g.toNonIndexed();
  const parts=[g.toNonIndexed()];for(const [a,b,r] of [...F.map(f=>[f.pts[2],f.pts[3],f.r]),[T[2],T[3],1.02]]){ // nails
    const y=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),z=V(0,0,-1);if(b===T[3])z.set(.72,0,-.55);z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z),m=new THREE.Matrix4().makeBasis(x.multiplyScalar(r*.56),y.clone().multiplyScalar(r*.72),z.clone().multiplyScalar(r*.24)).setPosition(b[0]+y.x*.12+z.x*r*.58,b[1]+y.y*.12+z.y*r*.58,b[2]+y.z*.12+z.z*r*.58);
    const n=new THREE.SphereGeometry(1,14,10).toNonIndexed().applyMatrix4(m);n.setAttribute('color',new THREE.Float32BufferAttribute(Array(n.attributes.position.count).fill([1.16,1.02,1.0]).flat(),3));parts.push(n)}
  const out=new THREE.BufferGeometry();for(const k of ['position','normal','color']){const a=[];for(const q of parts)for(const v of q.attributes[k].array)a.push(v);out.setAttribute(k,new THREE.Float32BufferAttribute(a,3))}return out;
}
function claspGeo(h){ // two hands joined for a pass: one fist wrapped in the other, thumbs side by side on top. Arms come in from below, +y points away, +z is up
  const box=(p,c,b,r)=>{const q=[0,1,2].map(i=>Math.abs(p[i]-c[i])-b[i]+r);return Math.hypot(...q.map(v=>Math.max(v,0)))+Math.min(Math.max(...q),0)-r},line=(p,L,r)=>{let d=9;for(let i=0;i<L.length-1;i++)d=smin(d,rod(p,L[i],L[i+1],r[i],r[i+1]),.25);return d};
  const thumbs=[-1,1].map(e=>[[2.7*e,.6,1.1],[1.75*e,3.6,2.5],[1.12*e,6.5,2.75],[1.02*e,9.1,1.95]]),wrap=[0,1,2,3].map(i=>{const z=.75-i*1.62,o=-.25*i;return[[-3.9,3.6,z],[-3.5,7.2+o,z],[-1.2,9+o,z],[1.7,8.5+o,z+.12],[3.5,6.2+o,z+.2]]});
  const sd=p=>{let d=box(p,[.1,4.2,-1.9],[3.3,3.9,3],2);for(const e of [-1,1]){d=smin(d,rod([p[0],p[1],p[2]*.92],[2.95*e,-3,-.2],[2.6*e,2.4,-.7],2.4,2.75),1.5)}
    for(const L of wrap)d=smin(d,line(p,L,[1,1,.98,.95,.8]),.22);for(let i=0;i<4;i++)d=smin(d,rod(p,[3.15,3,.3-i*1.55],[3.3,6.1-.2*i,.2-i*1.55],1.15,1.05),.3);for(const L of thumbs)d=smin(d,line(p,L,[1.45,1.25,1.08,.82]),.28);return d};
  const g=solidMesh(sd,[-6.6,-3.4,-7.4],[6.6,11.6,5],h),q=g.attributes.position,K=[];
  for(let i=0;i<q.count;i++){const p=[q.getX(i),q.getY(i),q.getZ(i)];let red=.12,dark=0;for(const L of thumbs){red+=.5*hill(Math.hypot(p[0]-L[3][0],p[1]-L[3][1],p[2]-L[3][2]),1.5);dark+=.3*hill(p[1]-L[2][1],.16)*hill(Math.hypot(p[0]-L[2][0],p[2]-L[2][2]),1.3)}dark+=.45*hill(p[0],.2)*(p[2]>1?1:0);for(const L of wrap)red+=.4*hill(Math.hypot(p[0]-L[4][0],p[1]-L[4][1],p[2]-L[4][2]),1.3);for(let i=0;i<3;i++)dark+=.4*hill(p[2]+.06+i*1.62,.2)*(p[1]>5.5?1:0);red=Math.min(1,red);dark=Math.min(.55,dark);K.push(1.02*(1-dark*.55),(1-.13*red)*(1-dark*.8),(1-.15*red)*(1-dark*.85))}
  g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));const parts=[g.toNonIndexed()];if(h>.5)return parts[0];
  for(const e of [-1,1]){const n=new THREE.SphereGeometry(1,14,10).toNonIndexed().applyMatrix4(new THREE.Matrix4().makeRotationX(-.3).scale(V(.6,.85,.22)).setPosition(1.02*e,8.75,2.72));n.setAttribute('color',new THREE.Float32BufferAttribute(Array(n.attributes.position.count).fill([1.16,1.02,1.0]).flat(),3));parts.push(n)}
  const out=new THREE.BufferGeometry();for(const k of ['position','normal','color']){const a=[];for(const q of parts)for(const v of q.attributes[k].array)a.push(v);out.setAttribute(k,new THREE.Float32BufferAttribute(a,3))}return out;
}
function foreGeo(){ // forearm from elbow (0) to wrist (1): long muscle on the thumb side, two bones and tendons at the wrist
  const R=[[-.05,.86],[.06,.98],[.2,1.08],[.38,1.02],[.58,.86],[.78,.7],[.92,.625],[1.02,.63]];
  return outward(patch((u,v)=>{const a=u*TAU,t=v*1.07-.05,r=mix(R,t)[0],c=Math.cos(a),s=Math.sin(a),flat=lerp(1,.8,clamp((t-.45)/.5,0,1)),k=r*(1+.10*hill(t-.22,.2)*Math.max(0,c)+.05*hill(t-.3,.2)*Math.max(0,-c)+.035*hill(t-.86,.2)*(Math.exp(-Math.pow(a-Math.PI,2)*9)+Math.exp(-Math.pow(a-1.2,2)*22)+Math.exp(-Math.pow(a-1.9,2)*22)));return V(c*k,t,s*k*flat)},40,34),0,.5)}

/* ---------- Spectators: sixteen painted people and seats, shared out over the stands ---------- */
const uCheer={value:0},uTime={value:0};
function crowdSheet(){const t=new THREE.Texture(),e=new Image();t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;e.onload=()=>{t.image=e;t.needsUpdate=true};e.src=CROWD_PIC;return t}
function crowdMat(map){
  const m=new THREE.MeshBasicMaterial({map,alphaTest:.5});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uCheer,uTime,uDay});
    s.vertexShader='attribute float cell;varying float vHigh;uniform float uCheer,uTime;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      {float h0=fract(sin(instanceMatrix[3].x*.917+instanceMatrix[3].z*1.13)*291.7),on=step(h0*.85+.08,uCheer+.16*step(.5,sin(uTime*.37+h0*50.)));vUv=vec2((mod(cell,8.)+.01+uv.x*.98)/8.,1.-(floor(cell/8.)+2.*on+.995-uv.y*.972)*.25);}`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vHigh=instanceMatrix[3].y;{transformed.y=transformed.y*2.35+24.;transformed.x*=1.76;float h=fract(sin(instanceMatrix[3].x*.731+instanceMatrix[3].z*1.37)*437.5);if(cell<14.){transformed.x+=sin(uTime*(.5+h)+h*40.)*.9*step(0.,position.y);transformed.y+=uCheer*max(0.,sin(uTime*(7.+h*3.)+h*30.))*(5.+9.*h);}}`);
    s.fragmentShader='varying float vHigh;uniform float uDay;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec4 tx=mapTexelToLinear(texture2D(map,vUv,.5));diffuseColor*=vec4(1.);float al=tx.a;`).replace('#include <color_fragment>',`
      {float mx=max(tx.r,max(tx.g,tx.b)),grey=(1.-smoothstep(.11,.19,(mx-min(tx.r,min(tx.g,tx.b)))/(mx+.001)))*smoothstep(.05,.14,mx);vec3 dye=mix(vec3(dot(vColor,vec3(.3,.59,.11))),vColor,.78)*.86;float hi=mix(clamp(.92-vHigh/800.,.26,.74),1.,uDay);diffuseColor=vec4(pow(tx.rgb*mix(vec3(1.),dye,grey),vec3(1.12))*hi*vec3(.92,.95,1.02),al);}`)};m.customProgramCacheKey=()=>'crowd';return m;
}

/* ---------- LED boards round the court and along the upper tier ---------- */
let ledCanvas,leds=[];
function ledTexture(rep){const t=new THREE.CanvasTexture(ledCanvas);t.wrapS=THREE.RepeatWrapping;t.repeat.x=rep;t.anisotropy=8;return t}
function paintLeds(home,foe){
  const c=ledCanvas.getContext('2d'),w=ledCanvas.width,h=ledCanvas.height,words=[home.name,'Bola Tampar',foe.name,'Satu Semangat',home.name,'Volleyball Malaysia',foe.name,'Demi Kemenangan'];c.setTransform(1,0,0,1,0,0);c.fillStyle='#070a12';c.fillRect(0,0,w,h);const W=w/8;
  words.forEach((t,i)=>{const team=i%4===0?home:i%4===2?foe:null,x=i*W,a=team?(pale(team.kit)?C(team.kit).multiplyScalar(.9):C(team.kit)):C('#0b1c46'),b=team?C(apart(team.kit,team.trim)>.5?team.kit:team.trim).multiplyScalar(.55):C('#050a1c'),g=c.createLinearGradient(x,0,x+W,h);g.addColorStop(0,a.getStyle());g.addColorStop(1,b.getStyle());c.fillStyle=g;c.fillRect(x,0,W,h);
    c.save();c.beginPath();c.rect(x,0,W,h);c.clip();c.globalAlpha=.2;c.fillStyle=team?team.trim:'#3f7bff';for(let k=0;k<4;k++){c.beginPath();const q=x+W*.72+k*30;c.moveTo(q,h);c.lineTo(q+46,0);c.lineTo(q+60,0);c.lineTo(q+14,h);c.fill()}c.restore();
    c.fillStyle=team?inkOn(team.kit):'#ffffff';c.font='italic 700 '+h*.62+'px "Barlow Condensed","Arial Narrow",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t.toUpperCase(),x+W/2,h*.53,W*.86)});
  c.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1);for(const m of leds)m.material.map.needsUpdate=true;
}
function buildHall(BX,BZ){
  const G=new THREE.Group();ledCanvas=document.createElement('canvas');ledCanvas.width=4096;ledCanvas.height=128;
  const led=(w,h,x,y,z,ry,rep)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:ledTexture(rep),color:new THREE.Color(.94,.94,.96)}));m.position.set(x,y,z);m.rotation.y=ry;G.add(m);leds.push(m);return m};
  led(BX*2,74,0,40,-BZ+4,0,.62);led(BX*2,74,0,40,BZ-4,Math.PI,.62);led(BZ*2,74,BX-4,40,0,-Math.PI/2,.44);led(BZ*2,74,-BX+4,40,0,Math.PI/2,.44);
  const y=74+8*33+22,a=BX+320,b=BZ+320;led(a*2,30,0,y,-b,0,1.9);led(a*2,30,0,y,b,Math.PI,1.9);led(b*2,30,a,y,0,-Math.PI/2,1.5);led(b*2,30,-a,y,0,Math.PI/2,1.5);
  const P=[],box=(w,h,d,x,y,z,col,ry=0)=>P.push([new THREE.BoxGeometry(w,h,d),at(x,y,z,1,1,1,0,ry,0),col]),pole=(x,y,z,r,l,col,rx=0,rz=0)=>P.push([new THREE.CylinderGeometry(r,r,l,8),at(x,y,z,1,1,1,rx,0,rz),col]);
  for(const w of [[BX*2+8,5,8,0,-BZ],[BX*2+8,5,8,0,BZ]])box(w[0],5,w[2],w[3],79,w[4],'#15181e');for(const e of [-1,1])box(8,5,BZ*2,e*BX,79,0,'#15181e');
  // scorer's table, team benches, ball carts, television cameras
  const tz=BZ-92;box(300,5,50,0,62,tz,'#2a3140');box(296,58,4,0,31,tz-23,'#12306e');for(const x of [-110,-40,40,110]){box(30,20,2,x,75,tz-4,'#0c0e12');box(26,42,24,x,21,tz+44,'#1e2430')}
  for(const e of [-1,1]){for(let i=0;i<7;i++){const x=e*(260+i*46);box(38,4,36,x,37,tz+10,'#1f4fa8');box(38,40,4,x,60,tz+30,'#1f4fa8');box(4,36,4,x-15,18,tz-4,'#8a9099');box(4,36,4,x+15,18,tz-4,'#8a9099')}
    box(26,30,20,e*610,15,tz+4,'#b8372e');box(26,8,20,e*610,34,tz+4,'#e9e6df');
    const cx=e*700,cz=-(BZ-110);for(const q of [-1,1])for(const p of [-1,1])pole(cx+q*22,30,cz+p*22,1.3,60,'#6d747d');for(let i=0;i<9;i++)P.push([new THREE.SphereGeometry(13,12,9),at(cx+(i%3-1)*22,58+(i%2)*9,cz+((i/3|0)-1)*20),i%2?'#e8b82a':'#2a4cb4']);
    const vx=e*(BX-90),vz=-(BZ-140);for(let k=0;k<3;k++){const q=k/3*TAU;P.push([new THREE.CylinderGeometry(1.6,1.6,118,6),aim(V(vx,112,vz),V(Math.cos(q)*.42,-1,Math.sin(q)*.42),1,1),'#1b1e23'])}box(44,24,22,vx,126,vz,'#17191d',e*-.3);pole(vx-e*30,126,vz+4,8,22,'#0d0f12',0,Math.PI/2)}
  const m=new THREE.Mesh(merge(P),cel({vertexColors:true},{...CLOTH,kind:0}));G.add(m);G.traverse(o=>o.layers.enable(1));scene.add(G);return G;
}

/* ---------- The camera: bright lamps glow, corners fall off ---------- */
let shot,glowA,glowB,quadScene,quadCam,quad,glowM={};
function buildGlow(){
  quadScene=new THREE.Scene();quadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;quadScene.add(quad);const o={depthTest:false,depthWrite:false},vs='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(u,fs,x={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 q;uniform sampler2D t;uniform vec2 d;'+fs,...o,...x});
  glowM.pick=mk({e:{value:.955},t:{value:null},d:{value:new THREE.Vector2()}},'void main(){vec3 c=(texture2D(t,q+d*vec2(-1.,-1.)).rgb+texture2D(t,q+d*vec2(1.,-1.)).rgb+texture2D(t,q+d*vec2(-1.,1.)).rgb+texture2D(t,q+d).rgb)*.25;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(e,1.,m),1.);}'.replace('void main','uniform float e;void main'));
  glowM.blur=mk({t:{value:null},d:{value:new THREE.Vector2()}},'void main(){vec3 c=texture2D(t,q).rgb*.2;c+=(texture2D(t,q+d*1.4).rgb+texture2D(t,q-d*1.4).rgb)*.165;c+=(texture2D(t,q+d*3.3).rgb+texture2D(t,q-d*3.3).rgb)*.12;c+=(texture2D(t,q+d*5.6).rgb+texture2D(t,q-d*5.6).rgb)*.075;c+=(texture2D(t,q+d*8.4).rgb+texture2D(t,q-d*8.4).rgb)*.04;gl_FragColor=vec4(c,1.);}');
  glowM.mix=mk({t:{value:null},d:{value:new THREE.Vector2()}},'void main(){vec2 p=q-.5;float v=smoothstep(.36,.86,length(p*vec2(1.,1.05)));float z=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;gl_FragColor=vec4(texture2D(t,q).rgb*.62+vec3(.012,.014,.018)+z*.007,v*.42);}',{transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
  glowA=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});glowB=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});
}
const _o=new THREE.Vector2(),_sz=new THREE.Vector2();
let glowOn=true;
function cameraGlow(){
  if(!shine||!glowOn)return;renderer.getDrawingBufferSize(_sz);const w=_sz.x,h=_sz.y;
  if(!shot||shot.image.width!==w||shot.image.height!==h){if(shot)shot.dispose();shot=new THREE.DataTexture(null,w,h,THREE.RGBFormat);shot.minFilter=shot.magFilter=THREE.LinearFilter;shot.generateMipmaps=false;shot.needsUpdate=true;glowA.setSize(Math.max(2,w>>2),Math.max(2,h>>2));glowB.setSize(Math.max(2,w>>2),Math.max(2,h>>2))}
  renderer.copyFramebufferToTexture(_o,shot);const run=(m,t,x,y,to)=>{m.uniforms.t.value=t;m.uniforms.d.value.set(x,y);quad.material=m;renderer.setRenderTarget(to);renderer.render(quadScene,quadCam)},gw=glowA.width,gh=glowA.height;
  run(glowM.pick,shot,1/w,1/h,glowA);run(glowM.blur,glowA.texture,1/gw,0,glowB);run(glowM.blur,glowB.texture,0,1/gh,glowA);run(glowM.blur,glowA.texture,2.6/gw,0,glowB);run(glowM.blur,glowB.texture,0,2.6/gh,glowA);run(glowM.mix,glowA.texture,0,0,null);
}
