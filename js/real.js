'use strict';
/* The arena's lamps, soft shadows and lacquered floor, and a few helpers for building shapes. */
const SUN=[.34,.86,.38]; // the main bank of lamps; shadows fall away from it
const uSun={value:null},uSunAt={value:new THREE.Matrix4()},uCast={value:0};
const LAMPS=`
  uniform sampler2D uSun;uniform mat4 uSunAt;uniform float uCast;
  vec3 lin(vec3 c){return c*c*(c*.3053+.6822)+c*.0125;}
  vec3 screenOf(vec3 c){vec3 h=1.-exp(-c*1.16);c=mix(c,h,smoothstep(.3,1.1,max(c.r,max(c.g,c.b))));c=pow(clamp(c,0.,1.),vec3(.4545));return mix(c,c*c*(3.-2.*c),.22);}
  float hash1(float n){return fract(sin(n*127.1)*43758.55);}
  float strand(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash1(i),hash1(i+1.),f);}
  float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float noise3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  vec4 dnoise(vec3 x){vec3 i=floor(x),f=fract(x),u=f*f*(3.-2.*f),d=6.*f*(1.-f);float a=h3(i),b=h3(i+vec3(1,0,0)),c=h3(i+vec3(0,1,0)),e=h3(i+vec3(1,1,0)),g=h3(i+vec3(0,0,1)),h=h3(i+vec3(1,0,1)),j=h3(i+vec3(0,1,1)),k=h3(i+vec3(1,1,1));
    float k1=b-a,k2=c-a,k3=g-a,k4=a-b-c+e,k5=a-c-g+j,k6=a-b-g+h,k7=-a+b+c-e+g-h-j+k;return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,d*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}
  vec4 ridge(vec3 q){vec4 n=dnoise(q);float s=2.*n.x-1.,a=1.-s*s;return vec4(a*a*a,-12.*a*a*s*n.yzw);}
  float sunDepth(vec2 q){return dot(texture2D(uSun,q).rgb,vec3(1.,1./255.,1./65025.));}
  float sunOn(vec3 w,vec3 n){if(uCast<.5)return 1.;if(dot(n,vec3(0.3401,0.8602,0.3801))<-.6)return 0.;vec3 q=(uSunAt*vec4(w+n*2.4,1.)).xyz;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99)return 1.;q.z-=.0016;vec2 S=vec2(2048.,1280.),u=q.xy*S-.5,f=fract(u),c=(floor(u)+.5)/S;float s=step(q.z,sunDepth(c-1./S))+step(q.z,sunDepth(c+2./S))+step(q.z,sunDepth(c+vec2(2.,-1.)/S))+step(q.z,sunDepth(c+vec2(-1.,2.)/S))+step(q.z,sunDepth(c));if(s<.5)return 0.;if(s>4.5)return 1.;s=0.; // at an edge: the nine neighbours, weighted so the edge slides instead of stepping
    for(int j=-1;j<3;j++)for(int i=-1;i<3;i++){vec2 k=vec2(i<0?1.-f.x:i>1?f.x:1.,j<0?1.-f.y:j>1?f.y:1.);s+=k.x*k.y*step(q.z,sunDepth(c+vec2(float(i),float(j))/S));}return s/9.;}
  vec3 bumped(vec3 n,vec3 w,vec3 p,vec3 s){vec3 a=dFdx(w),b=dFdy(w),r=cross(b,n),t=cross(n,a);float d=dot(a,r);vec3 g=sign(d)*(dot(s,dFdx(p))*r+dot(s,dFdy(p))*t);float m=abs(d),k=length(g);if(m<1e-12)return n;g*=min(1.,.75*m/max(k,1e-12));return normalize(m*n-g);}
  vec3 ballLight(vec3 base,vec3 n,vec3 v,vec3 w){
    vec3 c=lin(base),L1=normalize(vec3(${SUN.join()})),L2=normalize(vec3(-.62,.66,-.42)),L3=normalize(vec3(-.35,.55,.75));float nv=clamp(dot(n,v),0.,1.),edge=pow(1.-nv,4.),sun=sunOn(w,n);
    vec3 a=clamp((vec3(dot(n,L1))+.06)/1.06,0.,1.)*mix(vec3(.05),vec3(1.),sun),b=clamp((vec3(dot(n,L2))+.06)/1.06,0.,1.),d=clamp((vec3(dot(n,L3))+.06)/1.06,0.,1.);
    vec3 light=mix(vec3(.25,.175,.12),vec3(.33,.36,.42),n.y*.5+.5)*mix(.8,1.,sun)+a*vec3(1.12,1.06,.96)+b*vec3(.36,.40,.47)+d*vec3(.24,.23,.22);
    float s1=max(dot(n,normalize(L1+v)),0.)*(.25+.75*sun),s2=max(dot(n,normalize(L2+v)),0.),s3=max(dot(n,normalize(L3+v)),0.);
    return screenOf(c*light*(.74+.26*smoothstep(0.,60.,w.y))+vec3(.18*pow(s1,26.)+.07*pow(s2,20.)+.05*pow(s3,20.)+edge*.10)*1.6);
  }
`;

