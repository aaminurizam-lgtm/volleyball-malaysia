'use strict';
/* The match itself: ball flight, touches, rotation and team play. No drawing in here.
   x runs along the court, y is height, z is across it. About 84 units make a metre. Your team is on the left and faces +x. */
const TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a,b)=>a+Math.random()*(b-a);
const step01=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const NET=0, NETH=205, R=11.7, G=900, PG=1750, HALF=640, ZH=320, RUN=430, JUMP=590, REACH=94, ARM=28, DT=1/120, WIDE=200, PAUSE=2.5;

// Your squad in rotation order: middle, setter, outside, middle, opposite, outside
const ROLE=['M','S','O','M','P','O'];
const POSITIONS={
  O:{i:2,name:'Outside',who:'Maya',look:'maya',text:'Passes serves and hits from the left. Always busy.'},
  M:{i:3,name:'Middle',who:'Kai',look:'kai',text:'Blocks everything and hits through the middle. The libero takes over in the back row.'},
  P:{i:4,name:'Opposite',who:'Leo',look:'leo',text:'Jumps highest and hits from the right.'},
  L:{i:0,name:'Libero',who:'Ivy',look:'ivy',text:'Stays in the back row and digs. Never serves or attacks.'},
  S:{i:1,name:'Setter',who:'Zoe',look:'zoe',text:'Takes the second touch and picks who attacks.'}
};
const LEVELS=[
  {spd:.88,err:70,react:.28,spike:.76,block:.3,smart:.3,save:.32,wild:46,pow:.97,serve:[.3,.72],jump:.12,learn:.25,quick:.25},
  {spd:.92,err:62,react:.24,spike:.85,block:.55,smart:.5,save:.4,wild:38,pow:1,serve:[.4,.84],jump:.4,learn:.75,quick:.45},
  {spd:.987,err:54,react:.18,spike:.945,block:.58,smart:.76,save:.51,wild:28,pow:1.06,serve:[.52,.85],jump:.6,learn:1,quick:.6}
];
// Rotation order 1 to 6: distance from the net, and side of the court (1 = the team's right)
const SLOT=[[430,1],[150,1],[135,0],[150,-1],[430,-1],[505,0]];

const cfg={role:'O',lvl:0,srv:'float',hints:true,music:1,auto:true,view:2,slow:true,mute:false,replay:true,hit:'free',wall:'read',coach:true};
const M={mode:'menu',paused:false,phase:'serve',len:15,lives:null,score:[0,0],server:0,touches:[0,0],last:0,kind:'',t:0,ev:0,charge:0,charging:false,chT:0,rally:0,best:0,mine:{spikes:0,blocks:0,aces:0,digs:0},cheer:0,won:0,drill:'',seen:{z:0,tip:0,n:0,pass:[0,0]}};
const ball={x:0,y:300,z:0,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,wob:0,age:0,hot:0};
let T=[],me=null,me2=null,clock=0,tick=0,path=[],path0=0,emit=()=>{};

const over=(t,d)=>NET+t.dir*d;
function squad(side,ai){
  const t={side,dir:side?-1:1,ai,rot:0,ev:-1,as:null,hitter:null,last:null,men:[],n:0,wait:0,book:{},fit:{},outs:2,subs:6,fed:null};
  for(let i=0;i<6;i++)t.men.push({t,i,side,dir:t.dir,role:ROLE[i],x:0,y:0,z:0,vx:0,vy:0,vz:0,in:{j:0,h:0},was:{},stick:{x:0,z:0,on:false,hold:false},swing:0,cool:0,bumpT:9,tapT:-9,run:0,sq:0,lunge:0,go:{x:0,z:0},pose:'',up:0,face:side?Math.PI:0,seed:i*1.3+side*.7});
  return t;
}
const pos=p=>(p.i-p.t.rot%6+6)%6, front=p=>{const n=pos(p);return n>0&&n<4};
const spot=(t,n)=>({x:over(t,-SLOT[n][0]),z:t.dir*SLOT[n][1]*WIDE});
function base(p){ // where each role plays once the ball is live
  const t=p.t,f=front(p),lane=p.role==='O'?(f?-1:0):p.role==='M'?(f?0:-1):1;
  return{x:over(t,-(f?150:lane?430:505)),z:t.dir*lane*WIDE};
}
const setSpot=t=>({x:over(t,-115),z:t.dir*45});
const server=()=>T[M.server].men.find(p=>pos(p)===0);
/* Two can play: me2 is the second person, on the other team (M.duo). hand: is this player in somebody's hands? */
const hand=p=>!!p&&(p===me||p===me2), handOf=t=>t.side?me2:me;
/* M.net: two phones play the same match. 1 on the phone that runs it, 2 on the other (net.js). split: two people share this screen */
/* eyesOf: the person on this side who looks through their own player's eyes, if there is one */
const eyesOf=side=>side?(M.net===1&&M.view2===1?me2:null):cfg.view===1?me:null;
const split=()=>!!M.duo&&!M.net, roleOf=p=>M.net&&p===me2?M.role2:cfg.role;
/* The libero's rule: in for a middle in the back row, out again as soon as that place comes to the net, and never the server. So while
   the other middle serves the libero waits at the side. t.srv: does this team serve this rally? Your own career player is never taken off */
const isLibero=p=>p.role==='M'&&!front(p)&&!(p.t.srv&&pos(p)===0)&&!(hand(p)&&roleOf(p)!=='L'&&(inCareer||M.mode!=='play'));
const liberoOf=side=>side?'c':'ivy';
function exchange(first){ // the libero and the middle change places at the side line, before the whistle
  for(const t of T)for(const p of t.men){if(p.role!=='M')continue;const now=isLibero(p),was=p.lib;p.lib=now;p.enter=false;if(first||was==null||was===now||!/play|sim/.test(M.mode))continue;
    const out=was?liberoOf(t.side):inPlace(p),x=p.x,z=p.z;M.leave.push({look:out,side:t.side,x,z,t:0});p.x=over(t,-rnd(150,215));p.z=ZH+84;p.y=p.vx=p.vy=p.vz=0;p.mark=null;p.enter=true;emit('libero',{p,out,in:looks(p),x,z})}
}
function pickMe(){ // the libero stands in for whichever middle is in the back row
  if(M.mode==='menu'||M.mode==='sim'){me=me2=null;return}
  me=seat(T[0],me,cfg.role);me2=M.duo?seat(T[1],me2,M.net?M.role2:cfg.role):null;
}
function seat(t,old,role){
  const now=role==='L'?t.men.find(p=>p.role==='M'&&!front(p)):t.men[POSITIONS[role].i];
  if(old&&old!==now&&old.t===t&&M.mode!=='play')for(const k of ['x','z']){const v=old[k];old[k]=now[k];now[k]=v}
  return now;
}

/* ---------- Ball flight ---------- */
/* A real ball: gravity, air drag that drops at high speed, spin that bends the path (topspin dips, sidespin curves),
   and the wobble of a ball hit with no spin. wx, wy, wz is the spin in radians a second. */
