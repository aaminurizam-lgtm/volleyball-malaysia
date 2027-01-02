'use strict';
/* The realistic people. Every player is mixed from real body and face shapes (body-data.js), dressed, and moved by a skeleton of 60 bones.
   Lengths in the data are tenths of a metre; HK turns them into the measures of the game. */
const HU={who:{},rows:0,top:{}}, NBONE=60, ROWS=48;
const BN={};
/* The same model with fewer triangles, for when it is small in the picture: [full, light, lightest] */
let lodList=null;
function lighter(name,g){
  const e=LOD_MAP[name];if(!e||e[2]!==g.attributes.position.count)return[g,g,g];
  if(!lodList){const b=atob(LOD_BYTES),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);lodList=new Uint16Array(u.buffer);LOD_BYTES=''}
  return[g,...[0,1].map(i=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(lodList.slice(e[i][0],e[i][0]+e[i][1]),1));return q})];
}
function unpackBody(){
  const bin=atob(BODY_BYTES),n=bin.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=bin.charCodeAt(i);BODY_BYTES='';
  const K={i2:Int16Array,u2:Uint16Array,u1:Uint8Array,f4:Float32Array,i1:Int8Array},D=HU.d={},M=BODY_MAP;
  for(const k in M)if(k!=='names')D[k]=new K[M[k].t](u.buffer,M[k].o,M[k].n);
  const N=HU.n=M.names;N.bones.forEach((b,i)=>BN[b]=i);HU.jn={};N.joints.forEach((j,i)=>HU.jn[j.replace('____head','')]=N.na+i);HU.q=k=>M[k].q;
  for(const s of ['male','female']){ // what all men share, and all women
    const T=HU.top[s]={src:D[s+'.src'],mix:D[s+'.mix'],par:D[s+'.par'],kind:D[s+'.kind'],rt:D[s+'.rt'],n:D[s+'.par'].length,ix:[0,1,2,3].map(i=>new THREE.BufferAttribute(D[s+'.i'+i],1))},R=T.rt.length;
    const pick=(a,w,C)=>{const o=new C(R*w);for(let i=0;i<R;i++)for(let j=0;j<w;j++)o[i*w+j]=a[T.rt[i]*w+j];return o};
    T.at={uv:new THREE.BufferAttribute(D[s+'.uv'],2),bi:new THREE.BufferAttribute(pick(D[s+'.bone'],4,Uint8Array),4),bw:new THREE.BufferAttribute(pick(D[s+'.bw'],4,Uint8Array),4,true),dat:new THREE.BufferAttribute(pick(D[s+'.dat'],4,Uint8Array),4,true)};
    {const at0=new THREE.BufferGeometry();at0.setAttribute('position',new THREE.BufferAttribute(new Float32Array(R*3),3));for(const g of lighter('body-'+s,at0).slice(1))T.ix.push(g.index||T.ix[3])} // two lighter ones, for a player who is small in the picture
    // neighbours, for hanging the cloth
    const I=T.ix[0].array,near=T.near=Array.from({length:T.n},()=>[]),edge={};const add=(a,b)=>{if(!near[a].includes(b))near[a].push(b);if(!near[b].includes(a))near[b].push(a);const k=a<b?a*65536+b:b*65536+a;edge[k]=(edge[k]||0)+1};T.tri=new Uint16Array(I.length);for(let i=0;i<I.length;i++)T.tri[i]=T.rt[I[i]];
    for(let i=0;i<I.length;i+=3){const a=T.tri[i],b=T.tri[i+1],c=T.tri[i+2];if(T.kind[a]>=6&&T.kind[a]!==11&&T.par[a]<0&&T.par[b]<0&&T.par[c]<0){add(a,b);add(b,c);add(c,a)}}
    T.rim=new Uint8Array(T.n);const rn={};for(const k in edge)if(edge[k]===1){const a=Math.floor(k/65536),b=k%65536;T.rim[a]=T.rim[b]=1;(rn[a]=rn[a]||[]).push(b);(rn[b]=rn[b]||[]).push(a)}for(const k in rn)near[k]=rn[k];
  }
  HU.boneA=new Float32Array(NBONE*3*ROWS*4);HU.boneT=new THREE.DataTexture(HU.boneA,NBONE*3,ROWS,THREE.RGBAFormat,THREE.FloatType);HU.boneT.needsUpdate=true;
}
/* ---------- One person's own shape ---------- */
const HK=7.25;
function seeded(t){let s=[...t].reduce((a,c)=>(a*131+c.charCodeAt(0))%2147483647,7);const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<6;i++)r();return r}
const skinTone=h=>{const c=C(h);return c.r*.35+c.g*.5+c.b*.15};
function recipe(look){ // the same player always gets the same body
  const k=FOLK[look],sex=k.lash?'female':'male',r=seeded(k.eye&&k.head?[...k.eye,...k.head].map(v=>v.toFixed(4)).join(''):look+'face'),lum=skinTone(k.skin),tri=()=>r()+r()-1;
  const race={caucasian:clamp((lum-.52)/.18,0,1),african:clamp((.56-lum)/.16,0,1),asian:0};if(k.from){race.caucasian*=1-k.from.asian;race.african*=1-k.from.asian*.6;race.asian=k.from.asian}else race.asian=clamp(1-race.caucasian-race.african,0,1)*.6;
  for(const q in race)race[q]=Math.max(0,race[q]+tri()*.16);const sum=race.caucasian+race.african+race.asian||1;for(const q in race)race[q]/=sum;
  const big=k.big||1,girl=sex==='female',strong=clamp((girl?.62:.35)+tri()*(girl?.3:.4)+(big>1.03?.2:0)-(big<1?.25:0),0,1);
  return{sex,race,strong,limbs:girl?.45+strong*.55:0,K:HK*(girl?.965:1)*(1+(big-1)*(girl?.8:.55))*(1+tri()*(girl?.03:.014))}; // limbs: how much training shows in the arms, shoulders and legs
}
const Hm=new THREE.Matrix4();
function makeHuman(look){
  const k=FOLK[look],R=recipe(look),T=HU.top[R.sex],D=HU.d,N=HU.n,n=D.base.length,P=new Float32Array(n),q0=HU.q('base');for(let i=0;i<n;i++)P[i]=D.base[i]/q0;
  const plus=(key,w)=>{if(w<.01)return;const a=D[key],s=w/HU.q(key);for(let i=0;i<n;i++)P[i]+=a[i]*s};const L=R.sex[0];plus('pre.'+L+0,1-R.strong);plus('pre.'+L+1,R.strong);for(const q in R.race)plus(`race.${q}.${R.sex}`,R.race[q]);
  const J=i=>V(P[i*3],P[i*3+1],P[i*3+2]),rest=N.bones.map((b,i)=>J(N.na+i)),tip={};for(const j in HU.jn)if(HU.jn[j]>=N.na+NBONE)tip[j.replace('____tail','')]=J(HU.jn[j]);
  // every point, then its slope
  const m=T.n,A=new Float32Array(m*3),B=new Float32Array(m*3);for(let i=0;i<m;i++)for(let c=0;c<4;c++){const w=T.mix[i*4+c]/65535;if(w){const a=T.src[i*4+c]*3;A[i*3]+=P[a]*w;A[i*3+1]+=P[a+1]*w;A[i*3+2]+=P[a+2]*w}}
  const slope=(X,Y)=>{Y.fill(0);const t=T.tri;for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;if(T.par[t[i]]>=0||T.par[t[i+1]]>=0||T.par[t[i+2]]>=0)continue;const ux=X[b]-X[a],uy=X[b+1]-X[a+1],uz=X[b+2]-X[a+2],vx=X[c]-X[a],vy=X[c+1]-X[a+1],vz=X[c+2]-X[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const v of [a,b,c]){Y[v]+=x;Y[v+1]+=y;Y[v+2]+=z}}for(let i=0;i<m*3;i+=3){const l=Math.hypot(Y[i],Y[i+1],Y[i+2])||1;Y[i]/=l;Y[i+1]/=l;Y[i+2]/=l}};
  athlete(T,A,R,rest);slope(A,B);hang(T,A,B,R,rest);slope(A,B);
  const DT=D[R.sex+'.dat'];for(let i=0;i<m;i++)if(T.kind[i]===0&&DT[i*4+2]){const s=DT[i*4+2]/255*.13;for(let c=0;c<3;c++)A[i*3+c]-=B[i*3+c]*s} // skin tucks in under the clothes
  for(let i=0;i<m;i++){const p=T.par[i];if(p>=0){const th=T.kind[i]===9?.03:.07;for(let c=0;c<3;c++){A[i*3+c]=A[p*3+c]-B[p*3+c]*th;B[i*3+c]=-B[p*3+c]}}}
  const rt=T.rt,rn=rt.length,pos=new Float32Array(rn*3),nor=new Int8Array(rn*4);for(let i=0;i<rn;i++){const a=rt[i]*3;for(let c=0;c<3;c++){pos[i*3+c]=A[a+c];nor[i*4+c]=Math.round(B[a+c]*127)}}
  const pa=new THREE.BufferAttribute(pos,3),na=new THREE.BufferAttribute(nor,4,true),geo=T.ix.map(ix=>{const g=new THREE.BufferGeometry();g.setAttribute('position',pa);g.setAttribute('nor',na);for(const q in T.at)g.setAttribute(q,T.at[q]);g.setIndex(ix);return g});
  const H={look,R,T,K:R.K,rest,tip,geo,A,B,row:HU.rows++%ROWS,key:bodyKey(look)};H.row=freeRow();frames(H);H.mat=bodyMat(H,k);H.mesh=new THREE.Mesh(geo[0],H.mat);H.cast=new THREE.Mesh(geo[1],castMat(H));H.mesh.layers.enable(1);H.cast.layers.set(2);H.line=new THREE.Mesh(geo[0],lineMat(H));H.mesh.layers.enable(4);H.line.layers.enable(4);for(const q of [H.mesh,H.cast,H.line]){q.frustumCulled=false;q.matrixAutoUpdate=false;q.visible=false;scene.add(q)}
  return H;
}
const freeRow=()=>{const used=new Set(Object.values(HU.who).map(h=>h.row));for(let i=0;i<ROWS;i++)if(!used.has(i))return i;return 0};
function bodyKey(look){const k=FOLK[look];return[k.skin,k.lash,k.big,k.eye,k.head].join()}
function dropHuman(look){const H=HU.who[look];if(!H)return;for(const q of [H.mesh,H.cast,...(H.hair||[])]){scene.remove(q);if(q.material.dispose)q.material.dispose()}H.geo.forEach(g=>{for(const q of ['uv','bi','bw','dat','mid'])g.deleteAttribute(q);g.index=null;g.dispose()});delete HU.who[look]}
function humanOf(look){let H=HU.who[look];if(H&&H.key!==bodyKey(look)){dropHuman(look);H=null}return H||(HU.who[look]=makeHuman(look))}
/* Arms, shoulders and legs of someone who trains: [from, to, how much at each part of the way]. The trunk stays as the library made it */
const TRAINED=[['up1','fo1',[[0,.10],[.16,.17],[.34,.08],[.56,.13],[.85,.03],[1,.02]]],['fo1','hand',[[0,.02],[.24,.14],[.6,.05],[1,0]]],['th1','sh1',[[0,0],[.25,.03],[.5,.07],[.8,.06],[1,.01]]],['sh1','foot',[[0,.01],[.28,.15],[.55,.07],[.85,0],[1,0]]]];
function athlete(T,A,R,rest){
  if(!R.limbs)return;const D=HU.d,bi=D[R.sex+'.bone'],bw=D[R.sex+'.bw'],seg={};
  for(const E of ['L','R'])for(const [a,b,c] of TRAINED){const p=rest[BN[a+E]],d=rest[BN[b+E]].clone().sub(p),l=d.length();d.divideScalar(l);for(const n of a==='up1'?['up1','up2']:a==='fo1'?['fo1','fo2']:a==='th1'?['th1','th2']:['sh1','sh2'])seg[BN[n+E]]={p,d,l,c}}
  for(let i=0;i<T.n;i++){let x=0,y=0,z=0;for(let j=0;j<4;j++){const w=bw[i*4+j]/255,s=seg[bi[i*4+j]];if(!w||!s)continue;const a=A[i*3]-s.p.x,b=A[i*3+1]-s.p.y,c=A[i*3+2]-s.p.z,t=a*s.d.x+b*s.d.y+c*s.d.z,k=w*R.limbs*curve(s.c,clamp(t/s.l,0,1))[0];x+=(a-t*s.d.x)*k;y+=(b-t*s.d.y)*k;z+=(c-t*s.d.z)*k}A[i*3]+=x;A[i*3+1]+=y;A[i*3+2]+=z}
}
/* Clothes start on the skin, are pushed out, then pulled smooth like cloth under tension, and never pass into the body. */
function hang(T,A,B,R,rest){
  const m=T.n,man=R.sex==='male',Q=Float32Array.from(A),low=new Float32Array(m),hipY=rest[BN.th1L].y,shY=rest[BN.up1L].y,D=HU.d[R.sex+'.dat'];
  for(let i=0;i<m;i++){const k=T.kind[i];if(k<6||k===11||T.par[i]>=0)continue;const y=A[i*3+1],u=D[i*4+1]/255,t=clamp((shY-y)/(shY-hipY),0,1.1);low[i]=k===6?lerp(.07,man?.17:.12,t):k===7?lerp(.07,man?.17:.11,u):k===8?(man?lerp(.10,.30,u):.06):k===9?.05:.13;for(let c=0;c<3;c++)Q[i*3+c]+=B[i*3+c]*low[i]}
  // below the chest the shirt falls straight down instead of hugging the waist
  const list=[];for(let i=0;i<m;i++)if(T.kind[i]===6&&T.par[i]<0&&A[i*3+1]<shY-.6)list.push(i);list.sort((a,b)=>A[b*3+1]-A[a*3+1]);const nb=40,far=new Float32Array(nb),yy=new Float32Array(nb).fill(shY),zc=-.1,keep=man?.055:.12;
  for(const i of list){const x=Q[i*3],z=Q[i*3+2]-zc,a=Math.atan2(x,z),b=Math.floor((a/TAU+.5)*nb)%nb,r=Math.hypot(x,z);let f=0;for(const d of [-1,0,1])f=Math.max(f,far[(b+d+nb)%nb]*(1-keep*(yy[(b+d+nb)%nb]-A[i*3+1]))*(d?.985:1));const r2=Math.max(r,lerp(r,f,man?.8:.62));if(r2>far[b]*(1-keep*(yy[b]-A[i*3+1]))){far[b]=r2;yy[b]=A[i*3+1]}Q[i*3]=x*r2/r;Q[i*3+2]=z*r2/r+zc}
  const W=Float32Array.from(Q);for(let n=0;n<14;n++){for(let i=0;i<m;i++){const k=T.kind[i],e=T.near[i];if(k<6||k===11||T.par[i]>=0||!e.length)continue;const f=k===9||k===10?.35:.5;let x=0,y=0,z=0;for(const j of e){x+=Q[j*3];y+=Q[j*3+1];z+=Q[j*3+2]}const a=i*3,l=e.length;W[a]=lerp(Q[a],x/l,f);W[a+1]=lerp(Q[a+1],y/l,T.rim[i]?f:f*.6);W[a+2]=lerp(Q[a+2],z/l,f);
      const d=(W[a]-A[a])*B[a]+(W[a+1]-A[a+1])*B[a+1]+(W[a+2]-A[a+2])*B[a+2],s=low[i]*.75-d;if(s>0){W[a]+=B[a]*s;W[a+1]+=B[a+1]*s;W[a+2]+=B[a+2]*s}}Q.set(W)}
  A.set(Q);
}
/* ---------- The skeleton ---------- */
const _X=V(),_Y=V(),_Z=V(),qOf=(y,z)=>{_Y.copy(y).normalize();_Z.copy(z).addScaledVector(_Y,-z.dot(_Y)).normalize();_X.crossVectors(_Y,_Z);return new THREE.Quaternion().setFromRotationMatrix(Hm.makeBasis(_X,_Y,_Z))};
function frames(H){ // how each bone lies while standing in the library's pose
  // everyone is drawn at their true height: about 1.93 m for the men and 1.86 m for the women, more for the big ones
  const r=H.rest,low0=H.rest[BN.footL].y-Math.min(H.tip['toe1-1.L'].y,H.tip['toe1-1.R'].y);H.K=162*H.R.K/HK/(r[5].y-r[BN.footL].y+low0+1.75);
  const g=n=>r[BN[n]],F=H.F={},U=V(0,1,0),front=V(0,0,1);F.up=qOf(U,front);H.len={};
  for(const e of 'LR'){
    const hip=g('th1'+e),kn=g('sh1'+e),an=g('foot'+e),sh=g('up1'+e),el=g('fo1'+e),wr=g('hand'+e);
    F['th'+e]=qOf(kn.clone().sub(hip),front);F['sh'+e]=qOf(an.clone().sub(kn),front);const toe=H.tip['toe1-1.'+e].clone().sub(an);toe.y=0;F['foot'+e]=qOf(U,toe);
    const pole=el.clone().sub(sh.clone().lerp(wr,.5));F['up'+e]=qOf(el.clone().sub(sh),pole);F['fo'+e]=qOf(wr.clone().sub(el),pole);
    const mid=g('f31'+e),idx=g('f21'+e),pin=g('f51'+e),y=mid.clone().sub(wr),tip=H.tip['finger3-3.'+e].clone().sub(mid);let pn=idx.clone().sub(pin).cross(y);if(pn.dot(tip.clone().addScaledVector(y,-tip.dot(y)/y.lengthSq()))<0)pn.negate();F['hand'+e]=qOf(y,pn);H['side'+e]=pn.clone().cross(y).normalize();H['palm'+e]=pn.clone().normalize();
    F['clav'+e]=qOf(sh.clone().sub(g('clav'+e)),U);H.len[e]={th:kn.distanceTo(hip)*H.K,sh:an.distanceTo(kn)*H.K,up:el.distanceTo(sh)*H.K,fo:wr.distanceTo(el)*H.K};
    H['ax'+e]={th:kn.clone().sub(hip).normalize(),sh:an.clone().sub(kn).normalize(),up:el.clone().sub(sh).normalize(),fo:wr.clone().sub(el).normalize()};
  }
  for(const q in F)F[q].invert();H.hipMid=g('th1L').clone().add(g('th1R')).multiplyScalar(.5);H.shMid=g('up1L').clone().add(g('up1R')).multiplyScalar(.5);H.floor=low0;H.back=(H.shMid.y-H.hipMid.y)*H.K;H.stand=1.8+H.floor*H.K+(H.len.L.th+H.len.L.sh)*1.004;H.arm=(H.len.L.up+H.len.L.fo)*1.03/54;
}
const _e=new THREE.Matrix4(),_q1=new THREE.Quaternion(),IDQ=new THREE.Quaternion();
function setBone(H,i,pos,q,ax,s){ // writes one bone: turn about its own start, and stretch along its length
  const a=HU.boneA,o=(H.row*NBONE*3+i*3)*4,m=_e.makeRotationFromQuaternion(q).elements,K=H.K,r=H.rest[i];let x0=m[0],x1=m[4],x2=m[8],y0=m[1],y1=m[5],y2=m[9],z0=m[2],z1=m[6],z2=m[10];
  if(s&&s!==1){const t=s-1,dx=(x0*ax.x+x1*ax.y+x2*ax.z)*t,dy=(y0*ax.x+y1*ax.y+y2*ax.z)*t,dz=(z0*ax.x+z1*ax.y+z2*ax.z)*t;x0+=dx*ax.x;x1+=dx*ax.y;x2+=dx*ax.z;y0+=dy*ax.x;y1+=dy*ax.y;y2+=dy*ax.z;z0+=dz*ax.x;z1+=dz*ax.y;z2+=dz*ax.z}
  a[o]=x0*K;a[o+1]=x1*K;a[o+2]=x2*K;a[o+3]=pos.x-(x0*r.x+x1*r.y+x2*r.z)*K;a[o+4]=y0*K;a[o+5]=y1*K;a[o+6]=y2*K;a[o+7]=pos.y-(y0*r.x+y1*r.y+y2*r.z)*K;a[o+8]=z0*K;a[o+9]=z1*K;a[o+10]=z2*K;a[o+11]=pos.z-(z0*r.x+z1*r.y+z2*r.z)*K}
