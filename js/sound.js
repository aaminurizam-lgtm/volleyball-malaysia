'use strict';
/* Every sound in the hall, worked out from scratch in the page. Only the commentator is a recording.
   Hits and shoes come from where they happen on court; the crowd sits behind it all and follows the rally. */
let ac=null,bus=null,echoes=null,crowd=null;
const loud=()=>ac&&!cfg.mute&&M.mode!=='sim'&&ac.state==='running';
function wake(){ // browsers only allow sound after a click or a key
  if(!ac)try{ac=new (window.AudioContext||window.webkitAudioContext)();rig();setTimeout(fillHall,30)}catch(e){}
  if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});
}
function rig(){ // everything passes through one limiter, and some of it through the echo of the hall
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-11;lim.knee.value=8;lim.ratio.value=9;lim.attack.value=.002;lim.release.value=.16;
  bus=ac.createGain();bus.gain.value=.85;bus.connect(lim).connect(ac.destination);
  const e=ac.createConvolver(),back=ac.createGain();back.gain.value=.55;e.buffer=sheet(1.7,2,(a,r,ch)=>{let y=0;for(let i=0;i<a.length;i++){const t=i/r,c=.55*Math.exp(-t*1.1)+.1;y+=c*((Math.random()*2-1)-y);a[i]=y*Math.exp(-t*3.9)*Math.min(1,t/.012)*.5}for(const d of [.019,.033,.052])a[(d+ch*.004)*r|0]+=.35});
  echoes=ac.createGain();echoes.connect(e).connect(back).connect(bus);
}
function sheet(sec,ch,fill,rate=ac.sampleRate){const n=sec*rate|0,b=ac.createBuffer(ch,n,rate);for(let c=0;c<ch;c++)fill(b.getChannelData(c),rate,c);return b}

/* ---------- The crowd ---------- */
/* One voice: a buzz from the throat, shaped by two resonances of the mouth */
function voice(a,r,from,len,f0,f1,mouth,v,shape){
  const n=Math.min(a.length-from,len*r|0);let ph=Math.random(),y1=0,y2=0,z1=0,z2=0;const wob=rnd(4,7),q=(f,bw)=>{const R=Math.exp(-Math.PI*bw/r);return[2*R*Math.cos(TAU*f/r),-R*R,(1-R)*1.6]},[a1,b1,g1]=q(mouth[0],110),[a2,b2,g2]=q(mouth[1],170);
  for(let i=0;i<n;i++){const u=i/n;ph+=(f0+(f1-f0)*u)*(1+.018*Math.sin(wob*TAU*i/r))/r;ph-=Math.floor(ph);const s=(1-2*ph)*.6+(Math.random()*2-1)*.35,y=g1*s+a1*y1+b1*y2,z=g2*s+a2*z1+b2*z2;y2=y1;y1=y;z2=z1;z1=z;a[from+i]+=(y+z*.7)*v*shape(u)}
}
const VOWEL=[[700,1150],[480,1750],[420,820],[560,1000],[350,2000]], hump=u=>Math.sin(Math.PI*Math.min(1,u*1.02))**.6;
function looped(b,fade=.4){ // fold the end over the start, so that it can go round without a click
  for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c),f=fade*b.sampleRate|0,n=a.length;for(let i=0;i<f;i++){const u=i/f;a[i]=a[i]*Math.sqrt(u)+a[n-f+i]*Math.sqrt(1-u)}}b.end=b.duration-fade;return b}