const GRIP=.0082, spinFree=b=>{b.wx=b.wy=b.wz=b.wob=b.age=0};
function stepBall(b,dt){
  const v=Math.hypot(b.vx,b.vy,b.vz),k=v*lerp(.00041,.00019,clamp((v-920)/600,0,1));b.age+=dt;
  let ax=-k*b.vx+GRIP*(b.wy*b.vz-b.wz*b.vy),ay=-G-k*b.vy+GRIP*(b.wz*b.vx-b.wx*b.vz),az=-k*b.vz+GRIP*(b.wx*b.vy-b.wy*b.vx);
  if(b.wob){const q=Math.min(1,v/900)*Math.min(1,b.age*4);az+=q*230*Math.sin(b.age*6.1+b.wob);ay+=q*130*Math.sin(b.age*4.7+b.wob*2.3)}
  b.vx+=ax*dt;b.vy+=ay*dt;b.vz+=az*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const w=1-dt*.15;b.wx*=w;b.wy*=w;b.wz*=w;
  const cy=Math.min(b.y,NETH),dx=b.x-NET,dy=b.y-cy,d=Math.hypot(dx,dy),m=R+2;
  if(d<m){ // the tape is firm and lets the ball hop over; the mesh gives, and the ball drops down it
    const nx=d?dx/d:(b.vx>0?-1:1),ny=d?dy/d:0,vn=b.vx*nx+b.vy*ny,tape=b.y>NETH-8;b.x=NET+nx*m;b.y=cy+ny*m;
    if(vn<0){const e=tape?1.42:1.14;b.vx-=e*vn*nx;b.vy-=e*vn*ny;if(tape){b.vx*=.92;b.vz*=.85}else{b.vy*=.55;b.vz*=.5}b.wx*=.3;b.wy*=.3;b.wz*=.3;b.wob=0;return -vn}
  }
  return 0;
}
function bounce(b,e=.72,mu=.5){ // off the floor: loses height, and friction trades speed against spin
  const down=-b.vy;b.y=R;b.wob=0;if(down<60){b.vy=0;const f=1-DT*.7;b.vx*=f;b.vz*=f;b.wz=-b.vx/R;b.wx=b.vz/R;return}
  b.vy=down*e;const sx=b.vx+b.wz*R,sz=b.vz-b.wx*R,sl=Math.hypot(sx,sz)||1,J=Math.min(.4*sl,mu*(1+e)*down),jx=-J*sx/sl,jz=-J*sz/sl;
  b.vx+=jx;b.vz+=jz;b.wz+=1.5*jx/R;b.wx-=1.5*jz/R;
}
const twist=(dx,dz,top,side=0)=>{const l=Math.hypot(dx,dz)||1;ball.wx=dz/l*top;ball.wz=-dx/l*top;ball.wy=side;ball.wob=ball.age=0};
function kick(){ // the ball was just played: work out its whole flight once, and tell both teams
  M.ev++;path0=tick;path=[];const b={...ball};
  for(let i=0;i<600;i++){path.push([b.x,b.y,b.z,b.vy]);if(b.y<R&&b.vy<0)break;stepBall(b,DT)}
}
function fall(h){ // where and when the ball next drops to height h
  for(let i=Math.max(0,tick-path0);i<path.length;i++){const q=path[i];if(q[3]<0&&q[1]<=h)return{x:q[0],z:q[2],t:(i-(tick-path0))*DT}}
  const q=path[path.length-1]||[ball.x,0,ball.z];return{x:q[0],z:q[2],t:0};
}
const _t={};
function launch(tx,ty,tz,t){ // the push that brings the ball to a point after t seconds, found by trying and correcting. Returns how high it crosses the net
  let vx=(tx-ball.x)/t,vy=(ty-ball.y+.5*G*t*t)/t,vz=(tz-ball.z)/t,over=999;const n=Math.max(8,Math.round(t*60)),h=t/n;
  for(let q=0;q<5;q++){
    Object.assign(_t,ball,{vx,vy,vz,age:0});over=999;
    for(let i=0;i<n;i++){const x=_t.x,y=_t.y;free(_t,h);if((x-NET)*(_t.x-NET)<=0||Math.abs(_t.x-NET)<R+6)over=Math.min(over,_t.y,y)}
    vx+=(tx-_t.x)/t*.95;vy+=(ty-_t.y)/t*.95;vz+=(tz-_t.z)/t*.95;
  }
  ball.vx=vx;ball.vy=vy;ball.vz=vz;ball.age=0;return over;
}
function free(b,h){b.x+=9e5;stepBall(b,h);b.x-=9e5} // flight with no net in the way
function shoot(tx,tz,speed){ // the fastest flight to the target that still clears the net
  let a=Math.max(Math.hypot(tx-ball.x,tz-ball.z)/speed,.2),b=2.8;const clear=NETH+R+5;
  if((tx-NET)*(ball.x-NET)>=0||launch(tx,R,tz,a)>=clear)b=a;else for(let i=0;i<8;i++){const m=(a+b)/2;if(launch(tx,R,tz,m)>=clear)b=m;else a=m}
  launch(tx,R,tz,b);return b;
}
function loft(tx,tz,apex,h){ // a pass or a set that comes down to height h at the target
  apex=Math.max(apex,ball.y+50);launch(tx,h,tz,(Math.sqrt(2*G*(apex-ball.y))+Math.sqrt(2*G*(apex-h)))/G);
}

/* ---------- Touches ---------- */
function touch(p,kind){
  if(M.last!==p.side||M.kind==='serve'){M.touches[1-p.side]=0;T[1-p.side].last=null}
  M.touches[p.side]++;M.last=p.side;M.kind=kind;M.by=p;M.rally++;p.sq=1;p.bumpT=0;p.t.last=p;spend(p,EFFORT.touch);
}
/* Who passes well: the libero best, then the outsides. Your own passing is judged by what you have done so far in the match */
const CARE={L:.72,O:.9,S:1,P:1.2,M:1.3}, care=p=>isLibero(p)?CARE.L:CARE[p.role];
const shaky=p=>p===me?clamp(1+(M.seen.pass[0]-M.seen.pass[1])*.16,.75,1.6):care(p);
let met='';const again=()=>{const same=met===cfg.foe+cfg.team&&M.seen.n,old=M.seen;met=cfg.foe+cfg.team;return same?{...old,near:old.near*.6,side:old.side*.6,serve:old.serve*.6,plot:'',told:0,pass:old.pass.map(v=>v*.5)}:fresh()}; // a rematch: they have not forgotten
/* What the other side has noticed about you: where your hits go, how often they are tips, and how your passes turn out */
const fresh=()=>({z:0,d:420,tip:0,line:0,n:0,side:0,serve:0,plot:'',pass:[0,0],told:0});
function notice(d,z,tip){const s=M.seen,same=s.n&&Math.abs(z-s.z)<85&&Math.abs(d-s.d)<130,k=s.n?same?.4:.55:1;s.near=(s.near||0)*.5+(same?.5:0);s.z+=(clamp(z,-280,280)-s.z)*k;s.d+=(clamp(d,110,600)-s.d)*k;s.tip+=((tip?1:0)-s.tip)*k;s.side+=(clamp(z/150,-1,1)-s.side)*.36;s.n++}
/* A habit runs from 0 to 1: always the same side of the court. One ball to the other side, and they have to think again */
const habit=v=>clamp((Math.abs(v)-.5)*2.2,0,1), pattern=()=>{const s=M.seen;if(M.mode!=='play'||M.duo||!me||!s)return'';if(s.n>2&&s.tip>.66)return'tip';if(s.n>2&&habit(s.side)>.35)return s.side>0?'right':'left';return habit(s.serve)>.45?'serve':''};
const sure=()=>clamp(M.seen.near*1.5-.1,0,1); // how certain they are of your next one
function gap(t,x){ // how far across the court team t is least able to reach
  let best=0,z=0;for(let q=-270;q<=270;q+=45){const d=Math.min(...t.men.map(m=>Math.hypot(m.x-x,m.z-q)));if(d>best){best=d;z=q}}return z;
}
let wentTo=0;
function corner(t,clever=true){ // a spot for a spike near one of the sidelines: the open side if the hitter can see it, and seldom the same one twice
  let best=-1,c=null;for(const s of [-1,1])for(const d of [365,515]){const z=s*rnd(200,255),x=over(T[1-t.side],d),v=(clever?Math.min(...t.men.map(m=>Math.hypot(m.x-x,m.z-z))):0)+rnd(0,90)-(s===wentTo?35:0);if(v>best){best=v;c={d:d+rnd(-25,25),z}}}wentTo=Math.sign(c.z);return c;
}
const grade=p=>{const d=clock-p.tapT;return d<.13?2:d<.36?1:0}; // how well you timed the touch
function chooseHitter(t,p){
  const f=t.men.filter(m=>front(m)&&m!==p),mine=handOf(t),star=t.side&&inCareer&&f.find(m=>FOLK[looks(m)].rival);if(star&&Math.random()<.38)return star; // in a career your rival wants the ball
  const back=t.men.filter(m=>!front(m)&&m!==p&&m.role!=='M'&&m.role!=='S');
  if(hand(p)&&t.want&&t.want!==p)return t.want;
  if(t.side&&!M.duo&&Soul.ready(t)&&Math.random()<.6){const s=f.find(m=>starOf(m)?.[2]==='spike');if(s)return s} // their star is ready
  if(Soul.wants(t,p)&&(front(mine)||!f.length||Math.random()<.7))return mine; // you called for the ball
  {const c=called4(t,p);if(c)return c}
  if(mine&&mine!==p){if(f.includes(mine)&&Math.random()<.68)return mine;if(back.includes(mine)&&Math.random()<.3)return mine}
  if(f.length&&back.length&&Math.random()<.1+t.ai.smart*.14)return back[Math.random()*back.length|0]; // a surprise from the back row
  const fast=f.find(m=>m.role==='M');if(fast&&tidy(t)&&Math.random()<t.ai.quick*.5)return fast;
  if(t.side&&mine===null&&me&&front(me)&&f.length>1&&M.duel[0].blocks>0&&Math.random()<t.ai.smart*.45)return f.slice().sort((a,b)=>Math.abs(base(b).z-me.z)-Math.abs(base(a).z-me.z))[0]; // you block well: they set away from you
  const all=f.length?f:back;return all[Math.random()*all.length|0]||t.men.find(m=>m!==p);
}
const tidy=t=>Math.hypot(ball.x-setSpot(t).x,ball.z-setSpot(t).z)<80; // only a good pass leaves time for a quick one
function setTarget(t,h){const b=base(h);return front(h)?{x:over(t,-100),z:clamp(b.z*.95,-250,250)}:{x:over(t,-240),z:b.z*.8}}
function bump(p,high){
  const t=p.t,v=Math.hypot(ball.vx,ball.vy,ball.vz),hard=M.last!==p.side&&v>780,mine=hand(p),own=M.last===p.side&&M.kind!=='serve'&&M.kind!=='block',n0=own?M.touches[p.side]:0,hero=!n0&&(t.hero===p||!!t.back),back=hero&&M.super&&M.super.side!==p.side,trick=n0===1&&p.role==='S'&&Soul.fires(p,'set'),q=hero||trick?2:mine?grade(p):1,k=hero||trick?.08:mine?[1.5,.75,.12][q]*(1-.4*gift('pass')):M.touches[p.side]?1:care(p);if(p===me&&M.last!==0)M.seen.pass[q?1:0]++;
  {const hot=M.attack;touch(p,'bump');if(M.touches[p.side]===1){if(hot&&hot.p.side!==p.side)jot(p,'dig')}else M.attack=null}ball.hot=0;const n=M.touches[p.side];if(n===1)t.fed=null;
  twist(rnd(-1,1),rnd(-1,1),rnd(1,hard?14:6),rnd(-3,3)); // arms and fingers leave a little spin
  if(n>=3){M.attack={p,kind:'hit'};jot(p,'att');shoot(over(t,rnd(300,540)),rnd(-220,220),640)}
  else if(n===2){
    const duo=!trick&&high?Combo.pick(t,p,q):null,h=duo?duo.hit:chooseHitter(t,p),s=duo?duo.to:setTarget(t,h),e=(duo?18:26)*k,fast=t.quick=duo?duo.kind==='quick':high&&h.role==='M'&&front(h)&&tidy(t)&&(!mine||q>0)&&(plan0(t)==='quick'||plan0(t)!=='high'&&Math.random()<(hand(h)||mine?.7:t.ai.quick+.2));t.hitter=h;t.fed=p;jot(p,'set');
    {t.sort=duo?'combo':fast?'quick':front(h)?'high':'back';if(M.duo);else if(!t.side)learnCall(t.sort);else if(M.seenAt&&M.mode==='play')M.seenAt[s.z<-85?0:s.z>85?2:1]++}const tall=plan0(t)==='high'&&front(h)?45:0;if(duo?.kind==='flash')Combo.sell(duo,.62);
    loft(s.x+(fast?t.dir*12:0)+rnd(-1,1)*e*.6,clamp(s.z+rnd(-1,1)*e,-265,265),duo?Math.max(duo.top,ball.y+70):fast?312:Math.max(high?430:410,ball.y+90)+(front(h)?tall:18),240);
  }else{
    const s=setSpot(t),reach=Math.hypot(ball.x-p.x-p.dir*ARM,ball.z-p.z)/60,e=(hard?(v-700)*.42:26)*k*(.58+reach);
    if(mine)M.duel[p.side].digs++;
    loft(s.x+rnd(-1,1)*e,s.z+rnd(-1,1)*e,hard?400:430,170);
  }
  M.super=null;t.hero=null;if(n<3)Soul.touch(p,n,q,hard);T[1-p.side].riposte=false;T[1-p.side].asked=null;if(hero)Soul.use(p,'save',back);t.back=false;if(trick){Soul.use(p,'set');M.fool={side:p.side,f:M.force}}else if(n!==2)M.fool=null;if(n!==2)M.combo=null;emit(n===2?'set':'dig',{p,q,n,hard,quick:n===2&&t.quick,to:t.hitter,back:n===2&&!front(t.hitter)});if(M.combo)emit('combo',{c:M.combo});kick();
}
/* Where the ball meets the body: in front of the thighs on straight arms for a pass, above the forehead for a set,
   at full stretch for a hit. An arm swing takes ARC seconds to come through. */
