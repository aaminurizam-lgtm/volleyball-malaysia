'use strict';
/* The players: who they are, how they are built, and how they move. */
const FOLK={ // eye: width, height, tilt, iris size. head: depth, height, width
  maya:{skin:'#cf8f63',hair:'#4a2a4f',eyes:'#c8642a',style:'pony',num:7,lash:1,eye:[1.02,1.05,.06,1],head:[1,1,.98]},
  leo:{skin:'#80503a',hair:'#33211f',eyes:'#d99a1f',style:'curls',num:10,brow:11,eye:[1,.86,.02,.9],head:[1.02,1.03,1.05]},
  zoe:{skin:'#f0bd97',hair:'#ea6a34',eyes:'#1f9c6b',style:'bob',num:3,lash:1,mark:'freckles',eye:[1.05,1.2,-.04,1.08],head:[1,.95,1]},
  kai:{skin:'#dda273',hair:'#27304f',eyes:'#2f7fd0',style:'spike',num:14,big:1.1,brow:12,eye:[1.06,.74,.16,.82],head:[1.02,1.08,1.02]},
  ivy:{skin:'#e6b48d',hair:'#8a5bc0',eyes:'#a04ad0',style:'bun',num:5,lash:1,eye:[.98,1.1,.1,1],head:[.98,.96,.95]},
  a:{skin:'#8f5a3c',hair:'#221718',eyes:'#b5762e',style:'buzz',num:1,extra:'headband',brow:12,eye:[1,.8,.05,.85],head:[1.03,1.06,1.08]},
  b:{skin:'#f3c7a4',hair:'#e9b54c',eyes:'#3b9ad6',style:'curtain',num:12,eye:[1.04,.8,-.1,.95],head:[.98,1.05,.95]},
  c:{skin:'#c98d62',hair:'#4a2c20',eyes:'#7c9c33',style:'curls',num:9},
  d:{skin:'#f0c09a',hair:'#a9592f',eyes:'#7a4bd0',style:'swept',num:2,mark:'plaster',eye:[1.04,.95,.12,.95],head:[1,.98,1]},
  e:{skin:'#754630',hair:'#201517',eyes:'#c77a24',style:'curls',num:6,brow:10,eye:[1,1,-.05,1],head:[1,1,1.04]},
  f:{skin:'#e3ab80',hair:'#33304a',eyes:'#c23a5a',style:'long',num:11,big:1.04,lash:1,mark:'mole',eye:[1.06,.86,.12,.95],head:[.98,1.05,.94]},
  g:{skin:'#eebd98',hair:'#f0c04e',eyes:'#1f8fb8',style:'spike',num:18,big:1.08,brow:11,eye:[1.05,.7,.14,.78],head:[1.02,1.08,1.04]},
  h:{skin:'#a86e4a',hair:'#3a2320',eyes:'#b0552f',style:'bun',num:8,lash:1,eye:[1.03,1.12,.02,1.05],head:[.98,.97,.98]},
  i:{skin:'#cf9166',hair:'#4c3a30',eyes:'#4b8f3a',style:'quiff',num:4,extra:'glasses',eye:[.95,.85,-.02,.9],head:[1,1.04,.98]},
  j:{skin:'#d8a077',hair:'#5b3a26',eyes:'#4d7f9a',style:'swept',num:13,brow:9,eye:[1,.95,.04,1],head:[1,1.02,1]},
  k:{skin:'#6e4531',hair:'#1e1817',eyes:'#5a3a20',style:'bun',num:15,big:1.09,lash:1,eye:[1.03,1.05,.05,1],head:[1,1.03,.97]},
  l:{skin:'#b67d54',hair:'#2a1d18',eyes:'#6b4a2a',style:'curls',num:16,big:1.05,brow:10,eye:[1,.9,0,.95],head:[1.02,1.03,1.02]},
  m:{skin:'#e4b28c',hair:'#3a2821',eyes:'#5f7a4a',style:'pony',num:17,lash:1,eye:[1.04,1.1,.06,1.02],head:[.98,.98,.96]},
  n:{skin:'#e4b28c',hair:'#3a2821',eyes:'#4a2f20',style:'quiff',num:13},
  o:{skin:'#93603f',hair:'#1e1817',eyes:'#4a2f20',style:'buzz',num:15,big:1.09},
  p:{skin:'#f0c8a8',hair:'#8b6740',eyes:'#6b8a62',style:'swept',num:16,big:1.05},
  q:{skin:'#d09a70',hair:'#1e1817',eyes:'#3a2519',style:'spike',num:17},
  ref:{skin:'#c98d62',hair:'#4a4a50',eyes:'#5a4a44',style:'buzz',num:0},
  boss:{skin:'#e0ac86',hair:'#54504e',eyes:'#4d6a7a',style:'swept',num:0,brow:10,eye:[1,.86,0,.95],head:[1,1.02,1.04]},
  boss2:{skin:'#a86e4a',hair:'#2a2422',eyes:'#4a3324',style:'buzz',num:0,brow:11,eye:[1,.84,.03,.95],head:[1.02,1.03,1.05]},
  ref2:{skin:'#a86e4a',hair:'#1e1817',eyes:'#3a2519',style:'tudung',num:0,lash:1,brow:6,eye:[1,1,.04,1],head:[.98,.98,.96]},
  line1:{skin:'#e0ac86',hair:'#1e1a1c',eyes:'#4a3324',style:'neat',num:0,extra:'glasses',eye:[1,.9,.02,.95],head:[1,1,1]},
  line2:{skin:'#754630',hair:'#201517',eyes:'#4a2f20',style:'buzz',num:0,brow:10,eye:[1,.9,0,.95],head:[1.02,1.02,1.03]}
};
const looks=p=>isLibero(p)?(p.side?'c':'ivy'):inPlace(p);
const batch={};

/* ---------- Heads and hair ---------- */
const TALL=1.12; // the lower face, from the eyes to the chin
function headShape(v){ // turns a ball into a head that faces +x: round skull, brow, small nose, soft lips, a clean jaw that runs to the chin
  let {x,y,z}=v;const d=Math.max(0,-y),front=x>0,q=Math.abs(z),h=(a,w)=>Math.exp(-a*a/(w*w));z*=1-.03*d-.11*d*d-.49*d*d*d+.035*h(y+.5,.2);if(front)x*=.93*(1+.42*d*d*d);else x*=1.05*(1-.1*d);x+=.10*d;
  if(front){x+=.030*h(y+.22,.16)*h(q,.07)+.100*h(y+.41,.085)*h(q,.082)+.034*h(y+.43,.055)*h(q-.10,.055); // bridge, tip, wings of the nose
    x+=.02*h(y-.1,.07)*h(q-.3,.2)-.03*h(y+.09,.11)*h(q-.33,.15); // brow and eye sockets
    x+=.016*h(y+.64,.08)*h(q,.2)} // lips and chin
  return v.set(x,y*(y<0?TALL:1.06),z*.8);
}
function bend(g,f,ease0=0){const p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);f(v);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();
  if(ease0){const n=g.attributes.normal,w=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.set((v.x+.05)/.8,v.y*.72,v.z/.62).normalize();w.fromBufferAttribute(n,i).lerp(v,ease0).normalize();n.setXYZ(i,w.x,w.y,w.z)}}return g} // ease0: light falls as if on a simple egg, so a drawn face keeps one clean shadow
