'use strict';
/* Close-ups. After a big point, or a great save in the middle of a rally, a band slides across the picture with the player in it:
   their own face, their own expression, the moment of the hit in slow motion. Drawn by the same bodies as the match, seen by a second camera. */
const MATE=[46,58]; // where the partner stands in the picture of a combo: a step back, and to the side
const Cut={on:null,last:-9,rally:-1,cam:null,wall:null,skip:0,
  MOVE:{kill:'spike',ace:'serve',tool:'spike',block:'block',save:'dig'}, FROM:{spike:[.80,.35],serve:[.80,.35],block:[.74,.35],dig:[.72,.35],dive:[.62,.35]},
  /* Is this point worth a close-up? Yours always is. Team-mates get one for a good hit, the other side only for their best */
  point(d){
    if(cfg.cuts===false||Replay.on||!d.by||!['kill','ace','block','tool'].includes(d.what))return false;const p=d.by,gap=clock-this.last;
    const big=d.what!=='kill'||M.rally>7||M.shotV>84;if(!d.yours&&!M.done&&!(p.side&&!split()?big&&gap>24:big&&gap>9))return false;
    this.show(p,this.MOVE[d.what],{head:p.side&&!split()?{kill:'What a hit',ace:'Ace',block:'Blocked',tool:'Off the block'}[d.what]:d.yours?{kill:'Winner!',ace:'Ace!',block:'Stuffed!',tool:'Off the block!'}[d.what]:{kill:'Smashed down!',ace:'Ace!',block:'Blocked!',tool:'Off the block!'}[d.what],note:d.what==='kill'&&M.shotV>60?`${M.shotV} km/h`:M.rally>9?`${M.rally} touches`:(p.side?FOE:KIT).name});return true},
  save(d){ // a hard ball kept off the floor: a small picture in the corner, so the rally stays in sight
    if(cfg.cuts===false||this.on?.soul||Replay.on||M.mode!=='play'||cfg.view===1||!d.hard||d.q!==2||d.n!==1||!d.p||d.p.side&&!split()||this.rally===M.ev||clock-this.last<7||calm.matches)return;this.show(d.p,d.p.lunge>0?'dive':'dig',{head:'Saved!',note:'',mini:true})},
  show(p,act,{head,note,mini=false}){
    const l=looks(p),k=FOLK[l],t=p.side?FOE:KIT,s=$('strip');this.last=clock;this.on={l,act,side:p.side,t:0,m:this.FROM[act][0],mini,len:mini?1:1.45,kit:isLibero(p)||l==='ivy'?(p.side?LIBF:LIB):t,id:'cut'+l};this.fresh=10;
    $('cutnum').textContent=k.num;$('cutname').textContent=k.name;$('cuthead').textContent=head;$('cutnote').textContent=note;
    s.className='';void s.offsetWidth;s.className=(mini?'mini ':'')+(p.side?'foe ':'')+'go2';const c=s.firstElementChild,q=Math.min(devicePixelRatio||1,tier>2?1:1.5);c.width=Math.max(2,Math.round(s.clientWidth*q));c.height=Math.max(2,Math.round(s.clientHeight*q));
    s.style.setProperty('--c',t.kit);s.style.setProperty('--k',inkOn(t.kit));if(!mini)hiss(.22,.12,2600,0,.02)},
  SCENE:{spike:['spike',.63,.80],serve:['serve',.63,.80],set:['set',.76,.90],block:['block',.78,.94],save:['dive',.60,.77]}, // the pose, and the part of it that is shown
  /* A special move: the match stands still, the player fills a torn panel and the name of the move is painted over it */
  special(p,kind='spike',duo){
    const l=looks(p),k=FOLK[l],t=p.side?FOE:KIT,s=$('strip'),b=$('brush'),[name,mean]=duo?[duo.name,duo.mean]:moveFor(p,kind),[act,from,to]=this.SCENE[kind],lib=isLibero(p),q=Math.min(devicePixelRatio||1,tier>2?1:1.5);this.last=clock;
    this.on={l,act,side:p.side,t:0,m:from,to,mini:false,soul:true,len:1.3,kit:lib?(p.side?LIBF:LIB):t,wall:t,id:'cut'+l,tear:null,mate:duo?this.mate(duo.men.find(m=>m!==p)):null};this.fresh=10;this.crest(t.key);
    s.className=b.className='';void s.offsetWidth;s.className='soul '+(p.side?'foe ':'')+'go2';const c=s.firstElementChild;c.width=Math.max(2,Math.round(s.clientWidth*q));c.height=Math.max(2,Math.round(s.clientHeight*q));
    $('bnum').textContent=k.num;$('bname').textContent=duo?`${k.name} + ${FOLK[this.on.mate.l].name}`:k.name;$('bmean').textContent=Lang.on?'':mean;b.className=(p.side?'foe ':'')+'go2';
    const bright=[t.trim,t.third,t.kit,'#ffe35c'].filter(Boolean).find(v=>!pale(v)&&v!==panelOf(t)&&lum(v)>.28)||'#ffe35c';Brush.paint(b.firstElementChild,name.toUpperCase(),bright,lum(bright)>.5?'#b0262f':'#fffdf5',p.side)},
  mate(p){const act=p.role==='S'?'set':'spike',[a,from,to]=this.SCENE[act];return{l:looks(p),act:a,m:act==='set'?from:from-.10,to:act==='set'?to:to-.16,id:'cutb'+looks(p)}}, // the partner in a combo, half a beat behind
  crestFor(key){if(this.crestKey!==key)this.crest(key)},
  crest(key){this.crestKey=key;if(!this.pic){const c=document.createElement('canvas');c.width=c.height=256;this.pic=new THREE.CanvasTexture(c)}const c=this.pic.image.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,256,256);this.crestOn=!!EMBLEM[key];if(this.crestOn){c.translate(128,128);c.scale(2.3,2.3);EMBLEM[key](c)}this.pic.needsUpdate=true},
  held(){return!!this.on?.soul},
  stop(){if(!this.on)return;this.on=null;$('strip').className='';$('brush').className=''},
  build(){
    this.cam=new THREE.PerspectiveCamera(24,2,10,900);this.cam.layers.set(4);
    this.wall=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{uA:{value:V()},uB:{value:V()},uT:{value:0},uD:{value:1},uM:{value:0},uA2:{value:2},uE:{value:null}},
      vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,.999,1.);}',
      fragmentShader:`varying vec2 q;uniform vec3 uA,uB;uniform float uT,uD,uM,uA2;uniform sampler2D uE;float h(float n){return fract(sin(n*91.7)*4375.5);}
        void main(){vec3 c=mix(uA*.42,uA*1.05,smoothstep(0.,1.,q.y*.6+(uD>0.?q.x:1.-q.x)*.5));for(int i=0;i<3;i++){float f=float(i),n=14.+f*13.,r=floor(q.y*n),s=h(r+f*7.),x=fract((uD>0.?q.x:1.-q.x)*(.5+s*.5)+uT*(1.1+s*1.6)+s*9.),w=abs(fract(q.y*n)-.5);
          float a=smoothstep(.0,.5,x)*(1.-smoothstep(.72,.8,x))*(1.-smoothstep(.10+.25*s,.16+.25*s,w))*step(.45,h(r*3.1+f));c=mix(c,i==1?uB:i==0?vec3(1.,.99,.95):uA*.25,a*(i==2?.5:.75));}if(uM>.5){ // a burst of ink from behind the player, over the team's colour, with the school's emblem in it
            vec2 o=vec2(uD>0.?.30:.70,.52),p=(q-o)*vec2(uA2,1.);float a=atan(p.y,p.x),l=length(p),s=0.;for(int i=0;i<2;i++){float n=i==0?19.:31.,k=(a+3.1416+float(i)*.07)/6.2832*n,r=floor(k),w=abs(fract(k)-.5)*2.,z=h(r+float(i)*40.);s=max(s,step(w,clamp((l-.34-z*.5-(i==0?0.:.18)+.03*sin(uT*30.+r))*1.5,0.,.95)));}
            c=mix(uA*(.72+.5*smoothstep(1.2,.0,l)),vec3(.045,.035,.055),s);float d=fract((q.x*uA2+q.y)*26.);c=mix(c,uA*.55,(1.-s)*step(d,.34)*step(.62,l)*.7);
            vec2 e=(q-vec2(uD>0.?.66:.34,.60))*vec2(uA2,1.)/1.05+.5;if(uM>1.5&&e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.){vec4 t=texture2D(uE,e);c=mix(c,t.rgb*.8+uA*.2,t.a*.5);}}
          gl_FragColor=vec4(c,1.);}`}));
    this.wall.frustumCulled=false;this.wall.renderOrder=-9;this.wall.layers.set(4);const s=new THREE.Scene();s.add(this.wall);renderer.compile(s,this.cam);scene.add(this.wall)},
  /* Called before the match is drawn: the close-up is painted into a corner of the picture, copied to the band, and then painted over */
  draw(real){
    const o=this.on;if(!o)return;o.t+=real;if(o.t>o.len||screen!=='play'&&screen!=='paused'){this.stop();return}if(!this.cam)this.build();if(tier>3&&!this.fresh&&(this.skip=!this.skip))return;
    const cv=$('strip').firstElementChild,el=renderer.domElement,k=Math.min(1,el.width/cv.width,el.height/cv.height),w=Math.floor(cv.width*k),h=Math.floor(cv.height*k),r=renderer.getPixelRatio(),e=o.side?-1:1,X=6000,face=o.side?Math.PI:0;if(w<4||h<4)return;
    let at=null,head=V();const pose=dt=>{const a=Card.act(o.act,o.m);o.m=Math.min(o.soul?o.to:a.end-.3,o.m+dt*(o.soul?.12:.30));at=a;const c=Math.cos(face);drawPerson({x:X+a.f*c,y:a.y,z:0,face,look:o.l,size:sizeOf(o.l),...wear(o.kit),shoes:'#f1f1f0',id:o.id,dt,t:clock+o.t,seed:1,low:0,show:true,wet:.5,headAt:head,...a.p});const b=o.mate;if(b){const q=Card.act(b.act,b.m);b.m=Math.min(b.to,b.m+dt*.12);drawPerson({x:X+q.f*c-e*MATE[0],y:a.y+(W<H?17:e<0?15:-5),z:e*(W<H?47:MATE[1]),face,look:b.l,size:sizeOf(b.l),...wear(o.kit),shoes:'#f1f1f0',id:b.id,dt,t:clock+o.t+.7,seed:2,low:0,show:true,wet:.5,...q.p})}};
    if(this.fresh){const m=o.m,m2=o.mate?.m;motion.delete(o.id);if(o.mate)motion.delete(o.mate.id);for(let i=0;i<this.fresh;i++){o.m=m;if(o.mate)o.mate.m=m2;beginPeople();pose(.016)}this.fresh=0;o.m=m;if(o.mate)o.mate.m=m2}beginPeople();pose(calm.matches?.0001:Math.min(.034,real));endPeople();
    const A=w/h,span=o.soul?(A<1.3?118:94):o.mini?40:A>3.4?34:40,f=this.cam;f.fov=22;f.aspect=A;const d=span/2/Math.tan(f.fov*Math.PI/360)*(1-.07*Math.min(1,o.t/o.len)),yaw=e>0?.62:Math.PI-(o.soul?.1:.62),low=o.act==='dig'||o.act==='dive'||o.soul;
    f.position.set(head.x+Math.cos(yaw)*d,head.y+(low?10:-10),head.z+Math.sin(yaw)*d);f.lookAt(head.x,head.y-(o.soul?7:o.mini?3:2),head.z);if(o.soul)f.setViewOffset(w,h,e*w*(A<1.3?o.mate?-.13:.10:.19),0,w,h);else if(o.mini)f.clearViewOffset();else f.setViewOffset(w,h,(e>0?1:-1)*w*(A>2.6?.2:.14),0,w,h);f.updateProjectionMatrix();f.updateMatrixWorld();
    const u=this.wall.material.uniforms;u.uA.value.copy(col3(pale(o.kit.kit)?o.kit.trim:o.kit.kit));u.uB.value.copy(col3(pale(o.kit.trim)?'#ffe35c':o.kit.trim));u.uT.value=calm.matches?0:o.t;u.uD.value=e;u.uM.value=o.soul?this.crestOn?2:1:0;u.uA2.value=A;u.uE.value=this.pic||null;if(o.soul)u.uA.value.copy(col3(panelOf(o.wall)));
    eyeAt.value.copy(f.position);renderer.setViewport(0,0,w/r,h/r);renderer.setScissor(0,0,w/r,h/r);renderer.setScissorTest(true);renderer.clear();renderer.render(scene,f);renderer.setScissorTest(false);renderer.setViewport(0,0,el.width/r,el.height/r);
    const c=cv.getContext('2d');if(o.soul){const d=Math.max(6,cv.height*.045);o.tear||=Brush.tear(cv.width,cv.height,d);c.clearRect(0,0,cv.width,cv.height);c.save();c.clip(o.tear);c.drawImage(el,0,el.height-h,w,h,0,0,cv.width,cv.height);c.restore();c.lineJoin='miter';c.lineWidth=d*.9;c.strokeStyle='#0d0b12';c.stroke(o.tear)}else c.drawImage(el,0,el.height-h,w,h,0,0,cv.width,cv.height);eyeAt.value.copy(camera.position);
  }
};
const lum=v=>{const c=C(v);return c.r*.3+c.g*.59+c.b*.11}, panelOf=t=>{for(const v of [t.kit,t.trim,t.third])if(v&&!pale(v)&&lum(v)>.13)return v;return[t.kit,t.trim,t.third].some(v=>{const c=C(v||'#000');return c.r>.7&&c.b<.45})?'#e08a10':'#b0262f'}; // the strongest colour a team has, never white and never black