const PASS=[55,80], HIGH=181, ARC=.085, TOUCH=54, LUNGE=32;
const soon=p=>ball.y+ball.vy*ARC-.5*G*ARC*ARC-p.y-(p.y>0?p.vy*ARC-.5*PG*ARC*ARC:0); // height of the ball over a player's feet once the arm has come through
const ripe=(p,top)=>near(p)<REACH+34&&soon(p)<top;
function arrived(p,set,far){ // the ball has reached the arms, or will not come any closer
  const f=(ball.x-p.x)*p.dir,u=ball.y-p.y,z=(ball.z-p.z)*.9,n=DT,f2=f+(ball.vx-p.vx)*p.dir*n,u2=u+(ball.vy-p.vy)*n,z2=z+(ball.vz-p.vz)*.9*n;
  if(set)return u<=HIGH||Math.hypot(f2-14,u2-168,z2)>=45;
  if(ball.y<R+10||Math.hypot(f2-ARM,u2-76,z2)>=TOUCH+far)return true;if(p.lunge>0)return u<=36||Math.hypot(f,z)<=46;
  return(f-PASS[0])*.6+(u-PASS[1])*.8<=0;
}
function meet(p){ // where the ball is going to reach this player: forward and up from the feet, along the court, and in how many seconds
  for(let i=Math.max(0,tick-path0),n=0;i<path.length&&n<84;i++,n++){const q=path[i],t=Math.min(n*DT,.16),f=(q[0]-p.x-p.vx*t)*p.dir,u=q[1];if((f-PASS[0])*.6+(u-PASS[1])*.8<=0)return{f,u,z:q[2]-p.z-p.vz*t,t:n*DT}}return null;
}
/* The kinds of spike. Nobody picks one from a list: where the ball is sent from and to decides it */
const SHOTS={hard:'Spike!',line:'Line shot!',cross:'Cross-court!',roll:'Roll shot!',tip:'Tip!'};
function shotOf(d,z,tip,roll){if(tip)return'tip';if(roll)return'roll';const e=Math.sign(ball.z);if(Math.abs(ball.z)<=90&&Math.abs(z)>185&&d<440)return'cross'; // from the middle, either side will do
  if(Math.abs(ball.z)>90&&z*e>185)return'line';return Math.abs(z-ball.z)>290&&d<460?'cross':'hard'}
