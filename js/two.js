'use strict';
/* Two people on one screen. The first plays for the team on the left, the second for the team on the right, each with one player.
   The controls in main.js are written for one person (me, ctl, keys); for the second person they run again with those three swapped. */
const Two={ctl:{down:false,x0:0,y0:0,x:0,y:0,t:0,jump:0,hit:0,key:false,fly:0},keys:{},own:null,el:null,hint:[0,0],talk:[0,0],was:['',''],COLS:['#ff8a2b','#35c8ff'],
  KEYS:{KeyA:[0,'left'],KeyD:[0,'right'],KeyW:[0,'up'],KeyS:[0,'down'],ArrowLeft:[1,'left'],ArrowRight:[1,'right'],ArrowUp:[1,'up'],ArrowDown:[1,'down'],Space:[0,'go'],Enter:[1,'go'],KeyL:[1,'go'],KeyE:[0,'tip'],KeyO:[1,'tip'],KeyF:[0,'soul'],KeyK:[1,'soul'],KeyQ:[0,'srv'],KeyI:[1,'srv']},
  turn(fn){ // for a moment, the second person is the one the controls are about
    if(!me2||me.side)return fn();const a=me,c=ctl,k=keys;me=me2;me2=a;ctl=this.ctl;keys=this.keys;try{return fn()}finally{me2=me;me=a;ctl=c;keys=k}},
  as(side,fn){return side?this.turn(fn):fn()},
  /* Whose news is this? A touch belongs to who made it, a set to who gets it, a full bar to the team's person */
  of(k,d){if(/^(super|counter|riposte|sub|timeout|point)$/.test(k))return null;if(hand(d.p))return d.p;if(k==='set'&&hand(d.to))return d.to;return(k==='full'||k==='armed')&&d.side!=null?handOf(T[d.side]):null},
  hear(k,d,fn){const w=this.of(k,d);if(!w)return fn();this.own=w.side;try{this.as(w.side,fn)}finally{this.own=null}},
  key(e,down){ // true when the key belongs to one of the two
    const q=this.KEYS[e.code];if(!q)return false;e.preventDefault();const [s,what]=q;
    this.as(s,()=>{if(/left|right|up|down/.test(what))keys[what]=down?1:0;else if(what==='go'){if(down){if(!e.repeat&&!ctl.down){ctl.code=e.code;wake();press(true)}}else if(ctl.key&&ctl.code===e.code)release()}
      else if(down&&!e.repeat){if(what==='tip'){if(!ctl.down){press(true);if(!ctl.skip)release(true)}}else if(what==='soul')Soul.arm(s);else swapServe()}});return true},
  reset(){for(const k in this.keys)this.keys[k]=0;this.ctl.down=false},
  build(){
    this.el=[0,1].map(i=>{const e=document.createElement('div');e.className='pl';e.style.setProperty('--p',this.COLS[i]);e.innerHTML='<p class="tag"></p><p class="say" aria-live="polite"></p><p class="cue2"></p><div class="tb"><i></i></div><div class="mt"><i></i></div><button class="sv"></button><button class="so"><b data-own></b><span></span></button>';$('two').append(e);
      const q=c=>e.querySelector(c),o={box:e,tag:q('.tag'),say:q('.say'),cue:q('.cue2'),tb:q('.tb'),mt:q('.mt'),sv:q('.sv'),so:q('.so')};
      const tap=(b,fn)=>{b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();wake();fn()});b.addEventListener('keydown',ev=>{if(ev.code==='Enter'||ev.code==='Space')ev.preventDefault()})}; // on the touch itself: with two hands on the glass, a click may never come
      tap(o.sv,()=>this.as(i,swapServe));tap(o.so,()=>Soul.arm(i));return o});
    this.heads=this.COLS.map(pointer);this.spots=this.COLS.map(c=>{const m=flat(ringTex(c,true),130);m.material.opacity=.8;m.visible=false;return m})},
  begin(){if(!this.el)this.build();this.was=['',''];this.talk=[0,0];this.hint=[0,0];this.el.forEach((o,i)=>{o.say.textContent=o.cue.textContent='';o.tag.textContent=touchy?`Player ${i+1}`:i?'Player 2: arrows, Enter, K':'Player 1: WASD, Space, F';o.tb.className='tb';o.cue.className='cue2'})},
  say(i,text,bad,small){const o=this.el[i];o.say.textContent=small&&/km\/h/.test(small)?`${text} ${small.split(', ').pop()}`:text;o.say.className=bad?'say bad':'say';this.talk[i]=1.5},
  timed(i,text,off,far,good){const o=this.el[i];this.hint[i]=1.5;o.tb.className=good?'tb lit fine':'tb lit';o.tb.firstElementChild.style.left=clamp(50+off/far*32,3,97)+'%';if(this.talk[i]<=0||!o.say.textContent)this.say(i,text,!good);else if(!o.say.textContent.includes(text))o.say.textContent=o.say.textContent.replace(/[.!]$/,'')+'! '+text;this.talk[i]=1.5},
  /* Short words, the same for fingers and keys: what this person should do now. Nothing that gives their plan away */
  cue(){
    const p=me,live=M.phase==='rally';if(M.phase==='serve')return server()!==p||M.toss||!M.ready?['',false,9]:[M.charging?'Let go in the yellow':'Hold to serve',false,9];if(!live)return['',false,9];
    if(p.task==='attack'){if(p.y>0)return['Hit!',true,clamp((ball.y-p.y-205)/Math.max(120,p.vy-ball.vy),0,.4)];const t=p.hitIn-apexT-.02,now=t<.13&&t>-.12;return[ctl.wait?'Ready to jump':now?'Jump!':t>0?'Get ready to jump':'',now,t]}
    if(p.task==='dig'){const now=p.hitIn<.17;return[now?'Now!':cfg.auto?'Get ready to pass':'Run to the ring',now,p.hitIn]}
    if(p.task==='set')return['Flick to a teammate',p.hitIn<.35,p.hitIn];
    if(p.task==='block'&&p.hitIn<1.5&&!p.y){const o=T[1-p.side],at=o.as||o.hitter,now=!!at&&at.y>12;return[now?'Jump to block!':'Line up your block',now,p.hitIn]}return['',false,9]},
  panel(i,dt){ // inside turn() for the second
    const o=this.el[i],p=me,[text,now,tt]=this.cue(),mine=M.phase==='serve'&&server()===p,key=text+now;if(key!==this.was[i]){this.was[i]=key;o.cue.textContent=text;o.cue.className=now?'cue2 now':'cue2'}
    if((this.talk[i]-=dt)<0&&o.say.textContent)o.say.textContent='';if((this.hint[i]-=dt)<0&&o.tb.className!=='tb')o.tb.className='tb';
    const bar=mine&&M.ready&&!M.toss;o.mt.hidden=!bar;o.sv.hidden=!mine||M.charging||!!M.toss;if(bar){const [a,b]=sweet();o.mt.style.setProperty('--a',a*100+'%');o.mt.style.setProperty('--z',b*100+'%');o.mt.firstElementChild.style.left=M.charge*100+'%'}if(mine){const t=M.jump?'Jump serve':'Float serve';if(o.sv.dataset.v!==t){o.sv.dataset.v=t;o.sv.textContent=t}}
    const t=p.t,can=Soul.can(t),full=Soul.on()&&Soul.ready(t),kind=Soul.next(p),s=(can?'c':t.back?'b':full?(t.armed?'a':'f')+moveFor(p,kind)[0]:'');if(o.so.dataset.s!==s){o.so.dataset.s=s;o.so.hidden=!s;o.so.className=can?'so back':t.armed||t.back?'so armed':'so';if(s){o.so.firstElementChild.textContent=can||t.back?Lang.name('Counter!'):moveFor(p,kind)[0];o.so.lastElementChild.textContent=can?(touchy?'Tap now':i?'Press K now':'Press F now'):t.armed||t.back?'Coming next':`Special ${kind}${touchy?'':i?': K':': F'}`}}
    return{p,now,tt}},
  overlay(dt){if(!me2)return null;const a=this.panel(0,dt),b=this.turn(()=>this.panel(1,dt)),due=q=>q.tt<1.1&&q.p.t.as===q.p;return due(a)?a:due(b)?b:a},
  marks(){const on=M.duo&&me2&&screen==='play'&&!lineup(),show=on&&M.phase!=='point';if(!this.heads)return;[me,me2].forEach((p,i)=>{const h=this.heads[i],s=this.spots[i];h.visible=!!show;s.visible=!!on;if(!on)return;const k=camera.position.distanceTo(h.position.set(p.x,p.y+215,p.z))*Math.tan(camera.fov*Math.PI/360)*Math.max(.05,42/H);h.scale.set(k,k,1);s.position.x=p.x;s.position.z=p.z})},
  hide(){if(this.heads)for(const m of [...this.heads,...this.spots])m.visible=false}
};
