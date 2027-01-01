'use strict';
/* The bench: what every player has done, how tired they are, timeouts, substitutions and the plays you call. No drawing in here. */
const WORK=['srv','ace','att','kill','blk','dig','set','ast','err'], EFFORT={jump:.021,dive:.027,run:.000016,touch:.003};
const RESERVE={O:7,M:8,P:9,S:10};
const starter=p=>p.side?['g','h','f','d','e','i'][p.i]:['a','zoe','maya','kai','leo','b'][p.i]; // who began the match in this place
const inPlace=p=>p.sub||starter(p); // who holds the place now, also while the libero stands in
const reserve=p=>{const l=SLOTS[p.side][RESERVE[p.role]];return FOLK[l].none?SLOTS[p.side][RESERVE.O]:l}; // in a small squad one player covers several places
const ledger=(t,l)=>t.book[l]||(t.book[l]=Object.fromEntries(WORK.map(k=>[k,0])));
function jot(p,k,n=1){if(M.mode==='play'&&p)ledger(p.t,looks(p))[k]+=n}
/* Energy runs from 0 to 1. Jumps, dives and running use it up; the breaks between points, timeouts and the bench give it back */
const energy=p=>p.t.fit[looks(p)]??1;
const flair=(p,k)=>M.mode==='play'&&!inCareer?traitsOf(looks(p))[k]:0; // what this player is good at, from -1 to 1
const weary=p=>M.mode==='play'?clamp((.46-.10*flair(p,'sta')-energy(p))/.36,0,1):0;
function spend(p,v){if(M.mode!=='play')return;const l=looks(p),f=p.t.fit;f[l]=Math.max(.06,(f[l]??1)-v*(hand(p)?.75:1)*(1+(p.seed%.5-.25)))}
function recover(t,v){for(const l in t.fit)t.fit[l]=Math.min(1,t.fit[l]+v)}
function freshTeams(){ // a short match starts at 10 all, so the players have already worked
  const late=M.score[0]>5&&M.lives==null;M.run={side:-1,n:0};M.attack=null;M.leave=[];M.seenAt=[0,0,0];M.calls={quick:.33,high:.33,back:.33,combo:.2};Combo.shown={};Power.clear();Combo.serves=0;M.mvp=null;
  for(const t of T){t.book={};t.fit={};t.outs=2;t.subs=6;t.checks=CHECKS;t.men.forEach(p=>p.warned=0);members(t.side).forEach((l,i)=>{t.fit[l]=late&&i<7?rnd(.58,.8):1});for(const p of t.men)p.sub=null}
}
function swapIn(p,look,quiet){ // look: who comes on
  const t=p.t,out=inPlace(p);if(hand(p)||look===out||t.subs<1||t.men.some(m=>m!==p&&inPlace(m)===look))return false;
  t.subs--;const seen=!isLibero(p);if(seen)M.leave.push({look:out,side:t.side,x:p.x,z:p.z,t:0});p.sub=look===starter(p)?null:look;
  if(seen&&!(M.phase==='serve'&&p===server())){p.x=over(t,-rnd(70,130));p.z=ZH+86;p.y=p.vx=p.vy=p.vz=0;p.mark=null;p.enter=true}if(!quiet)emit('sub',{p,out,in:look});return true;
}
function coach(t){ // one tired player at a time
  if(t.subs<1||M.done||M.mode!=='play')return;let best=null;
  for(const p of t.men){if(hand(p))continue;const now=inPlace(p),e=t.fit[now],r=reserve(p),s=starter(p);
    const next=p.sub?(t.fit[s]>.72&&e<.36?s:null):e<.3&&!t.men.some(m=>m.sub===r)&&t.fit[r]>e+.3?r:null;if(next&&(!best||e<best.e))best={p,next,e}}
  if(best)swapIn(best.p,best.next);
}
function timeout(side){ // everyone walks to the bench and gets some strength back
  const t=T[side];if(t.outs<1||M.phase==='rally'||M.phase==='timeout'||M.toss||M.done||M.mode!=='play')return false;
  t.outs--;M.phase='timeout';M.t=0;M.caller=side;M.charging=false;M.run.n=0;recover(T[0],.16);recover(T[1],.16);emit('timeout',{side});return true;
}
function carryOn(){ // the next serve, after a point or a timeout
  const t=T[M.server];if(t.turn){t.rot++;t.turn=0}newServe();
}
function breakTime(){ // between two points
  for(const t of T){recover(t,.007);const on=new Set(t.men.map(looks));for(const l of members(t.side))if(!on.has(l))t.fit[l]=Math.min(1,t.fit[l]+.03)}
  if(!M.duo&&M.run.side===0&&M.run.n>=4&&M.lives==null&&timeout(1))return;
  coach(T[1]);if(cfg.coach!==false)coach(T[0]);carryOn();
}
/* Who earned the point. The team that touched the ball last either scored with it or gave it away */
function credit(side,why){
  const by=M.by,k=M.kind,A=M.attack;if(why==='touchnet'||why==='under'||why==='foot')return{what:'fault',bad:M.foul,serve:why==='foot'};if(why==='late')return{what:'late',bad:server(),serve:true};
  if(M.last===side)return k==='serve'?{what:'ace',by}:k==='block'?{what:'block',by}:{what:'kill',by,loose:k==='bump'};
  if(M.tool&&k==='block'&&M.tool.side===side)return{what:'tool',by:M.tool};
  if(A&&A.p.side===side&&(k==='block'||k==='bump'&&M.touches[1-side]<2))return{what:A.kind==='serve'?'ace':A.kind==='block'?'block':'kill',by:A.p,off:true};
  return{what:why==='out'?'out':'error',bad:by,serve:k==='serve'};
}
function tally(side,c){
  if(M.run.side===side)M.run.n++;else M.run={side,n:1};
  if(c.by){const t=c.by.t;if(c.what==='ace')jot(c.by,'ace');else if(c.what==='block')jot(c.by,'blk');else{if(c.loose)jot(c.by,'att');jot(c.by,'kill');if(t.fed&&t.fed!==c.by&&!c.loose)jot(t.fed,'ast')}}
  else if(c.bad)jot(c.bad,'err');
}
const points=b=>b.kill+b.blk+b.ace;
const worth=b=>b.kill+b.ace*1.3+b.blk*1.2+b.dig*.38+b.ast*.3-b.err*.55-(b.att-b.kill)*.08;
function bestPlayer(){ // player of the match, from the side that won
  let top=null,most=-99;const won=M.score[0]>=M.score[1]?0:1;
  for(const l in T[won].book){const b=T[won].book[l],v=worth(b);if(v>most){most=v;top={look:l,side:won,b}}}
  return top;
}