function hit(p){
  const t=p.t,o=T[1-p.side],spike=p.y>18&&ball.y>NETH+8,mine=hand(p);M.tool=null;touch(p,spike?'spike':'hit');M.super=null;M.attack={p,kind:spike?'spike':'hit',combo:spike&&M.combo?.hit===p?M.combo:null};if(M.attack.combo)M.attack.combo.hitAt=clock;jot(p,'att');
  let d,z,tip=false,roll=false,pow=t.ai.pow*(1-.06*weary(p))*(1+.045*flair(p,'pow'));const wild=t.ai.wild*(1+.35*weary(p));
  if(mine&&p.shot){d=p.shot.d;z=p.shot.z;tip=p.shot.tip;roll=spike&&!tip&&!!p.shot.roll;pow=(1.02+clamp((ball.y-250)/200,0,.2))*(p.shot.easy?.92:1)*(1+.09*gift('power'))*(1+.03*flair(p,'pow'));const n=Math.abs(z)>292?25:14;d+=rnd(-14,14);z+=rnd(-n,n)}
  else if(spike&&wall(o,p)>1&&Math.random()<t.ai.smart*.55){ // two big blockers: go over them softly, or use their hands
    if(Math.abs(ball.z)>105&&Math.random()<.5){d=rnd(330,450);z=Math.sign(ball.z)*rnd(262,300);M.tool=p}else{roll=Math.random()<.45;tip=!roll;d=roll?rnd(250,345):rnd(140,205);z=gap(o,over(t,d))*.6+ball.z*.3}}
  else{d=(p.pick<.4?rnd(480,570):p.pick<.6?rnd(190,260):rnd(330,470))+rnd(-1,1)*wild;z=(spike&&Math.random()<.62?corner(o,Math.random()<t.ai.smart).z:Math.random()<t.ai.smart?gap(o,over(t,d)):rnd(-230,230))+rnd(-1,1)*wild;if(spike&&M.mode==='play'&&Math.random()<.17){if(Math.random()<.6)z=Math.sign(z||1)*(ZH+rnd(-42,15));else d=HALF+rnd(-44,15)}} // now and then a hitter goes for the line
  const shot=M.shot=spike?shotOf(d,z,tip,roll):'';M.centre=Math.abs(ball.z)<=90;p.aimed={k:shot,a:clamp((z-ball.z)*p.dir/300,-1,1)};if(shot==='line')pow*=1.03;else if(shot==='cross')pow*=.99;
  if(p===me&&spike&&M.mode==='play'&&!M.duo)notice(d,z,tip||roll);if(mine&&spike&&!tip&&!roll&&Math.abs(z)>225&&z*ball.z>0&&Math.abs(ball.z)>90)M.tool=p; // aimed at the line: looking for the outside hand
  if(M.attack.combo)pow*=.97+.04*M.combo.f;if(M.fool?.side===p.side)pow*=.98*M.fool.f;if(spike&&!tip&&!roll&&Soul.fires(p,'spike')){Soul.use(p,'spike');M.super=p;pow*=1.26*M.force;d=clamp(d,250,560);z=clamp(z,-272,272)}
  else if(spike&&!tip&&!roll&&t.riposte){M.super=p;M.force=.85;pow*=1.16;d=clamp(d,250,560);z=clamp(z,-272,272);emit('riposte',{p})}if(spike||!t.ours)t.riposte=false; // after a counter, the same team strikes back with power
  const cross=clamp((z-ball.z)/300,-1,1)*p.dir;twist(over(t,d)-ball.x,z-ball.z,roll?rnd(56,68):spike&&!tip?rnd(48,62)*(M.super===p?1.18:1)*Math.min(1.1,pow)*(shot==='line'?.8:shot==='cross'?1.2:1):6,spike&&!tip?cross*-14:0); // snapped wrist: topspin, and a little curve across the court
  if(roll){loft(over(t,d),z,Math.max(ball.y+42,346),R);ball.hot=0}else if(tip&&spike){loft(over(t,d),z,Math.max(ball.y+26,322),R);ball.hot=0}else if(spike){shoot(over(t,d),z,1480*pow);ball.hot=tip?0:1}else shoot(over(t,d),z,660);
  emit(spike?(tip||roll?'tip':'spike'):'hit',{p,shot});kick();
}
const wall=(o,p)=>o.men.filter(m=>m.y>8&&Math.abs(m.z-p.z)<85&&Math.abs(m.x)<90).length; // how many blockers stand in the way
function block(p){
  const seen1=p.side&&M.attack?.p===me&&!M.duo&&M.mode==='play'?clamp((p.t.read||0)*1.1,0,1)*(M.attack.kind==='spike'&&(M.shot==='line'||ball.z*M.seen.z>0)?1:0):0; // expecting your line shot, they turn the outside hand in
  const hot=M.super&&M.super.side!==p.side,back=!!p.t.back,sp=back||Soul.fires(p,'block'),by=M.tool||(hot?M.super:null),wipe=!sp&&by&&by.side!==p.side&&Math.random()<(hot?.68:hand(by)?.62:.55)*(1-.62*seen1),side=Math.sign(ball.z)||1;M.tool=null;
  M.touches=[0,0];T[0].last=T[1].last=null;M.last=p.side;M.kind='block';M.by=p;M.rally++;p.sq=1;p.bumpT=0;ball.hot=0;
  const stuff=sp||Math.random()<((hand(p)?.52:.45)+.12*seen1)*(hot?.16:1);M.super=null;T[1-p.side].riposte=false;M.fool=null;M.combo=null;if(sp){Soul.use(p,'block',back);M.super=p;p.t.riposte=false}else if(stuff&&!wipe)Soul.add(p.t,6);if(stuff&&!wipe)M.attack={p,kind:'block'};spend(p,EFFORT.touch);
  const v=Math.hypot(ball.vx,ball.vy),z=ball.vz; // the ball leaves firm hands at an angle, or dies on soft ones
  if(wipe){M.tool=by;ball.vx=-p.dir*rnd(60,150);ball.vy=rnd(190,300);ball.vz=side*rnd(430,560)} // off the edge of the hand and away over the sideline
  else if(sp){ball.x=NET+p.dir*(R+6);ball.vx=p.dir*clamp(v*.5,500,800);ball.vy=-clamp(v*.5,560,820);ball.vz=clamp(z*.3,-160,160);ball.hot=1} // straight back down where it came from
  else if(stuff){ball.x=NET+p.dir*(R+6);ball.vx=p.dir*clamp(v*rnd(.32,.5),240,640);ball.vy=-v*rnd(.02,.28);ball.vz=z*.5+rnd(-110,110)}
  else{ball.vx=-p.dir*clamp(v*rnd(.12,.26),110,300);ball.vy=360+v*rnd(.1,.2);ball.vz=z*.35+rnd(-110,110)} // slowed: still in play on the blocker's side
  ball.wx=rnd(-12,12);ball.wy=rnd(-8,8);ball.wz=rnd(-12,12);ball.wob=0;
  emit('block',{p,stuff:stuff&&!wipe,wipe:!!wipe,by});kick();
}
function serve(p,c){ // toss it up first, then hit it
  const c0=c;  if(p===me)c=.7+(c-.7)*(1-.25*gift('serve')); // a good server forgives a badly filled bar
  const jump=M.jump,foot=jump&&M.mode==='play'&&(hand(p)?c0>.95:!!p.side&&!M.duo&&Math.random()<[.035,.025,.015][cfg.lvl]);M.toss={t:0,c,jump,foot,T:jump?1.12:.56};ball.wx=ball.wy=ball.wob=0;ball.wz=3;emit('toss',{p});
}
function target(o,L){ // a thinking server looks for the weakest passer, or the space between two of them
  if(Math.random()>L.smart*.8)return rnd(-225,225);const back=o.men.filter(m=>!front(m)&&m.role!=='S'),weak=back.slice().sort((a,b)=>shaky(b)-shaky(a))[0];
  if(Math.random()<.68||back.length<2)return clamp(weak.z+rnd(-1,1)*L.wild*1.4,-240,240);const near=back.filter(m=>m!==weak).sort((a,b)=>Math.abs(a.z-weak.z)-Math.abs(b.z-weak.z))[0];return clamp((weak.z+near.z)/2+rnd(-1,1)*L.wild,-240,240);
}
const RUNIN=88; // how far behind the line a jump server starts
function strike(p,c){
  M.foot=M.toss?.foot?{p,at:clock+.16}:null;M.toss=null;M.phase='rally';M.attack={p,kind:'serve'};T.forEach(q=>q.fed=null);jot(p,'srv');M.rally=1;M.touches=[0,0];M.last=p.side;M.kind='serve';M.by=p;p.bumpT=0;p.t.last=null;const jump=M.jump;twist(p.dir,0,jump?54:0,0);if(!jump)ball.wob=rnd(.5,6); // a jump serve dives with topspin, a float serve has none and wobbles
  const sp=Soul.fires(p,'serve');if(sp){Soul.use(p,'serve');M.super=p;c=clamp(c,.45,.68)}
  const z0=hand(p)?clamp(M.aimZ+rnd(-20,20)*(jump?1.7:1)*(1-.5*gift('serve')),-345,345):target(T[1-p.side],p.t.ai),z=sp?clamp(z0,-262,262):z0,line=!hand(p)&&!sp&&M.mode==='play'&&Math.random()<.1?HALF+rnd(-40,15):0;
  shoot(over(p.t,line||(jump?160+560*c:130+548*c)),z,(jump?930+330*c:700+330*c)*(p===me?1+.06*gift('serve'):1)*(sp?(jump?1.36:1.6)*M.force:1));if(sp)M.foot=null;ball.hot=jump||sp?1:0;if(p===me&&M.mode==='play'&&!M.duo)M.seen.serve+=(clamp(z/170,-1,1)-M.seen.serve)*.36;emit('serve',{p,jump,c});kick();
}

/* ---------- Close calls ---------- */
/* In a match against the game the referee can be wrong about a ball close to the line. Each side may ask for the video two times, and
   keeps the chance when it was right. M.doubt: the call that can still be questioned. cm: how far out the ball was, below zero when it was in */
const CHECKS=2, doubts=()=>M.mode==='play'&&!M.duo;
function landed(out){ // the ball is on the floor: what does the referee say?
  const cm=(Math.max(Math.abs(ball.x)-HALF,Math.abs(ball.z)-ZH)-R*.6)/.84,d=Math.abs(cm),win=o=>o?1-M.last:ball.x<NET?1:0;M.land={x:ball.x,z:ball.z,cm};M.doubt=null;
  if(!doubts()||d>40||win(true)===win(false))return out;
  const call=Math.random()<(d<4?.5:d<10?.4:d<17?.34:d<26?.15:0)?!out:out,side=1-win(call),L=T[1].ai;
  M.doubt={side,call,truth:out,cm,x:ball.x,z:ball.z,at:clock,flag:Math.random()<.14?!out:out,snap:keepScore(),ai:side===1&&T[1].checks>0&&Math.random()<(call!==out?.45+.4*(L.learn||0):d<12?.2:0)};return call;
}
function keepScore(){return{M:{score:M.score.slice(),server:M.server,run:{...M.run},lives:M.lives,done:M.done,best:M.best,mvp:M.mvp,since:M.since,duel:M.duel.map(d=>({...d}))},T:T.map(t=>({turn:t.turn||0,soul:t.soul,book:JSON.parse(JSON.stringify(t.book))}))}}
const canAsk=side=>M.phase==='point'&&!!M.doubt&&M.doubt.side===side&&!(M.ask>0)&&T[side].checks>0&&M.t>.45&&M.t<PAUSE+(M.hold||0)-.3;
function ask(side){if(!canAsk(side))return false;M.ask=1.15;emit('ask',{side});return true} // the referee draws the screen in the air, and then everybody looks at it
function settle(){ // the video has spoken
  const D=M.doubt;if(!D)return;const s=D.side;M.doubt=null;M.ask=M.hold=M.more=0;
  if(D.truth===D.call){T[s].checks--;M.t=PAUSE-1.5;emit('stands',{side:s});return}
  Object.assign(M,D.snap.M);M.mine=M.duel[0];T.forEach((t,i)=>Object.assign(t,D.snap.T[i]));M.phase='rally';M.land={x:D.x,z:D.z,cm:D.cm};point(D.truth?1-M.last:D.x<NET?1:0,D.truth?'out':undefined);M.hold=M.more=0;emit('turned',{side:s});
}
/* ---------- Faults ---------- */
/* Only what somebody really did counts: pushing into the net in the air, diving under it, or running up too far for a jump serve.
   Your teammates never do it. You are warned first */