function lock(p0,p1,p2,r,flat=.5){ // one pointed lock of hair along a curve
  const N=7,K=7,P=[],I=[],a=V(...p0),b=V(...p1),c=V(...p2),q=V(),tan=V(),out=V(),side=V();
  for(let i=0;i<=N;i++){const t=i/N,u=1-t;q.set(0,0,0).addScaledVector(a,u*u).addScaledVector(b,2*u*t).addScaledVector(c,t*t);tan.copy(b).sub(a).multiplyScalar(u).addScaledVector(out.copy(c).sub(b),t).normalize();
    out.copy(b).setY(b.y*.8);side.crossVectors(tan,out).normalize();out.crossVectors(side,tan).normalize();const w=r*Math.pow(1-t,.72)*(.72+.6*Math.sin(Math.min(1,t*1.9)*Math.PI*.5))+.001;
    for(let k=0;k<K;k++){const g=k/K*TAU,cs=Math.cos(g)*w,sn=Math.sin(g)*w*flat;P.push(q.x+side.x*cs+out.x*sn,q.y+side.y*cs+out.y*sn,q.z+side.z*cs+out.z*sn)}}
  for(let i=0;i<N;i++)for(let k=0;k<K;k++){const x=i*K+k,y=i*K+(k+1)%K;I.push(x,y,y+K,x,y+K,x+K)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const n=g.attributes.normal,m=g.attributes.position;let s=0;for(let k=0;k<K;k++){q.fromBufferAttribute(m,2*K+k);out.fromBufferAttribute(m,2*K+(k+3)%K);tan.fromBufferAttribute(n,2*K+k);s+=q.sub(out).dot(tan)}if(s<0){g.setIndex(I.reverse());g.computeVertexNormals()}return g;
}
const FRINGE={
  braid:[[[.30,-.10,.42],[.36,-.42,.32],[.30,-.72,.14],[.16,-.92,-.10],[.46,.66,.36],[.60,.88,.08]],.28],
  twin:[[[-.04,-.26,.40],[-.08,-.54,.28],[-.2,-.84,.0],[.04,.26,.40],[.08,.54,.28],[.2,.84,.0]],.27],
  half:[[[-.66,-.80,.14],[-.44,-.52,.26],[-.2,-.24,.20],[.04,.02,.28],[.28,.26,.20],[.5,.54,.26],[.7,.82,.12]],.25],
  side:[[[-.7,-.3,.38],[-.46,.06,.34],[-.14,.42,.30],[.24,.70,.20],[.58,.9,.0]],.30],
  pixie:[[[.62,.22,.42],[.4,-.12,.36],[.1,-.44,.30],[-.26,-.72,.24],[-.56,-.88,.10],[.7,.84,.3]],.25], // each lock over the forehead: where it starts and ends across the face, and how low it hangs
  spike:[[[-.6,-.8,.34],[-.36,-.42,.3],[-.05,-.12,.16],[.25,.3,.34],[.55,.76,.3]],.3],
  messy:[[[-.72,-.5,.22],[-.5,-.2,.34],[-.26,.02,.16],[.0,.3,.30],[.2,.52,.20],[.46,.76,.30],[.66,.88,.10]],.27],
  crop:[[[-.7,-.62,.46],[-.45,-.36,.44],[-.2,-.1,.46],[.04,.16,.44],[.28,.4,.46],[.52,.64,.44],[.7,.8,.46]],.25],
  swept:[[[-.75,-.34,.36],[-.5,-.02,.44],[-.2,.34,.42],[.15,.62,.36],[.5,.86,.2]],.33],
  bun:[[[-.66,-.9,.16],[-.4,-.62,.42],[.42,.6,.42],[.66,.9,.16]],.24],
  bob:[[[-.7,-.84,.16],[-.4,-.5,.2],[-.12,-.16,.1],[.18,.2,.22],[.46,.54,.14],[.74,.86,.18]],.3],
  pony:[[[.7,.3,.4],[.45,-.04,.36],[.1,-.4,.34],[-.3,-.72,.24],[-.6,-.9,.02]],.32],
  curtain:[[[-0.06,-0.42,0.3],[-0.12,-0.68,0.04],[-0.3,-0.88,-0.18],[0.06,0.42,0.3],[0.12,0.68,0.04],[0.3,0.88,-0.18]],.36],
  choppy:[[[-.74,-.8,.30],[-.56,-.5,.40],[-.36,-.24,.30],[-.14,-.02,.42],[.08,.2,.30],[.3,.44,.42],[.5,.62,.32],[.7,.84,.38]],.21],
  neat:[[[-.72,-.86,.06],[-.56,-.6,.22],[-.36,-.3,.14],[-.1,.0,.28],[.12,.28,.14],[.36,.52,.26],[.56,.74,.16],[.72,.9,.04]],.27],
  lob:[[[.34,-.02,.30],[.36,-.30,.20],[.34,-.58,.08],[.2,-.84,-.2],[.44,.62,.22],[.56,.84,-.04]],.33],
  long:[[[-0.05,-0.3,0.24],[-0.1,-0.62,0.1],[-0.3,-0.9,-0.3],[0.05,0.3,0.24],[0.1,0.62,0.1],[0.3,0.9,-0.3]],.32]
};
/* The tudung: a close cap round the face, then soft folds round the neck that end inside the collar */
const VEILS=4; // 0 two soft folds, 1 a close sports one, 2 crossed in front with fine pleats, 3 thrown over one shoulder
function veilGeo(way=0){
  const edge=f=>{const c=Math.cos(f);return c>0?lerp(.90,.60,c*c):lerp(.90,1.20,c*c)},shell=(t,w,k0,pl=0,back=1)=>patch((u,v)=>{const f=u*TAU,a0=edge(f)+.10+t*(1+Math.sin(f+w)),a=lerp(a0,Math.PI,Math.pow(v,.9)*back),p=V(Math.cos(a),Math.sin(a)*Math.cos(f),Math.sin(a)*Math.sin(f)),rim=Math.exp(-v*v*700),pleat=pl?Math.sin(f*11+w+v*16)*.012*pl*Math.pow(Math.max(0,1-v*1.5),.7):Math.sin(f*3+w+v*9)*.014*(1-v);headShape(p);return p.multiplyScalar(k0+pleat-.02*rim)},72,22),
    cap=(fat,puff,soft)=>patch((u,v)=>{const f=u*TAU,a0=edge(f),a=lerp(a0,Math.PI,Math.pow(v,.85)),p=V(Math.cos(a),Math.sin(a)*Math.cos(f),Math.sin(a)*Math.sin(f)),rim=Math.exp(-v*v*900),low=Math.max(0,-p.y),fold=Math.sin(f*9+v*5)*.012*low*soft,bun=puff*Math.exp(-((p.x+.86)**2+(p.y-.28)**2+p.z*p.z)/.30);
      headShape(p);const k=fat+.05*Math.sin(Math.min(1,v*3)*Math.PI/2)+fold+bun-.045*rim;return p.multiplyScalar(k).setX(p.x-low*.02)},64,26);
  const inner=patch((u,v)=>{const f=u*TAU,c=Math.cos(f),a=edge(f)-.075*Math.max(0,c)-.02+v*.5,p=V(Math.cos(a),Math.sin(a)*Math.cos(f),Math.sin(a)*Math.sin(f));headShape(p);return p.multiplyScalar(1.022+.03*v)},56,4); // the snug cap that shows a little at the forehead
  const N=[{w:.72,pull:.62,f1:.042,f2:.030,len:-1.86},{w:.66,pull:.50,f1:.016,f2:.010,len:-1.62},{w:.72,pull:.70,f1:.034,f2:.040,len:-1.92},{w:.73,pull:.72,f1:.046,f2:.040,len:-1.98}][way];
  const wrap=patch((u,v)=>{const f=u*TAU,c=Math.cos(f),s=Math.sin(f),far=way===3?.34*Math.max(0,s)*Math.max(0,c+.35):way===2?.20*Math.max(0,c)*(1-Math.abs(s)):0,y=lerp(-.50,N.len-far,v),w=lerp(N.w,N.w-.04,Math.sin(Math.min(1,v*1.6)*Math.PI)),out=v>.5?(v-.5)*N.pull:0,slant=way===2?f*3.2:way===3?f*2+s*1.6:f,
      fold=(Math.sin(v*(way===2?30:19)+slant)*N.f1+Math.sin(v*11-f*2.0+2)*N.f2)*(.5+v*.7),r=w+out+fold;
    return V(c*r*(c>0?lerp(.98,1.08,v):1.02)+lerp(.02,-.10,v),y+(c>0?-.10*v*c:.06*v),s*r*(1+.25*Math.max(0,v-.5)))},72,34);
  const caps=way===1?[[cap(1.055,0,.3)]]:way===2?[[cap(1.06,0,1)],[shell(.10,2.9,1.135,.8)],[shell(.26,.5,1.172,.8)]]:way===3?[[cap(1.06,0,1)],[shell(.22,2.2,1.14)],[shell(.44,2.4,1.18)]]:[[cap(1.07,.05,1)],[shell(.16,.9,1.145)],[shell(.34,2.6,1.165)]];
  return[merge(caps),wrap,inner];
}
function hairGeo(style){
  const short=style==='buzz',edge=short?.07:.05,cap=bend(new THREE.SphereGeometry(1,34,20),v=>{const az=Math.atan2(v.z,v.x),t=Math.acos(clamp(v.y,-1,1))/Math.PI,end=Math.acos(clamp(hairline(Math.max(0,Math.abs(az)-.06))-edge,-1,1)),k=.87,th=t<k?end*t/k:end+(t-k)/(1-k)*.1,w=clamp((t-.7)/(k-.7),0,1);
    headShape(v.set(Math.cos(az)*Math.sin(th),Math.cos(th),Math.sin(az)*Math.sin(th)));return v.multiplyScalar(t<=k?lerp(short?1.045:1.1,short?1.022:1.04,w*w):lerp(short?1.022:1.04,.9,(t-k)/(1-k)))}),out=[[cap]],add=(...a)=>out.push([lock(...a)]);
  let s=5;const r=()=>(s=s*16807%2147483647)/2147483647,j=k=>(r()-.5)*k;
  const fringe=(list,w=.3)=>{for(const [z0,z1,y] of list)add([-.1,1.1,z0*.5],[.98-Math.abs(z0)*.25,1.02,(z0+z1)*.41],[1.02-Math.abs(z1)*.24,y,z1],w,.4)};
  const sides=y=>{for(const e of [-1,1]){add([.18,.95,e*.62],[.5,.72,e],[.5,y,e*.84],.22,.45);add([-.05,.95,e*.7],[.1,.6,e*1.06],[.16,y*.75-.02,e*.9],.27,.45)}};
  const back=(low,out2=.95,n=13)=>{for(let i=0;i<n;i++){const a=Math.PI*(.42+1.16*i/(n-1)),x=Math.cos(a),z=Math.sin(a);add([x*.1-.05,1.14,z*.1],[x*1.2-.06,.96,z*1.02],[x*out2-(low<-.9?.12:0),low+j(.16),z*.94*out2],.34,.42)}};
  const crown=(len,up,n=30)=>{for(let i=0;i<n;i++){const a=i*2.4+j(.4),h=.18+(i/n)*.86,q=Math.sqrt(Math.max(.03,1.06-h*h*.95)),x=Math.cos(a)*q-.1,z=Math.sin(a)*q*.86;if(x>.42&&h<.86)continue;const L=len+r()*.26;add([x*.82,h*.88,z*.82],[x*1.22,h*1.16+.08,z*1.2],[x*(1+L)-.18,h+(h>.5?L*up:-.05)+.08,z*(1+L*.9)],.3,.6)}};
  const spikes=(n,len,up,r0,lean=0,low=.2)=>{for(let i=0;i<n;i++){const h=low+(i+.5)/n*(1-low),a=i*2.4+j(.5),q=Math.sqrt(Math.max(.02,1-h*h)),x=Math.cos(a)*q,z=Math.sin(a)*q;if(x>.55&&h<.62)continue;const L=len*(.75+r()*.6);add([x*.84,h*.9,z*.74],[x*1.10-.02+lean*.3,h*1.10+.05,z*.96],[x*(1.08+L)-.02+lean,h*1.06+L*up+.02,z*(.94+L)],r0,.55)}}; // thin points standing out all over the crown
  // rows of locks that hang down over each other like tiles, round the sides and the back: [how low, how far out at the tip]
  const rows=(list,wide=.30)=>{list.forEach(([y,out2],k)=>{const n=11;for(let i=0;i<n;i++){const a=Math.PI*(.40+1.20*(i+(k&1)*.5)/(n-.5)),c=Math.cos(a),z=Math.sin(a),h=Math.min(.96,y+.85),q=u=>Math.sqrt(Math.max(.03,1-u*u*.86)),m=y+.48,J=j(.12);add([c*q(h)*.9,h*1.02,z*q(h)*.78],[c*q(m)*1.17-.02,m+.06,z*q(m)*.98],[c*q(Math.max(-.6,y))*out2-.02,y+J,z*q(Math.max(-.6,y))*out2*.86],wide,.42)}})};
  const cap2=(n=9,w=.34)=>{for(let i=0;i<n;i++){const a=i/n*TAU+.3;add([-.15,1.02,0],[-.12+Math.cos(a)*.42,1.16,Math.sin(a)*.40],[-.10+Math.cos(a)*.95,.74,Math.sin(a)*.84],w,.4)}}; // the whorl on top
  const plait=(a,b,c,w,n)=>{const q=V(),A=V(...a),B=V(...b),D=V(...c),tan=V(),out2=V(),side=V();for(let i=0;i<=n;i++){const t=i/n,u=1-t;q.set(0,0,0).addScaledVector(A,u*u).addScaledVector(B,2*u*t).addScaledVector(D,t*t);tan.copy(B).sub(A).multiplyScalar(u).addScaledVector(out2.copy(D).sub(B),t).normalize();out2.set(q.x,0,q.z).normalize();side.crossVectors(tan,out2).normalize();
      const k=w*(1-.42*t),e=i&1?1:-1,m=new THREE.Matrix4().makeBasis(side.clone().negate(),tan.clone().negate(),out2.clone());m.scale(V(k*.86,k*1.12,k*.74));const tip=new THREE.Matrix4().makeRotationZ(e*.62);m.multiply(tip);m.setPosition(q.x+side.x*e*k*.46,q.y+side.y*e*k*.46,q.z+side.z*e*k*.46);out.push([new THREE.SphereGeometry(1,10,8),m])} // strands cross over from side to side
    const d=D.clone().sub(B).normalize(),z=D.clone();out.push([new THREE.TorusGeometry(w*.42,w*.18,7,12),aim(z,d,1,1).multiply(at(0,0,0,1,1,1,Math.PI/2,0,0))]);for(let i=0;i<5;i++){const a=i*1.26,o=.10;add([z.x,z.y,z.z],[z.x+d.x*.2+Math.cos(a)*o,z.y+d.y*.2,z.z+d.z*.2+Math.sin(a)*o],[z.x+d.x*.46+Math.cos(a)*.03,z.y+d.y*.46,z.z+d.z*.46+Math.sin(a)*.03],w*.55,.8)}};
  const wisps=()=>{for(const e of [-1,1]){add([.30,.72,e*.72],[.66,.34,e*.92],[.52,-.46,e*.80],.085,.5);add([.14,.6,e*.8],[.34,.1,e*1.02],[.30,-.28,e*.84],.07,.5)}}; // loose ends beside the ears
  if(style==='braid'){fringe(...FRINGE.braid);for(const e of [-1,1])add([.18,.95,e*.62],[.42,.74,e*1.02],[-.35,.05,e*.92],.24,.45);back(.0,.93,13);cap2(9,.3);wisps();plait([-.92,.16,0],[-1.42,-.55,0],[-1.12,-2.0,.05],.30,13)}
  else if(style==='twin'){fringe(...FRINGE.twin);back(-.28,.93,13);wisps();for(const e of [-1,1]){add([.10,.95,e*.6],[.28,.5,e*1.08],[-.25,-.42,e*.86],.25,.45);plait([-.34,-.44,e*.84],[-.42,-.95,e*1.22],[.06,-1.72,e*1.04],.23,10)}}
  else if(style==='half'){fringe(...FRINGE.half);for(const e of [-1,1])for(const [x,y] of [[.26,-1.12],[.02,-1.32]])add([.05,1.0,e*.45],[x+.1,.5,e*1.12],[x-.06,y,e*.92],.25,.42);back(-1.30,1.02,15);rows([[-.55,1.14],[-.05,1.12]],.32);for(const e of [-1,1])add([.25,.86,e*.66],[-.1,1.0,e*1.0],[-.95,.72,e*.1],.17,.5);out.push([new THREE.TorusGeometry(.17,.09,8,14),at(-1.14,.70,0,1,1,1,0,Math.PI/2,.2)]);for(const [z,l] of [[0,1],[.13,.86],[-.13,.9]])add([-1.10,.72,z*.4],[-1.60,.76,z*1.3],[-1.42,-.55*l,z*2.0],.26,.8)}
  else if(style==='side'){fringe(...FRINGE.side);back(-.12,.94,13);wisps();for(const e of [-1,1])add([.10,.95,e*.6],[.28,.5,e*1.08],[-.30,-.10,e*.9],.25,.45);out.push([new THREE.TorusGeometry(.19,.095,8,14),at(-.50,-.36,.80,1,1,1,.7,Math.PI/2+.7,0)]);for(const [x,z,l,k] of [[0,0,1,.30],[.14,.10,.88,.24],[-.14,.04,.94,.25],[.04,-.10,.8,.24]])add([-.46,-.34,.78],[-.55+x,-.55,1.42+z],[.16+x*1.4,-1.62*l,1.10+z],k,.75)}
  else if(style==='pixie'){fringe(...FRINGE.pixie);for(const e of [-1,1]){add([.18,.95,e*.62],[.5,.6,e*.98],[.46,-.16,e*.82],.17,.45);add([-.05,.9,e*.7],[.12,.5,e*1.05],[.10,-.06,e*.88],.22,.45)}rows([[-.66,1.0],[-.40,1.06],[-.12,1.12],[.16,1.18],[.44,1.2]],.25);cap2(10,.3);spikes(18,.14,.5,.14,-.06,.5)}
  else if(style==='curls'){for(let i=0;i<120;i++){const a=i*2.4+j(.5),h=.06+(i/120)*1.12,q=Math.sqrt(Math.max(.01,1.30-h*h*.92)),x=Math.cos(a)*q*.96-.10,z=Math.sin(a)*q*.84;if(x>.46&&h<.60||h<.34&&x>-.1)continue;const g=a+1.2+r()*2,s0=.16+r()*.07;add([x*.9,h*.95,z*.9],[x*1.16+Math.cos(g)*s0,h*1.1+.1,z*1.16+Math.sin(g)*s0],[x*1.04+Math.cos(g+1.6)*s0*1.5,h-.02,z*1.04+Math.sin(g+1.6)*s0*1.5],.19,.75)}}
  else if(style==='spike'){fringe(...FRINGE.spike);sides(.08);crown(.30,.85,44)}
  else if(style==='messy'){fringe(...FRINGE.messy);sides(-.12);rows([[-.62,1.16],[-.34,1.20],[-.08,1.30],[.2,1.36],[.5,1.38]],.24);cap2();spikes(46,.30,.55,.19,-.04,.34)}
  else if(style==='choppy'){fringe(...FRINGE.choppy);sides(.10);rows([[-.52,1.06],[-.22,1.12],[.06,1.18],[.36,1.24]],.23);cap2();spikes(58,.28,.8,.16,0,.3)}
  else if(style==='neat'){fringe(...FRINGE.neat);sides(-.16);rows([[-.64,1.10],[-.36,1.12],[-.12,1.16],[.14,1.20],[.42,1.20]]);cap2(11);add([-.2,1.0,.05],[-.3,1.26,.1],[-.05,1.36,.24],.09,.6)}
  else if(style==='lob'){fringe(...FRINGE.lob);for(const e of [-1,1]){for(const [x,y,w] of [[.46,-1.02,.26],[.22,-1.26,.3],[-.04,-1.34,.32]])add([.1,1.05,e*.36],[x+.08,.5,e*1.16],[x-.02,y,e*(1.0+w*.25)],w+.05,.42)}back(-1.34,1.12,15);rows([[-.7,1.16],[-.1,1.10]],.34);cap2(11)}
  else if(style==='slick'){for(let i=0;i<15;i++){const a=(i-7)/7*1.35;add([Math.cos(a)*.92,.66+.16*Math.cos(a),Math.sin(a)*.72],[Math.cos(a)*.7,1.14,Math.sin(a)*.74],[-.62,1.08,Math.sin(a)*.2],.22,.3)}back(.1,.92,13);for(const e of [-1,1])for(const [x,y,w] of [[-.02,-1.16,.19],[-.16,-1.36,.25],[-.34,-1.30,.25]])add([.12,.72,e*.72],[x+.06,.1,e*1.0],[x+.06,y,e*.88],w,.5);
    out.push([new THREE.TorusGeometry(.2,.1,8,14),at(-.86,1.02,0,1,1,1,0,Math.PI/2,.5)]);add([-.7,1.04,0],[-.98,1.4,0],[-1.3,1.12,0],.27,.9);for(const [z,l,k] of [[0,1.1,.36],[.18,.94,.28],[-.18,1,.28],[.05,.8,.32]])add([-.8,1.04,z*.3],[-1.95,1.5*l,z],[-1.72-.1*k,-1.0*l,z*2.1],k,.8)}
  else if(style==='crop'){fringe(...FRINGE.crop);crown(.09,.45,40)}
  else if(style==='swept'){fringe(...FRINGE.swept);sides(0);crown(.24,.32,38);back(-.02,.97,11)}
  else if(style==='quiff'){for(const e of [-1,1]){add([.3,.85,e*.6],[.62,.75,e*.86],[.52,.08,e*.8],.16,.4);add([.0,.9,e*.66],[.16,.62,e*1.02],[.14,.02,e*.9],.24,.45)}
    for(let i=0;i<9;i++){const z=(i-4)*.17;add([.50,.74-Math.abs(z)*.12,z*.95],[.98-Math.abs(z)*.2,1.04-Math.abs(z)*.2,z*1.06],[.62-Math.abs(z)*.3+j(.2),1.30-Math.abs(z)*.30+j(.14),z*1.30],.18,.6)}rows([[-.5,1.05],[-.18,1.08],[.10,1.14],[.40,1.18]],.25);cap2();spikes(40,.24,.7,.17,-.10,.4)}
  else if(style==='curtain'){fringe(...FRINGE.curtain);for(const e of [-1,1]){add([.1,1.05,e*.35],[.62,.75,e*1.0],[.42,-.32,e*.86],.28,.45)}back(-.42,.98)}
  else if(style==='long'){fringe(...FRINGE.long);for(const e of [-1,1]){for(const [x,y] of [[.45,-1.35],[.18,-1.6]])add([.05,1.05,e*.4],[x,.6,e*1.14],[x-.05,y,e*.92],.3,.42)}back(-1.55,1.0,15)}
  else if(style==='bun'){fringe(...FRINGE.bun);for(const e of [-1,1])add([.4,.9,e*.6],[.78,.55,e*.95],[.62,-.42,e*.8],.12,.6);back(.1,.9,13);out.push([new THREE.SphereGeometry(1,14,12),at(-.92,1.02,0,.46,.42,.46)]);for(let i=0;i<9;i++){const a=i*2.4;add([-.92,1.02,0],[-.92+Math.cos(a)*.5,1.2,Math.sin(a)*.5],[-.98+Math.cos(a+1)*.66,1.05+j(.5),Math.sin(a+1)*.62],.18,.6)}}
  else if(style==='bob'){fringe(...FRINGE.bob);sides(-.66);back(-.74,.96)}
  else if(style==='pony'){fringe(...FRINGE.pony);for(const e of [-1,1])add([.18,.95,e*.62],[.55,.72,e],[.55,-.5,e*.84],.17,.5);back(.12,.94);out.push([new THREE.TorusGeometry(.2,.1,8,14),at(-1.05,.82,0,1,1,1,0,Math.PI/2,0)]);for(const [z,l,k] of [[0,1,.36],[.16,.86,.28],[-.16,.9,.28],[.04,.72,.3]])add([-.92,.82,z*.3],[-1.95,1.25*l+.1,z],[-1.72-.1*k,-.85*l,z*2.1],k,.8)}
  return merge(out);
}
function patch(fn,n,m){const P=[],U=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const p=fn(i/n,j/m);P.push(p.x,p.y,p.z);U.push(i/n,j/m)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
/* Faces are drawn like animation cels: clear coloured eyes, lashes, soft lips. Also used for the close-up strip. */
const EYES={w:1.15,h:.86,iris:13.4,tall:19}, irisOf=k=>{const q=C(k.eyes).getHSL({});return C(0).setHSL(q.h,clamp(q.s*1.25+.12,0,.85),clamp(q.l,.30,.56))}; // clear, warm colours that still read from across the court
/* Expressions. lid: how high the upper and how low the lower lid sit; brow: height at the nose, in the middle and outside; mad: how far the lids are pulled in */
const MOOD={calm:[-18,20,[-32,-46,-40],0],cool:[-13,17,[-25,-36,-37],.25],sad:[-11,20,[-46,-46,-32],0],joy:[-18,20,[-40,-54,-42],0],blink:[-18,20,[-32,-46,-40],0],grit:[-14,16,[-18,-36,-43],.8],firm:[-15,18,[-18,-34,-42],.8],teeth:[-14,16,[-14,-33,-46],1],shout:[-17,19,[-16,-36,-47],1],roar:[-15,17,[-13,-33,-49],1],grin:[-15,16,[-24,-46,-46],.3],smile:[-17,18,[-33,-49,-41],0],beam:[-20,18,[-40,-57,-44],0],wink:[-19,18,[-36,-55,-44],0],wow:[-22,20,[-44,-61,-48],0],pout:[-12,19,[-45,-44,-29],0]};
/* What a player looks like in the moment of a spike, block or dive, and while getting ready for it */
const FACES={shout:['shout','grit'],roar:['roar','grit'],teeth:['teeth','teeth'],firm:['firm','firm'],cool:['cool','cool'],calm:['calm','calm'],grin:['grin','firm']};
const faceOf=l=>FACES[FOLK[l].face]||FACES.shout, ownMood=(l,m)=>FOLK[l].own?.[m]||m, moodsOf=l=>[...new Set([ownMood(l,'calm'),...faceOf(l),'blink',ownMood(l,'joy'),ownMood(l,'sad'),'shout'])];
function drawEyes(c,k,mood,cy=122,live=false){ // live: the opening is left in pure cyan, and the face shader puts a moving eye there
  const lash=k.lash,E=k.eye||[1,1,0,1],iris=irisOf(k),brow=C(k.hair).multiplyScalar(.72).lerp(C(k.skin),.1).getStyle(),skin=C(k.skin),fold=skin.clone().multiply(C('#b0605a')).getStyle(),line='#1d1216';
  for(const e of [-1,1]){c.save();c.translate(128+e*46,cy);c.scale(e*EYES.w*E[0],EYES.h*E[1]);c.rotate(-E[2]); // drawn for the right eye, mirrored for the left
    c.lineCap='round';c.lineJoin='round';
    if(mood==='blink'||mood==='joy'||mood==='wink'&&e>0){const up=mood!=='blink';c.fillStyle=line;c.beginPath();c.moveTo(-25,up?8:1);c.quadraticCurveTo(0,up?-24:20,28,up?5:-2);c.quadraticCurveTo(0,up?-12:29,-25,up?8:1);c.fill();c.strokeStyle=line;c.lineWidth=2.6;for(const i of lash?[0,1,2]:[0]){c.beginPath();c.moveTo(25-i*6,up?3-i*3:1+i*4);c.lineTo(33-i*5,up?-3-i*5:5+i*6);c.stroke()}}
    else{const [t,b,,mad]=MOOD[mood],hy=mad*7;
      const shape=()=>{c.beginPath();c.moveTo(-24,6+hy*.3);c.bezierCurveTo(-19,t+6+hy,-8,t+hy*.6,4,t);c.bezierCurveTo(16,t,24,t+8,27,mood==='sad'?4:-3);c.bezierCurveTo(23,b-6,14,b,3,b);c.bezierCurveTo(-9,b,-17,13,-24,6);c.closePath()};
      shape();c.fillStyle=live?'#0ff':'#fbf8f4';c.fill();c.save();shape();c.clip();if(!live){
      const r=EYES.iris*E[3],g=c.createLinearGradient(0,-22,0,20),ry=EYES.tall*E[3];g.addColorStop(0,iris.clone().multiplyScalar(.28).getStyle());g.addColorStop(.42,iris.clone().multiplyScalar(.7).getStyle());g.addColorStop(1,iris.clone().lerp(C('#fff2dc'),.42).getStyle());
      c.fillStyle=g;c.beginPath();c.ellipse(1,-1,r,ry,0,0,TAU);c.fill();
      c.lineWidth=1.1;for(let i=0;i<22;i++){const a=i/22*TAU,m=i%2?.9:.78;c.strokeStyle=i%3?'rgba(255,240,215,.20)':'rgba(25,10,20,.22)';c.beginPath();c.moveTo(1+Math.cos(a)*r*.45,-1+Math.sin(a)*ry*.45);c.lineTo(1+Math.cos(a)*r*m,-1+Math.sin(a)*ry*m);c.stroke()} // fine rays
      c.strokeStyle=iris.clone().multiplyScalar(.22).getStyle();c.lineWidth=2.2;c.beginPath();c.ellipse(1,-1,r,ry,0,0,TAU);c.stroke();c.fillStyle='#120b10';c.beginPath();c.ellipse(1,-1,r*.43,ry*.45,0,0,TAU);c.fill();
      }c.fillStyle=live?'rgba(0,120,120,.5)':'rgba(60,35,60,.26)';c.beginPath();c.moveTo(-32,t-14);c.lineTo(34,t-14);c.lineTo(32,t+16);c.quadraticCurveTo(4,t+4,-30,t+20);c.fill();c.restore(); // the lid's shadow, the inner corner
      if(!live){c.fillStyle='#fff';c.beginPath();c.ellipse(1-4.6*e,-8,3.8,5,0,0,TAU);c.fill();c.globalAlpha=.75;c.beginPath();c.ellipse(1+4.8*e,8,1.9,2.6,0,0,TAU);c.fill();c.globalAlpha=1}
      c.fillStyle=line;c.beginPath();c.moveTo(-26,8+hy*.3);c.bezierCurveTo(-20,t+2+hy,-9,t-5.5+hy*.6,4,t-6);c.bezierCurveTo(17,t-6,26,t+2,lash?36:31,mood==='sad'?4:lash?-9:-6);c.bezierCurveTo(28,t+12,20,t+5,4,t+2.2);c.bezierCurveTo(-8,t+2+hy*.5,-17,t+9+hy*.7,-26,8+hy*.3);c.fill();
      if(lash){c.strokeStyle=line;c.lineWidth=2.4;for(const [x,y,u,w] of lash===2?[[23,t+6,34,t-4]]:lash===3?[[22,t+5,30,t-6],[14,t,20,t-10],[5,t-4,8,t-12]]:[[22,t+5,31,t-5],[13,t,20,t-9]]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6,y-3,u,w);c.stroke()}}
      c.strokeStyle=fold;c.globalAlpha=.75;c.lineWidth=1.9;c.beginPath();c.moveTo(-8,b+.5);c.quadraticCurveTo(8,b+2.5,20,b-7);c.stroke();c.lineWidth=2.1;c.beginPath();if(k.lid!==0){c.moveTo(-17,t-3);c.quadraticCurveTo(2,t-14-(k.lid||0),27,t-3)}c.stroke();c.globalAlpha=1} // lower lid and the fold above
    // brows carry the mood
    const arch=k.arch||0,[y0,y1,y2]=MOOD[mood][2].map((v,i)=>v-(i===1?arch:0)),w=(k.brow||(lash?5:8))*.95;c.fillStyle=brow;c.beginPath();c.moveTo(-26,y0-w*.35);c.quadraticCurveTo(-2,y1-w*.95,35,y2);c.quadraticCurveTo(0,y1+w*.75,-24,y0+w);c.quadraticCurveTo(-28,y0+w*.3,-26,y0-w*.35);c.fill();
    c.strokeStyle=brow;c.lineWidth=1.7;for(let i=0;i<7;i++){const u=i/7,x=lerp(-24,18,u),y=lerp(y0,y1+w*.4,Math.min(1,u*1.5));c.beginPath();c.moveTo(x,y+w*.4);c.quadraticCurveTo(x+3,y-w*.1,x+9,y-w*.38);c.stroke()}c.restore()}
}
const faces={},faceY=y=>(.72-Math.asin(clamp(y,-1,1)))/1.74*256,faceX=(z,y)=>128-clamp(Math.asin(clamp(z/.8/Math.sqrt(Math.max(.05,1-y*y)),-1,1)),-1.1,1.1)/1.96*256; // where a point of the head lands on the painting
/* One sheet per expression. The material belongs to the player, and only its picture changes. */
const freed=t=>{t.onUpdate=()=>{t.onUpdate=null;t.image.width=t.image.height=0}; return t}; // once the picture is in the graphics memory, the painting itself can go: there are about 150 of them
const faceSize=look=>/^boss/.test(look)||SLOTS.some(s=>s.indexOf(look)>6)?256:touchy?384:512;
function facePic(look,mood){const all=faces[look]||(faces[look]={}),Z=all[mood]?0:faceSize(look);return all[mood]||(all[mood]=freed(paper(Z,Z,c=>{const k=FOLK[look],skin=C(k.skin),sh=skin.clone().multiply(C('#d98e86')),deep=skin.clone().multiply(C('#a85a56')),rgba=(q,a)=>`rgba(${[q.r,q.g,q.b].map(v=>Math.round(v*255)).join()},${a})`;c.scale(Z/256,Z/256);
  // the shadow the hair throws on the forehead: the same locks, a little lower, with a soft edge
  const F=FRINGE[k.style],veil=k.style==='tudung',band=faceY(hairline(0)-(k.style==='buzz'?.07:.05)),deepBand=k.style==='buzz'?2:F?10:6;if(!veil)for(let i=0;i<4;i++){c.fillStyle=rgba(sh,F?.3:.2);const o=i*1.9;c.beginPath();c.moveTo(0,0);c.lineTo(256,0);c.lineTo(256,band+deepBand+14+o);c.bezierCurveTo(200,band+o+deepBand,56,band+o+deepBand,0,band+deepBand+14+o);c.fill();
    if(F)for(const [z0,z1,y] of F[0]){const w=F[1]*62,x0=faceX((z0+z1)*.42,.6),y1=Math.min(.95,(y-.085)/(y<.085?TALL:1.06)),x1=faceX(z1*.94,y1),yy=faceY(y1)+o;c.beginPath();c.moveTo(x0-w,0);c.quadraticCurveTo(lerp(x0,x1,.6)-w*.8,yy*.62,x1,yy);c.quadraticCurveTo(lerp(x0,x1,.6)+w*.8,yy*.62,x0+w,0);c.fill()}}
  const glow=(x,y,rx,ry,col,a)=>{c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,rgba(col,a));g.addColorStop(.5,rgba(col,a*.55));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()},warm=skin.clone().lerp(C('#e0604e'),.5),eye=faceY(-.085),tip=faceY(-.40),lip=faceY(-.64);
  for(const e of [-1,1]){glow(128+e*60,tip-10,34,19,warm,mood==='joy'||mood==='shout'?.42:.26);glow(128+e*44,eye-13,34,15,sh,.5)}glow(128,tip,15,10,warm,.3); // cheeks, eyelids, nose
  drawEyes(c,k,mood,eye,true);c.lineCap='round';
  if(k.mark==='freckles'){c.fillStyle=rgba(deep,.55);for(const e of [-1,1])for(const [x,y] of [[30,-16],[38,-20],[46,-15],[36,-10],[45,-7],[54,-12],[24,-10]]){c.beginPath();c.arc(128+e*x,tip+y,1.5,0,TAU);c.fill()}}if(k.mark==='mole'){const [x,y]=k.moleAt||[168,6];c.fillStyle='#4a2a26';c.beginPath();c.arc(x,tip+y,2,0,TAU);c.fill()}
  if(k.mark==='dimples'&&/joy|beam|wink|smile|grin/.test(mood)){c.strokeStyle=rgba(deep,.75);c.lineWidth=2.2;for(const e of [-1,1]){c.beginPath();c.moveTo(128+e*44,lip-9);c.quadraticCurveTo(128+e*49,lip-2,128+e*45,lip+5);c.stroke()}}if(mood==='pout')for(const e of [-1,1])glow(128+e*46,lip-5,22,17,warm,.55);
  if(k.mark==='plaster'){c.save();c.translate(128,tip-16);c.rotate(-.12);c.fillStyle='#fff6e4';c.strokeStyle='#1c1218';c.lineWidth=1.6;c.beginPath();c.rect(-20,-5,40,10);c.fill();c.stroke();c.strokeStyle='#d9b98f';c.beginPath();c.moveTo(-8,-5);c.lineTo(-8,5);c.moveTo(8,-5);c.lineTo(8,5);c.stroke();c.restore()}
  glow(137,tip-9,8,17,sh,.5);c.fillStyle=rgba(sh,.5);c.beginPath();c.moveTo(117,tip+5);c.quadraticCurveTo(128,tip+1,139,tip+5);c.quadraticCurveTo(133,tip+9.5,128,tip+9.5);c.quadraticCurveTo(123,tip+9.5,117,tip+5);c.fill();c.strokeStyle=rgba(deep,.95);c.lineWidth=2.3;for(const e of [-1,1]){c.beginPath();c.moveTo(128+e*4.5,tip+7);c.quadraticCurveTo(128+e*8,tip+4.4,128+e*12,tip+6.8);c.stroke()} // under the nose
  c.strokeStyle=rgba(C('#fff6ea'),.35);c.lineWidth=3;c.beginPath();c.moveTo(129,tip-13);c.lineTo(129,tip-6);c.stroke();
  c.translate(128,lip);c.scale(1.18*(k.lipW||1),1.24*(k.lipH||1));c.translate(-128,-lip);
  const rose=skin.clone().lerp(C('#a83240'),k.lash?.42:.26);
  const wide={shout:1.5,roar:1.5,teeth:1.5,grin:1.5,wink:1.35,firm:1.35,cool:1.3}[mood]||1,Q=(col,l,w)=>{c.beginPath();c.moveTo(128+l[0]*wide,lip+l[1]);for(let i=2;i<l.length;i+=4)c.quadraticCurveTo(128+l[i]*wide,lip+l[i+1],128+l[i+2]*wide,lip+l[i+3]);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}},frown=MOOD[mood][3];
  if(frown>.7)for(const e of [-1,1])Q(rgba(deep,.7),[e*3.4/wide,eye-lip-15,e*5.4/wide,eye-lip-10,e*4/wide,eye-lip-5],1.4);
  if(mood==='joy'||mood==='beam'){const h=mood==='beam'?19:24,y=lip-6,up=4;c.fillStyle=rgba(rose,.9);c.beginPath();c.moveTo(98,y);c.quadraticCurveTo(128,y+up-9,158,y);c.quadraticCurveTo(152,y+h+5,128,y+h+5);c.quadraticCurveTo(104,y+h+5,98,y);c.fill();
    c.fillStyle='#5d1420';c.beginPath();c.moveTo(101,y);c.quadraticCurveTo(128,y+up,155,y);c.quadraticCurveTo(149,y+h,128,y+h);c.quadraticCurveTo(107,y+h,101,y);c.fill();c.save();c.clip();c.fillStyle='#e0727a';c.beginPath();c.ellipse(128,y+h+1,15,8,0,0,TAU);c.fill();c.fillStyle='#fdfaf5';c.beginPath();c.moveTo(101,y-2);c.quadraticCurveTo(128,y+up-2,155,y-2);c.lineTo(150,y+6);c.quadraticCurveTo(128,y+up+9,106,y+6);c.fill();c.restore();c.strokeStyle='#3a1219';c.lineWidth=2.4;c.beginPath();c.moveTo(99,y-1);c.quadraticCurveTo(128,y+up,157,y-1);c.stroke()}
  else if(mood==='shout'||mood==='roar'){const g=mood==='roar'?1.2:1,m=l=>l.map((v,i)=>i&1?(v+(g>1?-3:0))*(v>0?g*1.02:g):v*g),open=m([-18,5,-17,-10,0,-11,17,-10,18,5,23,17,15,23,9,28,0,28,-9,28,-15,23,-23,17,-18,5]); // corners dragged down and out, all the teeth
    Q(rgba(rose,.9),m([-21,6,-20,-14,0,-15,20,-14,21,6,27,19,17,26,10,32,0,32,-10,32,-17,26,-27,19,-21,6]));Q('#5a1019',open);c.save();c.clip();c.fillStyle='#d9606a';c.beginPath();c.ellipse(128,lip+25*g,13*g*wide,9*g,0,0,TAU);c.fill();Q('#fffdf8',m([-22,-14,0,-16,22,-14,24,2,15,2,0,-3,-15,2,-24,2,-22,-14]));Q('#f4efe6',m([-16,31,-14,22,-9,23,0,25,9,23,14,22,16,31,0,34,-16,31]));
    for(const e of [-1,1])Q('#fffdf8',m([e*9.5,-3,e*12,-3,e*14,-2,e*13,2,e*12,3.6,e*10.5,1,e*9.5,-3]));c.restore();Q('#3a0f15',open,2.3);for(const e of [-1,1])Q(rgba(deep,.8),[e*27*g,-7,e*33*g,5,e*29*g,17],1.7)}
  else if(mood==='teeth'){const o=[-20,4,-12,-8,0,-8,12,-8,20,4,22,13,14,12,0,8,-14,12,-22,13,-20,4];Q(rgba(rose,.8),[-23,5,-14,-11,0,-11,14,-11,23,5,25,16,15,15,0,11,-15,15,-25,16,-23,5]);Q('#fffdf8',o);c.save();c.clip();Q('#6b2a30',[-21,8,0,-3,21,8],1.5);c.globalAlpha=.5;for(const x of [-14,-8.5,-3,3,8.5,14])Q('#6b2a30',[x,-9,x*1.05,2,x*1.1,14],1.1);c.restore();Q('#3a0f15',o,2.3);for(const e of [-1,1])Q(rgba(deep,.8),[e*27,-6,e*31,3,e*28,13],1.7)}
  else if(mood==='wow'){const o=[-9,0,-8,-11,0,-11,8,-11,9,0,9,16,0,16,-9,16,-9,0];Q(rgba(rose,.85),o.map(v=>v*1.34));Q('#5a1019',o);c.save();c.clip();c.fillStyle='#d9606a';c.beginPath();c.ellipse(128,lip+12,6,4,0,0,TAU);c.fill();c.restore();Q('#3a0f15',o,2)}
  else if(mood==='pout'){Q(rgba(rose,.7),[-9,1,-4,-6,0,-3.5,4,-6,9,1,0,0,-9,1]);Q(rgba(rose,.55),[-8,1,0,13,8,1,0,1,-8,1]);Q('#6a2a2c',[-11,4,0,-3,11,4],2.5)}
  else if(mood==='grin'||mood==='wink'){const o=[-23,-6,0,1,23,-6,20,13,0,14,-20,13,-23,-6];Q('#fffdf8',o);c.save();c.clip();Q('#8a4a4e',[-22,1,0,8,22,1],1.3);c.globalAlpha=.4;for(const x of [-15,-9,-3,3,9,15])Q('#8a4a4e',[x,-6,x,4,x*.9,14],1);c.restore();Q('#3a0f15',o,2.3);for(const e of [-1,1])Q(rgba(deep,.85),[e*24,-11,e*29,-7,e*26,0],1.9);Q(rgba(deep,.5),[-8,18,0,20,8,18],1.6)}
  else if(mood==='firm'||mood==='cool'){const d=mood==='firm'?3.6:1.4;Q(rgba(rose,.5),[-12,d,-4,-5,0,-3.4,4,-5,12,d,0,2,-12,d]);Q(rgba(rose,.34),[-10,1.5,0,11,10,1.5,0,2,-10,1.5]);Q('#43181c',[-14,d+.6,0,-2.6,14,d+.6],2.1);Q(rgba(deep,.55),[-6,12,0,10.4,6,12],1.5)}
  else if(mood==='grit'){c.fillStyle=rgba(rose,.8);c.beginPath();c.moveTo(106,lip-3);c.quadraticCurveTo(128,lip-10,150,lip-3);c.quadraticCurveTo(148,lip+10,128,lip+10);c.quadraticCurveTo(108,lip+10,106,lip-3);c.fill();c.fillStyle='#fdfaf5';c.beginPath();c.moveTo(109,lip-2);c.quadraticCurveTo(128,lip-7,147,lip-2);c.quadraticCurveTo(144,lip+7,128,lip+7);c.quadraticCurveTo(112,lip+7,109,lip-2);c.fill();c.strokeStyle='#3a1219';c.lineWidth=2.2;c.stroke();c.lineWidth=1.3;c.beginPath();c.moveTo(110,lip+1);c.quadraticCurveTo(128,lip+1,146,lip+1);c.stroke();c.globalAlpha=.4;c.beginPath();for(const x of [116,122,128,134,140]){c.moveTo(x,lip-4);c.lineTo(x,lip+6)}c.stroke();c.globalAlpha=1}
  else{const m=mood==='sad'?-5:mood==='smile'?7:3;c.fillStyle=rgba(rose,.55);c.beginPath();c.moveTo(109,lip-m*.5);c.quadraticCurveTo(121,lip-5,128,lip-3.5);c.quadraticCurveTo(135,lip-5,147,lip-m*.5);c.quadraticCurveTo(128,lip+m,109,lip-m*.5);c.fill();c.fillStyle=rgba(rose,.38);c.beginPath();c.moveTo(112,lip);c.quadraticCurveTo(128,lip+13,144,lip);c.quadraticCurveTo(128,lip+m,112,lip);c.fill();
    c.strokeStyle='#6a2a2c';c.lineWidth=2.8;c.beginPath();c.moveTo(108,lip-m*.7);c.quadraticCurveTo(128,lip+m,148,lip-m*.9);c.stroke();c.strokeStyle=rgba(sh,.9);c.lineWidth=2.6;c.beginPath();c.moveTo(119,lip+13);c.quadraticCurveTo(128,lip+15,137,lip+13);c.stroke()}})))}