function level(b,peak){let m=0;for(let c=0;c<b.numberOfChannels;c++)for(const v of b.getChannelData(c))m=Math.max(m,Math.abs(v));for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c);for(let i=0;i<a.length;i++)a[i]*=peak/(m||1)}return b}
function claps(a,r,n,spread){for(let k=0;k<n;k++){const at=(typeof spread==='function'?spread(k/n):Math.random()*(a.length/r-.05))*r|0,f=rnd(850,2100),v=rnd(.25,1),w=TAU*f/r,R=Math.exp(-Math.PI*rnd(500,900)/r),c=2*R*Math.cos(w);let y1=0,y2=0;for(let i=0;i<r*.03&&at+i<a.length;i++){const x=i<r*.004?Math.random()*2-1:0,y=x+c*y1-R*R*y2;y2=y1;y1=y;a[at+i]+=y*v*.3}}}
function fillHall(){ // built in small portions, so the picture never stalls
  const r=22050,b={},jobs=[
    ()=>b.talk=level(looped(sheet(6.5,2,(a)=>{for(let k=0;k<11;k++){let t=Math.random()*.5;const f=rnd(95,240),v=rnd(.3,1);while(t<6.3){const d=rnd(.09,.24);voice(a,r,t*r|0,d,f*rnd(.85,1.25),f*rnd(.8,1.15),VOWEL[Math.random()*5|0],v,hump);t+=d+(Math.random()<.16?rnd(.3,1):rnd(0,.05))}}},r)),.5),
    ()=>b.hush=level(looped(sheet(5,2,a=>{let l=0,h=0;for(let i=0;i<a.length;i++){const x=Math.random()*2-1;l+=.16*(x-l);h+=.02*(l-h);a[i]=(l-h)*(.8+.2*Math.sin(i/r*TAU*.4))}},r)),.5),
    ()=>b.buzz=level(looped(sheet(4,2,a=>{for(let k=0;k<20;k++){let t=Math.random()*.4;const f=rnd(190,430);while(t<3.7){const d=rnd(.3,.8);voice(a,r,t*r|0,d,f*rnd(.9,1.2),f*rnd(.95,1.3),VOWEL[[0,3,0,2][k&3]],rnd(.3,1),hump);t+=d*rnd(.7,1.3)}}},r)),.5),
    ()=>b.roar=level(sheet(3.4,2,a=>{for(let k=0;k<34;k++){const f=rnd(210,620),d=rnd(1,2.9);voice(a,r,rnd(0,.22)*r|0,d,f*rnd(.8,.95),f*rnd(1,1.25),VOWEL[[0,0,3,2][k&3]],rnd(.3,1),u=>Math.min(1,u*9)*(1-u)**1.25)}let y=0,w=0;for(let i=0;i<a.length;i++){const t=i/r;y+=.32*((Math.random()*2-1)-y);w+=.05*(y-w);a[i]+=(y-w)*.5*Math.min(1,t/.1)*Math.exp(-t*1.2)}},r),.8),
    ()=>b.moan=level(sheet(2,2,a=>{for(let k=0;k<24;k++){const f=rnd(130,300);voice(a,r,rnd(0,.14)*r|0,rnd(.9,1.8),f*1.14,f*.8,VOWEL[2],rnd(.3,1),u=>Math.min(1,u*7)*(1-u))}},r),.7),
    ()=>b.gasp=level(sheet(1.1,2,a=>{for(let k=0;k<24;k++){const f=rnd(190,420);voice(a,r,rnd(0,.08)*r|0,rnd(.45,1),f*.9,f*1.18,VOWEL[2],rnd(.3,1),u=>Math.min(1,u*6)*(1-u))}},r),.7),
    ()=>b.hands=level(looped(sheet(3.4,2,a=>claps(a,r,620),r),.1),.7),
    ()=>b.beat=level(sheet(.2,2,a=>claps(a,r,46,()=>Math.abs(rnd(-.022,.05)+.022)),r),.7),
    ()=>{const bed=(k,f)=>{const s=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();s.buffer=b[k];s.loop=true;s.loopEnd=b[k].end;q.type='lowpass';q.frequency.value=f;g.gain.value=0;s.connect(q).connect(g).connect(bus);s.start();return g};crowd={b,talk:bed('talk',1700),hush:bed('hush',2600),buzz:bed('buzz',3200),hands:bed('hands',5200),t:0,next:0,next2:0,sing:0,roar:7,point:-1,heat:0}}];
  const go=()=>{const j=jobs.shift();if(j){try{j()}catch(e){return}setTimeout(go,16)}};go();
}
function shout(k,v,rate=1,at=0){if(!loud()||!crowd)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=crowd.b[k];s.playbackRate.value=rate*rnd(.96,1.04);g.gain.value=v;s.connect(g).connect(bus);s.start(ac.currentTime+at)}
function hearCrowd(real){ // the seats follow the game: a murmur before the serve, louder with every touch
  if(!ac||!crowd)return;const c=crowd;if((c.t-=real)>0)return;c.t=.08;
  const on=loud()&&(screen==='play'||screen==='end')&&!M.paused&&!document.hidden,play=M.mode==='play',near=play&&tense(),long=clamp((M.rally-7)/9,0,1),low=Voice.live?.42:1,rally=M.phase==='rally'&&!Replay.on;
  const want=!play?.15:rally?clamp(.16+M.rally*.062+(near?.14:0),0,1):M.cheer>0?.8:near?.34:.16;if(!rally||!play)c.roar=7;else if(M.rally>=c.roar+2){c.roar=M.rally+1;shout('roar',.1+.16*long,1.06)} // a long rally lifts people out of their seats
  c.heat+=(want-c.heat)*(want>c.heat?.12:.05);const h=c.heat,set=(g,v,s=.25)=>g.gain.setTargetAtTime(on?v*low:0,ac.currentTime,on?s:.08);
  set(c.talk,near&&M.phase==='serve'?.05:.15-.05*h);set(c.hush,.05+.09*h);set(c.buzz,.3*Math.max(0,h-.2)**1.3+(rally?.16*long:0));set(c.hands,M.cheer>0&&play&&!Replay.on?(M.won?.1:.3):rally?.16*long:0,M.cheer>0?.12:.5);
  // the whole hall claps along before your serve, and before every serve at match point
  if(on&&play&&!Replay.on&&c.point!==M.score[0]+M.score[1]*100&&(M.phase==='serve'||M.phase==='timeout')){c.point=M.score[0]+M.score[1]*100;const hot=M.run.n>2,s=hot?M.run.side:Math.random()<.24?1:0;if(!near&&(hot||Math.random()<.42))chant(s,s?.13:.24)} // now and then the hall sings instead
  if(on&&near&&M.phase==='serve'&&c.next2<ac.currentTime){c.next2=ac.currentTime+(M.charging||M.toss?.56:.84);tone(58,40,.15,.6);tone(52,38,.17,.42,'sine',.17)} // match point: you hear your own heart
  if(on&&play&&M.phase==='serve'&&!M.toss&&(near||!M.server)&&!(c.sing>ac.currentTime)){if(c.next<ac.currentTime){const fast=M.charging?.3:.46;c.next=ac.currentTime+fast;shout('beat',(near?.34:.2)*(M.charging?1.15:1),1)}}
}