function foul(p,kind){
  if(M.phase!=='rally'||M.mode!=='play'||!hand(p)&&(!p.side||M.duo))return;
  if(hand(p)&&kind!=='foot'){p.warned=(p.warned||0)+1;if(p.warned<=(M.duo?1:[3,1,1][cfg.lvl]??1)){if(p.y>0)emit('net',{v:230,y:Math.min(NETH-12,p.y+150),z:p.z,dir:p.dir});emit('careful',{p,kind});return}}
  if(kind==='touchnet')emit('net',{v:300,y:Math.min(NETH-12,p.y+150),z:p.z,dir:p.dir});M.foul=p;M.land=null;point(1-p.side,kind);
}
function atNet(p,dt){ // this player cannot go any further forward
  if(Math.abs(p.x)>31||M.phase!=='rally'){p.press=0;return}const v=p.vx*p.dir,k=p.stick;
  if(p.y>0){p.press=hand(p)&&k.on&&k.x*p.dir>.75&&Math.abs(k.x)>Math.abs(k.z)?(p.press||0)+dt:0;if(!p.netted&&(p.clumsy||hand(p)&&(v>190||p.press>.12))){p.netted=true;foul(p,'touchnet')}}
  else if(p.lunge>0&&v>230&&!p.netted){p.netted=true;foul(p,'under')}
}

/* ---------- Match flow ---------- */
function newServe(first){
  M.phase='serve';M.t=0;M.charge=0;M.chT=0;M.charging=false;M.ready=false;M.touches=[0,0];M.aimZ=0;M.toss=null;M.tool=null;M.super=null;M.fool=null;M.combo=null;M.attack=null;M.told=false;M.wt=M.left=M.more=M.hold=M.ask=0;M.doubt=M.land=M.foot=M.foul=null;ball.hot=0;spinFree(ball);M.ev++;T.forEach(t=>t.srv=/play|sim/.test(M.mode)&&M.server===t.side);pickMe();{const s=server();M.jump=s===me?cfg.srv==='jump':s===me2?M.srv2==='jump':!/[MS]/.test(s.role)&&Math.random()<(s.t.ai.jump??.25)}
  T.forEach(t=>{t.as=t.hitter=t.last=t.want=t.hero=null;t.back=t.riposte=false;t.asked=null;t.fooled=false;t.n=0;t.men.forEach(p=>{p.swing=p.lunge=0;p.clumsy=p.netted=false;p.in={j:0,h:0};p.was={h:1};p.shot=null;if(first){const s=p===server()?{x:over(t,-HALF-14-(M.jump?RUNIN:0)),z:t.dir*140}:spot(t,pos(p));p.x=s.x;p.z=s.z;p.y=p.vx=p.vy=p.vz=0;p.face=t.side?Math.PI:0}})});
  M.walk=M.mode==='play'&&cfg.cuts!==false&&(first||Math.max(...M.score)>=M.len-1&&M.score[0]!==M.score[1]&&M.lives==null&&!M.walked);if(M.walk){if(!first)M.walked=true;const s=server();s.x=over(s.t,-HALF+(M.jump?40:150));s.z=s.t.dir*70;s.vx=s.vz=0}
  exchange(first);emit('ready');
  {const k=pattern();if(k&&k!==M.seen.plot&&T[1].ai.learn>.5){M.seen.plot=k;emit('plot',{kind:k})}else if(!k)M.seen.plot=''} // they have talked about you
}
const turnFor=role=>((role==='L'?0:POSITIONS[role].i)-(role==='L'?5:3)+6)%6; // the rotation that starts this person in the front row, or the libero at the back
function newMatch(o={}){
  T=[squad(0,brain(MATES,Math.min(2,o.lvl??1),o.us)),squad(1,brain(M.duo?MATES:LEVELS,o.lvl??1,o.them))];me=me2=null;
  if(M.mode!=='sim')T[0].rot=turnFor(cfg.role);
  T[1].rot=M.net?turnFor(M.role2):M.duo?T[0].rot:Math.random()*6|0; // two people start from the same place
  Object.assign(M,{since:0,score:[0,0],server:Math.random()<.5?0:1,best:0,duel:[0,1].map(()=>({spikes:0,blocks:0,aces:0,digs:0})),done:false,cheer:0,rally:0,walked:false,drill:'',lives:null,seen:again()},o.keep||{});M.mine=M.duel[0];freshTeams();if(Array.isArray(o.keep?.bench))T.forEach((t,i)=>{const b=o.keep.bench[i]||{};for(const k of ['book','fit','outs','subs','soul'])if(b[k]!=null)t[k]=b[k];if(Array.isArray(b.on))t.men.forEach((p,j)=>p.sub=FOLK[b.on[j]]?b.on[j]:null)});
  if(o.rot)T.forEach((t,i)=>t.rot=o.rot[i]);newServe(true);
}
const MATES=LEVELS.map((l,i)=>({...l,spd:[.95,.97,1][i],err:[62,58,48][i],react:.18,spike:.85,block:[.25,.4,.5][i],smart:[.35,.45,.6][i],save:.4,wild:[40,36,28][i],pow:[.95,1,1.05][i],serve:[.4,.8],learn:0,quick:[.35,.45,.6][i]}));
function point(side,why){
  if(M.phase==='point')return;
  const c=credit(side,why),what=c.what;if(M.mode==='play')tally(side,c);
  M.star=c.by?c.by:T[side].last||T[side].men.slice().sort((a,b)=>Math.hypot(a.x-ball.x,a.z-ball.z)-Math.hypot(b.x-ball.x,b.z-ball.z))[0];M.phase='point';M.t=0;M.best=Math.max(M.best,M.rally);M.cheer=M.mode==='play'?2.4:1.7;M.won=side;Soul.point(side,what);
  const yours=!!me&&c.by===me||split()&&hand(c.by);
  if(hand(c.by))M.duel[c.by.side][what==='ace'?'aces':what==='block'?'blocks':'spikes']++;
  const practice=M.mode==='drill'||M.mode==='target';if(!practice){if(side&&M.lives!=null)M.lives--;M.score[side]++;if(M.server!==side){M.server=side;T[side].turn=1}} // winning the serve back means the team rotates
  M.done=M.mode==='play'&&(M.lives!=null?M.lives<1:Math.max(...M.score)>=M.len&&Math.abs(M.score[0]-M.score[1])>1);
  if(M.done)M.mvp=bestPlayer();M.since=(M.since||0)+1;if(M.mode==='play'&&!M.done&&cfg.cuts!==false&&cfg.view!==1&&M.since>3&&(M.run.n===3||M.rally>8||M.since>5)){M.more=1.5;M.since=0}emit('point',{combo:Combo.point(side,what),side,what,yours,by:c.by||M.by,bad:c.bad,off:c.off,serve:c.serve,out:why==='out',how:what==='fault'?why:what!=='error'||why==='out'?'':M.netEv===M.ev?'net':M.touches[1-side]>2&&M.last!==side?'three':''});
  if(M.doubt&&M.phase==='point'){M.more=0;M.hold=M.doubt.side===0&&T[0].checks>0?1.7:0}
}

