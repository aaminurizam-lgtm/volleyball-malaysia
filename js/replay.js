'use strict';
/* Replays. The last few seconds of the match are kept on a tape: where the ball and every player were, and what they were doing.
   After a big point the match waits, and the tape is played back slowly from the kind of place a TV camera would stand. */
const ball2=(a,b,k)=>(b[k]-a[k])*60||0;
const Replay={on:false,tape:[],hits:[],nets:[],since:9,next:null,clips:[],pend:null,reel:null,
  clear(){this.D=null;this.tape=[];this.reel=null;this.pend=null;this.hits=[];this.nets=[];this.next=null;this.since=9;this.stop()},
  record(men){ // one picture on the tape for every picture on the screen
    if(this.pend&&clock>this.pend.R0.end+.55)this.keep();if(M.mode!=='play'||cfg.replay===false&&!doubts()||this.on||M.paused)return;const n=this.tape,last=n[n.length-1];if(last&&clock-last.t<.008)return;
    const q=ballMesh.quaternion;n.push({t:clock,x:ball.x,y:ball.y,z:ball.z,hot:ball.hot,w:[ball.wx,ball.wy,ball.wz,(!!M.super||!!M.attack?.combo)&&ball.hot],q:[q.x,q.y,q.z,q.w],men});while(n.length&&clock-n[0].t>6)n.shift();
  },
  note(k,d){ // remembers each touch, and decides after a point whether it is worth a second look
    if(M.mode!=='play')return;const list=[...T[0].men,...T[1].men];
    if(k==='hit'||k==='spike'||k==='serve'||k==='block'||k==='tip'||k==='set'||k==='dig'){const p=d.p||M.by;this.hits.push({k,t:clock,i:list.indexOf(p),x:ball.x,y:ball.y,z:ball.z,side:p?p.side:0,pw:M.super===p&&!!p,v:Math.round(Math.hypot(ball.vx,ball.vy,ball.vz)/84*3.6)});if(this.hits.length>12)this.hits.shift()}
    else if(k==='net'&&d.v){this.nets.push({t:clock,d});if(this.nets.length>6)this.nets.shift()}
    else if(k==='point'){this.next=null;this.since++;if(cfg.replay===false)return;
      const h=this.hits.filter(q=>clock-q.t<3.5&&['spike','serve','block','tip','hit'].includes(q.k)).filter(q=>d.what!=='tool'||q.k==='spike').pop(),good=['kill','ace','block','tool'].includes(d.what),big=d.what==='block'||M.rally>9||h&&h.v>92;
      if(good&&h||M.done&&h)this.pend={R0:{h,end:clock,won:d.side,what:d.what,power:!!h.pw},rank:(M.done?99:0)+(d.yours?5:d.side?0:2)+(d.what==='block'||d.what==='ace'?1.5:0)+M.rally*.35+(h.v>95?1:0)-(h.k==='hit'?3:0)};
      if(!M.net&&(M.done||good&&h&&h.k!=='hit'&&(d.yours?this.since>1:big&&this.since>3)))this.next={h:h||{k:'',t:clock-.5,i:-1,x:ball.x,y:ball.y,z:ball.z,side:d.side,v:0},end:clock,won:d.side,last:M.done,what:d.what,power:!!h?.pw}}
  },
  keep(){ // the best moments of the match, most of all those of the players who are doing best, and always the last one
    const {R0,rank}=this.pend,a=R0.h.t-1.3,tape=this.tape.filter(q=>q.t>a);this.pend=null;if(tape.length<20)return;const men=tape[0].men,who=men[R0.h.i]?.look||'',b=T[R0.won].book[who];this.clips.push({R0,rank,tape,who,with:this.hits.filter(q=>q.t>a&&q.side===R0.won&&men[q.i]).map(q=>men[q.i].look),care:rank+(b?worth(b)*1.5:0),nets:this.nets.filter(q=>q.t>a),score:M.score.slice()});
    if(this.clips.length>9){let i=0;this.clips.forEach((c,j)=>{if(c.care<this.clips[i].care)i=j});this.clips.splice(i,1)}
  },
  show(best,quiet){ // highlights: of one player, or of the match. False when there is nothing to show
    if(cfg.replay===false||M.mode!=='play')return false;this.best=best?best.look:null;
    let l=best?this.clips.filter(c=>c.R0.won===best.side&&(c.who===best.look||c.with.includes(best.look))).sort((a,b)=>(b.who===best.look)-(a.who===best.look)||b.rank-a.rank):this.clips.slice().sort((a,b)=>b.rank-a.rank);
    l=l.slice(0,3).sort((a,b)=>a.R0.end-b.R0.end);if(l.length<(best?1:2))return false;this.reel=l;this.many=l.length;if(!quiet)Voice.say(['reel'],3);this.roll();return true},
  roll(){const c=this.reel.shift();this.tape=c.tape;this.nets=c.nets;this.next={...c.R0,last:false};this.label=`${this.many-this.reel.length} of ${this.many}`;this.at2=c.score;this.play()},
  due(){return this.next&&M.phase==='point'&&!(M.ask>0)&&!M.doubt?.ai&&M.t>(M.hold?PAUSE+M.hold-.28:1.9)&&screen==='play'&&!M.paused},
  play(){
    const R0=this.next,h=R0.h;this.next=null;this.since=0;if(this.tape.length<20)return;
    const from=Math.max(this.tape[0].t+.05,h.t-(h.k==='serve'?.85:1.15)),to=Math.min(R0.end+.5,this.tape[this.tape.length-1].t),cams=h.k==='block'?['net']:h.k==='serve'?['far']:[(this.turn=!this.turn)?'side':'far'];
    this.shots=[{from,to,cam:cams[0]}];if(R0.last)this.shots.push({from:R0.end+.35,to:Math.min(R0.end+1.85,this.tape[this.tape.length-1].t),cam:'joy'});
    this.h=h;this.info=R0;this.on=true;this.age=0;this.began=performance.now();this.hero=Math.max(0,[...T[0].men,...T[1].men].indexOf(M.star));this.cut(0);drop();
    const who=h.i>=0?this.tape[0].men[h.i]:null,name=who?FOLK[who.look].name:'',fast=(h.k==='spike'||h.k==='serve')&&h.v?`, ${h.v} km/h`:'';
    $('rwho').textContent=R0.last?'Match point':name?(h.k==='block'?'Block by '+name:name+fast):'';if(this.reel)$('rwho').textContent=`${this.label}${$('rwho').textContent?'. '+$('rwho').textContent:''}, ${this.at2.join(' to ')}`;$('rhead').textContent=this.reel?this.best?'Player of the match':'Highlights':'Replay';$('replay').className=this.reel?'full':'';if(!this.reel&&!R0.last&&Math.random()<.5)Voice.say([Voice.pick('re',2)]);$('replay').hidden=false;$('hud').hidden=true;this.wipe();hiss(.4,.1,1100,0,.1);
  },
  check(side){ // the video check: the last moment before the floor, from beside the line, and then the mark the ball left
    const D=M.doubt,P=this.tape;if(!D)return;if(this.on||P.length<12||P[0].t>D.at-.25||P[P.length-1].t<D.at){settle();return}
    this.D=D;this.reel=null;this.still=0;this.said=false;this.shots=[{from:Math.max(P[0].t+.03,D.at-.95),to:D.at,cam:'line'}];this.h={k:'line',t:D.at,i:-1,x:D.x,y:R,z:D.z,side,v:0};this.info={won:side,end:D.at,power:false};
    this.on=true;this.age=0;this.began=performance.now();this.cut(0);drop();$('rhead').textContent='Video check';$('rwho').textContent=`The call: ${D.call?'ball out':'ball in'}`;$('rsay').className='';$('rsay').textContent='';$('replay').className='check';$('replay').hidden=false;$('hud').hidden=true;this.wipe();hiss(.4,.1,1100,0,.1);
  },
  say(){const D=this.D,ok=D.truth!==D.call,cm=Math.max(1,Math.round(Math.abs(D.cm)));this.said=true;$('rsay').textContent=D.truth?'Out':'In';$('rsay').className=D.truth?'out':'in';$('rwho').textContent=`${D.truth?`Out by ${cm} cm`:`In by ${cm} cm`}. ${ok?'The call is changed':'The call stands'}`;tone(D.truth?190:520,90,.35,.3);const mine=ok===(D.side===0);mine?snd.cheer(.9):snd.groan(.8)},
  cut(n){Power.clear();this.n=n;const s=this.shots[n];this.t=s.from;this.fresh=true;for(let i=0;i<12;i++)motion.delete('tape'+i);this.netAt=s.from;this.thud=false;trail=[]},
  wipe(){const w=$('wipe');w.className='';void w.offsetWidth;w.style.setProperty('--c',(this.info.won?FOE:KIT).kit||'#ffe35c');w.className='go2'},
  stop(){if(!this.on)return;if(this.reel&&this.reel.length){this.on=false;this.roll();return}const reel=this.reel;this.reel=null;this.on=false;this.at=null;printMark.visible=false;$('rsay').textContent='';$('replay').hidden=true;$('hud').hidden=screen!=='play';snap=true;Power.clear();lens(false);trail=[];cueWas='';if(reel&&screen==='play')this.best?Best.end():show('end')},
  skip(all){if(this.on&&this.D){if(performance.now()-this.began<350)return;if(!this.said){this.t=this.D.at;this.still=Math.max(this.still,.5)}else this.still=99;return}if(this.on&&performance.now()-this.began>350){if(this.reel&&all)this.reel.length=0;this.wipe();this.stop()}},
  speed(){ // slowest at the moment of the hit
    if(this.shots[this.n].cam==='joy')return .8;const d=this.t-this.h.t;if(this.D)return lerp(.6,.07,step01(-.5,-.05,d));return lerp(.72,.24,step01(-.42,-.12,d))+(.5-.24)*step01(.14,.5,d)},
  advance(real){ // moves the tape on and works out the picture between two recorded ones
    this.age+=real;const s=this.shots[this.n],L=this.D;let dt=this.fresh?0:real*this.speed();if(L&&this.t+dt>=L.at){dt=0;this.t=L.at;this.still+=real;if(this.still>.75&&!this.said)this.say();if(this.still>3.4){this.D=null;this.next=null;this.wipe();this.stop();const was=this.clips.length;settle();if(L.truth!==L.call){this.clips=this.clips.filter(c=>c.R0.end!==L.at);this.next=null;if(this.pend)this.pend.R0.end=L.at}return 0}}else this.t+=dt;if(!L&&this.t>=s.to){if(this.n+1<this.shots.length)this.cut(this.n+1);else{this.wipe();this.stop();return this.on?this.advance(0):0}}
    const P=this.tape;let i=this.i||0;if(i>=P.length-1||P[i].t>this.t)i=0;while(i<P.length-2&&P[i+1].t<=this.t)i++;this.i=i;const a=P[i],b=P[i+1],u=clamp((this.t-a.t)/(b.t-a.t||1),0,1);
    this.at={x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),z:lerp(a.z,b.z,u),hot:a.hot};if(L){const k=step01(-.06,0,this.t-L.at);this.at.x=lerp(this.at.x,L.x,k);this.at.y=lerp(this.at.y,R*.86,k);this.at.z=lerp(this.at.z,L.z,k)}ballMesh.position.set(this.at.x,this.at.y,this.at.z);ballMesh.quaternion.set(...a.q).slerp(_q.set(...b.q),u);
    ballMesh.visible=ballShade.visible=!(L&&this.still>.38);printMark.visible=!!L&&this.still>0;if(printMark.visible){printMark.position.x=L.x;printMark.position.z=L.z}ballShade.position.x=this.at.x;ballShade.position.z=this.at.z;const k=clamp(1-this.at.y/900,.45,1);ballShade.scale.set(k,k,k);landing.visible=aimHead.visible=aimMark.visible=spotMark.visible=headMark.visible=goalMark.visible=goalBeam.visible=false;trailPts.visible=a.hot>0&&!L;showSpin(a.w[0],a.w[1],a.w[2],true,a.w[3]);trail.unshift([this.at.x,this.at.y,this.at.z]);trail.length=Math.min(trail.length,14);
    for(const q of this.nets)if(q.t>this.netAt&&q.t<=this.t)pokeNet(q.d.v,q.d.y,q.d.z,q.d.dir);this.netAt=this.t;this.at.power=!!a.w[3]&&this.info.power;if(!this.thud&&this.n===0&&this.t>=this.h.t){this.thud=true;if(this.info.power)Power.launch(this.h.side,{x:this.h.x,y:this.h.y,z:this.h.z,vx:ball2(a,b,'x'),vy:ball2(a,b,'y'),vz:ball2(a,b,'z')},this.h.k);tone(120,42,.3,.35);hiss(.14,.14,500)}if(Power.live&&this.n===0&&this.t>=this.info.end)Power.land(this.at,this.at.y<60);
    this.men=a.men.map((m,j)=>this.between(m,b.men[j],u,'tape'+j));
    const o=this.reel&&this.best&&this.men.find(m=>m.look===this.best);if(o){spotMark.visible=true;spotMark.position.x=o.x;spotMark.position.z=o.z} // a ring under the player of the match
    return dt;
  },
  between(a,b,u,id){const o={...a,id};if(!b||b.look!==a.look)return o;
    for(const k of ['x','y','z'])if(Math.abs(a[k]-b[k])<60)o[k]=lerp(a[k],b[k],u);for(const k of ['face','look2'])o[k]=a[k]+(((b[k]-a[k]+Math.PI)%TAU+TAU)%TAU-Math.PI)*u;
    for(const k of ['swing','bumpT','hitIn','toss','joy','split','t','tilt','ready','sq'])if(typeof a[k]==='number'&&typeof b[k]==='number'&&Math.abs(a[k]-b[k])<.08)o[k]=lerp(a[k],b[k],u);if(Math.abs(a.vy-b.vy)<90)o.vy=lerp(a.vy,b.vy,u);return o},
  people(dt){const warmUp=this.fresh?14:1;for(let n=0;n<warmUp;n++){if(n)beginPeople();for(const m of this.men)drawPerson({...m,dt:this.fresh?.016:Math.max(dt,1e-4)})}},
  camera(real){
    if(this.D){ // low along the line first, then from above
      const D=this.D,end=Math.abs(D.x)-HALF>Math.abs(D.z)-ZH,u=ease(clamp((this.still-.2)/.5,0,1)),far=W<H?1.5:1,x=end?Math.sign(D.x)*HALF:D.x,z=end?D.z:Math.sign(D.z)*ZH,sx=end?0:D.x>0?-1:1,sz=end?(D.z>0?-1:1):0,d=lerp(190,46,u)*far;
      eye.set(x+sx*d+(end?Math.sign(D.x)*lerp(-26,0,u):0),lerp(62,118,u)*far,z+sz*d+(end?0:Math.sign(D.z)*lerp(-26,0,u)));camera.clearViewOffset();camera.fov=lerp(40,34,u);camera.updateProjectionMatrix();camera.position.copy(eye);camera.lookAt(_a.set(lerp(x,D.x,.5),lerp(20,2,u),lerp(z,D.z,.5)));this.fresh=false;return}
    const s=this.shots[this.n],b=this.at,h=this.h,e=h.side?1:-1,w=W/H,k=this.fresh?1:1-Math.exp(-real*5),p=s.cam==='joy'?this.men[this.hero]:this.men[h.i],slow=calm.matches?0:(this.t-s.from),hit=step01(-.05,.35,this.t-h.t);
    if(s.cam==='joy'){const g=p.x<0?-1:1,ex=g*Math.max(42,g*p.x-205),dz=Math.sqrt(Math.max(1e4,62500-(ex-p.x)*(ex-p.x)));eye.set(ex,128+slow*9,p.z+(p.z>60?-dz:dz)-slow*16);_a.set(p.x,122,p.z)}
    else{const by=Math.min(b.y,330),px=p?p.x:b.x,py=p?p.y+130:b.y,pz=p?p.z:b.z;
      if(s.cam==='net'){const q=h.z>60?-1:1;eye.set(e*-95,268,clamp(h.z+q*330,-330,470)-slow*14*q);_a.set(lerp((px+b.x)/2,b.x*.6,hit*.6),lerp((py+by)/2+14,Math.max(70,b.y),hit*.55),lerp(pz,b.z,.4))}
      else if(s.cam==='side'){eye.set(e*390-slow*e*30,168,505);_a.set(lerp((px+b.x)/2,b.x*.75,hit*.8),lerp((py+by)/2,Math.max(80,b.y*.8+30),hit),lerp(pz,b.z,.3+.4*hit))}
      else{eye.set(-e*(h.k==='serve'?700:585),198+slow*10,clamp(h.z*.25+(h.z>0?-150:150),-260,260));_a.set(lerp(px,b.x,.35+.3*hit),lerp((py+by)/2,Math.max(60,b.y),.3+.5*hit),lerp(pz,b.z,.35+.35*hit))}}
    const L=this.aim||(this.aim=V());if(this.fresh)L.copy(_a);else L.lerp(_a,k);
    const far=eye.distanceTo(L),need=s.cam==='joy'?100:s.cam==='net'?150:clamp(far*.3,150,230),fov=clamp(2*Math.atan(Math.max(need/far*.8,need/far/w*.72))*180/Math.PI,20,62);camera.clearViewOffset();camera.fov=this.fresh?fov:camera.fov+(fov-camera.fov)*k;camera.updateProjectionMatrix();
    camera.position.copy(eye);camera.lookAt(L);this.fresh=false;
  },
};
