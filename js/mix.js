'use strict';
/* The look: sports-anime people with believable bodies, in a modern arena. Painted, expressive faces and shaped hair sit on the
   sculpted bodies; light falls in two soft-edged tones, with real lamps, real shadows and a thin coloured outline. */
const MIX_LIGHT=`
  vec3 mixLight(vec3 c,vec3 n,vec3 v,vec3 w,vec3 l,float kind,float ground){
    vec3 L=normalize(vec3(.34,.86,.38)*.95+v*.8),B=vec3(-.6211,.6612,-.4207);float d=dot(n,L),nv=clamp(dot(n,v),0.,1.),sun=ground>.5?sunOn(w,n):1.;
    bool skin=kind>.5&&kind<1.5,hair=kind>2.5&&kind<3.5;float at=skin?.02:hair?.30:.16,soft=skin?.10:hair?.06:.13,lit=smoothstep(at-soft,at+soft,d)*mix(.25,1.,sun),deep=smoothstep(at-.62,at-.42,d);
    vec3 shade=skin?vec3(.84,.63,.60):hair?vec3(.62,.58,.72):vec3(.70,.70,.82);vec3 o=c*mix(shade*mix(vec3(.84,.82,.88),vec3(1.),deep),vec3(1.),lit);
    o*=.93+.11*smoothstep(.1,1.,d);o+=c*vec3(.13,.07,.03)*max(-n.y,0.); // a soft fall-off, and warm light back from the floor
    float edge=smoothstep(.58,.72,1.-nv)*smoothstep(-.25,.35,dot(n,B));o+=(skin?vec3(.20,.15,.13):vec3(.13,.14,.17))*edge*(hair?.7:1.); // the lamps behind
    float h=dot(n,normalize(L+v));if(skin)o+=vec3(.055,.045,.04)*smoothstep(.93,.985,h)*lit;
    if(hair){float a=atan(l.z,l.x),s1=strand(a*22.+l.y*1.6),s2=strand(a*7.+3.),fine=1.-smoothstep(.25,.8,fwidth(l.x)*22.);o*=1.+fine*.22*(s1-.5);float band=1.-smoothstep(.02,.07+.10*s2,abs(l.y-.62-.07*s2));o+=(c*.55+.05)*band*lit*(.35+.45*s1);}
    return min(o,vec3(.955));}
`;
/* The head: fitted so the painted eyes sit where the body's own eyes would be */
function MOODS(o,mode,t){const [hit,work]=faceOf(o.look);if(o.mood)return o.mood;const m=(o.show?hit:o.cheer?(o.star&&o.joy<1.2?hit==='roar'?'roar':'shout':'joy'):o.sad?'sad':/^(swing|block|dive|reach|swing0)$/.test(mode)?hit:/load|runup|dig|set/.test(mode)||mode==='ready'&&o.low>.6?work:o.sign==='talk'&&Math.sin(t*9)>0?'joy':'calm');return m==='calm'||m==='joy'||m==='sad'?ownMood(o.look,m):/^(reach|dive)$/.test(mode)&&FOLK[o.look].wow?'wow':m}
function drawHead(H,o,st,mode,lag){
  const k=FOLK[o.look],K=H.K,z=10.5*K/7.25,[kx,ky,kz]=k.head||[1,1,1],ey=H.tip['eye.L'],hf=V(0,0,1).applyQuaternion(H.qh),hu=V(0,1,0).applyQuaternion(H.qh),hr=hf.clone().cross(hu),
    hd=H.ph.clone().addScaledVector(hu,(ey.y-H.rest[5].y)*K+z*.10).addScaledVector(hf,(ey.z-H.rest[5].z)*K-z*.72);
  const ft=(o.t||0)+(o.seed||0),mood=MOODS(o,mode,ft),jaw=st.jaw=(st.jaw||0)+((mood==='roar'?1:mood==='shout'?.65:0)-(st.jaw||0))*(1-Math.exp(-Math.min(.05,o.dt||.016)*22)),kl=ky*1.03*(1+.06*jaw);hd.addScaledVector(hu,-z*.03*jaw);o.headAt?.copy(hd); // a shout drops the jaw
  _m.makeBasis(hf.clone().multiplyScalar(z*kx),hu.clone().multiplyScalar(z*kl),hr.clone().multiplyScalar(z*kz*.95)).setPosition(hd);put('head',_m,k.skin);
  const f=faceOn[o.look],t=ft,dt=Math.min(.05,o.dt||.016),e=st.eyes||(st.eyes={x:0,y:0,wait:1+Math.random()*3});f.visible=true;f.geometry=faceSheets[f.userData.step=sizeStep(HU.px)];f.matrix.copy(_m);f.material=faceMat(o.look);
  // the eyes reach the ball before the head does; at rest they wander a little. Blinks come at uneven times
  const g=1-Math.exp(-dt*18),idle=o.calm?Math.sin(t*.9)*Math.sin(t*.37)*2.4:0;e.x+=(clamp(-(st.gy||0)*17+idle,-8,8)-e.x)*g;e.y+=(clamp(-(st.gp||0)*12,-4.5,4.5)-e.y)*g;f.material.userData.gaze.set(e.x,e.y);
  e.wait-=dt;if(e.wait<-.12)e.wait=1.5+Math.random()*3.5;f.material.map=facePic(o.look,e.wait<0&&/calm|grit|cool|firm|smile|beam|pout/.test(mood)?'blink':mood);
  if(k.extra)put(k.extra,k.extra==='headband'?_m2.copy(_m).scale(_s.set(.955,1,.945)):_m,k.extra==='glasses'?'#1d1d26':apart(o.trim,k.hair)>.35&&apart(o.trim,k.skin)>.3?o.trim:'#f4f1e8');if(k.style!=='tudung')for(const e of [-1,1]){_m2.copy(f.matrix);put('ear',_m2.multiply(earDrawn[e]),k.skin)}
  if(k.style==='tudung'){const vu=V(0,1,0).applyQuaternion(H.qv),vf=V(0,0,1).applyQuaternion(H.qv),at=hd.clone().addScaledVector(hu,-z).addScaledVector(vu,z);_m2.makeBasis(vf.clone().multiplyScalar(z*kx),vu.clone().multiplyScalar(z),vf.clone().cross(vu).multiplyScalar(z*.95)).setPosition(at);const e2=_m2.elements,lx=lag.dot(vf)/z*.9,ly=lag.dot(vu)/z*.5,lz=(lag.dot(hr)+(st.tail||0)*1.2)/z*.9;e2[3]=lx;e2[7]=ly;e2[11]=lz;put('wrap'+(k.veil||0),_m2,veilOf(o));put('inner',_m,underOf(o)===veilOf(o)?C(veilOf(o)).multiplyScalar(.55).getStyle():underOf(o))} // the cloth round the neck rests on the chest
  // hair swings from side to side with each step, and out behind when the head turns
  const tail=/lob|long|slick|pony|bob|braid|twin|half|side/.test(k.style),v0=Math.min(1,(o.v||0)/320),yawNow=Math.atan2(hf.z,hf.x),spin=st.yaw0==null?0:((yawNow-st.yaw0+Math.PI)%TAU+TAU)%TAU-Math.PI;st.yaw0=yawNow;const push=calm.matches?0:Math.sin((o.run||0))*v0*3.4-clamp(spin/dt,-9,9)*.55+(o.calm?Math.sin(t*1.3)*.25:0);
  st.tailV=((st.tailV||0)+((push-(st.tail||0))*120)*dt)*Math.exp(-5.5*dt);st.tail=clamp((st.tail||0)+st.tailV*dt,-7,7);
  const m=_m.elements,fly=tail?1.15:.75,bob2=tail&&!calm.matches?Math.abs(Math.cos(o.run||0))*v0*1.5:0;m[3]=(lag.dot(hf)-v0*1.6*(tail?1:0))/z*fly;m[7]=(lag.dot(hu)+bob2)/z*fly;m[11]=(lag.dot(hr)+st.tail)/z*fly;put('hair-'+k.style+(k.style==='tudung'?k.veil||0:''),_m,k.style==='tudung'?veilOf(o):k.hair);
  if(mode==='swing'&&o.y>20&&H.hand)Arc.add(st,H.hand[0],H.hand[1]);
}
/* The path of a spiking hand, drawn as one thin crescent that fades at once */
const Arc={who:null,pts:[],mesh:null,
  add(who,a,b){if(this.who!==who){this.who=who;this.pts=[]}this.pts.unshift({a:a.clone(),b:b.clone(),t:0});this.pts.length=Math.min(this.pts.length,16)},
  draw(dt){const N=16;if(!this.mesh){const g=new THREE.BufferGeometry(),I=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*6),3));for(let i=0;i<N-1;i++)I.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2);g.setIndex(I);this.mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}));this.mesh.frustumCulled=false;this.mesh.renderOrder=3;scene.add(this.mesh)}
    for(const q of this.pts)q.t+=dt;this.pts=this.pts.filter(q=>q.t<.17);const P=this.pts,n=P.length;this.mesh.visible=n>2&&!calm.matches;if(!this.mesh.visible)return;const p=this.mesh.geometry.attributes.position,c=this.mesh.geometry.attributes.color;
    for(let i=0;i<N;i++){const q=P[Math.min(i,n-1)],u=Math.min(1,i/(n-1)),f=(1-u)*(1-q.t/.17)*.55;_a.copy(q.b).lerp(q.a,1-u);p.setXYZ(i*2,_a.x,_a.y,_a.z);p.setXYZ(i*2+1,q.b.x,q.b.y,q.b.z);c.setXYZ(i*2,f*.25,f*.22,f*.18);c.setXYZ(i*2+1,f,f*.95,f*.82)}p.needsUpdate=c.needsUpdate=true}};