/* ---------- Team play: who takes the ball, and where everyone else goes ---------- */
const own=(t,x)=>(x-NET)*t.dir<0;
const SURGE={spike:[2.2,.2,.24],serve:[6,.52,.16],block:[1.6,.18,.5]}; // what a special does to those who receive it: how far they misjudge it, how late they start, how often they still reach
function plan(t){ // runs once after every touch
  t.ev=M.ev;const L=t.ai,f=fall(125),land=fall(R),mine=M.last===t.side,n=mine&&M.kind!=='serve'&&M.kind!=='block'?M.touches[t.side]:0;
  const out=Math.abs(land.x)>HALF+6||Math.abs(land.z)>ZH+6;
  t.n=n;t.as=null;t.want=null;t.ours=M.phase==='rally'&&own(t,f.x)&&n<3;
  t.wait=L.react*rnd(.7,1.3)*(mine?.25:1);const k=mine?.2:M.kind==='spike'?(M.shot==='cross'?M.centre?2.9:3.7:2.05):M.kind==='serve'?(M.jump?1.08:.72):1;
  if(!n&&M.kind==='spike'&&!mine){const s=M.shot;if(s==='roll'||s==='tip')t.wait+=(s==='roll'?.24:.07)*(1-(t.side?clamp(M.seen.tip,0,1)*.9:.3));else if(s==='cross')t.wait+=M.centre?.17:.28} // they were braced for a hard one
  t.ex=rnd(-1,1)*L.err*k;t.ez=rnd(-1,1)*L.err*k;t.save=Math.random()<L.save*(!mine&&M.kind==='spike'&&M.shot==='cross'?M.centre?.75:.5:1);t.spike=Math.random()<L.spike;t.blk=Math.random()<L.block;t.pick=Math.random();t.out=out&&!mine;t.hero=null;t.fooled=!!M.fool&&M.fool.side!==t.side&&M.touches[1-t.side]===2||!!M.combo?.sold&&M.combo.side!==t.side&&M.touches[1-t.side]===2&&t.fooled;if((M.fool||M.combo)?.side===t.side&&n===2)t.spike=true;
  if(!n&&!mine&&(M.super||M.fool&&M.kind==='spike')){const [e,w,s]=M.super?SURGE[M.kind]||[1,0,1]:[1.25,.05,.75],f=M.super?M.force:M.fool.f;t.ex*=e*f;t.ez*=e*f;t.wait+=w*f;t.save=t.save&&Math.random()<s/f} // a special move is hard to stand up to, not impossible
  else if(!n&&!mine&&M.combo&&M.kind==='spike'){const f=M.combo.f;t.ex*=f;t.ez*=f;t.wait+=.02*f;t.save=t.save&&Math.random()<1/f}
  t.men.forEach(p=>{p.pick=Math.random();p.shot=null});if(M.touches[1-t.side]===2)t.read=me&&t.side&&T[0].hitter===me&&M.mode==='play'?(L.learn||0)*Math.max(sure(),habit(M.seen.side)*(1-M.seen.tip)*.55):0; // have they seen this before?
  if(M.touches[1-t.side]===2){const g=t.side?guessed()*(L.learn||0):0;if(g>0?!t.blk&&Math.random()<g*.5:g<0&&t.blk&&Math.random()<-g*.5)t.blk=g>0;t.sharp=Math.max(0,g)}
  if(t.side&&!n&&!mine&&M.kind==='spike'&&M.by===me&&!M.duo&&M.mode==='play'&&M.seen.n>2&&Math.abs(M.seen.side)<.5&&M.seen.tip<.6){t.wait+=.07;t.ex*=1.3;t.ez*=1.3} // somebody who mixes the shots keeps them guessing
  if(M.touches[1-t.side]===2&&t.read>.45&&!t.blk&&Math.random()<t.read*.12)t.blk=true;
  if(t.side&&!n&&M.kind==='serve'&&M.by===me&&M.mode==='play'&&!M.duo&&!M.super){const s=M.seen.serve,h=habit(s)*(L.learn||0);if(land.z*s>0){t.ex*=1-.5*h;t.ez*=1-.5*h;t.wait*=1-.6*h}} // they are standing where you always serve
  if(!t.ours)return;
  if(t.out&&Math.random()<(M.kind==='block'?.96:L.smart+.2))return; // let it go: off their block and out is our point
  if(n===2&&t.hitter&&t.hitter!==t.last){t.as=t.hitter;return}
  const g=n===1?fall(172):f;let best=1e9;
  for(const p of t.men){if(n&&p===t.last)continue;let c=Math.max(0,Math.hypot(p.x-g.x,p.z-g.z)-45)/RUN;if(p.y>0)c+=.3;if(n===1&&p.role==='S')c-=.45;if(!n&&p.role==='S')c+=.14;if(!n&&hand(p))c-=.16;if(c<best){best=c;t.as=p}}
  if(t.as){const w=weary(t.as),f=1-.14*flair(t.as,'dig');t.ex*=(1+.3*w)*f;t.ez*=(1+.3*w)*f;if(t.as.sub&&t.as.sub!==starter(t.as)){t.ex*=1.06;t.ez*=1.06}}
  if(!n&&!mine&&Soul.can(t)&&(t.side&&!M.duo?Math.random()<Soul.TURN[clamp(cfg.lvl,0,2)]:t.armed)){t.back=true;emit('counter',{side:t.side})}
  if(!n&&!mine&&(M.kind==='spike'&&ball.hot||t.back)){const h=Soul.hero(t,fall(PASS[1]));if(h){t.as=t.hero=h;t.wait=t.ex=t.ez=0;t.save=true}}
  const sharp=M.kind==='spike'&&!n&&t.as?.knew||0;if(sharp){t.ex*=1-.75*sharp;t.ez*=1-.75*sharp;t.wait*=1-.9*sharp} // whoever saw it coming is set and waiting
}
/* In a career your own player grows: each skill runs from -.4 (a beginner) over 0 (an ordinary player) to 1 (world class) */
const gift=k=>M.gifts&&M.mode==='play'?M.gifts[k]||0:0, spring=p=>p===me?JUMP*(1+.07*gift('jump')):JUMP;
const near=p=>Math.hypot(ball.x-(p.x+p.dir*16),ball.y-(p.y+124),ball.z-p.z);
const apexT=JUMP/PG, LEAP=JUMP*JUMP/(2*PG), topY=p=>p.y+182+(p.y?0:spring(p)**2/(2*PG));
const attacking=p=>p.t.ours&&p.t.n===2&&p===p.t.as;
function think(p){
  const t=p.t,o=T[1-t.side],g=p.go,own1=eyesOf(t.side),idle=p!==own1&&M.mode!=='target',b=M.phase==='rally'?base(p):spot(t,pos(p)),L=t.ai,human=hand(p);let j=0,h=0;p.pose='';p.task='';
  g.x=b.x;g.z=b.z;
  if(idle&&!p.y){const n=Math.floor(clock/1.5+p.seed),k=M.phase==='serve'?15:9;g.x+=Math.sin(n*7.3+p.seed*31)*k;g.z+=Math.sin(n*4.1+p.seed*17)*k} // nobody stands on one spot for long
  if(M.phase==='serve'){
    if(p===server()){p.task='serve';g.x=over(t,-HALF-14-(M.jump?RUNIN:0));g.z=t.dir*140;if(!human&&M.ready&&M.t>1){if(!p.goal)p.goal=M.jump?rnd(.5,.83)+(Math.random()<.09?.09:0):rnd(...L.serve);h=M.charging&&M.charge>=p.goal?0:1;if(!h)p.goal=0}}
  }else if(M.phase==='timeout'){const a=p.i/6*TAU+.3;g.x=over(t,-400)+Math.cos(a)*64;g.z=436+Math.sin(a)*64}
  else if(M.phase==='point'){const s=M.star;
    if(s&&t.side===M.won&&M.mode==='play'){ // the winners run to whoever scored
      if(M.t<.22||p===s||p===own1){g.x=p.x;g.z=p.z}else if(s===own1){ // seen through your own eyes: they gather round in front, a step away
        const i=t.men.filter(m=>m!==s).indexOf(p),a=(i%2?-1:1)*(lerp(1.45,.5,clamp((Math.abs(s.x)-60)/120,0,1))+(i>>1)*.72);g.x=clamp(s.x+t.dir*Math.cos(a)*(ROOM+12),-HALF-60,HALF+60);g.z=s.z+Math.sin(a)*(ROOM+12)}
      else{const k=t.men.filter(m=>m!==s&&m!==own1),a=(k.indexOf(p)+.5)/k.length*TAU;g.x=clamp(s.x+Math.cos(a)*66,-HALF-60,HALF+60);g.z=s.z+Math.sin(a)*66}
      if(crowds(p)){const dx=g.x-own1.x,dz=g.z-own1.z;if(Math.hypot(dx,dz)<ROOM+6)g.z=own1.z+(dz<0?-1:1)*Math.sqrt(Math.max(0,(ROOM+6)**2-dx*dx))}
    }else if(M.mode==='play'&&M.t>.75&&M.t<2.2&&p!==own1){const a=p.i/6*TAU+.4;g.x=over(t,-270)+Math.cos(a)*58;g.z=Math.sin(a)*58} // the others come together for a word
    else if(M.t<(M.mode==='play'?1.9:1)){g.x=p.x;g.z=p.z}}
  else if(t.ours&&p===t.as){
    if(t.wait>0&&!human){g.x=p.x;g.z=p.z}
    else if(t.n===2){ // attack: wait behind the ball, run in, jump, swing
      p.task='attack';const s=fall(Math.min(topY(p),300)),go=s.t<apexT+.54;p.hitIn=s.t;
      g.x=s.x-p.dir*(go?40:190)+(human?0:t.ex*.3);g.z=s.z+(human?0:t.ez*.3);p.pose='wind';
      if(!human&&!t.spike||p.y===0&&s.t<.06){const f=fall(PASS[1]);g.x=f.x-p.dir*PASS[0];g.z=f.z;p.pose='dig'}
      else{if(p.y===0&&s.t<apexT+.03&&Math.abs(s.x-p.x)<95&&Math.abs(s.z-p.z)<60)j=1;if(p.y>40&&ripe(p,184))h=1}
    }else{
      p.task=t.n===1?'set':'dig';const s=t.n===1?fall(HIGH):fall(PASS[1]);p.hitIn=s.t;
      g.x=s.x-p.dir*(t.n===1?19:PASS[0])+(human?0:t.ex);g.z=s.z+(human?0:t.ez);p.pose=t.n===1&&s.t>0?'set':'dig';
      if((!human||t.hero===p)&&t.save&&s.t<.16&&Math.hypot(s.x-p.x-p.dir*PASS[0],s.z-p.z)>50&&near(p)<REACH+50)p.lunge=.13; // stretch for it
    }
  }else if(t.ours||M.last===t.side&&t.n){ // we have the ball but someone else is on it
    if(t.n===2&&M.combo?.fake===p){p.task=human?'fake':'';p.pose='wind';g.x=over(t,-78);g.z=M.combo.fz;if(!human&&!p.y&&t.fake!==M.ev&&ball.vy>-300&&ball.y>225&&Math.abs(p.x-NET)<124){t.fake=M.ev;j=1}} // the decoy: in to the net, and up as if the ball were theirs
    else if(p.role==='S'&&t.n===0){const s=setSpot(t);g.x=s.x;g.z=s.z}
    else if(front(p)&&t.n<2){const q=p.role==='M'&&t.n===1;g.x=over(t,q?-225:-265);if(q)g.z=b.z*.5}
    else if(t.n===2&&p.role==='M'&&front(p)&&t.pick<.62&&idle&&!human&&t.as&&ball.vy>-260){g.x=over(t,-78);if(!p.y&&t.fake!==M.ev&&ball.y>225&&Math.abs(p.x-NET)<112){t.fake=M.ev;j=1}} // the middle runs in and jumps, to fool the block
    else if(t.n===2&&t.as&&idle){const a=t.as,s=Math.sign(b.z-a.z)||1;g.x=lerp(front(p)?over(t,-190):b.x,a.x-p.dir*130,.45);g.z=lerp(b.z,a.z+s*85,.4)} // cover the hitter
    else if(front(p)){g.x=over(t,-190)}
    else g.x=b.x+p.dir*50;
  }else{ // they have it: front row blocks, back row spreads out
    const at=o.as||o.hitter,z=o.hitter&&M.last===o.side&&o.n===2?fall(280).z:null,call=wallAt(t);
    if(front(p)){
      p.task='block';g.x=over(t,-46);g.z=call!=null&&!human?call+(p.role==='M'?0:Math.sign(b.z-call||1)*58)*(Math.abs(b.z-call)>300?2:1):b.z*.8;p.pose='guard';p.hitIn=z!=null?fall(280).t:9;
      if(z!=null){
        const row=t.men.filter(front).sort((a,c)=>Math.abs(a.z-z)-Math.abs(c.z-z)),r=row.indexOf(p);
        if(r<2){const s=Math.sign((row[1]?row[1].z-row[0].z:1))||1;g.z=z+(r?s*46:-s*4)+(t.read&&M.seen.tip<.5?clamp((M.seen.z-z)*(.12+.05*habit(M.seen.side)),-20-8*habit(M.seen.side),20+8*habit(M.seen.side))*t.read:0);if(!(t.fooled&&!human&&(t.fooled===true||r))&&at&&at.y>30&&at.vy<430&&Math.abs(p.z-g.z)<60&&p.y===0&&(call!=null?Math.abs(z-call)<115?r?t.blk||t.pick<.55:true:!r&&t.blk&&t.pick<.5:r?t.blk:t.blk||t.pick<L.block))j=1}
        else if(!human&&L.learn>=1&&t.read>.5&&habit(M.seen.side)>.8&&t.pick<.22&&M.seen.tip<.3&&(p.z-z)*M.seen.side>0){g.z=z+Math.sign(M.seen.side)*92;if(at&&at.y>30&&at.vy<430&&Math.abs(p.z-g.z)<60&&!p.y)j=1} // a third blocker, on the side you always choose
        else if(!human){g.x=over(t,-220);p.pose=''}
      }
    }else{p.task='defend';g.x=b.x+(o.n===2?p.dir*-20:0);
      if(t.read&&o.n===2){const s=M.seen,near=t.men.filter(m=>!front(m)).sort((a,c)=>Math.abs(base(a).z-s.z)-Math.abs(base(c).z-s.z));
        if(near[0]===p){p.knew=t.read;g.x=lerp(g.x,over(t,-(s.d+14)),t.read*.95);g.z=lerp(b.z,s.z,t.read*.92)}else if(s.tip<.5)g.z=lerp(b.z,s.z+Math.sign(b.z-s.z||1)*190,t.read*.25)}else if(o.n===2)p.knew=0}
  }
  if(!human){p.in.j=j;p.in.h=h}
}