/* A chant: many voices on the vowels of the country's name, then five claps. Worked out once for each team */
const chants={};
function chantOf(t){
  if(chants[t.name])return chants[t.name];const r=22050,V2={a:0,e:1,i:4,y:4,o:3,u:2,'ü':2},s=t.name==='USA'?['i','e','e']:(t.name.toLowerCase().replace(/e$/,'').match(/[aeiouyü]+/g)||['o']).slice(0,4).map(q=>q[q.length-1]),beat=.3,end=s.length*beat+.16;
  return chants[t.name]=level(sheet(end+1.3,1,a=>{for(let k=0;k<20;k++){const f=rnd(125,300),late=rnd(0,.05),v=rnd(.3,1);s.forEach((q,i)=>{const last=i===s.length-1;voice(a,r,(i*beat+late)*r|0,last?.42:.27,f*(last?.94:1.06),f*(last?.84:1.03),VOWEL[V2[q]??0],v,u=>Math.min(1,u*12)*Math.min(1,(1-u)*5))})}for(const at of [0,.3,.6,.75,.9]){const b=new Float32Array(r*.1|0);claps(b,r,26,()=>rnd(0,.035));const o=(end+at)*r|0;for(let i=0;i<b.length&&o+i<a.length;i++)a[o+i]+=b[i]*1.5}},r),.8);
}
function chant(side,v){ // the hall sings a country's name
  if(!loud()||!crowd)return;const b=chantOf(side?FOE:KIT),n=ac.currentTime;for(let k=0;k<2;k++){const s=ac.createBufferSource(),g=ac.createGain(),w=ac.createGain();s.buffer=b;g.gain.value=v*(k?1.12:1);w.gain.value=.5;s.connect(g).connect(bus);g.connect(w).connect(echoes);s.start(n+k*(b.duration-.02));const e=b.duration-1.3;for(const at of [0,.3,.6,.75,.9])tone(82,48,.16,v*1.1,'sine',k*(b.duration-.02)+e+at)}
  crowd.sing=n+b.duration*2;
}
const tense=()=>M.mode==='play'&&M.lives==null&&!M.done&&Math.max(...M.score)>=M.len-1&&M.score[0]!==M.score[1];