/* ---------- Calling the plays ---------- */
const HITS={free:'Free choice',quick:'Quick',high:'High ball',back:'Back row',combo:'Combo'}, WALLS={read:'Follow the ball',left:'Cover left',mid:'Cover middle',right:'Cover right'};
const plan0=t=>t.side===0&&!M.duo&&M.mode==='play'&&HITS[cfg.hit]?cfg.hit:'free';
const wallAt=t=>t.side===0&&!M.duo&&M.mode==='play'?{left:-175,mid:0,right:175}[cfg.wall]??null:null;
function called4(t,p){ // the hitter your call asks for, when the pass allows it
  const want=plan0(t);if(want==='free'||want==='combo')return null;const f=t.men.filter(m=>front(m)&&m!==p),any=l=>l.length?l[Math.random()*l.length|0]:null,mine=(l,k)=>me&&l.includes(me)&&Math.random()<k?me:any(l);
  if(want==='quick')return tidy(t)?f.find(m=>m.role==='M')||null:null;
  if(want==='high')return mine(f.filter(m=>m.role!=='M'&&m.role!=='S'),.72);
  return mine(t.men.filter(m=>!front(m)&&m!==p&&m.role!=='M'&&m.role!=='S'),.72);
}
/* The other side keeps an eye on what you call: the more often it is the same, the earlier their block goes up */
function learnCall(kind){for(const k in M.calls)M.calls[k]+=((k===kind?1:0)-M.calls[k])*.24}
const guessed=()=>plan0(T[0])!=='free'&&M.calls&&M.mode==='play'&&T[0].sort?clamp((M.calls[T[0].sort]-.4)*1.15,-.35,.6):0;