const ROOM=112,crowds=p=>{const e=eyesOf(p.side);return!!e&&p!==e&&M.mode==='play'&&!p.y&&(M.phase==='point'&&M.t>.22||M.phase==='serve'&&!M.toss&&M.t<2.4)}; // between rallies, teammates leave you this much space

/* ---------- One step ---------- */
function step(dt){
  clock+=dt;tick++;M.t+=dt;M.cheer=Math.max(0,M.cheer-dt);
  for(const t of T){if(t.ev!==M.ev&&M.phase==='rally')plan(t);t.wait-=dt}
  for(const t of T)for(const p of t.men)think(p); // everyone thinks before anyone moves
  const sv=server();
  for(const t of T)for(const p of t.men){
    const i=p.in,human=hand(p),serving=M.phase==='serve'&&p===sv,press=i.h&&!p.was.h,rel=!i.h&&p.was.h;
    p.was.h=i.h;p.cool-=dt;p.swing=Math.max(0,p.swing-dt);p.lunge=Math.max(0,p.lunge-dt);p.bumpT+=dt;p.sq*=Math.exp(-9*dt);
    if(serving&&M.toss){const q=M.toss,left=q.T-q.t;p.vz=0;p.vx=q.jump&&q.t>.36?p.dir*(p.y?170:225)*(q.foot?1.45:1):0; // jump serve: toss, run in, take off behind the line
      if(q.jump&&left<=apexT&&!p.y&&!q.up){q.up=1;spend(p,EFFORT.jump);p.vy=JUMP;p.y=.01;emit('jump',{p})}if(left<ARC&&!p.swing)p.swing=.24}
    else if(serving&&M.ready){
      if(press){M.charging=true;M.chT=0}
      if(M.charging){M.chT+=dt;const u=(M.chT/(human?1.25:1.05))%2;M.charge=u<1?u:2-u;if(rel){M.charging=false;serve(p,M.charge)}}
      p.vx=p.vz=0;
    }else{
      const rally=M.phase==='rally',s=RUN*(human?1:t.ai.spd)*(1+.035*flair(p,'spd'))*(rally?1-(human?.04:.06)*weary(p):M.phase==='timeout'?.55:.72),k=p.stick,atk=attacking(p),hero=t.hero===p;
      let dx=p.go.x-p.x,dz=p.go.z-p.z;
      if(human&&rally&&atk){dx+=k.x*45;dz+=k.z*45}
      const d=Math.hypot(dx,dz),stroll=!rally&&p!==sv&&!(M.phase==='point'&&M.won===p.side),q=Math.min(stroll?Math.min(s,clamp(d/.85,125,310)):s,d*(stroll?7:9))/(d||1);let wx=dx*q,wz=dz*q;
      if(hero){const v=Math.min(RUN*2.5,d*16)/(d||1);wx=dx*v;wz=dz*v}else if(human&&rally&&!atk&&k.on){wx=k.x*s;wz=k.z*s}
      else if(human&&rally&&!(M.net&&p===me2?M.auto2:cfg.auto)&&!(atk&&k.hold))wx=wz=0;
      if(p.bumpT<.2&&!p.y&&rally&&!hero&&!(human&&k.on)){wx*=.25;wz*=.25} // finish the pass before moving off
      if(p.clumsy&&p.y>0)wx=p.dir*200;const a=dt*(hero?16000:p.y?(human&&k.on?1300:450):stroll?1500:4400);p.vx+=clamp(wx-p.vx,-a,a);p.vz+=clamp(wz-p.vz,-a,a);
      if(p.lunge>0&&!p.y){const f=fall(36),lx=f.x-p.x,lz=f.z-p.z,l=Math.hypot(lx,lz)||1,v=clamp((l-60)*12,-300,t.hero===p?1500:820); // hands first, toward where it will drop
        p.vx=lx/l*v;p.vz=lz/l*v}
      if(i.j&&p.y===0&&rally){spend(p,EFFORT.jump);p.vy=spring(p);p.y=.01;p.vx*=.6;p.vz*=.6;p.netted=false;p.clumsy=!human&&!!p.side&&!M.duo&&M.mode==='play'&&p.task==='block'&&Math.random()<[.02,.016,.011][cfg.lvl];if(p.clumsy)p.vx=p.dir*120;emit('jump',{p});if(M.combo)Combo.jump(p)}
      if(press&&p.cool<=0&&rally){p.swing=.24-(p.y>0?clamp((172-soon(p))/Math.max(150,p.vy-ball.vy),0,.05):0);p.cool=.4;emit('swing',{p})}
    }
    if(crowds(p)){ // walk round you, never through your eyes
      const e=eyesOf(p.side),nx=p.x-e.x,nz=p.z-e.z,d=Math.hypot(nx,nz)||1,gap=ROOM-d;if(gap>0&&Math.hypot(p.go.x-e.go.x,p.go.z-e.go.z)>ROOM*.9){const ux=nx/d,uz=nz/d,v=Math.hypot(p.vx,p.vz),inn=p.vx*ux+p.vz*uz-Math.max(0,e.vx*ux+e.vz*uz),sd=(p.go.x-p.x)*-uz+(p.go.z-p.z)*ux<0?-1:1,side=inn<0?Math.max(Math.abs(p.vz*ux-p.vx*uz),v*.9):0,out=Math.min(300,gap*9)+Math.max(0,e.vx*ux+e.vz*uz);if(inn<0){p.vx=-uz*sd*side+ux*out;p.vz=ux*sd*side+uz*out}else if(inn<out){p.vx+=ux*(out-inn);p.vz+=uz*(out-inn)}}}
    p.x+=p.vx*dt;p.z+=p.vz*dt;{const v=Math.hypot(p.vx,p.vz)*dt;p.run+=v*.04;if(M.phase==='rally')spend(p,v*EFFORT.run+(p.lunge>0&&!p.y?dt*EFFORT.dive*7:0))}
    p.x=p.side?clamp(p.x,30,HALF+110):clamp(p.x,-HALF-110,-30);atNet(p,dt);p.z=clamp(p.z,-ZH-90,M.phase==='timeout'?520:Math.max(ZH+90,p.z-dt*300));
    if(p.y>0){p.vy-=PG*dt;p.y+=p.vy*dt;if(p.y<=0){p.y=0;p.vy=0;p.sq=.8;p.clumsy=false;emit('land',{p})}}
  }
  if(M.phase==='serve'){
    for(const t of T)for(const p of t.men)if(p.enter&&(Math.hypot(p.x-p.go.x,p.z-p.go.z)<60||M.t>3))p.enter=false;
    if(!M.ready&&M.t>.35&&Math.abs(sv.x-sv.go.x)<14&&Math.abs(sv.z-sv.go.z)<14&&!T.some(t=>t.men.some(p=>p.enter))){M.ready=true;emit('go',{side:sv.side})} // the referee waits until everybody is in place
    if(M.ready&&!M.toss&&M.mode==='play'){M.wt+=dt;M.left=M.wt>5?Math.max(1,Math.ceil(8-M.wt)):0;if(M.wt>8){M.charging=false;M.charge=0;if(!sv.t.late){sv.t.late=true;M.wt=M.left=0;emit('delay',{side:sv.side})}else{M.left=0;point(1-sv.side,'late');return}}} // eight seconds to serve: a warning first, after that it costs the point
    if(M.toss){const q=M.toss,w=sv.palm?.1:0;q.t+=dt;if(q.t<w){ball.x=sv.x+sv.palm[0];ball.y=sv.y+sv.palm[1];ball.z=sv.z+sv.palm[2];ball.vx=ball.vy=ball.vz=0;return}const u=Math.min(1,(q.t-w)/(q.T-w)),s=q.from||(q.from=[ball.x,ball.y,ball.z]),top=q.jump?LEAP+176:180;ball.x=lerp(s[0],q.jump?over(sv.t,-HALF+92):sv.x+sv.dir*45,u);ball.z=lerp(s[2],sv.z+sv.dir*8,u);ball.y=s[1]+(top-s[1])*u+(q.jump?4*100:4*72)*u*(1-u);ball.vx=ball.vy=ball.vz=0;if(u>=1)strike(sv,q.c);return}
    if(sv.palm&&!(sv===me&&cfg.view===1)){const h=sv.palm;ball.x=sv.x+h[0];ball.y=sv.y+h[1];ball.z=sv.z+h[2];ball.vx=ball.vy=ball.vz=0;return}
    ball.x=sv.x+sv.dir*(sv===me?80:46);ball.y=sv===me?124+(M.charging?M.charge*40:0):114+(M.charging?M.charge*10:0);ball.z=sv.z-sv.dir*10;ball.vx=ball.vy=ball.vz=0;return;
  }
  const hitNet=stepBall(ball,dt);if(hitNet){M.netEv=M.ev;emit('net',{v:hitNet,y:ball.y,z:ball.z,dir:ball.x<NET?1:-1});ball.hot=0}
  if(M.phase==='rally')contact();if(M.foot&&clock>M.foot.at){const q=M.foot.p;M.foot=null;foul(q,'foot')}
  if(ball.y<R){
    ball.y=R;
    if(M.phase==='rally'){
      emit('floor');ball.hot=0;const out=landed(Math.abs(ball.x)>HALF+R*.6||Math.abs(ball.z)>ZH+R*.6);
      if(out)point(1-M.last,'out');else point(ball.x<NET?1:0);
    }
    bounce(ball);
  }
  if(M.phase==='timeout'&&M.t>30){carryOn();emit('resume')}
  if(M.phase==='point'&&M.doubt?.ai&&M.t>1.35)ask(1);
  if(M.ask>0){M.ask-=dt;M.t-=dt;if(M.ask<=0){M.ask=0;emit('check',{side:M.doubt?.side??0})}return}
  if(M.phase==='point'&&M.t>(M.mode==='play'?PAUSE+(M.more||0)+(M.hold||0):1.6)){
    if(M.mode==='drill'||M.mode==='target'||M.done){if(!M.told){M.told=true;emit('next')}}
    else if(M.mode==='play')breakTime();else carryOn();
  }else if(M.phase!=='point')M.told=false;
}
const resting=t=>M.drill==='dig'?t.side||M.by===me:M.drill==='block'?t.side&&M.kind!=='bump':t.side; // during target practice
function contact(){
  const v=Math.hypot(ball.vx,ball.vy);
  for(const t of T){
    if((ball.x-NET)*t.dir>14||M.mode==='target'&&resting(t))continue; // nobody defends the targets
    const mine=M.last===t.side,n=mine&&M.kind!=='block'&&M.kind!=='serve'?M.touches[t.side]:0;
    if(mine&&M.kind==='serve'||n>=3)continue;
    if(!mine&&v>480&&ball.y>NETH-20)for(const p of t.men)
      if(p.y>25&&Math.abs(p.x-NET)<90&&Math.abs(ball.z-p.z)<(hand(p)?M.mode==='target'?62:t.armed?66:43:36)&&Math.hypot(ball.x-p.x-p.dir*20,ball.y-p.y-160)<(hand(p)&&t.armed?84:65)){block(p);return}
    if(!n&&t.out&&!t.as||M.mode==='target'&&M.drill==='block'&&!t.side)continue; // everyone is leaving it
    for(const p of n?[t.as]:t.men){ // anyone can dig a serve or spike that reaches them; after that the next player takes it
      if(!p||n&&p===t.last)continue;
      if(p.swing>0&&p.swing<=.24-ARC&&p.bumpT>.15&&near(p)<REACH){hit(p);return}
      if(p.bumpT<.28||p.swing>0||p.y>18&&n===2)continue;
      const X=ball.x-p.x-p.dir*ARM,Z=(ball.z-p.z)*.9,far=t.hero===p&&!n?46:p.lunge>0?LUNGE:n?14:hand(p)?5:0;
      if(n===1&&ball.vy<60&&Math.hypot(ball.x-p.x-p.dir*14,ball.y-p.y-168,Z)<45){if(arrived(p,true,0)){bump(p,true);return}continue}
      if((ball.vy<150||!mine)&&Math.hypot(X,ball.y-p.y-76,Z)<TOUCH+far&&arrived(p,false,far)){bump(p);return}
    }
  }
}
/* ---------- Practice: one situation at a time ---------- */
function feed(kind){
  const t=T[0],o=T[1];M.drill=kind;spinFree(ball);Object.assign(M,{phase:'rally',t:0,toss:null,rally:1,touches:[0,0],kind:'serve',told:false,by:null});
  t.rot=(me.i-(kind==='serve'?0:kind==='dig'?5:3)+6)%6;if(cfg.role==='L'&&kind==='dig')t.rot=(me.i-4+6)%6;
  for(const q of T){q.as=q.hitter=q.last=q.want=null;q.n=0;q.men.forEach(p=>{const s=M.phase==='rally'?base(p):0;p.hitIn=9;p.x=s.x;p.z=s.z;p.y=p.vx=p.vy=p.vz=p.swing=p.lunge=0;p.in={j:0,h:0};p.was={h:0}})}
  if(kind==='serve'){M.server=0;const m=me;newServe(true);me=m;return}
  if(kind==='dig'){M.last=1;Object.assign(ball,{x:HALF-20,y:190,z:rnd(-120,120)});shoot(me.x+rnd(-50,60),me.z+rnd(-70,70),720)}
  if(kind==='attack'){M.last=0;M.kind='bump';M.touches=[2,0];t.last=t.men.find(p=>p.role==='S'&&p!==me)||t.men.find(p=>p!==me);t.hitter=me;const s=setTarget(t,me);me.x=s.x-190;me.z=s.z;Object.assign(ball,{x:-115,y:185,z:45});loft(s.x,s.z,440,240)}
  if(kind==='set'){M.last=0;M.kind='bump';M.touches=[1,0];t.last=t.men.find(p=>p.role==='O'&&!front(p))||t.men.find(p=>p!==me);const s=setSpot(t);me.x=s.x-90;me.z=s.z+rnd(-60,60);Object.assign(ball,{x:-430,y:90,z:rnd(-180,180)});loft(s.x+rnd(-30,30),s.z+rnd(-50,50),470,170)}
  if(kind==='block'){M.last=1;M.kind='bump';M.touches=[0,2];const h=o.men.filter(front).sort((a,b)=>Math.abs(a.z-me.z)-Math.abs(b.z-me.z))[0];o.last=o.men.find(p=>p!==h);o.hitter=h;const s=setTarget(o,h);me.x=-46;Object.assign(ball,{x:115,y:185,z:-45});loft(s.x,s.z,440,240);o.sure=true}
  kick();
}