const faceMats={};
function faceMat(look){if(faceMats[look])return faceMats[look];
  const k=FOLK[look],E=k.eye||[1,1,0,1],q=irisOf(k),w={uGaze:{value:new THREE.Vector2()},uIris:{value:new THREE.Vector3(q.r,q.g,q.b)},uEyeA:{value:new THREE.Vector4(EYES.w*E[0],EYES.h*E[1],E[2],faceY(-.085))},uEyeB:{value:new THREE.Vector2(EYES.iris*E[3],EYES.tall*E[3])}};
  const m=faceMats[look]=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.03,depthWrite:false,side:THREE.DoubleSide,map:facePic(look,'calm')});m.extensions={derivatives:true};m.userData.gaze=w.uGaze.value;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,w);s.fragmentShader='uniform vec2 uGaze,uEyeB;uniform vec3 uIris;uniform vec4 uEyeA;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec4 t=texture2D(map,vUv,-1.1);float key=clamp(min(t.g,t.b)-t.r,0.,1.);
    if(key>.05){vec2 p=vec2(vUv.x,1.-vUv.y)*256.-vec2(128.,uEyeA.w);float e=p.x<0.?-1.:1.;p.x=(p.x*e-46.)/uEyeA.x;p.y/=uEyeA.y;float cs=cos(uEyeA.z),sn=sin(uEyeA.z);p=vec2(p.x*cs-p.y*sn,p.x*sn+p.y*cs);
      vec2 at=vec2(1.+uGaze.x*e,-1.+uGaze.y),q=(p-at)/uEyeB;float d=length(q),w=max(fwidth(d),.02),a=atan(q.y,q.x);
      vec3 iris=mix(uIris*.34,uIris*.95,smoothstep(-.75,.35,q.y));iris=mix(iris,min(uIris*1.35+.16,vec3(1.)),smoothstep(.25,.95,q.y)*.8);
      iris*=1.+.16*sin(a*23.)*smoothstep(.45,.6,d)*(1.-smoothstep(.8,.95,d));iris=mix(iris,uIris*.20,smoothstep(.80,.90,d));iris=mix(vec3(.05,.03,.05),iris,smoothstep(.40-w,.40+w,d));
      vec3 eye=mix(iris,vec3(.985,.975,.965),smoothstep(1.-w,1.+w,d));vec2 h=(p-at*.75-vec2(-4.8*e,-8.2))/vec2(4.2,5.4),h2=(p-at*.75-vec2(5.*e,8.5))/vec2(2.3,2.9);
      eye=mix(eye,vec3(1.),1.-smoothstep(1.-w*3.,1.+w*3.,length(h)));eye=mix(eye,vec3(1.),.7*(1.-smoothstep(1.-w*5.,1.+w*5.,length(h2))));t.rgb=max(t.rgb-vec3(0.,key,key),0.)+eye*key;}
    diffuseColor*=t;`)};m.customProgramCacheKey=()=>'face';return m}
function forgetFace(look){for(const m in faces[look]||{})faces[look][m].dispose();delete faces[look];faceMats[look]?.dispose();delete faceMats[look]}
/* ---------- Shoes ---------- */
const mix=(T,t)=>{let i=0;while(i<T.length-2&&T[i+1][0]<t)i++;const a=T[i],b=T[i+1],u=clamp((t-a[0])/(b[0]-a[0]),0,1),k=u*u*(3-2*u);return a.slice(1).map((v,n)=>lerp(v,b[n+1],lerp(u,k,.6)))};
/* An indoor court shoe. The outline runs heel to toe; the upper rises over it, opens at the ankle and dips inside. */
const LAST=[[-.86,.68,1.2,.30],[-.5,.71,1.14,.28],[-.1,.70,1.12,.25],[.35,.70,1.16,.25],[.62,.72,.97,.25],[1,.76,.76,.26],[1.35,.74,.62,.28],[1.86,.66,.50,.34]]; // x, half width, top of the upper, top of the sole
const shoeX=u=>lerp(-.86,1.86,.5-.5*Math.cos(u*Math.PI)),shoeU=x=>Math.acos(clamp(1-2*(x+.86)/2.72,-1,1))/Math.PI,shoeW=u=>Math.pow(Math.max(0,Math.sin(u*Math.PI)),.6);
function shoeGeo(){
  const parts=[],add=(f,nu,nv,v0,v1,ends)=>{const g=outward(patch((u,v)=>f(u,v),nu,nv),.4,.35),p=[],N=g.attributes.normal;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)if(ends(i/nu)){const d=ends(i/nu),y=v0?0:d<0?.25*j/nv*(nv-j)/nv:.5;N.setXYZ(j*(nu+1)+i,...V(d,y,0).normalize().toArray())}for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(i/nu,lerp(v0,v1,j/nv));g.setAttribute('uv',new THREE.Float32BufferAttribute(p,2));parts.push(g)};
  add((u,v)=>{const x=shoeX(u),[w0,h0,y0]=curve(LAST,x),e=shoeW(u),w=w0*e*.97,s=1-Math.abs(v*2-1),side=v<.5?-1:1,a=s*Math.PI/2,toe=clamp((x-1.2)/.66,0,1),h=y0+(h0-y0)*(toe>0?Math.pow(Math.max(0,1-toe*toe),.5):1)*1;
    const A=[w*Math.pow(Math.cos(a),.72),y0+(h-y0)*Math.pow(Math.sin(a),.8)];
    const P=[[0,w,y0],[.3,w*1.0,lerp(y0,h,.45)],[.55,w*.93,lerp(y0,h,.84)],[.68,w*.84,h],[.76,w*.74,h-.03],[.84,w*.66,h-.2],[1,0,.62]],B=curve(P,s),open=ease((x+.8)/.2)*ease((.44-x)/.2);
    const z=lerp(A[0],B[0],open),y=lerp(A[1],B[1],open),back=clamp((-.45-x)/.41,0,1)*(1-open);return V(x-back*.06*Math.sin(clamp((y-y0)/.9,0,1)*Math.PI),y,side*z)},26,18,0,.75,u=>u<1e-6?-1:u>1-1e-6?1:0);
  add((u,v)=>{const x=shoeX(u>.5?2-u*2:u*2),side=u>.5?-1:1,[w0,,y0]=curve(LAST,x),e=shoeW(u>.5?2-u*2:u*2),lift=.03*Math.pow(clamp((x-1.25)/.6,0,1),2),[k,y]=curve([[0,0,0],[.2,.97,0],[.3,1.03,.05],[.62,1.06,.6],[.85,1.03,1.02],[1,.93,1.03]],v),c=.5,o=Math.hypot(e,.001);return V(c+(x-c)*(k<.9?k:1+(k-1)*.55),lerp(lift,y0,Math.max(0,y)),side*w0*e*k)},40,7,.77,1,()=>0);
  const out=new THREE.BufferGeometry();for(const k of ['position','normal','uv']){const a=[];for(const q of parts)for(const v of q.attributes[k].array)a.push(v);out.setAttribute(k,new THREE.Float32BufferAttribute(a,k==='uv'?2:3))}const I=[];let at0=0;for(const q of parts){for(const i of q.index.array)I.push(i+at0);at0+=q.attributes.position.count}out.setIndex(I);return out;
}
/* Painted once for every shoe: red, green and blue together are white or grey, extra green takes the team colour, extra blue is gum rubber. */
const shoePaint=()=>paper(1024,1024,c=>{
  const grey=k=>{const n=Math.round(k*255);return`rgb(${n},${n},${n})`},dye=(k=1)=>`rgb(0,${Math.round(k*255)},0)`,U=x=>shoeU(x)*1024,S=1024*.75,both=f=>{for(const e of [0,1]){c.save();if(e){c.translate(0,S);c.scale(1,-1)}f();c.restore()}},H=s=>s*S/2;
  const shape=(col,...p)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,s],i)=>i?c.lineTo(U(x),H(s)):c.moveTo(U(x),H(s)));c.closePath();c.fill()},stitch=(col,...p)=>{c.strokeStyle=col;c.lineWidth=2.4;c.setLineDash([9,6]);c.beginPath();p.forEach(([x,s],i)=>i?c.lineTo(U(x),H(s)):c.moveTo(U(x),H(s)));c.stroke();c.setLineDash([])};
  c.fillStyle=grey(.96);c.fillRect(0,0,1024,S);
  both(()=>{
    c.fillStyle=grey(.84);for(let x=.62;x<1.45;x+=.055)for(let s=.16,j=0;s<.96;s+=.05,j++)c.fillRect(U(x+(j&1)*.027),H(s),7,7); // mesh over the toes
    shape(grey(.9),[1.34,0],[1.25,.4],[1.22,1],[1.86,1],[1.86,0]);stitch(grey(.62),[1.325,0],[1.235,.4],[1.205,1]); // toe cap
    shape(dye(.95),[-.86,0],[-.5,0],[-.42,.3],[-.52,.58],[-.72,.7],[-.86,.72]);stitch(dye(.55),[-.54,0],[-.46,.3],[-.56,.56]); // heel
    shape(grey(.3),[.16,0],[.66,0],[.44,.62],[.2,.62]);shape(dye(1),[.2,0],[.62,0],[.41,.62],[.23,.62]);shape(grey(.96),[.36,0],[.42,0],[.325,.62],[.3,.62]); // the coloured side
    shape(grey(.22),[-.74,.735],[.4,.735],[.4,1],[-.74,1]);c.strokeStyle=dye(.9);c.lineWidth=9;c.beginPath();c.moveTo(U(-.8),H(.71));c.lineTo(U(.34),H(.71));c.stroke(); // lining and its edge
    shape(grey(.8),[.3,.6],[1.02,.66],[1.12,.84],[1.12,1],[.3,1]);shape(grey(.93),[.34,.8],[1.02,.84],[1.06,1],[.34,1]);stitch(grey(.55),[.34,.625],[1.0,.685],[1.09,.84]); // eyelets and tongue
  });
  for(let i=0;i<6;i++){const x=.44+i*.105,y0=H(.72),y1=S-y0,w=15;for(const [o,col] of [[4,grey(.35)],[0,grey(1)]]){c.strokeStyle=col;c.lineWidth=w+o*2;c.lineCap='round';for(const e of i<5?[0,1]:[0]){c.beginPath();c.moveTo(U(x),e?y1:y0);c.lineTo(U(x+(i<5?.06:0)),e?y0:y1);c.stroke()}}c.fillStyle=grey(.25);for(const y of [y0,y1]){c.beginPath();c.arc(U(x),y,5,0,7);c.fill()}} // laces
  const y=v=>S+1024*.02+(v)*1024*.23;c.fillStyle=`rgb(0,0,255)`;c.fillRect(0,S,1024,y(.34)-S);c.fillStyle=grey(.97);c.fillRect(0,y(.34),1024,1024);c.fillStyle=dye(.95);c.fillRect(0,y(.66),1024,15);c.fillStyle=grey(.75);c.fillRect(0,y(.34),1024,5);
},{flipY:false,anisotropy:2});
const faceOn={};let faceSheets;const sizeStep=px=>px>420?0:px>95?1:2;
function buildPeople(){
  const N=34,make=(name,g,n,line,look=CLOTH,mode='',mat={},cast=false)=>{const m=new THREE.InstancedMesh(g,cel(mat,{...look,mode}),n*N),extra=q=>{const o=new THREE.InstancedMesh(g,q,n*N);o.instanceMatrix=m.instanceMatrix;return o};m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*N*3),3);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.layers.enable(1);
    const b=batch[name]={g:lighter(name.replace('rshoe','shoe'),g),px:0,m,o:line?extra(ink(line,undefined,mode)):null,c:cast?extra(cast2(mode)):null,i:0,skin:look.kind===1};if(b.c)b.c.layers.set(2);b.m.layers.enable(4);b.o?.layers.enable(4);for(const q of [b.m,b.o,b.c])if(q){q.frustumCulled=false;scene.add(q)}}; // the thing itself, its outline, and what the lamps see of it
  const shoe=shoeGeo(),paint=shoePaint();make('shoe',shoe,2,0,{kind:0,shoe:true},'',{map:paint},true);make('rshoe',shoe,2,0,{kind:0,shoe:'dyed'},'',{map:paint},true);
  make('head',bend(new THREE.SphereGeometry(1,40,36),v=>{const a=Math.atan2(v.z,v.x),n=a-.58*Math.sin(a),r=Math.hypot(v.x,v.z);headShape(v.set(r*Math.cos(n),v.y,r*Math.sin(n)))},.7),1,.35,HEAD,'',{},true);
  for(const s of new Set([...Object.keys(STYLE_NAMES),...Object.values(FOLK).map(f=>f.style)]))s==='tudung'?[0,1,2,3].forEach(w=>veilGeo(w).forEach((g,i)=>{if(i<2||!w)make(['hair-tudung'+w,'wrap'+w,'inner'][i],g,1,i===2?0:.3,{kind:2,ground:0},i===1?'drape':'',{side:THREE.DoubleSide},i<2)})):make('hair-'+s,hairGeo(s),1,.3,HAIR,'sway',{},true);
  make('headband',bend(new THREE.TorusGeometry(1,.07,8,40).rotateX(Math.PI/2),v=>v.set(v.x*(v.x>0?.98:1.06),v.y*1.9+.44+v.x*.06,v.z*.87)),1,.25);
  const frame=()=>bend(new THREE.TorusGeometry(.245,.026,6,40),v=>{const a=Math.atan2(v.y,v.x),x=Math.cos(a),y=Math.sin(a),sq=q=>Math.sign(q)*Math.pow(Math.abs(q),.34);v.x+=sq(x)*.262-x*.245;v.y+=sq(y)*.172-y*.245}); // a rounded box
  make('glasses',merge([...[-1,1].map(e=>[frame(),at(1,-.1,e*.31,1,1,1,0,Math.PI/2+e*.26,0)]),[new THREE.CylinderGeometry(.026,.026,.12,6),at(1.06,-.07,0,1,1,1,Math.PI/2,0,0)],...[-1,1].map(e=>[new THREE.CylinderGeometry(.022,.022,.8,6),at(.55,-.05,e*.72,1,1,1,0,e*.42,Math.PI/2)])]),1,0);
  make('ear',merge([[new THREE.SphereGeometry(1,12,8),at(0,0,0,.082,.145,.02)],[new THREE.TorusGeometry(.1,.02,7,22,4.6),at(-.012,.03,.012,.88,1.3,1.1,0,0,-.75)],[new THREE.TorusGeometry(.058,.014,6,14,3.6),at(-.012,.0,.016,.8,1.35,1,0,0,-.95)],[new THREE.SphereGeometry(1,8,6),at(.06,-.015,.01,.022,.034,.026)],[new THREE.SphereGeometry(1,10,8),at(.02,-.135,.004,.046,.055,.024)]]),2,0,SKIN);
  unpackBody();const sheet=patch((u,v)=>{const a=lerp(.98,-.98,u),b=lerp(-1.02,.72,v);return headShape(V(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b))).multiplyScalar(1.014)},36,42),none=new THREE.MeshBasicMaterial();faceSheets=lighter('sheet',sheet);
  for(const k in FOLK){const f=faceOn[k]=new THREE.Mesh(sheet,none);f.layers.enable(1);f.layers.enable(4);f.matrixAutoUpdate=false;f.frustumCulled=false;f.visible=false;f.renderOrder=1;scene.add(f)}
  const sh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:blurry('rgba(50,10,0,.5)'),transparent:true,depthWrite:false}),N);sh.frustumCulled=false;scene.add(sh);batch.shade={m:sh,i:0};
}
const earDrawn={'-1':at(-.05,-.1,-.79,1.5,1.4,1.5,0,-.42,0),1:at(-.05,-.1,.79,1.5,1.4,1.5,0,.42,0)};
const _m2=new THREE.Matrix4(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_a=V(),_b=V(),_d=V(),_s=V(),UP=V(0,1,0),colours={};
const hue=h=>colours[h]||(colours[h]=C(h));
function put(name,mat,col){const b=batch[name];b.m.setMatrixAt(b.i,mat);if(col)b.m.setColorAt(b.i,hue(col));b.i++;if(HU.px>b.px)b.px=HU.px}

/* The reflection in the floor is blurred: the lightest models do */
function mirrorModels(on){for(const k in HU.who){const H=HU.who[k];if(H.mesh.visible)H.mesh.geometry=on?H.geo[H.px>420?4:5]:H.geo[H.lod]}for(const k in batch){const b=batch[k];if(b.g&&b.i)b.m.geometry=on?b.g[b.px>420?1:2]:b.g[sizeStep(b.px)]}for(const k in faceOn){const f=faceOn[k];if(f.visible)f.geometry=faceSheets[on?2:f.userData.step]}}

/* ---------- Drawing one person (how they move is in motion.js) ---------- */
const motion=new Map();
/* Draws one person. When the pose changes, the difference fades away over a moment, so nothing snaps. */
function drawPerson(o){
  const k=FOLK[o.look],t=o.t+(o.seed||0),dt=Math.min(.05,o.dt||.016),[mode,q,st]=moveBody(o,t,dt);
  const lag=st.lag,go=V(o.x,o.y+q[4],o.z).sub(st.at).divideScalar(dt);st.at.set(o.x,o.y+q[4],o.z);if(go.length()>1400)go.set(0,0,0);go.multiplyScalar(-.022).clampLength(0,9);st.vel.addScaledVector(go.sub(lag),190*dt).multiplyScalar(Math.exp(-9*dt));lag.addScaledVector(st.vel,dt);if(!(lag.length()<14))lag.set(0,0,0); // hair and hems trail on a spring
  const H=drawHuman(o,q,st,mode,lag.clone().multiplyScalar(.3));drawHead(H,o,st,mode,lag); // match shirts hang closer than hair
  for(const [an,fw,uu] of [H.ankleL,H.ankleR]){const own=k.gear?.shoe||o.shoes,a2=an.clone().addScaledVector(uu,-(H.floor*H.K-1.2)).addScaledVector(fw,1.5),f2=fw.clone(),u2=uu.clone(),r2=f2.clone().cross(u2);_m.makeBasis(f2.multiplyScalar(H.K*.9),u2.multiplyScalar(H.K*.68),r2.multiplyScalar(H.K*.58)).setPosition(a2.x,a2.y-3,a2.z);if(own&&!pale(own))put('rshoe',_m,own);else put('shoe',_m,k.gear?.shoe||'#2a2d38')}
  const s=1/(1+o.y*.012);_m.identity();put('shade',_m.makeScale(66*s+14,1,54*s+12).setPosition(o.x,.9,o.z));
}
function beginPeople(){beginHumans();for(const k in batch)batch[k].i=batch[k].px=0;for(const k in faceOn)faceOn[k].visible=false}
function endPeople(){endHumans();for(const k in batch){const b=batch[k];b.m.count=b.i;if(b.g&&b.i){const g=b.g[sizeStep(b.px)];b.m.geometry=g;if(b.o)b.o.geometry=g;if(b.c)b.c.geometry=b.g[b.px>420?1:2]}b.m.instanceMatrix.needsUpdate=true;if(b.m.instanceColor)b.m.instanceColor.needsUpdate=true;if(b.o)b.o.count=b.i;if(b.c)b.c.count=b.i}}