/* The outline of the body: the same body, a hair's breadth larger, seen from inside, in a darker tone of whatever it goes round */
function lineMat(H){const u=H.mat.uniforms;return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uBones:u.uBones,uRow:u.uRow,uHem:u.uHem,uBlow,uEye:eyeAt,uNeck:u.uNeck,uSkin:u.uSkin,uKit:u.uKit,uShorts:u.uShorts,uHemAt:u.uHemAt,uLeg:u.uLeg},
  vertexShader:BONES+`uniform vec3 uEye;varying vec4 vD;varying vec2 vU;varying vec3 vL;void main(){vec3 p,n,l;pose(p,n,l);p+=n*(.16+distance(p,uEye)*.00042);vD=dat;vU=uv;vL=position;vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;float k=floor(dat.x*255./16.+.5);float b=-1.1+(k>5.5&&k<6.5?4.5*smoothstep(.55,.1,uv.y):0.);e.z+=b;vec4 g=projectionMatrix*e;gl_Position.z=g.z/g.w*gl_Position.w;}`,
  fragmentShader:`varying vec4 vD;varying vec2 vU;varying vec3 vL;uniform vec3 uNeck,uSkin,uKit,uShorts;uniform float uHemAt;void main(){float k=floor(vD.x*255./16.+.5);vec3 c=uSkin*vec3(.42,.27,.26);if(k<1.5||k>10.5){if(vL.y>uNeck.x+(vL.z-uNeck.y)*uNeck.z)discard;}else if(k<5.5)discard;else if(k<6.5){if(vU.y<uHemAt)discard;c=uKit*.34;}else if(k<7.5)c=uKit*.34;else if(k<8.5)c=uShorts*.34;else c=vec3(.10,.09,.12);gl_FragColor=vec4(c+vec3(.03,.02,.04),1.);}`})}