const twistOf=(rel,ax,k)=>{const d=rel.x*ax.x+rel.y*ax.y+rel.z*ax.z,t=new THREE.Quaternion(ax.x*d,ax.y*d,ax.z*d,rel.w);if(t.w<0){t.x=-t.x;t.y=-t.y;t.z=-t.z;t.w=-t.w}if(t.lengthSq()<1e-6)return new THREE.Quaternion();t.normalize();return k===1?t:IDQ.clone().slerp(t,k)};
function bendAt(a,b,l1,l2,pole){ // where the knee or elbow goes when the two lengths differ
  const d=b.clone().sub(a),n=d.length()||.01,m=(l1+l2)*.9985;if(n>m){d.multiplyScalar(m/n);b.copy(a).add(d)}const D=Math.min(n,m),u=d.normalize(),x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x)),o=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();return a.clone().addScaledVector(u,x).addScaledVector(o,h)}
/* Finger shapes are worked out once per grip, relative to the hand, and then just carried along with it */
function fingers(H,E,cu){
  const key=cu[0]+cu[1]*3+cu[2]*7+cu[3]*13+(cu[4]||0)*29,G=H['fg'+E]||(H['fg'+E]={at:null,m:new Float32Array(180)}),r=H.rest,hb=BN['hand'+E];
  if(G.at===null||Math.abs(G.at-key)>.01){G.at=key;
    for(let i=1;i<=5;i++){let pq=new THREE.Quaternion(),pp=r[hb],pi2=hb;for(let j=1;j<4;j++){const bi=BN[`f${i}${j}${E}`],pos=r[bi].clone().sub(r[pi2]).applyQuaternion(pq).add(pp),an=i===1?(j===1?cu[3]*.5:cu[3]*.8):cu[j-1]*(1+(i-3)*.07*(cu[0]>.2?1:0)),t=new THREE.Quaternion();
      if(i===1)t.setFromAxisAngle(H['palm'+E].clone().cross(r[BN['f12'+E]].clone().sub(r[BN['f11'+E]]).normalize()).normalize(),j===1?0:-an).premultiply(_q1.setFromAxisAngle(H['ax'+E].fo,j===1?an*(E==='L'?1:-1)*.9:0));
      else{t.setFromAxisAngle(H['side'+E],-an);if(j===1&&cu[4])t.multiply(_q1.setFromAxisAngle(H['palm'+E],(cu[4]<0?CLOSE[i]:(i-3)*.10)*cu[4]*(E==='L'?-1:1)))}
      const qq=pq.clone().multiply(t);if(i===1&&cu[3]>0){const a=j<3?r[BN[`f1${j+1}${E}`]]:H.tip['finger1-3.'+E],u=H['palm'+E],v=H['side'+E],w=v.clone().cross(u),[p,b,c]=THUMB[j-1];qq.identity().slerp(_q1.setFromUnitVectors(a.clone().sub(r[bi]).normalize(),w.multiplyScalar(p).addScaledVector(u,b).addScaledVector(v,c*(E==='L'?1:-1)).normalize()),Math.min(1,cu[3]))}
      const e=_e.makeRotationFromQuaternion(qq).elements,o=((i-1)*3+j-1)*12,m=G.m,a=r[bi];
      for(let c=0;c<3;c++){m[o+c*4]=e[c];m[o+c*4+1]=e[c+4];m[o+c*4+2]=e[c+8];m[o+c*4+3]=[pos.x,pos.y,pos.z][c]-(e[c]*a.x+e[c+4]*a.y+e[c+8]*a.z)}pq=qq;pp=pos;pi2=bi}}}
  const A=HU.boneA,h=(H.row*NBONE*3+hb*3)*4,m=G.m;
  for(let f=0;f<15;f++){const d=(H.row*NBONE*3+(hb+1+f)*3)*4,o=f*12;for(let c=0;c<3;c++){const x=A[h+c*4],y=A[h+c*4+1],z=A[h+c*4+2];for(let k=0;k<4;k++)A[d+c*4+k]=x*m[o+k]+y*m[o+4+k]+z*m[o+8+k]+(k===3?A[h+c*4+3]:0)}}
}
/* Fingers laid side by side; and where the three bones of a folded thumb point: along the hand, out of the palm, to the thumb's side */
const CLOSE=[0,0,-.12,0,.24,.40],THUMB=[[.72,.66,.1],[.62,.34,-.62],[.12,-.22,-1]];
/* How far each finger joint closes toward the palm from a loose, half open hand (knuckle, middle, end), the thumb, and how far the fingers spread (1) or close up (-1) */
const CURL={flat:[-.24,-.08,-.10,-.02,-.9],open:[-.12,0,.02,.05,.3],easy:[.14,.30,.20,.25,-.9],hold:[.02,.16,.14,-.1,-.6],wrap:[.16,.30,.22,.15,-.9],fist:[1.15,1.62,1.0,1.0,-1],spread:[-.24,-.08,-.08,-.25,.8],set:[-.04,.14,.16,-.1,.6],clasp:[.34,.5,.32,.1,-.7],pinch:[.3,.75,.6,.35,-.6]};
/* Where a resting hand points and where its palm looks: forward, up, outward */
const PALMS={specs:[[-.02,.80,-.55],[-.45,-.45,-.8]],hip:[[.90,-.42,.05],[.12,-.12,-1]],knee:[[.62,-.72,.12],[-.55,-.72,-.30]],fold:{L:[[-.18,.42,-1],[-1,.05,.1]],R:[[-.42,.22,-1],[-1,.1,.42]]},head:[[-.55,.55,-.75],[-.3,-.85,-.5]]};
function drawHuman(o,q,st,mode,hem){
  const H=humanOf(o.look),k=FOLK[o.look],r=H.rest,K=H.K,cos=Math.cos(o.face),sin=Math.sin(o.face),w=(f,u,s)=>V(o.x+f*cos-s*sin,o.y+u*o.size,o.z+f*sin+s*cos),dir=(f,u,s)=>V(f*cos-s*sin,u,f*sin+s*cos),F=H.F;
  const hip=[q[0],q[1],q[2]],sh=[q[3],q[4],q[5]],arch=q[6],tw=q[7],rt=dir(0,0,1),fwd=dir(1,0,0);
  // trunk. The library's people face +z with their left hand at +x; the game's right is rt
  // Moves are written for an average body; each person does them with their own legs, back and arms, so knees bend and feet reach the floor
  const big=o.size||1,hy=hip[1]*H.stand/79/big,bk=V(sh[0]-hip[0],sh[1]-hip[1],sh[2]-hip[2]),bl=bk.length()||1;bk.multiplyScalar(H.back*clamp(bl/44.5,.9,1.05)/bl);
  const ns=[hip[0]+bk.x,hy+bk.y/big,hip[2]+bk.z],touch=/^(swing|swing0|set|dig|dive|reach|block|serve|load|runup)$/.test(mode)?1:0;st.reach=st.reach==null?touch:st.reach+(touch-st.reach)*Math.min(1,(o.dt||.016)*14);
  if(mode==='dig'&&o.bumpT<.12)st.reach=1;const H0=w(hip[0],hy,hip[2]),S0=w(...ns),mid=H0.clone().lerp(S0,.5).addScaledVector(fwd,arch*.9),upP=mid.clone().sub(H0).normalize().lerp(S0.clone().sub(H0).normalize(),.45).normalize(),upC=S0.clone().sub(mid).normalize().lerp(S0.clone().sub(H0).normalize(),.35).normalize();
  const faceC=dir(Math.cos(tw),0,-Math.sin(tw)),faceP=dir(Math.cos(tw*.25),0,-Math.sin(tw*.25)),qp=qOf(upP,faceP.addScaledVector(upP,0)).multiply(F.up),qc=qOf(upC,faceC).multiply(F.up);
  const HC=H0.clone(),SC=S0.clone();
  const on=(i,c,m,Q)=>r[i].clone().sub(m).multiplyScalar(K).applyQuaternion(Q).add(c),pP=on(0,HC,H.hipMid,qp);setBone(H,0,pP,qp);
  for(const [i,f] of [[1,.3],[2,.66]])setBone(H,i,on(i,HC,H.hipMid,qp).lerp(on(i,SC,H.shMid,qc),f),qp.clone().slerp(qc,f));setBone(H,3,on(3,SC,H.shMid,qc),qc);
  // head
  const turn=o.face+st.hy,tilt=st.hp,hf=V(Math.cos(turn)*Math.cos(tilt),Math.sin(tilt),Math.sin(turn)*Math.cos(tilt)),hr=V(-Math.sin(turn),0,Math.cos(turn)),hu=hr.clone().cross(hf),qh=qOf(hu,hf).multiply(F.up),pn=on(4,SC,H.shMid,qc),qn=H.qv=qc.clone().slerp(qh,.5),ph=r[5].clone().sub(r[4]).multiplyScalar(K).applyQuaternion(qn).add(pn);setBone(H,4,pn,qn);setBone(H,5,ph,qh);H.head=ph.clone().addScaledVector(hu,9);H.qh=qh;H.ph=ph;H.qc=qc;H.neckAt=pn;
  const flat=o.air||mode==='dive',stood=st.stood;
  for(const [i,e,E] of [[8,-1,'L'],[11,1,'R']]){ // legs. The game's left side is -s
    const b=H.len[E],hj=on(BN['th1'+E],HC,H.hipMid,qp),tip=flat?.8:clamp((q[i+1]-3)/26,0,1.1)*(q[i]<0?1:-.25),yaw=stood?q['yaw'+(e>0?1:0)]:0,fw=dir(Math.cos(tip)*Math.cos(yaw),-Math.sin(tip),e*.14+Math.sin(yaw)).normalize(),uu=rt.clone().cross(fw).normalize(),a=w(q[i],q[i+1],q[i+2]),an=a.clone().addScaledVector(uu,H.floor*K-1.2).addScaledVector(fw,-1.5),pole=dir(1,.1,e*(mode==='dig'?.42:mode==='ready'?.16+.26*(st.low||0):.16)),n=bendAt(hj,an,b.th,b.sh,pole);
    const qt=qOf(n.clone().sub(hj),pole).multiply(F['th'+E]),qs=qOf(an.clone().sub(n),pole).multiply(F['sh'+E]),rel=qp.clone().invert().multiply(qt),ax=H['ax'+E].th,t1=twistOf(rel,ax,1),sw=rel.clone().multiply(t1.clone().invert());
    setBone(H,BN['th1'+E],hj,qp.clone().multiply(sw).multiply(twistOf(rel,ax,.5)));setBone(H,BN['th2'+E],hj.clone().lerp(n,r[BN['th2'+E]].distanceTo(r[BN['th1'+E]])*K/b.th),qt);setBone(H,BN['sh1'+E],n,qs);setBone(H,BN['sh2'+E],n.clone().lerp(an,r[BN['sh2'+E]].distanceTo(r[BN['sh1'+E]])*K/b.sh),qs);
    const qf=qOf(uu,fw).multiply(F['foot'+E]);setBone(H,BN['foot'+E],an,qf);const tp=r[BN['toe'+E]].clone().sub(r[BN['foot'+E]]).multiplyScalar(K).applyQuaternion(qf).add(an);setBone(H,BN['toe'+E],tp,qf);H['ankle'+E]=[an,fw,uu]}
  // arms
  const fist=HANDSDOWN.test(mode),flatUp=mode==='dig'||mode==='dive'||mode==='reach',fist0=st.fist||/fist|pump|flex|punch|roar|low|knee|run|runup/.test(mode),joined=(flatUp||mode==='run')&&Math.hypot(q[14]-q[17],q[15]-q[18],q[16]-q[19])<11,M=[];
  for(const [i,pi,e,E] of [[14,20,-1,'L'],[17,23,1,'R']]){
    const c=H.len[E],g=1.03,own=(v,j)=>lerp(ns[j]+(v-sh[j])*H.arm,v,st.reach),b=w(own(q[i],0),own(q[i+1],1),own(q[i+2],2)),pole=dir(q[pi],q[pi+1],q[pi+2]),s0=on(BN['up1'+E],SC,H.shMid,qc),v=b.clone().sub(s0).normalize(),lift=clamp(v.y*.9+.1,0,1),outw=rt.clone().multiplyScalar(e).applyAxisAngle(UP,tw);
    s0.addScaledVector(upC,lift*4.6).addScaledVector(outw,-lift*2.6-(joined?3.4:0)).addScaledVector(fwd,clamp(v.dot(fwd),-.3,1)*(joined?3.4:1.6));const cb=on(BN['clav'+E],SC,H.shMid,qc);
    const n=bendAt(s0,b,c.up*g,c.fo*g,pole),up=V(0,1,0).applyQuaternion(qc);setBone(H,BN['clav'+E],cb,qOf(s0.clone().sub(cb),up).multiply(F['clav'+E]));
    const qu=qOf(n.clone().sub(s0),pole).multiply(F['up'+E]),qf=qOf(b.clone().sub(n),pole).multiply(F['fo'+E]),A=H['ax'+E],rel=qc.clone().invert().multiply(qu),t1=twistOf(rel,A.up,1),sw=qc.clone().multiply(rel).multiply(t1.clone().invert()),q1=sw.clone().multiply(twistOf(rel,A.up,.3)),q2=sw.clone().multiply(twistOf(rel,A.up,.8));
    // which way the palm looks
    const y=b.clone().sub(n).normalize(),dn=y.y<-.2;let z=flatUp?V(0,1,0):dn?rt.clone().multiplyScalar(-e):fwd.clone();if(mode==='set')z=V(0,.75,0).addScaledVector(fwd,.55).addScaledVector(rt,-e*.55);if(/^(clap|clapup)$/.test(mode)){z=rt.clone().multiplyScalar(-e);y.addScaledVector(rt,-y.dot(rt)).normalize()}z.addScaledVector(y,-z.dot(y)).normalize();
    if(e<0&&o.ball){z.set(0,1,0).addScaledVector(fwd,-.12);z.addScaledVector(y,-z.dot(y)).normalize()}if(mode==='set'){y.addScaledVector(z,-.55).normalize();z.addScaledVector(y,-z.dot(y)).normalize()}
    if(e>0&&st.snap&&!dn){const co=Math.cos(st.snap),si=Math.sin(st.snap),y0=y.clone();y.multiplyScalar(co).addScaledVector(z,si);z.multiplyScalar(co).addScaledVector(y0,-si)}
    // at rest the hand hangs a little forward with its palm to the thigh; on a hip or across folded arms it lies on what it touches
    const at=st['at'+E]||'',hk=st['hk'+E]=(st['hk'+E]||0)+((at?1:0)-(st['hk'+E]||0))*Math.min(1,(o.dt||.016)*9);if(at)st['hl'+E]=at;
    if(dn&&!flatUp&&!fist0&&!(e<0&&o.ball)){y.addScaledVector(fwd,.20).normalize();z.addScaledVector(fwd,-.38).addScaledVector(y,-z.dot(y)).normalize()}
    if(hk>.01){const G=PALMS[st['hl'+E]],f=([a,u,s])=>dir(a,u,s*e);y.lerp(f(G[E]?G[E][0]:G[0]),hk).normalize();z.lerp(f(G[E]?G[E][1]:G[1]),hk).addScaledVector(y,-z.dot(y)).normalize()}
    M.push({E,e,n,b,s0,q1,q2,qf,y,z,c,g,A})}
  if(joined){ // one hand rests in the other, thumbs together
    const [L,R]=M,y=L.b.clone().add(R.b).sub(L.n).sub(R.n).normalize(),z=V(0,1,0);z.addScaledVector(y,-z.dot(y)).normalize();for(const m of M){m.y.copy(y).addScaledVector(rt,-m.e*.22).addScaledVector(z,-.18).normalize();m.z.copy(z).addScaledVector(rt,-m.e*.55).normalize()}}
  for(const m of M){const {E,e,n,b,s0,q1,q2,qf,y,z,c,g,A}=m,qh2=qOf(y,z).multiply(F['hand'+E]),rel=qf.clone().invert().multiply(qh2),f1=qf.clone().multiply(twistOf(rel,A.fo,.2)),f2=qf.clone().multiply(twistOf(rel,A.fo,.68));
    setBone(H,BN['up1'+E],s0,q1,A.up,g);setBone(H,BN['up2'+E],s0.clone().lerp(n,r[BN['up2'+E]].distanceTo(r[BN['up1'+E]])*K*g/(c.up*g)),q2,A.up,g);setBone(H,BN['fo1'+E],n,f1,A.fo,g);setBone(H,BN['fo2'+E],n.clone().lerp(b,r[BN['fo2'+E]].distanceTo(r[BN['fo1'+E]])*K/c.fo),f2,A.fo,g);setBone(H,BN['hand'+E],b,qh2);if(e>0)H.hand=[b,b.clone().addScaledVector(y,K*1.9)];else if(o.ball){const a=b.clone().addScaledVector(y,8).addScaledVector(z,R+2.2);H.palm=[a.x-o.x,a.y-o.y,a.z-o.z]} // where a ball lies in the open left hand

    const C2=CURL[joined?'clasp':st['at'+E]?(st['at'+E]==='fold'?'wrap':st['at'+E]==='specs'?'pinch':'hold'):e<0&&o.ball?'set':st.fist?'fist':fist&&/fist|pump|flex|punch|roar|low|knee|run|runup/.test(mode)?'fist':mode==='set'?'set':mode==='block'||mode==='guard'?'spread':/^(wave|cheer|sky|hug|five|ear)$/.test(mode)&&!(mode==='wave'&&e<0)?'open':flatUp||/^(clap|clapup|point|sign)/.test(mode)?'flat':mode==='swing'||mode==='swing0'||mode==='load'?'open':'easy'],cu=st['cu'+E]||(st['cu'+E]=[...C2,0].slice(0,5));for(let i=0;i<5;i++)cu[i]+=((C2[i]||0)-cu[i])*Math.min(1,(o.dt||.016)*16);
fingers(H,E,cu)}
  // the picture
  const d=camera.position.distanceTo(H.head)*Math.tan(camera.fov*Math.PI/360),px=HU.px=HU.force!=null?999:90*renderer.domElement.height/d/(1+(typeof tier==='number'?tier:0)*.12),L=HU.force??(px>620?0:px>420?1:px>280?2:px>95?4:5), // px: how tall the player is in the picture
    u=H.mat.uniforms;H.mesh.geometry=H.geo[L];H.cast.geometry=H.geo[px>420?4:5];H.mesh.visible=true;H.cast.visible=shine;H.lod=L;H.px=px;H.line.geometry=H.geo[L];H.line.visible=!cfg.light&&d*(1+tier*.22)<900&&tier<4;
  u.uHem.value.copy(hem);u.uWet.value=o.wet||0;setKit(H,o,k);return H;
}
const col3=h=>{const c=C(h);return new THREE.Vector3(c.r,c.g,c.b)};
function setKit(H,o,k){const veil=k.style==='tudung'?underOf(o):'',key=[o.stripe,o.side,o.sleeve,o.under,o.trim,o.shorts,o.kit,o.team,o.badge,k.style,o.long,o.arm,k.num,k.name,k.gear?.shoe,k.gear?.arm,o.shoes,k.pad,k.band,k.warm].join();if(H.kit===key)return;H.kit=key;const u=H.mat.uniforms;u.uKit.value=col3(o.kit);u.uTrim.value=col3(o.trim);u.uShorts.value=col3(o.shorts);u.uSock.value=col3(o.long?o.shorts:'#f2f2ee');u.uLeg.value=o.long?col3(o.shorts):new THREE.Vector3(-1,0,0);u.uArm.value=o.arm?col3(o.arm):k.gear?.arm?col3(k.gear.arm):veil?col3(veil):new THREE.Vector3(-1,0,0);u.uTight.value=veil?col3(veil):new THREE.Vector3(-1,0,0);u.uPad.value=k.pad==='white'?col3('#f1f0ec'):k.pad==='kit'?col3(pale(o.shorts)?o.kit:o.shorts).multiplyScalar(.9).addScalar(.02):new THREE.Vector3(.15,.15,.18);u.uBand.value=k.band?col3(k.band==='white'?'#f4f2ee':o.trim):new THREE.Vector3(-1,0,0);if(k.warm&&!veil&&!o.arm&&!k.gear?.arm)u.uArm.value=col3(k.warm==='white'?'#f1f0ec':'#1d1d23');u.uSide.value.w=o.stripe?1:0;u.uStripe.value=col3(o.side||o.trim);u.uSleeve.value=col3(o.sleeve||o.kit);u.uShirt.value=shirtPic(H.look,o);u.uNum.value=numPic(k.num)}
const numPics={};function numPic(n){return numPics[n]||(numPics[n]=paper(128,128,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);if(!n)return;c.fillStyle='#fff';c.font='700 104px "Barlow Condensed","Arial Narrow",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,64,68,120)}))}
/* The front of the shirt is the left half of the picture and the back is the right half */
const shirtPics={};
function shirtPic(look,o){const k=FOLK[look],{trim,kit}=o,team=o.team||'',third=o.third||(pale(kit)?C(kit).multiplyScalar(.72).getStyle():C(kit).lerp(C('#ffffff'),.22).getStyle()),id=[look,trim,team,kit,third,o.badge,o.stripe,k.num,k.name].join();if(shirtPics[look]?.id===id)return shirtPics[look].t;shirtPics[look]?.t.dispose();
  const line=inkOn(kit),dark=C(kit).multiplyScalar(.62).getStyle(),deep=C(kit).multiplyScalar(.80).getStyle(),t=paper(1024,512,(c,w,h)=>{const Y=v=>h-v*h,U=u=>u*w,P=(col,l,a=1)=>{c.globalAlpha=a;c.fillStyle=col;c.beginPath();for(let i=0;i<l.length;i+=2)c.lineTo(U(l[i]),Y(l[i+1]));c.fill();c.globalAlpha=1};c.fillStyle=kit;c.fillRect(0,0,w,h);if(!o.badge)return;
    const cut=CUTS[o.badge];if(cut)for(const m of [.25,.75]){c.save();c.beginPath();c.rect(U(m-.25),0,w/2,h);c.clip();const one=(col,l,a)=>P(col,l.map((v,i)=>i&1?v:m+v),a);cut((col,l,a)=>{for(const f of [1,-1])one(col,l.map((v,i)=>i&1?v:f*v),a)},one,{kit,trim,third,dark,deep});c.restore()}
    else for(const m of [.25,.75]){ // one side of the shirt, drawn about its middle line
      const S=(col,l,a,f=1)=>P(col,l.map((v,i)=>i&1?v:m+f*v),a);
      for(const f of [-1,1]){S(deep,[.25,.50,.10,.20,.25,.30],.8,f);S(deep,[.25,.74,.15,.56,.25,.62],.7,f); // tone-on-tone shards
        S(trim,[.25,.62,.205,.48,.182,.34,.19,.30,.145,.20,.152,.165,.085,.06,.10,.055,.05,0,.25,0],1,f);S(o.stripe?C(trim).multiplyScalar(.84).getStyle():third,[.25,.40,.215,.27,.205,.12,.165,0,.215,0,.25,.16],1,f);S(dark,[.182,.34,.19,.30,.145,.20,.152,.165,.085,.06,.10,.055,.05,0,.038,0,.083,.05,.07,.06,.14,.172,.132,.205,.175,.31],.5,f);
        S(trim,[.045,.90,.066,.90,.205,.655,.196,.64],1,f);S(third,[.072,.90,.080,.90,.208,.674,.205,.665],.9,f)}
    }
    c.strokeStyle=dark;c.lineWidth=1.2;{c.globalAlpha=.55;for(const u of [.25,.75])for(const f of [-1,1]){c.beginPath();c.moveTo(U(u+f*.238),Y(.02));c.quadraticCurveTo(U(u+f*.225),Y(.35),U(u+f*.240),Y(.66));c.stroke()}c.globalAlpha=1}c.setLineDash([4,3]);for(const v of [.028,.036]){c.beginPath();c.moveTo(0,Y(v));c.lineTo(w,Y(v));c.stroke()}c.setLineDash([]);
    const word=(s,x,y,f,sx,max=300)=>{c.save();c.translate(x*w,Y(y));c.scale(sx,1);c.font=`700 ${f}px "Barlow Condensed","Arial Narrow",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=dark;c.lineWidth=f*.05;c.strokeText(s,0,0,max);c.fillStyle=line;c.fillText(s,0,0,max);c.restore()};
    if(k.num){word(k.num,.75,.47,210,1.05);word((k.name||team).toLocaleUpperCase(team==='TÜRKIYE'?'tr':undefined),.75,.755,50,1,230);word(team,.75,.235,26,1.05,220);word(k.num,.25,.50,150,1.08);
      const home=TEAMS[o.badge]?.state?'my':o.badge;c.save();c.translate(U(.172),Y(.735));c.scale(.47,.47);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-2,-2,94,64);c.beginPath();c.rect(0,0,90,60);c.clip();flagArt[home](c);c.restore();if(SIGN[o.badge]||EMBLEM[o.badge])badge(c,o.badge,U(.322),Y(.675),EMBLEM[o.badge]?56:50);else word(TEAMS[o.badge]?.code||'',.322,.675,30,1)}});
  shirtPics[look]={id,t:freed(t)};return t}
/* A tudung is worn with sleeves and leggings in the same dark colour */
const VEIL={},underOf=o=>o.under||veilOf(o);function veilOf(o){if(o.veil)return o.veil;const id=o.kit+o.shorts;return VEIL[id]||(VEIL[id]=(()=>{const c=C(pale(o.shorts)?pale(o.kit)?'#2a2c38':o.kit:o.shorts);const q={};c.getHSL(q);return c.setHSL(q.h,Math.min(q.s,.55),clamp(q.l,.10,.24)).getStyle()})())}
/* ---------- How skin, cloth and eyes take the light ---------- */
const BONES=`attribute vec4 nor,bi,bw,dat;uniform sampler2D uBones;uniform float uRow,uBlow;uniform vec3 uHem;
  vec4 bt(float i,float k){return texture2D(uBones,vec2((i*3.+k+.5)/${(NBONE*3).toFixed(1)},(uRow+.5)/${ROWS.toFixed(1)}));}
  void pose(out vec3 p,out vec3 n,out vec3 l){l=position;
    vec4 a=bt(bi.x,0.)*bw.x+bt(bi.y,0.)*bw.y+bt(bi.z,0.)*bw.z+bt(bi.w,0.)*bw.w,b=bt(bi.x,1.)*bw.x+bt(bi.y,1.)*bw.y+bt(bi.z,1.)*bw.z+bt(bi.w,1.)*bw.w,c=bt(bi.x,2.)*bw.x+bt(bi.y,2.)*bw.y+bt(bi.z,2.)*bw.z+bt(bi.w,2.)*bw.w;
    vec4 q=vec4(l,1.);p=vec3(dot(a,q),dot(b,q),dot(c,q));n=normalize(vec3(dot(a.xyz,nor.xyz),dot(b.xyz,nor.xyz),dot(c.xyz,nor.xyz)));
    float k=floor(dat.x*255./16.+.5),f=k>5.5&&k<6.5?smoothstep(.5,0.,uv.y):k>6.5&&k<7.5?dat.y*.45:k>7.5&&k<8.5?dat.y*.4:0.;if(f>0.){float s=length(uHem),e=s>.01?dot(n,uHem)/s:0.;p+=uHem*f*(.5+.5*max(e,0.))+n*f*min(s,6.)*.10*sin(uBlow*19.+position.y*2.6+position.x*3.);}}`;
function bodyMat(H,k){
  const u={uBones:{value:HU.boneT},uRow:{value:H.row},uHem:{value:V()},uBlow,uHemAt:{value:hemAt(H)},uEye:eyeAt,uShirt:{value:null},uNum:{value:null},uSkin:{value:col3(k.skin)},uKit:{value:V(1,1,1)},uTrim:{value:V()},uStripe:{value:V()},uSleeve:{value:V()},uShorts:{value:V()},uSock:{value:V(1,1,1)},uSide:{value:new THREE.Vector4(0,0,0,0)},uHipAt:{value:H.rest[BN.th1L].clone()},uKneeAt:{value:H.rest[BN.sh1L].clone()},uArm:{value:V(-1,0,0)},uLeg:{value:V(-1,0,0)},uTight:{value:V(-1,0,0)},uPad:{value:V(.15,.15,.18)},uBand:{value:V(-1,0,0)},uWet:{value:0},uWrist:{value:Math.abs(H.rest[BN.handL].x)},uNeck:{value:V(H.rest[5].y-.12,H.rest[5].z,-.55)}};sunWires(u);
  return new THREE.ShaderMaterial({uniforms:u,extensions:{derivatives:true},side:THREE.DoubleSide,vertexShader:BONES+`varying vec3 vP,vN,vL;varying vec2 vU;varying vec4 vD;void main(){vec3 p,n,l;pose(p,n,l);vP=p;vN=n;vL=position;vU=uv;vD=dat;vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;float k=floor(dat.x*255./16.+.5);if(k>5.5&&k<6.5){e.z+=4.5*smoothstep(.55,.1,uv.y);vec4 g=projectionMatrix*e;gl_Position.z=g.z/g.w*gl_Position.w;}}`, // the shirt always hangs over the shorts
  fragmentShader:`varying vec3 vP,vN,vL;varying vec2 vU;varying vec4 vD;uniform vec3 uEye,uSkin,uKit,uTrim,uStripe,uSleeve,uShorts,uSock,uArm,uLeg,uTight,uNeck,uPad,uBand;uniform sampler2D uShirt,uNum;uniform float uWet,uHemAt,uWrist;uniform vec4 uSide;uniform vec3 uHipAt,uKneeAt;
  `+LAMPS+MIX_LIGHT+`
  void main(){ // clean colours, folds that bend the light, two tones
      float kind=floor(vD.x*255./16.+.5),ao=vD.w,px=length(fwidth(vL));vec3 n=normalize(vN),v=normalize(uEye-vP),c;if(!gl_FrontFacing)n=-n;
      float k=2.,dip=0.;vec3 p=vL*HKV;if(kind<1.5||kind>10.5){if(vL.y>uNeck.x+(vL.z-uNeck.y)*uNeck.z)discard;k=1.;c=uSkin;if(vU.y<=0.){float ax=abs(vL.x);bool isA=ax>2.6||(ax>1.9&&vL.y>2.);if(uArm.x>=0.&&isA&&ax<uWrist-.04){c=uArm;k=2.;}else if(uLeg.x>=0.&&!isA&&vL.y<2.5){c=uLeg;k=2.;}else if(uTight.x>=0.&&!isA){c=uTight;k=2.;}else c*=mix(vec3(1.),vec3(1.,.88,.85),clamp(vD.y,0.,1.)*.6);if(uBand.x>=0.&&vL.x>0.&&isA&&ax>uWrist-.48&&ax<uWrist-.18){c=uBand*(1.+.10*sin(vL.x*70.));k=2.;}}}
      else if(kind<5.5)discard;
      else if(kind<8.5){float loose;if(kind<6.5){if(vU.y<uHemAt)discard;c=texture2D(uShirt,vU).rgb;loose=smoothstep(.85,.15,vU.y);if(vD.z>.74)c=uTrim;}else if(kind<7.5){c=uSleeve;loose=.5+.5*vD.y;if(vD.y>.90)c=uTrim;}else{c=uShorts;loose=vD.y;
          if(uSide.w>.5){vec3 h=vec3(abs(uHipAt.x),uHipAt.yz),e=vec3(abs(uKneeAt.x),uKneeAt.yz),m=mix(h,e,clamp((h.y-vL.y)/(h.y-e.y),0.,1.));vec2 d=vec2(abs(vL.x)-m.x,vL.z-m.z);if(d.x>0.&&abs(d.y+.05)<.26)c=uStripe; // a stripe down the side, and a small number on the right leg
            vec2 g=vec2(vL.x+m.x-.02,vL.y-mix(h.y,e.y,.36))/vec2(.34,.26);if(vL.x<0.&&d.y>0.&&abs(g.x)<1.&&abs(g.y)<1.){c=mix(c,dot(uShorts,vec3(.3,.6,.1))>.62?vec3(.08,.08,.11):vec3(1.,.99,.96),texture2D(uNum,g*.5+.5).r);}}
          if(vD.y>.93&&uLeg.x<0.)c=uTrim;}
        vec3 k1=vec3(.14,.042,.14);vec4 a=ridge(p*k1+vec3(0.,0.,p.y*.02)),b=ridge(p*vec3(.065,.12,.065)+vec3(0.,p.x*.03*sign(vL.x),0.)+9.);n=bumped(n,vP,p,((.95*loose+.1)*a.yzw*k1+.34*(1.-.5*loose)*b.yzw*vec3(.065,.12,.065))*1.45);dip=a.x*loose*.16;if(kind>6.5&&kind<7.5){float sm=max(fwidth(vD.y),.01);c*=1.-.35*(1.-smoothstep(.0,.03+sm,abs(vD.y-.86)));} // the seam above the cuff
        if(kind<6.5){float up=smoothstep(.42,.58,vU.y);n.y=mix(n.y,max(n.y,.05),.85*up);n=normalize(n);ao=mix(ao,1.,.7*up);}float near=1.-smoothstep(.10,.34,px*HKV);vec2 q=vec2(p.x+p.z,p.y)*5.;c*=1.-near*.06*smoothstep(.2,.9,sin(q.x*6.28)*sin(q.y*6.28));
        if(uWet>.02&&kind<6.5)c*=1.-.14*uWet*smoothstep(.5,.75,noise3(p*.12)+.35*smoothstep(.35,.1,abs(vU.y-.62)));}
      else if(kind<9.5){c=uLeg.x>=0.?uLeg:uSock;c*=.95+.05*sin(atan(vL.z,abs(vL.x)-1.9)*46.);if(uLeg.x<0.){float a=max(fwidth(vD.y),.004),y=vD.y;c=mix(c,uTrim,smoothstep(.09-a,.09+a,y)*(1.-smoothstep(.17-a,.17+a,y)));c=mix(c,uShorts,smoothstep(.22-a,.22+a,y)*(1.-smoothstep(.27-a,.27+a,y)));if(y<.06)c*=.93;}}
      else{if(uLeg.x>=0.)discard; // a knee pad: ribbed cloth above and below, a thick quilted cushion in front
        vec3 e=vec3(abs(uKneeAt.x),uKneeAt.yz);vec2 d=vec2(abs(vL.x)-e.x,vL.y-e.y+.02)/vec2(.50,.56);float front=smoothstep(-.02,.16,vL.z-e.z),sq=pow(pow(abs(d.x),3.)+pow(abs(d.y),3.),.3333),a=max(fwidth(sq),.02),cush=front*(1.-smoothstep(1.-a,1.+a,sq)),seam=front*(smoothstep(.90-a*2.,.95,sq)*(1.-smoothstep(1.02,1.07+a*2.,sq)));
        vec3 low=uPad*(dot(uPad,vec3(.3,.6,.1))>.5?.90:1.)+(dot(uPad,vec3(.3,.6,.1))>.5?0.:.02);c=mix(low*(1.+.13*sin(p.y*7.)),uPad*1.06+.035,cush);c*=1.-.45*seam;c*=1.-.16*cush*max(smoothstep(.05+a,.0,abs(d.y-.33)),smoothstep(.05+a,.0,abs(d.y+.33)));n=normalize(n+vec3(0.,cush*.25*sin(d.y*9.4),0.));}
      gl_FragColor=vec4(mixLight(c*(1.-dip)*mix(.80,1.,ao),n,v,vP,vL,k,1.),1.);}
  `.replace(/HKV/g,'7.25')});
}
function hemAt(H){return H.R.sex==="female"?.075:0} // women's shirts end at the hip
function castMat(H){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uBones:{value:HU.boneT},uRow:{value:H.row},uHem:H.mat.uniforms.uHem,uBlow},vertexShader:BONES+'void main(){vec3 p,n,l;pose(p,n,l);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'void main(){'+PACK+'}'})}
function beginHumans(){for(const k in HU.who){const H=HU.who[k];H.mesh.visible=H.cast.visible=H.line.visible=false}}
function endHumans(){HU.boneT.needsUpdate=true}