/* ---------- Single sounds ---------- */
/* Where a sound comes from: left or right of where you look, and softer further away */
function from(at,wet=.25,loudness=3){
  const g=ac.createGain(),s=ac.createGain();s.gain.value=wet;let v=1;
  if(at){const dx=at.x-eye.x,dz=at.z-eye.z,d=Math.hypot(dx,dz);v=1/(1+d/620);if(ac.createStereoPanner){const p=ac.createStereoPanner();camera.getWorldDirection(_ear);const side=(_ear.x*dz-_ear.z*dx)/(d+40);p.pan.value=clamp(side,-1,1)*.75;g.connect(p).connect(bus)}else g.connect(bus)}else g.connect(bus);
  g.gain.value=v*loudness;g.connect(s).connect(echoes);return g;
}
const _ear=new THREE.Vector3();
function tone(f,f2,d,v,type='sine',at=0,to){if(!loud())return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(to||bus);o.start(t);o.stop(t+d)}
let grit=null;
function hiss(d,v,f,at=0,soft=0,to,q=.7,type='bandpass'){ // a puff of noise
  if(!loud())return;grit=grit||sheet(2,1,a=>{for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1});const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=grit;b.type=type;b.frequency.value=f;b.Q.value=q;
  if(soft){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(0,t+d)}else{g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d)}s.connect(b).connect(g).connect(to||bus);s.start(t,Math.random()*(2-Math.min(d,1.9)),d+.02)}
