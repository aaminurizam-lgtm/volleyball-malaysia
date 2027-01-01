'use strict';
/* Where the match is played: a school hall, a school's outdoor court, or the national arena. All made here in code. */
const PLACES={hall:{sky:'#5a564c',fog:[1900,5200]},out:{sky:'#a9d8f0',fog:[2600,7800]},arena:{sky,fog:[1500,4200]}},uOut={value:0},uDay={value:0},floors={};
let place='arena',spinners=[],waving=[];
const inPlaceOnly=(o,k)=>{o.userData.place=k;scene.add(o);return o};
function crowdRows(list,k,sheet){ // list: [x,y,z,turn,home]
  const sets=[[],[]];list.forEach((q,i)=>sets[i&1].push(q));sets.forEach((l,n)=>{const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(32,48),crowdMat(sheet),l.length);m.geometry.setAttribute('cell',new THREE.InstancedBufferAttribute(Float32Array.from(l,(_,i)=>((i*7+n*5+(i*i>>3)*3)%29)%16),1));m.frustumCulled=false;
    l.forEach(([x,y,z,ry,home],i)=>{m.setMatrixAt(i,at(x,y,z,1,1,1,0,ry,0));const q=hash0(i*3.1+n+x);m.setColorAt(i,hue('#888888'));if(q<.66)supporters.push([m,i,home]);else others.push([m,i,q])});inPlaceOnly(m,k);fans.push(m)});
}
const hash0=n=>{const v=Math.sin(n*127.1)*43758.55;return v-Math.floor(v)};
const plain=(list,k,o={})=>inPlaceOnly(new THREE.Mesh(merge(list),new THREE.MeshBasicMaterial({vertexColors:true,...o})),k);
const solid=(list,k,ray)=>{const m=inPlaceOnly(new THREE.Mesh(merge(list),new THREE.MeshLambertMaterial({vertexColors:true})),k);return m};
const sheet0=(w,h,draw,o)=>new THREE.MeshBasicMaterial({map:paper(w,h,draw),side:THREE.FrontSide,...o});
function panel(w,h,mat,x,y,z,ry,k){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;return inPlaceOnly(m,k)}
const words=(c,s,x,y,f,col,max,style='')=>{c.font=`${style}700 ${f}px "Barlow Condensed","Arial Narrow",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y,max)};
const flagPic=k=>paper(360,240,c=>{c.scale(4,4);flagArt[k](c)});
function cloth(w,h,k,x,y,z,ry,where,sway=5){ // a flag that moves in the air
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,14,4),new THREE.MeshBasicMaterial({map:typeof k==='string'?flagPic(k):k,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;waving.push([m,m.geometry.attributes.position.array.slice(),w,sway,x]);return inPlaceOnly(m,where)}
function bunting(k,a,b,drop,cols,n=22){const P=[],C2=[],c=V(),push=(x,y,z,q)=>{P.push(x,y,z);C2.push(q.r,q.g,q.b)},dx=(b[0]-a[0])/n,dz=(b[2]-a[2])/n;for(let i=0;i<n;i++){const y=u=>lerp(a[1],b[1],u)-drop*4*u*(1-u),q=C(cols[i%cols.length]),x=a[0]+dx*i,z=a[2]+dz*i;push(x,y(i/n),z,q);push(x+dx*.9,y((i+.9)/n),z+dz*.9,q);push(x+dx*.45,y((i+.45)/n)-30,z+dz*.45,q)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C2,3));inPlaceOnly(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})),k)}
const FEST=['#cc1f2d','#fdfbf4','#1d3f9a','#ffcf2e'];

/* ---------- The school hall ---------- */
function buildSchoolHall(sheet){
  const K='hall',X=1380,Z=1010,H=600,B=(w,h,d,x,y,z,col,rx=0,ry=0,rz=0)=>[new THREE.BoxGeometry(w,h,d),at(x,y,z,1,1,1,rx,ry,rz),col];
  const wall=n=>paper(1024,1024,(c,w,h)=>{ // one bay: louvred windows above a painted band
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfc3a4');g.addColorStop(.5,'#e6dbbd');g.addColorStop(1,'#d8cba9');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#24508a';c.fillRect(0,h*.77,w,h*.23);c.fillStyle='#ffcf3a';c.fillRect(0,h*.755,w,h*.018);c.fillStyle='rgba(10,20,40,.25)';c.fillRect(0,h*.97,w,h*.03);
    for(const x of [70,390,710]){const y=150,a=250,b=390;c.fillStyle='#6d6552';c.fillRect(x-12,y-12,a+24,b+24);const s=c.createLinearGradient(0,y,0,y+b);s.addColorStop(0,'#dff3ff');s.addColorStop(.45,'#cfeadf');s.addColorStop(.55,'#8fbf74');s.addColorStop(1,'#5f9a54');c.fillStyle=s;c.fillRect(x,y,a,b);for(let i=0;i<7;i++){c.fillStyle=`rgba(60,110,50,${.35+hash0(i+x)*.3})`;c.beginPath();c.arc(x+hash0(i*3+x)*a,y+b*.62+hash0(i)*60,34+hash0(i+9)*34,0,TAU);c.fill()}
      for(let i=0;i<13;i++){c.fillStyle='rgba(255,255,255,.42)';c.fillRect(x,y+i*30,a,11);c.fillStyle='rgba(40,60,70,.28)';c.fillRect(x,y+i*30+11,a,3)}c.fillStyle='#8a8068';c.fillRect(x+a/2-5,y,10,b);c.fillRect(x-22,y+b+12,a+44,14)}
    c.fillStyle='rgba(80,64,40,.35)';c.fillRect(0,0,16,h);c.fillRect(w-10,0,10,h)});
  const side=(w,x,z,ry)=>{const t=wall();t.wrapS=THREE.RepeatWrapping;t.repeat.x=Math.round(w/620);return panel(w,H,new THREE.MeshBasicMaterial({map:t}),x,H/2,z,ry,K)};side(X*2,0,-Z,0);side(X*2,0,Z,Math.PI);side(Z*2,-X,0,Math.PI/2);panel(Z*2,H,new THREE.MeshBasicMaterial({color:'#d9cca9'}),X,H/2,0,-Math.PI/2,K);
  // the roof: zinc sheets on steel trusses, strip lamps and slow ceiling fans
  const roof=paper(512,512,(c,w,h)=>{c.fillStyle='#8b8f90';c.fillRect(0,0,w,h);for(let i=0;i<32;i++){c.fillStyle=i&1?'rgba(255,255,255,.10)':'rgba(20,30,40,.16)';c.fillRect(i*16,0,8,h)}for(const y of [128,384]){c.fillStyle='rgba(255,252,235,.85)';c.fillRect(210,y-60,92,120)}});roof.wrapS=roof.wrapT=THREE.RepeatWrapping;roof.repeat.set(5,2);
  const slope=Math.atan2(210,Z);for(const e of [-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(X*2,Math.hypot(Z,210)),new THREE.MeshBasicMaterial({map:roof,side:THREE.DoubleSide,color:'#a8a79c'}));m.position.set(0,H+105,e*Z/2);m.rotation.x=Math.PI/2+e*slope;inPlaceOnly(m,K)}
  const S=[],L=[];for(let i=0;i<7;i++){const x=-1170+i*390;S.push(B(12,14,Z*2,x,H+2,0,'#4f6f8c'));for(const e of [-1,1]){S.push(B(10,12,Math.hypot(Z,205),x,H+103,e*Z/2,'#5b7d9c',e*slope));for(let k=0;k<6;k++){const z=e*(90+k*160),top=H+205*(1-Math.abs(z)/Z);S.push(B(6,top-H,6,x,(top+H)/2,z,'#5b7d9c'),B(5,Math.hypot(150,top-H)*.92,5,x,(top+H)/2,z+e*72,'#4f6f8c',Math.atan2(150,top-H)*e))}}}
  for(let i=0;i<6;i++)for(const z of [-600,-200,200,600]){L.push(B(150,7,16,-975+i*390,H-14,z,'#fffdf0'));S.push(B(158,9,30,-975+i*390,H-5,z,'#e8e6dc'))}
  for(let i=0;i<5;i++)for(const z of [-400,0,400]){const x=-780+i*390,g=merge([[new THREE.CylinderGeometry(9,12,14,10),at(0,0,0),'#e9e4d4'],...[0,1,2].map(k=>[new THREE.BoxGeometry(92,2,15),new THREE.Matrix4().makeRotationY(k*TAU/3).multiply(at(54,0,0,1,1,1,.16,0,0)),'#8a6a48'])]),f=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true}));f.position.set(x,H-74,z);inPlaceOnly(f,K);spinners.push(f);S.push(B(4,70,4,x,H-36,z,'#d5d0c0'))}
  plain(L,K,{fog:false});
  // the stage at one end, its curtain, the cup's banner and the flags
  const P=[];P.push(B(250,96,1240,X-125,48,0,'#8a5a34'),B(256,8,1250,X-125,98,0,'#b98150'),B(20,430,50,X-240,310,-640,'#c9ba92'),B(20,430,50,X-240,310,640,'#c9ba92'),B(24,70,1330,X-240,540,0,'#c9ba92'));for(let i=0;i<4;i++)for(const e of [-1,1])P.push(B(34,24,110,X-270-i*34,84-i*24,e*470,'#9c6a40'));
  panel(1230,400,sheet0(1024,384,(c,w,h)=>{for(let i=0;i<64;i++){const g=c.createLinearGradient(i*16,0,i*16+16,0);g.addColorStop(0,'#4d0d18');g.addColorStop(.5,'#a01e30');g.addColorStop(1,'#5a101c');c.fillStyle=g;c.fillRect(i*16,0,16,h)}for(let i=0;i<16;i++){c.fillStyle='#d9a62c';c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64+64,0);c.quadraticCurveTo(i*64+32,96,i*64,0);c.fill()}c.fillRect(0,0,w,14)}),X-150,300,0,-Math.PI/2,K);
  panel(820,170,sheet0(1640,340,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#16286e');g.addColorStop(1,'#0c1540');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#ffc928';c.beginPath();c.moveTo(0,h);c.lineTo(230,h);c.lineTo(0,90);c.fill();c.beginPath();c.moveTo(w,0);c.lineTo(w-230,0);c.lineTo(w,250);c.fill();c.fillStyle='#cc1f2d';c.beginPath();c.moveTo(0,h);c.lineTo(120,h);c.lineTo(0,190);c.fill();words(c,'KEJOHANAN BOLA TAMPAR SEKOLAH',w/2,118,118,'#fffdf5',1250);words(c,'Satu Pasukan, Satu Semangat',w/2,238,84,'#ffc928',1100,'italic ')}),X-170,372,0,-Math.PI/2,K);
  for(const e of [-1,1]){cloth(210,140,'my',X-252,380,e*760,-Math.PI/2,K,3);P.push(B(5,330,5,X-250,225,e*870,'#d9dde0'))}
  // wooden steps for the school's supporters, along both sides and the far end
  const seats=[],add=(x,y,z,ry,h)=>{if(hash0(x*.37+z*1.7)>.08)seats.push([x+hash0(x+z)*8,y+17,z,ry,h])};
  for(let i=0;i<4;i++){const y=34+i*36,z=-(770+i*46);P.push(B(2100,y,46,0,y/2,z,i&1?'#a87444':'#b98150'),B(2100,5,48,0,y,z,'#d09a62'));for(let x=-1030;x<1040;x+=37)if(Math.abs((x+2000)%520-260)>24)add(x,y,z,0,x<0)}
  for(let i=0;i<2;i++){const y=34+i*36,z=880+i*46;P.push(B(2100,y,46,0,y/2,z,'#b98150'));for(let x=-1030;x<1040;x+=37)add(x,y,z,Math.PI,x<0)}
  for(let i=0;i<4;i++){const y=34+i*36,x=-(1070+i*46);P.push(B(46,y,1300,x,y/2,0,i&1?'#a87444':'#b98150'),B(48,5,1300,x,y,0,'#d09a62'));for(let z=-630;z<640;z+=37)add(x,y,z,Math.PI/2,true)}
  crowdRows(seats,K,sheet);solid([...S,...P],K);
  // on the long wall: the big flag, the motto, badges, and the score
  cloth(330,220,'my',-430,430,-Z+26,0,K,3);const board=panel(230,115,new THREE.MeshBasicMaterial({map:cubeTex}),0,455,-Z+22,0,K);S.length=0;panel(250,135,new THREE.MeshBasicMaterial({color:'#15181e'}),0,455,-Z+18,0,K);
  panel(470,120,sheet0(940,240,(c,w,h)=>{c.fillStyle='#ffc928';c.fillRect(0,0,w,h);c.fillStyle='#14225e';c.fillRect(10,10,w-20,h-20);words(c,'DEMI MALAYSIA,',w/2,76,92,'#fffdf5',860,'italic ');words(c,'DEMI KEMENANGAN!',w/2,166,92,'#ffc928',860,'italic ')}),440,440,-Z+20,0,K);
  for(const z of [-400,-760])bunting(K,[-1300,570,z],[1100,570,z],60,FEST,44)
}

/* ---------- The outdoor court ---------- */
function palm(h,lean,seed){const P=[],n=7;let x=0,y=0;const pts=[];for(let i=0;i<=n;i++){const u=i/n;pts.push(V(lean*u*u,h*u,0))}for(let i=0;i<n;i++)P.push([new THREE.CylinderGeometry(7-i*.4,8-i*.4,h/n*1.08,7),aim(pts[i].clone().lerp(pts[i+1],.5),pts[i+1].clone().sub(pts[i]),1,1),i&1?'#8f7656':'#7d6648']);
  const top=pts[n];for(let i=0;i<11;i++){const a=i/11*TAU+seed,L=120+hash0(seed+i)*50,V0=[],I=[],col=[];const g=new THREE.BufferGeometry(),up=.35+hash0(seed*3+i)*.5;for(let k=0;k<=6;k++){const u=k/6,r=L*u,yy=up*r-r*r/L*1.25,w=24*Math.sin(Math.min(1,u*1.25+.12)*Math.PI*.86)+1,cx=Math.cos(a),sz=Math.sin(a);V0.push(top.x+cx*r-sz*w,top.y+yy-w*.5,sz*r+cx*w, top.x+cx*r,top.y+yy+2,sz*r, top.x+cx*r+sz*w,top.y+yy-w*.5,sz*r-cx*w);if(k<6){const q=k*3;I.push(q,q+1,q+3,q+1,q+4,q+3,q+1,q+2,q+4,q+2,q+5,q+4)}}g.setAttribute('position',new THREE.Float32BufferAttribute(V0,3));g.setIndex(I);g.computeVertexNormals();P.push([g,at(0,0,0),i%3?'#4f8f3c':'#6aa84a'])}
  for(let i=0;i<5;i++)P.push([new THREE.SphereGeometry(8,7,6),at(top.x+Math.cos(i*1.3)*10,top.y-9,Math.sin(i*1.3)*10),'#8a9a3a']);return merge(P)}
function buildOutdoor(sheet){
  const K='out',B=(w,h,d,x,y,z,col,rx=0,ry=0,rz=0)=>[new THREE.BoxGeometry(w,h,d),at(x,y,z,1,1,1,rx,ry,rz),col];
  const dome=new THREE.Mesh(new THREE.SphereGeometry(4700,40,20,0,TAU,0,Math.PI*.56),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,map:paper(2048,1024,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1f6fbe');g.addColorStop(.5,'#4a9fdc');g.addColorStop(.8,'#9fd3ec');g.addColorStop(1,'#cfe9ea');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<22;i++){const u0=hash0(i*2.9),x=hash0(i*1.7)*w,y=h*(.50+u0*.30),s=(13+hash0(i*5.1)*20)*(1.35-u0*.7);for(const [dy,col] of [[5,'rgba(150,186,214,.9)'],[0,'#eef4f8']]){c.fillStyle=col;for(let k=0;k<8;k++){const u=k/7-.5;for(const q of [-w,0,w]){c.beginPath();c.arc(x+u*s*4.2+q,y+dy-Math.cos(u*3)*s*.35*hash0(i+k),s*(.34+.5*Math.cos(u*2.6)*(.5+.5*hash0(k*3+i))),0,TAU);c.fill()}}}}
    for(const [y0,a,col] of [[.865,.045,'#8fb9b8'],[.90,.035,'#6a9f86'],[.935,.022,'#4c8659']]){c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8){const t=x/w*TAU;c.lineTo(x,h*(y0-a*(.5+.3*Math.sin(t*3+y0*40)+.2*Math.sin(t*7+y0*90)+.07*Math.sin(t*31))))}c.lineTo(w,h);c.fill()}})}));dome.position.y=-160;dome.renderOrder=-2;inPlaceOnly(dome,K);
  const grass=paper(512,512,(c,w,h)=>{c.fillStyle='#69a64d';c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){c.fillStyle=i%3?'rgba(40,96,36,.20)':'rgba(190,220,110,.20)';c.fillRect(hash0(i)*w,hash0(i*1.3+5)*h,2,5)}});grass.wrapS=grass.wrapT=THREE.RepeatWrapping;grass.repeat.set(22,22);const gr=new THREE.Mesh(new THREE.PlaneGeometry(9600,9600),new THREE.MeshBasicMaterial({map:grass}));gr.rotation.x=-Math.PI/2;gr.position.y=-4;inPlaceOnly(gr,K);
  // the school: long blocks with open corridors
  const face=paper(1024,768,(c,w,h)=>{c.fillStyle='#f2e7c8';c.fillRect(0,0,w,h);for(let f=0;f<3;f++){const y=f*256;c.fillStyle='#b9b08f';c.fillRect(0,y+20,w,150);c.fillStyle='rgba(40,40,50,.28)';c.fillRect(0,y+20,w,34);for(let i=0;i<4;i++){const x=i*256;c.fillStyle='#34678f';c.fillRect(x+24,y+66,54,104);c.fillStyle='#8fb7c6';c.fillRect(x+104,y+70,120,58);c.fillStyle='rgba(255,255,255,.5)';for(let k=0;k<5;k++)c.fillRect(x+104,y+72+k*12,120,4);c.fillStyle='#f7efd6';c.fillRect(x-8,y+20,18,150)}c.fillStyle='#2b61a6';c.fillRect(0,y+170,w,62);c.fillStyle='#ffcf3a';c.fillRect(0,y+166,w,8);c.fillStyle='rgba(20,30,60,.3)';c.fillRect(0,y+232,w,24)}});face.wrapS=THREE.RepeatWrapping;
  const roofs=[],block=(w,x,z,ry)=>{const t=face.clone();t.needsUpdate=true;t.repeat.x=Math.round(w/620);panel(w,560,new THREE.MeshBasicMaterial({map:t}),x,280,z,ry,K);const d=-190;for(const e of [-1,1]){const g=new THREE.BoxGeometry(w+90,12,250),m=new THREE.Matrix4().makeRotationY(ry);m.setPosition(x,0,z);roofs.push([g,m.multiply(at(0,620,d/2+e*112,1,1,1,e*.5,0,0)),e>0?'#a8492e':'#8c3a24'])}};
  block(2300,-300,-2250,0);block(1700,2450,-500,-Math.PI/2);block(1500,-2500,-700,Math.PI/2);panel(900,120,sheet0(1800,240,(c,w,h)=>{c.fillStyle='#14306e';c.fillRect(0,0,w,h);words(c,'SEKOLAH KITA, KEBANGGAAN KITA',w/2,128,150,'#fffdf5',1700)}),-300,505,-2244,0,K);solid(roofs,K);
  // palms and shade trees
  const palms=[[-1500,-1250],[-1120,-1420],[1480,-1180],[1180,-1500],[1750,300],[1640,820],[-1720,260],[-1600,-420],[320,-1700],[-620,-1650],[-1650,1050],[1500,1350],[-700,1500],[500,1560]];palms.forEach(([x,z],i)=>{const m=new THREE.Mesh(palm(430+hash0(i)*170,(hash0(i*7)-.5)*190,i*1.1),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.position.set(x,0,z);m.rotation.y=i*2.1;inPlaceOnly(m,K)});
  const T2=[];for(const [x,z,s] of [[-1950,-1500,1.3],[1900,-1650,1.4],[820,-1900,1.1],[2050,900,1.3],[-2100,900,1.4]]){T2.push([new THREE.CylinderGeometry(18*s,28*s,240*s,8),at(x,120*s,z),'#6b5137']);for(let i=0;i<9;i++){const a=i*2.4;T2.push([new THREE.IcosahedronGeometry(105*s*(.75+hash0(i+x)*.45),1),at(x+Math.cos(a)*120*s*Math.sqrt(i/9),(265+hash0(i*3+z)*70)*s,z+Math.sin(a)*120*s*Math.sqrt(i/9),1,.72,1),['#3f7f3a','#4f9444','#61a550'][i%3]])}}
  // tents over the steps, where the school sits in the shade
  const seats=[],W2=[];const tent=(x,z,ry,home)=>{const m0=new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z),put=(g,m,c)=>W2.push([g,m0.clone().multiply(m),c]);for(const a of [-205,205])for(const b of [-100,100])put(new THREE.CylinderGeometry(3.4,3.4,215,6),at(a,107,b),'#e9ecee');const g=new THREE.ConeGeometry(1,1,4,1);g.rotateY(Math.PI/4);put(g,at(0,262,0,312,92,160),home?'#1f46ae':'#fbf8ee');put(new THREE.BoxGeometry(428,20,214),at(0,210,0),home?'#ffc928':'#cc1f2d');
    for(let i=0;i<3;i++){const y=26+i*32,zz=52-i*42;put(new THREE.BoxGeometry(392,y,42),at(0,y/2,zz),'#9aa3ad');for(let k=0;k<10;k++){const p=V(-178+k*39.5,0,zz).applyMatrix4(m0);if(hash0(p.x*.7+p.z)>.1)seats.push([p.x,y+17,p.z,ry,home])}}};
  for(let i=0;i<5;i++)tent(-900+i*450,-860,0,i<2||i===2);for(const z of [-420,40,500]){tent(-1180,z,Math.PI/2,true);tent(1180,z,-Math.PI/2,false)}
  crowdRows(seats,K,sheet);
  // flagpoles and strings of little flags
  for(const [i,x] of [-560,-420,-280].entries()){W2.push([new THREE.CylinderGeometry(4,6,i===1?640:580,8),at(x,i===1?320:290,-1120),'#e4e8ec']);if(i===1)cloth(190,127,'my',x+97,560,-1120,0,K,9);else cloth(160,107,paper(360,240,(c,w,h)=>{c.fillStyle=i?'#ffc928':'#cc1f2d';c.fillRect(0,0,w,h);c.fillStyle=i?'#14306e':'#fffdf5';c.fillRect(0,h*.36,w,h*.28)}),x+82,510,-1120,0,K,9)}
  for(const z of [-690,-700])bunting(K,[-1100,300,z],[0,300,z],34,FEST,26);bunting(K,[0,300,-700],[1100,300,-700],34,FEST,26);solid([...W2,...T2],K);
}
/* The ground of each place: the same court, painted for a hall, a playground or an arena */
const PAINTS={hall:{round:'#1f6b4c',in:'#c8792f',a:.36,wood:true},out:{round:'#2a7a56',court:'#b5573a',line:'#fbfaf4'},arena:{round:'#123f7a',in:'#c4551c',a:.42,wood:true}};
function setPlace(k){
  if(!PLACES[k])k='hall';const first=!floors[k],q=PLACES[k];place=k;floorMesh.material.map=floors[k]||(floors[k]=woodFloor(PAINTS[k]));if(first&&floorMesh.material.map.needsUpdate!==undefined)renderer.initTexture(floors[k]);uOut.value=k==='out'?1:0;uDay.value={hall:.8,out:.65,arena:0}[k];scene.fog.color.set(q.sky);scene.fog.near=q.fog[0];scene.fog.far=q.fog[1];
}
const placeNow=()=>inCareer&&cfg.career?[['hall','out','hall'][cfg.career.w]||'hall',['out','hall','arena'][cfg.career.w]||'hall','arena','arena'][cfg.career.st]:cfg.game==='cup'&&cupOk(cfg.cup)&&screen!=='title'?group(cfg.cup.team)===STATES?['hall','out','arena','arena'][cfg.cup.r]:'arena':PLACES[cfg.place]?cfg.place:'hall';
function stirPlace(t,dt){ // fans turn and flags move
  if(calm.matches)return;if(place==='hall')for(const f of spinners)f.rotation.y+=dt*3.4;
  for(const [m,rest,w,s,x] of waving)if(m.visible){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const u=rest[i*3]/w+.5;p.setZ(i,Math.sin(u*7-t*3.1+x)*s*u);p.setY(i,rest[i*3+1]-Math.sin(u*3)*s*.5*u)}p.needsUpdate=true}
}