const curve=(T,y)=>{let i=0;while(i<T.length-2&&T[i+1][0]<y)i++;const p=T[Math.max(0,i-1)],a=T[i],b=T[i+1],q=T[Math.min(T.length-1,i+2)],u=clamp((y-a[0])/(b[0]-a[0]),0,1),h=b[0]-a[0];return a.slice(1).map((v,n)=>{const m0=(b[n+1]-p[n+1])/((b[0]-p[0])||1)*h,m1=(q[n+1]-v)/((q[0]-a[0])||1)*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*v+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[n+1]+(u3-u2)*m1})};
const hill=(d,s)=>Math.exp(-d*d/(s*s));
const LINE=[[0,.565],[.3,.585],[.56,.615],[.8,.52],[1.02,.34],[1.22,.02],[1.36,-.13],[1.46,.02],[1.55,.2],[1.78,.17],[1.95,-.1],[2.35,-.36],[2.8,-.46],[3.15,-.48]];
const hairline=a=>curve(LINE,Math.min(3.15,a))[0];
function outward(g,cx=-.05,cy=.15){const p=g.attributes.position,n=g.attributes.normal;let s=0;for(let i=0;i<p.count;i+=3)s+=(p.getX(i)-cx)*n.getX(i)+(p.getY(i)-cy)*n.getY(i)+p.getZ(i)*n.getZ(i);if(s<0){g.setIndex([...g.index.array].reverse());g.computeVertexNormals()}return g}
/* ---------- Shadows and the mirror in the floor ---------- */
let handFlat,handEasy,sunRT,mirrorRT,sunCam,mirrorCam,floorMesh,lamps,hall,shine=false;
const uMirror={value:null},uMirrorAt={value:new THREE.Matrix4()},uGloss={value:0},sunWires=u=>Object.assign(u,{uSun,uSunAt,uCast});
const PACK='vec3 e=fract(gl_FragCoord.z*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);gl_FragColor=vec4(e,1.);';
function cast2(mode){ // how the lamps see the scene: only distance matters
  const m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,fog:false});
  m.onBeforeCompile=s=>{s.uniforms.uBlow=uBlow;s.vertexShader=placed(s.vertexShader,mode).replace('#include <begin_vertex>','#include <begin_vertex>\n'+PLACE[mode]);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>',PACK)};
  m.customProgramCacheKey=()=>'cast'+mode;return m;
}
function buildMirror(){
  sunRT=new THREE.WebGLRenderTarget(2048,1280,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});mirrorRT=new THREE.WebGLRenderTarget(4,4);uSun.value=sunRT.texture;uMirror.value=mirrorRT.texture;
  sunCam=new THREE.OrthographicCamera(-900,900,562,-562,100,1900);sunCam.position.set(...SUN).multiplyScalar(1000);sunCam.up.set(0,0,-1);sunCam.lookAt(0,0,0);sunCam.layers.set(2);sunCam.updateMatrixWorld();sunCam.matrixWorldInverse.copy(sunCam.matrixWorld).invert();
  uSunAt.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(sunCam.projectionMatrix).multiply(sunCam.matrixWorldInverse);mirrorCam=new THREE.PerspectiveCamera();mirrorCam.layers.set(1);
}
const _c0=new THREE.Color();let turn2=0,saver=false,mirrorOn=true;
function floorPictures(){ // drawn before the main picture
  if(!shine)return;const both=snap||!turn2;turn2++;const sun=both||!saver||turn2&1; // the saver draws the shadows in one picture and the reflection in the next
  if(!sun&&!mirrorOn)return;renderer.getClearColor(_c0);const a=renderer.getClearAlpha(),fog=scene.fog;
  if(sun){renderer.setClearColor('#ffffff',1);renderer.setRenderTarget(sunRT);renderer.clear();renderer.render(scene,sunCam)}
  if(mirrorOn&&place!=='out'&&(both||!(turn2&1))&&floorMesh.visible){renderer.setClearColor('#000000',0);
  camera.updateMatrixWorld();const p=camera.position;mirrorCam.position.set(p.x,-p.y,p.z);look.set(0,0,-1).applyQuaternion(camera.quaternion);const ly=p.y+look.y;look.add(p);look.y=-ly;mirrorCam.up.set(0,-1,0);mirrorCam.lookAt(look);
  mirrorCam.projectionMatrix.copy(camera.projectionMatrix);mirrorCam.projectionMatrix.elements[8]*=-1;mirrorCam.projectionMatrixInverse.copy(mirrorCam.projectionMatrix).invert();mirrorCam.updateMatrixWorld();mirrorCam.matrixWorldInverse.copy(mirrorCam.matrixWorld).invert();
  uMirrorAt.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
  scene.fog=null;renderer.setRenderTarget(mirrorRT);renderer.clear();mirrorModels(true);renderer.render(scene,mirrorCam);mirrorModels(false);scene.fog=fog}
  renderer.setRenderTarget(null);renderer.setClearColor(_c0,a);
}
function floorMat(map){
  const m=new THREE.MeshBasicMaterial({map});m.extensions={derivatives:true};
  m.onBeforeCompile=s=>{Object.assign(sunWires(s.uniforms),{uMirror,uMirrorAt,uGloss,uOut,uEye:eyeAt});
    s.vertexShader='varying vec3 vW;varying vec4 vM;uniform mat4 uMirrorAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wq=modelMatrix*vec4(position,1.);vW=wq.xyz;vM=uMirrorAt*wq;');
    s.fragmentShader='varying vec3 vW;varying vec4 vM;uniform vec3 uEye;uniform float uGloss,uOut;uniform sampler2D uMirror;\n'+LAMPS+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {vec3 c=lin(diffuseColor.rgb);
        vec3 v=normalize(vW-uEye);float up=max(-v.y,.02),far=length(vW-uEye);
        float shade=0.;if(uGloss>.5){vec3 q=(uSunAt*vec4(vW,1.)).xyz;if(q.x>.02&&q.y>.02&&q.x<.98&&q.y<.98){q.z-=.0012;float hit=0.,gap=0.,turn=6.283*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
          for(int i=0;i<8;i++){float a=float(i)*2.4+turn,r=sqrt((float(i)+.5)/8.)*.0042,e=sunDepth(q.xy+vec2(cos(a),sin(a)*1.6)*r);if(e<q.z){hit+=1.;gap+=q.z-e;}}
          if(hit>0.){gap/=hit;float r=clamp(gap*.09,.0009,.009);for(int i=0;i<14;i++){float a=float(i)*2.4+turn,k=sqrt((float(i)+.5)/14.)*r;shade+=step(sunDepth(q.xy+vec2(cos(a),sin(a)*1.6)*k),q.z);}shade*=(1.-.72*smoothstep(.03,.11,gap))/14.;}}}
        if(uOut>.5){float g=noise3(vec3(vW.x*.9,vW.z*.9,2.))*.07+noise3(vec3(vW.x*.02,vW.z*.02,7.))*.10;diffuseColor.rgb=screenOf(c*(1.42-g)*mix(vec3(1.),vec3(.44,.50,.66),shade));}else{
        float pool=mix(1.,.42,smoothstep(480.,1200.,length(vW.xz*vec2(.86,1.15))));c*=1.34*pool*(1.-.56*shade);
        float grain=sin(vW.x*.9+sin(vW.z*.31)*3.)*sin(vW.z*.83+vW.x*.07);vec3 r=normalize(vec3(v.x,up,v.z)+vec3(grain,0.,grain*.6)*.006*smoothstep(900.,150.,far));
        vec2 p=vW.xz+r.xz/r.y*905.,d=abs(fract(p/vec2(260.,300.))-.5)*vec2(260.,300.),e=vec2(16.,20.);vec2 l=1.-smoothstep(vec2(52.,14.)-e*.4,vec2(52.,14.)+e,d);float lamp=l.x*l.y*step(abs(p.x),780.)*step(abs(p.y),600.);vec2 h=1.-smoothstep(vec2(30.,4.),vec2(120.,105.),d);
        float F=.07+.78*pow(1.-up,3.2);vec3 sky=vec3(.02,.03,.04)+vec3(1.,.96,.86)*(lamp*1.25+h.x*h.y*.16*step(abs(p.x),780.)*step(abs(p.y),600.));vec4 m=vec4(0.);
        if(uGloss>.5){vec2 q=vM.xy/vM.w;q+=vec2(grain,grain)*.0012;float b=.0016;m=(texture2D(uMirror,q)*2.+texture2D(uMirror,q+vec2(b,b*2.))+texture2D(uMirror,q-vec2(b,b*2.))+texture2D(uMirror,q+vec2(-b,b*4.))+texture2D(uMirror,q+vec2(b,-b*4.)))/6.;}
        sky=mix(sky,lin(m.rgb),clamp(m.a,0.,1.));c=c*(1.-F*.55)+sky*F*.85;diffuseColor.rgb=screenOf(c);}}`)};
  m.customProgramCacheKey=()=>'floor';return m;
}
function woodFloor(Q){ // maple boards under lacquer, or a hard court outdoors, painted round the court
  const S=2048,fw=2600,fd=2000,px=S/fw;return paper(S,Math.round(S*fd/fw),(c,w,h)=>{
    const X=x=>(x+fw/2)*px,Z=z=>(z+fd/2)*px,box=(col,x0,x1,z0,z1)=>{c.fillStyle=col;c.fillRect(X(x0),Z(z0),(x1-x0)*px,(z1-z0)*px)};let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
    c.fillStyle=Q.wood?'#d2a368':Q.court;c.fillRect(0,0,w,h);const P=4.4;if(!Q.wood)for(let i=0;i<9000;i++){c.fillStyle=i&1?'rgba(255,235,210,.07)':'rgba(40,14,8,.08)';c.fillRect(r()*w,r()*h,2+r()*3,2)}
    if(Q.wood)for(let y=0;y<h;y+=P)for(let x=-r()*160;x<w;){const l=110+r()*190,t=r();c.fillStyle=t<.45?`rgba(255,226,178,${r()*.15})`:`rgba(110,58,20,${r()*.11})`;c.fillRect(x,y,l,P);for(let i=0;i<3;i++){c.fillStyle=`rgba(90,46,16,${.05+r()*.09})`;c.fillRect(x+r()*l*.6,y+r()*(P-1),l*(.2+r()*.4),.8)}c.fillStyle='rgba(50,24,8,.2)';c.fillRect(x,y,1,P);x+=l}
    c.fillStyle='rgba(50,24,8,.13)';if(Q.wood)for(let y=0;y<h;y+=P)c.fillRect(0,y,w,.8);
    c.globalAlpha=.93;const M=0;for(const b of [[-fw/2,-HALF-M,-fd/2,fd/2],[HALF+M,fw/2,-fd/2,fd/2],[-HALF-M,HALF+M,-fd/2,-ZH-M],[-HALF-M,HALF+M,ZH+M,fd/2]])box(Q.round,...b);c.globalAlpha=Q.a||0;box(Q.in||'#000',-HALF/3,HALF/3,-ZH,ZH);c.globalAlpha=1;
    c.fillStyle='#f4f1ea';const L=4.4,line=(x0,x1,z0,z1)=>c.fillRect(X(x0),Z(z0),Math.max((x1-x0)*px,L*px),Math.max((z1-z0)*px,L*px));
    line(-HALF,HALF,-ZH,-ZH+L);line(-HALF,HALF,ZH-L,ZH);for(const x of [-HALF,-HALF/3,-L/2,HALF/3-L,HALF-L])line(x,x+L,-ZH,ZH);
    for(const x of [-HALF/3,HALF/3])for(let k=0;k<5;k++)for(const e of [-1,1]){const z=e*(ZH+18+k*30);line(x-L/2,x+L/2,Math.min(z,z+e*14),Math.max(z,z+e*14))}
    for(let i=0;i<260;i++){c.strokeStyle=`rgba(20,16,14,${r()*.05})`;c.lineWidth=1+r()*1.6;c.beginPath();const x=X((r()-.5)*1500),y=Z((r()-.5)*900);c.moveTo(x,y);c.quadraticCurveTo(x+(r()-.5)*40,y+(r()-.5)*40,x+(r()-.5)*70,y+(r()-.5)*70);c.stroke()} // scuffs
  });
}
const casters=[];function castsToo(m){const o=new THREE.Mesh(m.geometry,cast2(''));o.layers.set(2);o.userData.cast2=1;o.position.copy(m.position);o.rotation.copy(m.rotation);scene.add(o);casters.push(o)}
function hallView(){hall.visible=floorMesh.visible;lamps.visible=floorMesh.visible&&place==='arena'}

/* ---------- Graphics setting ---------- */
function setLight(){ // called at the start, and whenever the graphics setting changes
  const light=cfg.light;shine=!light;uGloss.value=uCast.value=shine?1:0;
  for(const k in batch){const b=batch[k];if(b.o)b.o.visible=!light||/^(head|hair)/.test(k);if(b.c)b.c.visible=shine}
  ballMesh.children[0].visible=shine;casters.forEach(m=>m.visible=shine);hallView();
}
function plainFloor(){shine=false;uGloss.value=uCast.value=0;casters.forEach(m=>m.visible=false);for(const k in batch)if(batch[k].c)batch[k].c.visible=false;ballMesh.children[0].visible=false} // a slow phone: drop the mirror and soft shadows, keep the rest
let warmN=0;function warm(){ // paint the other expressions ahead of time, one every few frames
  if(++warmN%5||screen==='play'&&M.phase==='rally')return;if(!Cut.cam&&cfg.cuts)return Cut.build(); // never while the ball is in play
  for(const l of [...SLOTS[0].slice(0,7),...SLOTS[1].slice(0,7),...SLOTS[0].slice(7),...SLOTS[1].slice(7)])if(!FOLK[l].none)for(const mood of moodsOf(l))if(!faces[l]?.[mood]){renderer.initTexture(facePic(l,mood));return}
  for(const l of ['boss','boss2'])for(const mood of ['firm','shout','grit','smile','joy','grin','roar','beam','sad','wow','pout'])if(!faces[l]?.[mood]){renderer.initTexture(facePic(l,mood));return}
}