function whistle(at,d,v){ // a referee's whistle: three close, hard notes that beat against each other
  if(!loud())return;const t=ac.currentTime+at,g=ac.createGain(),to=from({x:0,z:-420},.35,.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.setValueAtTime(v,t+d-.03);g.gain.linearRampToValueAtTime(0,t+d);
  for(const [f,a] of [[3060,1],[3290,.8],[3760,.45]]){const o=ac.createOscillator(),q=ac.createGain();o.frequency.setValueAtTime(f*.93,t);o.frequency.linearRampToValueAtTime(f,t+.025);o.frequency.setValueAtTime(f,t+d-.04);o.frequency.linearRampToValueAtTime(f*.95,t+d);q.gain.value=a;o.connect(q).connect(g);o.start(t);o.stop(t+d+.01)}
  hiss(d,v*.5,3400,at,0,g,2);g.connect(to)}
/* hard: 0 for a soft touch, 1 for the hardest hit */
const here=()=>({x:ball.x,z:ball.z}), pace01=()=>clamp((Math.hypot(ball.vx,ball.vy,ball.vz)-500)/1000,0,1);
const snd={
  dig(hard=0){if(!loud())return;const o=from(here(),.2);tone(190+hard*30,92,.12,.55+hard*.3,'sine',0,o);hiss(.045,.5+hard*.5,700+hard*500,0,0,o);hiss(.012,.3+hard*.3,3000,0,0,o)},
  set(){if(!loud())return;const o=from(here(),.15,5.5);tone(330,240,.06,.2,'sine',0,o);hiss(.03,.22,1500,0,0,o);hiss(.03,.14,1700,.014,0,o)},
  spike(hard=1){ // palm on leather: a crack, the slap, and a thump you feel
    if(!loud())return;const o=from(here(),.55);hiss(.01,1.3,4200,0,0,o,.5,'highpass');hiss(.07,1.5+hard*.7,1150,0,0,o,.6);hiss(.16,.5*hard,520,.004,0,o);tone(240,62,.2,1+hard*.5,'sine',0,o);tone(118,44,.3,.5*hard,'sine',.004,o);tone(560,300,.07,.3,'triangle',0,o)},
  hit(){this.spike(.35)},
  kompang(v=1){if(!loud())return;for(const [t,k] of [[0,1],[.13,.55],[.26,.75],[.52,1]]){tone(210*(k<.6?1.5:1),92,.2,v*.55*k,'sine',t);hiss(.05,v*.5*k,1300,t);hiss(.012,v*.5*k,3600,t,0,undefined,.5,'highpass')}if(v>.9)hiss(.55,.3,900,.6,1)}, // the hand drums from the stands
  block(){if(!loud())return;const o=from(here(),.5);for(const t of [0,.018]){hiss(.055,1.1,1500-t*2e4,t,0,o);hiss(.01,.8,3900,t,0,o,.5,'highpass')}tone(200,74,.16,.9,'sine',0,o)},
  floor(){if(!loud())return;const h=pace01(),o=from(here(),.5);tone(135,48,.24,.7+h*.7,'sine',0,o);hiss(.04,.6+h*.7,800,0,0,o);tone(310,190,.09,.25,'triangle',0,o);hiss(.2,.14+h*.2,260,.01,0,o)},
  net(){if(!loud())return;const o=from(here(),.15,1.4);hiss(.2,.5,2300,0,1,o,.9);hiss(.3,.16,5200,.03,1,o);tone(150,90,.1,.2,'sine',0,o)},
  squeak(at,v=.05){ // rubber that grips and slips
    if(!loud())return;const o=from(at,.35),t=ac.currentTime,d=rnd(.05,.13),f=rnd(1150,2300),n=ac.createOscillator(),m=ac.createOscillator(),k=ac.createGain(),b=ac.createBiquadFilter(),g=ac.createGain();n.type='sawtooth';n.frequency.setValueAtTime(f,t);n.frequency.linearRampToValueAtTime(f*rnd(1.08,1.4),t+d*.6);n.frequency.linearRampToValueAtTime(f*rnd(.9,1.2),t+d);m.frequency.value=rnd(70,140);k.gain.value=f*.05;m.connect(k).connect(n.frequency);b.type='bandpass';b.frequency.value=f*1.6;b.Q.value=2.2;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.setValueAtTime(v*.8,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);n.connect(b).connect(g).connect(o);n.start(t);m.start(t);n.stop(t+d);m.stop(t+d)},
  step(at,v){if(!loud())return;const o=from(at,.1);tone(rnd(95,125),55,.06,v,'sine',0,o);hiss(.025,v*.5,rnd(700,1100),0,0,o)},
  whistle(long){long?whistle(0,.42,.13):(whistle(0,.1,.12),whistle(.16,.24,.13))},
  swish(){hiss(.12,.12,900,0,1)},
  cheer(v=1){if(!crowd){hiss(1.7,.4,950,.1,1);return}shout('roar',.5*v,1,.06);if(v>.8)shout('roar',.24,1.17,.3)},
  groan(v=1){if(!crowd){hiss(1.2,.22,480,.1,1);return}shout('moan',.4*v,1,.05);shout('roar',.13*v,.92,.12)}, // the visiting fans have their say
  gasp(){shout('gasp',.2)}
};
/* Shoes: a squeak when somebody stops or turns hard, and the steps of your own run */
function hearFeet(real){
  if(!loud()||M.paused||Replay.on||!T.length)return;
  for(const t of T)for(const p of t.men){const ax=p.vx-(p.evx||0),az=p.vz-(p.evz||0);p.evx=p.vx;p.evz=p.vz;p.rub=(p.rub||0)*Math.exp(-real*9)+Math.hypot(ax,az);p.hush=(p.hush||0)-real;const v=Math.hypot(p.vx,p.vz);
    if(!p.y&&p.hush<0&&p.rub>300){p.hush=rnd(.5,1.6);if(Math.random()<.62)snd.squeak(p,p===me?.075:.055)}
    if(p===me&&!p.y&&v>110){p.pad=(p.pad||0)+v*real;if(p.pad>62){p.pad=0;snd.step(p,.05+v*.00018)}}}
}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})});
