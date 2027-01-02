'use strict';
/* Camera, controls, screens and sound: everything between the player and the match. */
const $=id=>document.getElementById(id), calm=matchMedia('(prefers-reduced-motion: reduce)');
Object.assign(cfg,{light:false,look:'real',squads:{},game:'match',team:'',foe:'',dist:'short',wide:1,cup:null,titles:0,best:{},career:null,talk:'voice',gfx:'',tier:0,place:'hall'});
try{cfg.mute=!!JSON.parse(localStorage.getItem('sandbar')||'{}').mute;Object.assign(cfg,JSON.parse(localStorage.getItem('court')||'{}'))}catch(e){}
delete cfg.look;delete cfg.art;cfg.music=[0,.45,1].includes(cfg.music)?cfg.music:1;if(!POSITIONS[cfg.role])cfg.role='O';cfg.lvl=clamp(cfg.lvl|0,0,2);cfg.wide=clamp(cfg.wide|0,0,2);if(!TEAMS[cfg.team])cfg.team='';if(!TEAMS[cfg.foe])cfg.foe='';if(!cfg.best)cfg.best={};if(cfg.game==='help'||!['match','duo','cup','career','lives','spikes','serves'].includes(cfg.game))cfg.game='match';if(cfg.talk==='text')cfg.talk='off';if(!['voice','off'].includes(cfg.talk))cfg.talk='voice';cfg.cuts=cfg.cuts!==false;cfg.soul=cfg.soul!==false;if(!['en','ms'].includes(cfg.lang))cfg.lang=/^ms\b/i.test(navigator.language||'')?'ms':'en';if(cfg.full&&!cfg.moved){cfg.dist='15'}cfg.moved=1;if(cfg.tv!==1){cfg.tv=1;cfg.view=2;cfg.look='real'}if(cfg.look!=='anime')cfg.look='real';if(![1,2,3].includes(cfg.view))cfg.view=2;if(!['auto','full','light'].includes(cfg.gfx))cfg.gfx=cfg.light?'light':'auto';cfg.light=cfg.gfx==='light';cfg.tier=clamp(cfg.tier|0,0,5);if(!HITS[cfg.hit])cfg.hit='free';Combo.ok();if(!WALLS[cfg.wall])cfg.wall='read';cleanSquads();if(!careerOk())cfg.career=null;
const save=()=>{try{localStorage.setItem('court',JSON.stringify({...cfg,role:homeRole||cfg.role,view:homeView||cfg.view}));const o=JSON.parse(localStorage.getItem('sandbar')||'{}');o.mute=cfg.mute;localStorage.setItem('sandbar',JSON.stringify(o))}catch(e){}};
let screen='title',backTo='title',drill='',homeRole='',homeView=0,touchy=matchMedia('(pointer: coarse)').matches;
const GAMES={match:['Quick match','One match against any team.'],duo:['Two players','You against a friend, on one screen.'],cup:['National Cup','16 state schools, four rounds to win. Play as a country for the World Cup.'],career:['Career','Start at school, grow your player, play for Malaysia.'],lives:['Three lives','Lose three points and it ends.'],spikes:['Spike targets','Ten sets. Hit the rings.'],serves:['Serve targets','Ten serves. Hit the rings.'],help:['Practice','A guided lesson, or one skill at a time.']};
let pickFor=0,route='title',goal={n:0,s:0,h:[0,0,0,0]},party=0; // pickFor: 0 your team, 1 the opponent. route: where the team and player screens lead
let train=null; // a short training session in a career: {k: the skill}
const aimKind=()=>train?TRAIN[train.k][0]:cfg.game, aiming=()=>!!train||cfg.game==='spikes'||cfg.game==='serves', myTeam=()=>inCareer?careerTeam():TEAMS[cfg.team]?cfg.team:'sgr';
let editing=0;
const lineup=()=>screen==='squad'||screen==='career'?'one':screen==='story'?'story':screen==='pick'||screen==='team'&&!pickFor||screen==='intro'&&aiming()?'own':screen==='team'||screen==='intro'?'foe':screen==='title'?'hero':screen==='end'&&M.mode==='play'&&M.mvp?'star':screen==='bench'&&M.phase==='timeout'?'huddle':'';

Lang.set(cfg.lang==='ms');

/* ---------- Words on screen ---------- */
let noteT=0;
function call(text,bad,small=''){if(Two.own!=null)return Two.say(Two.own,text,bad,small);const c=$('call');c.textContent=text;c.className=bad?'bad':'';void c.offsetWidth;c.classList.add('go2');$('note').textContent=small;noteT=1.3}
let shake=0,flash=0,rush=0,lineT=0;
const called=p=>FOLK[looks(p)].name;
/* How close your timing was: a mark left of the middle is early, right of it is late */
let hintT=0;
function timing(off,good,far,words=['early','late']){ // off in seconds, negative is early
  if(ctl.net)return Net.tell(off,good,far,words);if(cfg.hints===false||!me)return;const a=Math.abs(off),e=$('timing'),w=off<0?words[0]:words[1];if(split())return Two.timed(me.side,a<=good?'Good timing':a<=far?`A little ${w}`:`Too ${w}`,off,far,a<=good);hintT=1.5;
  e.lastElementChild.textContent=a<=good?'Good timing':a<=far?`A little ${w}`:`Too ${w}`;e.className=a<=good?'lit fine':'lit';e.firstElementChild.firstElementChild.style.left=clamp(50+off/far*32,3,97)+'%';
}
/* The guided lesson: five skills, three good ones each */
const LESSON=[['dig','Pass','Your player runs by themselves. Let go, or tap, right as the ball reaches your arms.'],['set','Set','Flick toward a teammate just as the ball drops into your hands.'],['attack','Spike','Hold while you run in and drag to choose the direction, let go to jump. In the air, tap to spike.'],['block','Block','Hold and drag along the net to line up with their hitter. Let go as they swing.'],['serve','Serve','Hold to fill the bar, let go in the yellow. The button switches between a float and a jump serve.']];
const KEYED=['Press Space right as the ball reaches your arms. Your player runs by themselves.','Hold an arrow toward a teammate and press Space as the ball drops into your hands.','Hold an arrow to choose the direction and press Space to jump. In the air, press Space to hit.','Line up with the arrows and press Space as their hitter swings.','Hold Space to fill the bar and let go in the yellow. Q switches between a float and a jump serve.'];
let lesson=null;
function learned(){if(!lesson||lesson.ok)return;lesson.ok=true;lesson.n++;lesson.end=clock+1.5;score()}
function startLesson(){drill='';if(M.mode!=='drill')M.mode='sim',T=[];restoreRole();lesson={i:0,n:0};startDrill('dig');snapCam()}
function nextLesson(){
  if(lesson.n>=3){lesson.i++;lesson.n=0;if(lesson.i>=LESSON.length){cfg.taught=true;save();show('end');return}call('Next: '+LESSON[lesson.i][1]);snd.cheer(.6)}
  lesson.ok=false;lesson.end=0;startDrill(LESSON[lesson.i][0]);snapCam();
}
function lessonTick(){if(lesson?.end&&clock>lesson.end&&M.phase==='rally'){lesson.end=0;M.phase='point';M.t=.7;M.won=0;M.star=me;ball.hot=0}}
function swapServe(){if(M.phase!=='serve'||server()!==me||M.toss||!playing())return;if(M.net===2){cfg.srv=M.jump?'float':'jump';save();Net.send({t:'srv'});return}if(me.side)M.srv2=M.srv2==='jump'?'float':'jump';else{cfg.srv=cfg.srv==='jump'?'float':'jump';save()}M.jump=(me.side?M.srv2:cfg.srv)==='jump';M.ready=M.charging=false;M.charge=0;me.was.h=0;drop();snd.squeak(me,.05)}
const at2=()=>({x:ball.x,y:ball.y,z:ball.z});
emit=(k,d={})=>{
  Replay.note(k,d);if(k==='floor'||k==='dig'||k==='block'||k==='set')Power.land(at2(),k==='floor');if(k==='serve'&&!M.super||k==='point'&&!Power.live)Power.wait=null;if(k!=='point')Voice.on(k,d);if(k==='spike'||k==='serve')M.shotV=Math.round(Math.hypot(ball.vx,ball.vy,ball.vz)/84*3.6);if(k==='dig')Cut.save(d);
  split()?Two.hear(k,d,()=>react(k,d)):react(k,d);if(M.net===1)Net.note(k,d);
};
const guard=d=>{if(me&&me.task==='block'&&front(me)&&Math.abs(me.z-d.p.z)<140){if(me.y>0)timing(me.vy/PG,.16,.34);else if(clock-(me.downAt??-9)<.5)timing(-.4,.1,.3);else me.slow=clock}}; // how well your jump fitted their swing
function react(k,d){ // what you see and hear of it
  const mine=d.p&&d.p===me,at={x:ball.x,y:ball.y,z:ball.z};
  if(k==='dig'||k==='set'){k==='dig'?snd.dig(d.hard?1:0):snd.set();if(d.hard&&d.n===1&&M.mode==='play')snd.gasp();if(d.p){burst(at,'#fffdf5',mine?10:4,190,3);if(mine&&d.q===2&&!calm.matches)punch=.035;if(mine&&d.q===2||d.hard)impact(at,mine?34:60)}if(mine){shake=.25;call(['Loose','Good','Perfect!'][d.q]+(d.q===2?'':k==='set'?' set':' pass'),!d.q,d.q||cfg.hints!==false?'':'Act right as the ball arrives');
      const early=clock-me.tapT;me.owe=0;if(early<1)timing(-early,.13,.36);else me.owe=clock;if(d.q&&lesson&&LESSON[lesson.i][0]===k)learned()}
    if(k==='set'&&d.to===me&&M.mode==='play')call(d.quick?'Quick!':d.back?'Back row!':'Yours!',0,d.quick?'Low and fast. Jump early':d.back?'Hit it from behind the line':'');
    if(k==='dig'&&d.hard&&d.p&&d.p.side&&d.p.knew>.45&&M.by===d.p&&M.rally-M.seen.told>6){M.seen.told=M.rally;call('Read!',1,M.seen.tip>.5?'They saw the tip coming. Hit the next one':'They waited right there. Try another spot')}}
  else if(k==='full'){if(split())call('Special ready!');else if(d.side)call('Watch out!',1,'Their special move is ready');else{snd.kompang(.5);call('Special ready!',0,cfg.souled>3?'':touchy?'Press the special button':'Press F');cfg.souled=(cfg.souled||0)+1;save()}}
  else if(k==='armed'){snd.kompang(.8);call('Here it comes!',0,Soul.lent(handOf(T[d.side]))?'On your next save, or a spike':'On your next big play')}
  else if(k==='counter'){if(!d.side||split()){snd.kompang(.9);flash=.6}}
  else if(k==='riposte'){snd.kompang(1);rush=1;flash=1;Power.call(d.p);trailGlow(d.p.side?FOE:KIT);call('Strike back!',d.p.side,d.p===me?'With all the power of your save':'')}
  else if(k==='super'){$('call').className='';$('note').textContent='';if(cfg.cuts===false)call(moveFor(d.p,d.kind)[0],d.p.side);else Cut.special(d.p,d.kind);if(d.back)$('bmean').textContent='Counter!';snd.kompang(1);rush=1;if(d.kind!=='save'&&d.kind!=='set')trailGlow(d.p.side?FOE:KIT);Power.call(d.p,d.kind)}
  else if(k==='combo'){const c=d.c,first=c.asked||!Combo.shown[c.side+c.name];Combo.shown[c.side+c.name]=1;snd.kompang(.8);if(first&&cfg.cuts!==false){Cut.special(c.hit,'spike',c);if(!c.side&&c.men.includes(me))$('bmean').textContent=c.hit===me?'You hit!':c.fake===me?'You fake: jump!':'Your set!'}else call(c.name,c.side,c.hit===me?'Yours!':c.fake===me?'Jump to fool their block':Combo.names(c).join(' + '))}
  else if(k==='asked'){snd.kompang(.9);rush=.5;flash=.5;const c=d.c;call(c.name,0,c.hit===me?'You hit! Get ready':c.fake===me?'You fake: tap to jump':Combo.names(c).join(' + '))}
  else if(k==='lost')call('No combo',1,'The set went wrong')
  else if(k==='faked'){d.ok?call('Good fake!',0,'You pulled a blocker away'):call('They saw it coming',1,'Call something else for a while')}
  else if(k==='spike'){if(M.attack?.combo){trailGlow(d.p.side?FOE:KIT);snd.kompang(1);rush=1;flash=1}snd.spike(mine?1:.8);if(mine&&!calm.matches)punch=.06;impact(at,mine?46:95);if(mine){rush=1;flash=1}burst(at,'#ffe35c',mine?26:12,420,4.5);if(mine){timing(-me.vy/PG,.12,.28);if(me.shot&&me.shot.easy){if(cfg.hints!==false)$('timing').lastElementChild.textContent='Hit it yourself for more power'}else if(lesson&&LESSON[lesson.i][0]==='attack')learned()}else if(split()){const b=handOf(T[1-d.p.side]);if(b)Two.as(b.side,()=>guard(d))}else if(d.p.side)guard(d);if(mine){shake=.7;call(SHOTS[d.shot]||'Spike!',0,`Hit at ${(ball.y/84).toFixed(2)} m, ${Math.round(Math.hypot(ball.vx,ball.vy,ball.vz)/84*3.6)} km/h`)}}
  else if(k==='tip'){snd.set();if(d.shot==='roll')hiss(.09,.3,1400,0,1,loud()?from(at,.2):undefined);if(mine){call(SHOTS[d.shot]||'Tip!',0,d.shot==='roll'?'Soft, and over the block':'');if(d.shot==='roll'&&lesson&&LESSON[lesson.i][0]==='attack')learned()}}
  else if(k==='hit')snd.hit();
  else if(k==='serve'){snd.spike(d.jump?.85:.3);if(d.jump)burst(at,'#ffe35c',8,260,3.5);if(mine){shake=d.jump?.6:.3;const [a,b]=sweet();timing(d.c<a?d.c-a:d.c>b?d.c-b:0,.001,.16,['soft','strong']);if(d.c>=a&&d.c<=b){if(cfg.hints!==false)$('timing').lastElementChild.textContent='Good power';if(lesson&&LESSON[lesson.i][0]==='serve')learned()}}}
  else if(k==='block'){snd.block();if(mine&&!calm.matches)punch=.05;impact(at,mine?50:90);if(mine){rush=.8;flash=1}burst(at,'#ffc818',16,330,4);if(mine){shake=.6;call(d.stuff?'Blocked!':d.wipe?'Off your hands':'Got a touch',d.wipe);if(lesson&&LESSON[lesson.i][0]==='block')learned()}else if(d.wipe&&d.by===me)call('Off the block!')}
  else if(k==='floor'&&M.super){snd.floor();snd.floor();shake=1;impact({...at,y:14},210);for(let i=0;i<3;i++)burst({...at,y:5+i*6},['#fffdf5',(M.super.side?FOE:KIT).trim,'#ffe35c'][i],16,420+i*140,6)}
  else if(k==='net'){snd.net();if(d.v)pokeNet(d.v,d.y,d.z,d.dir)}else if(k==='floor'){snd.floor();burst({...at,y:5},'#ffd9b0',16,260,3.5)}
  else if(k==='jump'){snd.squeak(d.p,.05);if(mine&&me.slow&&clock-me.slow<.4)timing(clock-me.slow,.03,.25);if(mine)me.slow=0}else if(k==='land'){if(mine)me.downAt=clock;if(d.p){snd.step(d.p,mine?.3:.14);if(Math.random()<.4)snd.squeak(d.p,.04)}}else if(k==='swing'){if(mine)snd.swish()}
  else if(k==='go'){goAt=clock;if(M.mode==='play')snd.whistle(true)}
  else if(k==='delay'){extra={sign:'warn',side:d.side,at:clock};snd.whistle();card('warn',d.side,'Delay warning','Serve within 8 seconds. Next time it costs the point',3)}
  else if(k==='libero'){if(M.mode==='play'&&(!d.p.side||split())&&!(d.p===me)){const a=FOLK[d.in],b=FOLK[d.out],on=d.in===liberoOf(d.p.side);card('lib',0,on?'Libero in':'Libero out',`${a.num} ${a.name} for ${b.num} ${b.name}`,2.6)}}
  else if(k==='ready'){
    
    if(M.mode==='play'&&M.lives!=null&&T.length){const n=M.score[0]/5|0;if(n>M.wave){M.wave=n;dress(myTeam(),other(myTeam(),FOE.key));call(FOE.name,0,'A new team steps on court')}T[1].ai=brain(LEVELS,Math.min(2,M.score[0]/9),FOE.key)}score()}
  else if(k==='point'){Voice.on(k,d);
    if(M.mode==='sim')return;if(M.mode==='target')return ringScore();const us=d.side===0||split();snd.whistle();const v=M.mode!=='play'?.5:M.done?1.25:clamp(.65+M.rally*.03+(d.yours?.2:0),.6,1.15);us?snd.cheer(v):snd.groan(v);const cut=M.mode==='play'&&!d.combo?.up&&!M.doubt&&Cut.point(d),beat=d.yours&&d.by===me&&d.what==='kill'&&T[1].read>.3&&habit(M.seen.side)<.35&&M.attack?.kind==='spike';if(M.mode==='play')rule(d);
    if(cut){$('call').className='';$('note').textContent=''}else if(split())call(`Point ${(d.side?FOE:KIT).name}`,0,d.what==='out'?'It landed out':d.what==='ace'?'Ace serve':M.rally>9?`${M.rally} touches in that rally`:'');else if(d.combo&&us)call(d.combo.up?'Teamwork up!':'Combo point!',0,`${Combo.names(d.combo).join(' + ')}: ${d.combo.name}`);else call(us?(d.yours?{kill:'Winner!',ace:'Ace!',block:'Stuffed!',tool:'Off the block!'}[d.what]||'Your point':'Point!'):'Their point',!us,beat?'They were waiting on the other side':d.what==='fault'?(us?'':{touchnet:'You touched the net',under:'Too far under the net',foot:'A full bar takes you over the line'}[d.how]||''):d.what==='late'?(us?'They took too long to serve':'More than 8 seconds to serve'):d.what==='tool'?(d.yours?'Out off their hands. Your point':`${called(d.by)} used the block`):d.what==='out'?(us?'They hit it out':'It landed out'):d.what==='ace'&&!us?'Ace serve':M.rally>9?`${M.rally} touches in that rally`:M.by&&!d.yours&&['kill','ace','block'].includes(d.what)?`${called(M.by)}, number ${FOLK[looks(M.by)].num}`:'');score()}
  else if(k==='ask'){snd.whistle();card('tv',d.side,'Video check',`${(d.side?FOE:KIT).name} ask for the video`,1.6)}
  else if(k==='check')Replay.check(d.side);
  else if(k==='turned')call(d.side?'Call changed':'You were right!',!!d.side,d.side?'Their point after all':'The point is yours');
  else if(k==='stands'){const n=T[d.side].checks;call('The call stands',!d.side,d.side?'':n?`${n} video check${n>1?'s':''} left`:'No video checks left')}
  else if(k==='careful'){if(mine){shake=.3;call('Careful!',1,d.kind==='under'?'Diving under the net is a fault':'Touching the net is a fault')}}
  else if(k==='plot'){if(cfg.hints!==false||M.seen.told<1)call('They know your game',1,{tip:'They wait for the tip. Hit it hard',left:'They close your left side. Hit right, or tip',right:'They close your right side. Hit left, or tip',serve:'You always serve there. Aim at another place'}[d.kind])}
  else if(k==='timeout'){M.caller=d.side;snd.whistle(true);call('Timeout',!!d.side,(d.side?FOE:KIT).name);if(screen==='play'||screen==='bench'){show('bench');snapCam()}}
  else if(k==='resume'){if(screen==='bench'){show('play');snapCam()}}
  else if(k==='sub'){subAt=clock;if(M.mode==='play'){const a=FOLK[d.in],b=FOLK[d.out];card('sub',0,`${(d.p.side?FOE:KIT).name} substitution`,`${a.num} ${a.name} for ${b.num} ${b.name}`,3.2)}}
  else if(k==='next'){if(M.mode==='drill')lesson?nextLesson():startDrill(drill);else if(M.mode==='target')goal.n>=goal.of?show('end'):nextBall();else if(M.done&&!Replay.on&&!Best.on&&!Best.begin()&&!Replay.show())show('end')}
}
function score(){ // scoreboard and the little rotation map
  if(!T.length||!KIT.kit)return;const last=M.lives!=null,a=Math.max(...M.score),paint=(id,html,col)=>{const e=$(id);e.innerHTML=html;e.style.background=col;e.style.color=inkOn(col)};
  $('s0').textContent=M.score[0];$('s1').textContent=last?M.lives:M.score[1];$('s0').className=M.server?'':'sv';$('s1').className=M.server?'sv':'';
  paint('us',flag(KIT.key)+KIT.code,KIT.kit);last?paint('them','Lives','#17171f'):paint('them',flag(FOE.key)+FOE.code,FOE.kit);
  $('score').className=M.mode==='drill'?'drill':M.mode==='target'?'drill target':'';
  const ls=lesson&&LESSON[lesson.i];$('tip').hidden=!ls;if(ls)$('tip').textContent=(touchy?LESSON.map(q=>q[2]):KEYED)[lesson.i];
  $('goal').textContent=ls?`Lesson ${lesson.i+1} of ${LESSON.length}: ${ls[1]}, ${Math.min(3,lesson.n)} of 3`:M.mode==='drill'?'Practice, as many tries as you like':M.mode==='target'?`Ball ${Math.min(goal.of,goal.n+1)} of ${goal.of}, ${goal.s} point${goal.s===1?'':'s'}`:last?`Against ${FOE.name}`:a>=M.len-1&&M.score[0]!==M.score[1]?'Match point':`First to ${M.len}`;
  drawCube(M.score[0],last?M.lives:M.score[1],KIT.kit,last?'#17171f':FOE.kit);
  const at=n=>T[0].men.find(p=>pos(p)===n),order=[3,2,1,4,5,0];$('map').innerHTML=order.map(n=>{const p=at(n),e=M.mode==='play'?pct(energy(p)):0;return`<i class="${p===me?'me ':''}${!M.server&&n===0?'srv':''}"${e?` style="--e:${e}%;--c:${fresh01(e/100)}"`:''}><s>${FOLK[looks(p)].num}</s></i>`}).join('')+`<span>${me?(front(me)?'Front row, ':'Back row, ')+['right','right','middle','left','left','middle'][pos(me)]:''}</span>`;
}

/* ---------- Controls ---------- */
let keys={},ctl={down:false,x0:0,y0:0,x:0,y:0,t:0,jump:0,hit:0,key:false,fly:0};
const playing=()=>screen==='play'&&!M.paused&&!Parade.on&&me;
function vec(){ // drag or arrow keys, as right and up, each from -1 to 1
  if(ctl.net)return ctl.v; // the friend's phone has worked it out already, as that player sees the court
  let r=(keys.right?1:0)-(keys.left?1:0),u=(keys.up?1:0)-(keys.down?1:0);if(r&&u){r*=.71;u*=.71}
  if(ctl.down&&!ctl.key){const s=Math.min(innerWidth,innerHeight)*.16;r=(ctl.x-ctl.x0)/s;u=(ctl.y0-ctl.y)/s;const l=Math.hypot(r,u);if(l>1){r/=l;u/=l}if(l<.14)r=u=0}return[r,u];
}
/* Aiming, as the player on court feels it: to their right, and toward the far end. On television the far end is at the right of the picture */
const aimVec=([r,u]=vec())=>ctl.net?[r,u]:cfg.view===2?[-u,me?.side?-r:r]:[r,u];
/* Help with the spike, by level: how early a jump press still counts (in seconds), and whether the arm swings by itself at the last moment */
const HELP=[{early:1.2,swing:true},{early:.6,swing:true},{early:.3,swing:false}],help=()=>HELP[M.mode==='drill'||M.mode==='target'||M.duo?0:cfg.lvl];
function leap(p){if(p.hitIn<apexT+.04)ctl.jump=.14;else if(p.hitIn<apexT+.04+help().early){ctl.wait=true;ctl.ev=M.ev}} // pressed early: take off when it is time
/* Your aim is where you drag now, or else where you last dragged while running in for this ball */
const aimNow=()=>{const v=vec();return Math.hypot(...v)>=.2||ctl.aimEv!==M.ev?v:[ctl.aimR,ctl.aimU]};
const openSide=()=>{if(ctl.net&&ctl.pick)return ctl.pick;if(ctl.pickEv!==M.ev){ctl.pickEv=M.ev;ctl.pick=corner(T[1-me.side],cfg.lvl<2||M.duo)}return ctl.pick}; // chosen once for each ball, so the mark on the floor stays put
function aimShot(tip){ // where a spike goes: up is deep, down is short, sideways is toward that sideline
  const [a,u]=aimVec(aimNow()),rings=M.mode==='target',side=Math.abs(a)>.2,r=rings||!side?a:Math.sign(a)*Math.min(1,.55+(Math.abs(a)-.2)),k=ctl.key||!ctl.down,f=ctl.net?-1:1,mz=me.z*f; // the friend looks at the court from the other end
  if(tip)return{d:175,z:f*clamp(mz*.8+a*90,-285,285),tip,roll:false};
  if(u<-.28&&Math.abs(a)<-u*1.6)return{d:lerp(345,245,step01(.28,.75,-u)),z:f*clamp(mz*.55+a*230,-285,285),tip,roll:true};
  let d=400+u*(k?165:190),z=r*(k?250:280);
  if(rings)z+=mz*.25*(1-Math.abs(r));else if(!side){const c=openSide();z=c.z*f;if(Math.abs(u)<.2)d=c.d} // no side given: the open corner, never the middle
  const e=Math.abs(mz)>90?Math.sign(mz):0;
  if(rings||side){if(e){const l=step01(.4,.85,r*e),c=step01(.4,.85,-r*e);d+=l*55-c*85;z=lerp(z,e*272,l*.8);if(!rings&&!k&&r*e>0)z+=e*32*step01(.9,1,Math.abs(a));if(!rings)z=lerp(z,-e*213,c*.9)} // toward your own sideline: deep down the line. The other way: sharp across the court
    else{const l=step01(.35,.75,Math.abs(r));z=lerp(z,Math.sign(r)*248,l);d=lerp(d,u>.3?428:332,l)}} // from the middle: turn it sharply to either side, a little longer if you push up as well
  return{d:clamp(d,130,600),z:f*clamp(z,-308,308),tip,roll:false}; // pulled all the way, a line shot really goes for the line
}
const tipping=()=>ctl.down&&!ctl.key&&aimVec()[1]<-.72;
function press(key){if(!playing())return;if(coachCam()&&M.net!==2)M.more=0; // a tap skips the coach
  ctl.down=true;ctl.key=!!key;ctl.t=performance.now();ctl.air=me.y>0;if(M.net===2){ctl.skip=false;Net.send({t:'p',k:+!!key});return}if(key&&M.phase==='rally'&&!me.y&&(me.task==='attack'||me.task==='block'||me.task==='fake')){if(me.task==='attack')leap(me);else ctl.jump=.14;ctl.skip=true}else ctl.skip=false}
function release(soft){
  if(!ctl.down)return;const [r,u]=vec(),len=ctl.key?Math.hypot(r,u):Math.hypot(ctl.x-ctl.x0,ctl.y-ctl.y0)/Math.min(innerWidth,innerHeight),quick=performance.now()-ctl.t<330,flick=ctl.key?len>.5:len>.045;
  if(M.net===2){if(playing())Net.letGo({r,u,flick,hard:!ctl.key&&quick&&len>.13,soft});ctl.down=false;return}
  if(playing()&&M.phase==='rally'&&!ctl.skip)act({r,u,flick,hard:!ctl.key&&quick&&len>.13,soft});ctl.down=false;
}
function act({r,u,flick,hard,soft}){
  const p=me,t=p.t;if(p.owe&&clock-p.owe<.45){timing(clock-p.owe+.13,.02,.36);p.owe=0}
  if(p.task==='attack'||ctl.fly>0&&M.touches[p.side]===2&&M.last===p.side){
    if(p.y>0){p.shot=aimShot(soft||!ctl.key&&flick&&aimVec([r,u])[1]<-.72);ctl.hit=.7} // a tap hits hard, pulling back tips it
    else leap(p);
  }else if(p.task==='block'||p.task==='fake'){if(!p.y)ctl.jump=.14}
  else if(p.task==='set'){
    if(soft||!flick&&!ctl.key){if(front(p)){p.shot={d:185,z:gap(T[1-p.side],over(t,185)),tip:true};ctl.hit=1.5}else p.tapT=clock}
    else{p.tapT=clock;if(flick){const c=Math.cos(yaw),s=Math.sin(yaw),[wx,wz]=ctl.net?ctl.flick:[c*u-s*r,s*u+c*r];let best=-9;for(const m of t.men){if(m===p||m.role==='M'&&!front(m))continue;const q=setTarget(t,m),dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1,v=(dx*wx+dz*wz)/l+(front(m)?.12:0);if(v>best){best=v;t.want=m}}}}
  }else{p.tapT=clock;if((hard||soft)&&!p.y&&(ball.x-NET)*p.dir<60&&p.task!=='defend'||soft&&!p.y){p.lunge=.34;p.tapT=clock}}
}
function aimKept(p,r,u){ // what you drag while running in is remembered for the hit. Pulling back, for a tip or a roll, only counts in the air
  if(p.task!=='attack'||M.phase!=='rally'||Math.hypot(r,u)<=.28)return;const back=!p.y&&aimVec([r,u])[1]<0,tv=cfg.view===2&&!ctl.net;ctl.aimEv=M.ev;ctl.aimR=back&&tv?0:r;ctl.aimU=back&&!tv?0:u;
}
function drive(){ // runs before every step of the match
  const p=me;if(!p)return;const [r,u]=vec(),k=p.stick,c=Math.cos(steer),s=Math.sin(steer);
  k.x=c*u-s*r;k.z=s*u+c*r;k.on=Math.hypot(r,u)>.16&&!(ctl.down&&p.y>0&&p.task==='attack');k.hold=ctl.down;
  if(ctl.net){k.x=ctl.go[0];k.z=ctl.go[1]}aimKept(p,r,u);
  ctl.jump-=DT;ctl.hit-=DT;ctl.fly=p.y>0?1:0;
  if(M.phase==='serve'){
    if(p===server()){p.in.h=ctl.down&&M.ready?1:0;if(M.ready){const a=aimVec([r,u])[0];const f=ctl.net?-1:1;if(ctl.down&&!ctl.key)M.aimZ=clamp(f*a*300,-300,300);else M.aimZ=clamp(M.aimZ+f*a*DT*330,-300,300)}}p.in.j=0;return;
  }
  if(ctl.wait){if(p.task!=='attack'||p.y||ctl.ev!==M.ev)ctl.wait=false;else if(p.hitIn<apexT+.04){ctl.wait=false;ctl.jump=.14}}
  p.in.j=ctl.jump>0&&!p.y?1:0;if(p.in.j)ctl.jump=0;
  p.in.h=0;if(ctl.hit>0&&ripe(p,p.y>18?186:190)&&(p.y>18||p.task==='set')){p.in.h=1;ctl.hit=0}
  else if(ctl.hit<=0&&p.task==='attack'&&p.y>18&&!p.swing&&p.cool<=0&&help().swing&&ripe(p,186)&&(soon(p)+p.y+(p.vy-PG*ARC*.5)*ARC<NETH+50||p.vy<0&&p.y+p.vy*(ARC+.04)<30)){p.shot={...aimShot(false),easy:true};p.in.h=1} // last chance: the arm comes through by itself, a little softer
}
const KEY={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
addEventListener('keydown',e=>{
  if(screen==='bench'&&(e.code==='Escape'||e.code==='KeyB')&&!e.repeat){closeBench();return}if(screen==='play'&&Parade.on&&!e.repeat&&/^(Space|Enter|Escape)$/.test(e.code)){e.preventDefault();Parade.skip();return}
  if(screen!=='play'||e.ctrlKey||e.metaKey||e.altKey)return;if(Best.on&&e.code!=='KeyP'&&e.code!=='KeyM'){if(!e.repeat&&/^(Space|Enter|Escape)$/.test(e.code)){e.preventDefault();Best.next(e.code==='Escape')}return}if(Replay.on&&!e.repeat&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();Replay.skip();return}if(Replay.on&&e.code!=='KeyP'&&e.code!=='KeyM')return e.code==='Escape'?Replay.skip(true):undefined;touchy=false;if(split()&&Two.key(e,true))return;const k=KEY[e.code];
  if(k){keys[k]=1;e.preventDefault()}else if(e.repeat){if(e.code==='Space')e.preventDefault()}
  else if(e.code==='Space'){if(document.activeElement!==document.body)document.activeElement.blur();e.preventDefault();wake();press(true)}
  else if(e.code==='KeyE'){press(true);if(!ctl.skip)release(true)}
  else if(e.code==='KeyQ')swapServe();else if(e.code==='KeyF')Soul.arm();else if(M.duo&&(split()?/^(Digit|Key[BV])/:/^(Digit|KeyB)/).test(e.code))return;else if(e.code==='KeyC')Combo.ask();else if(e.code==='KeyR')ask(0);else if(e.code==='Digit1'&&$('plays').className)setPlay('hit');else if(e.code==='Digit2'&&$('plays').className)setPlay('wall');else if(e.code==='KeyB')openBench();else if(e.code==='KeyV')$('bview').click();else if(e.code==='KeyM')mute();else if(e.code==='KeyP'||e.code==='Escape')show('paused');
});
addEventListener('keyup',e=>{if(split()&&screen==='play'&&Two.key(e,false))return;const k=KEY[e.code];if(k)keys[k]=0;if(e.code==='Space'){if(screen==='play')e.preventDefault();if(ctl.key)release();}});
const pad=$('touch');
/* With two people, each half of the picture belongs to one of them, and a finger stays with whoever put it down */
const second=e=>!!(split()&&me2)&&(Two.ctl.down&&Two.ctl.id===e.pointerId||!(ctl.down&&!ctl.key&&ctl.id===e.pointerId)&&e.clientX>innerWidth/2);
const onPad=(k,fn)=>pad.addEventListener(k,e=>second(e)?Two.turn(()=>fn(e)):fn(e));
onPad('pointerdown',e=>{if(ctl.down||!playing())return;e.preventDefault();wake();touchy=e.pointerType!=='mouse';try{pad.setPointerCapture(e.pointerId)}catch(_){}ctl.id=e.pointerId;ctl.x=ctl.x0=e.clientX;ctl.y=ctl.y0=e.clientY;press()});
onPad('pointermove',e=>{if(!ctl.down||ctl.key||e.pointerId!==ctl.id)return;ctl.x=e.clientX;ctl.y=e.clientY;
  if(M.phase==='rally'&&me&&!me.y){const s=Math.min(innerWidth,innerHeight)*.2,dx=ctl.x-ctl.x0,dy=ctl.y-ctl.y0,l=Math.hypot(dx,dy);if(l>s){ctl.x0=ctl.x-dx/l*s;ctl.y0=ctl.y-dy/l*s}}}); // the stick follows a long drag
for(const n of ['pointerup','pointercancel'])onPad(n,e=>{if(ctl.down&&!ctl.key&&e.pointerId===ctl.id){if(n==='pointerup'){ctl.x=e.clientX;ctl.y=e.clientY;release()}else ctl.down=false}});
pad.addEventListener('contextmenu',e=>e.preventDefault());
$('bask').addEventListener('click',()=>{wake();ask(0);$('bask').hidden=true;$('bask').blur()});$('replay').addEventListener('click',e=>{wake();Replay.skip(e.target.id==='skip')});$('mvp').addEventListener('click',e=>{wake();Best.next(e.target.id==='mskip')});$('best').addEventListener('click',e=>{if(e.target.id!=='rewatch')return;wake();show('play');if(!Best.begin(true))show('end',true)});$('parade').addEventListener('click',()=>{wake();Parade.skip()});
const drop=()=>{for(const k in keys)keys[k]=0;ctl.down=false;if(!me?.side)Two.reset()};
addEventListener('blur',()=>{drop();if(screen==='play'&&!touchy)setTimeout(()=>{if(screen==='play'&&!touchy&&!document.hasFocus())show('paused')},600)}); // with a keyboard, a click beside the game stops it. On a phone only leaving the page does
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='play')show('paused')});

/* ---------- Screens ---------- */
/* Automatic graphics: it starts sharp, and gives up what shows least until your phone keeps up. What it learns is kept for next time */
const TIERS=[{r:2},{r:1.5,save:1},{r:1.5,save:1,dull:1},{r:1.25,save:1,dull:1,matt:1},{r:1.1,plain:1},{r:.85,plain:1}];
const least=()=>touchy?1:0; // phones start one step down: as sharp to the eye, and cooler in the hand
let tier=0,capped=false,speedAt=[],lap=[],late=0,fps=0;
const best=()=>Math.min(devicePixelRatio||1,cfg.light?1:2,TIERS[tier].r);
function setTier(n){tier=clamp(n,0,TIERS.length-1);const t=TIERS[tier];saver=!!t.save;mirrorOn=!t.matt;glowOn=!t.dull;setLight();if(t.plain)plainFloor();else if(t.matt)uGloss.value=0;ratio=best();fit()}
function watchSpeed(ms){ // ms: the time since the last picture
  if(ms>250||document.hidden){lap=[];return}lap.push(ms);if(lap.length<45)return;
  const l=lap.sort((a,b)=>a-b).slice(0,40),avg=l.reduce((a,b)=>a+b,0)/40;lap=[];fps=Math.round(1000/avg);if(screen==='paused')showSpeed();
  if(cfg.gfx!=='auto'||capped||tier===TIERS.length-1)return;if(avg<19.5){late=0;return}if(++late<2&&avg<45)return;late=0;
  speedAt[tier]=avg;const from=speedAt.findIndex(Boolean);if(tier-from>=2&&avg>speedAt[from]*.94&&avg>30&&avg<37){capped=true;setTier(from);cfg.tier=from;save();return} // it is no faster for it, as when a phone saves battery: put the good picture back
  setTier(tier+(avg>45?2:1));cfg.tier=tier;save();
}
function showSpeed(){$('speed').textContent=fps?`Running at ${fps} pictures a second${fps>=50?', smooth':fps>=30?', a little slow':', slow'}.`:''}
function graphics(){cfg.gfx={auto:'full',full:'light',light:'auto'}[cfg.gfx];cfg.light=cfg.gfx==='light';cfg.tier=0;capped=false;speedAt=[];lap=[];late=0;setTier(cfg.gfx==='auto'?least():0);save();label()}
function mute(){cfg.mute=!cfg.mute;if(cfg.mute)Voice.hush();save();label()}
function label(){
  for(const b of ['blang','blang2'])$(b).textContent=cfg.lang==='ms'?'Bahasa: Melayu':'Language: English';
  for(const b of ['bmute','bmute2'])$(b).textContent=cfg.mute?'Sound is off':'Sound is on';$('bmusic').textContent=cfg.music?'Music is on':'Music is off';for(const b of ['blight','blight2'])$(b).textContent={auto:'Graphics: auto',full:'Graphics: best',light:'Graphics: light'}[cfg.gfx];$('bview').textContent={1:'Own eyes',2:'TV camera',3:'Behind'}[cfg.view];$('bmove').textContent=cfg.auto?'Auto run':'Manual run';
  const mark=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)};
  document.querySelectorAll('[data-set]').forEach(g=>[...g.children].forEach(b=>mark(b,JSON.stringify(cfg[g.dataset.set])===b.dataset.v)));
  const q=POSITIONS[cfg.role],g=cfg.game;$('who').textContent=`${FOLK[q.look].full||FOLK[q.look].name}, number ${FOLK[q.look].num}`;$('whotext').textContent=FOLK[q.look].bio||q.text;$('picard').innerHTML=inCareer||!KIT.key?'':traitCard(q.look);[...$('roles').children].forEach(b=>mark(b,b.dataset.r===cfg.role));
  $('myteam').innerHTML=cfg.team?flag(cfg.team)+TEAMS[cfg.team].name:'Pick your team';$('myplayer').textContent=`${FOLK[q.look].name}, ${q.name.toLowerCase()}`;$('toplayer').textContent=FOLK[q.look].name;$('edit').hidden=screen==='team'&&!!pickFor;
  const best={career:cfg.career?`${cfg.career.st===3?TEAMS[cfg.career.nation].name:LADDER[cfg.career.st].name}${cfg.career.pts?`, ${cfg.career.pts} to spend`:''}`:'',cup:cfg.titles?`Won ${cfg.titles} time${cfg.titles>1?'s':''}`:cupOk(cfg.cup)&&cfg.cup.r?`${ROUNDS[cfg.cup.r]} next`:'',lives:cfg.best.lives?`Best ${cfg.best.lives}`:'',spikes:cfg.best.spikes?`Best ${cfg.best.spikes} of 30`:'',serves:cfg.best.serves?`Best ${cfg.best.serves} of 30`:''};
  $('games').innerHTML=Object.entries(GAMES).map(([k,[a,b]])=>`<button data-game="${k}"><b>${a}</b>${b}${best[k]?`<em>${best[k]}</em>`:''}</button>`).join('');
  if(screen==='team'){const k=pickFor?cfg.foe:cfg.team,t=TEAMS[k];$('teamhead').textContent=cfg.game==='duo'&&route==='intro'?`Choose team ${pickFor?2:1}`:pickFor?'Choose your opponent':'Choose your team';$('teamtext').innerHTML=t.state?`<b>${t.motto}</b><br>${t.school}. ${t.play}.`:pickFor?`${t.name}: ${STYLES[t.style][0]}`:`${t.motto?`<b>${t.motto}</b><br>`:''}${t.name}: ${{wall:'strong at the net.',power:'big hitters.',speed:'quick feet.',floor:'great in defence.',serve:'strong servers.'}[t.style]}`;$('teamgo').textContent=pickFor?`Play ${t.name}`:`Play as ${t.name}`;[...$('teams').children].forEach(b=>{mark(b,b.dataset.t===k);b.hidden=!!pickFor&&(b.dataset.t===cfg.team||b.dataset.t&&group(b.dataset.t)!==group(cfg.team)||!b.dataset.t)})}
  if(screen==='story')Story.form();if(screen==='squad')squadForm();if(screen==='career')careerForm();if(screen==='bench')benchForm();plays();
  if(screen==='intro'){
    $('intro').querySelectorAll('[data-only]').forEach(e=>e.hidden=!e.dataset.only.split(' ').includes(g));const c=cfg.cup;
    $('foe').innerHTML=aiming()?GAMES[g][0]:g==='lives'?'Three lives':`${flag(KIT.key)} ${KIT.name} v ${FOE.name} ${flag(FOE.key)}`;
    $('foetext').textContent=g==='duo'?(touchy?'Player 1 touches the left half of the screen, player 2 the right half. Drag to move and aim, tap or let go to act. Best on a tablet or computer, held sideways.':'Player 1, on the left: WASD to move and aim, Space to act, F for the special. Player 2, on the right: arrows, Enter, and K for the special. Both can use a touch screen too.'):g==='spikes'?'Ten sets come your way. Spike each one into the ring: 3 points for the middle, 2 and 1 further out.':g==='serves'?'Ten serves. Land each one in the ring: 3 points for the middle, 2 and 1 further out.':g==='lives'?`Every point you lose costs a life. A new, stronger team arrives every 5 points. ${FOE.name} are first.`:(g==='cup'?`${cupName()}, ${ROUNDS[c.r].toLowerCase()}. `:'')+(FOE.play?`${FOE.school}: ${FOE.play.toLowerCase()}.`:STYLES[TEAMS[FOE.key].style][0]);
    $('bracket').innerHTML=g==='cup'?Array.from({length:c.w[c.r].length/2},(_,i)=>{const a=c.w[c.r][i*2],b=c.w[c.r][i*2+1];return`<div${a===c.team||b===c.team?' class="mine"':''}>${flag(a)}${TEAMS[a].code} v ${TEAMS[b].code}${flag(b)}</div>`}).join(''):'';
    $('tofoe').textContent=g==='cup'?'New draw':g==='duo'?'Team 2':'Opponent';$('toteam').textContent=g==='duo'?'Team 1':'Your team';if(g==='duo')$('toplayer').textContent=`Both: ${POSITIONS[cfg.role].name.toLowerCase()}`;$('begin').textContent=g==='cup'?`Play the ${ROUNDS[c.r].toLowerCase()}`:aiming()?'Start':'Step on court'}
}
function ready4(){ // settle who is on the other side, and hand out the shirts
  const t=myTeam(),g=cfg.game;
  if(g==='cup'){if(!cupOk(cfg.cup)||cfg.cup.team!==t){cfg.cup=newCup(t);save()}dress(t,cupFoe(cfg.cup))}
  else if(g==='career'){if(!cfg.career)newCareer();dress(careerTeam(),careerFoe())}
  else if(g==='lives')dress(t,FOE.key&&FOE.key!==t&&M.mode!=='sim'?FOE.key:other(t));
  else{if(!cfg.foe||cfg.foe===t||group(cfg.foe)!==group(t)){cfg.foe=other(t);save()}dress(t,cfg.foe)}
}
function show(s,quiet){
  if(s==='back')s=backTo==='paused'&&M.mode!=='sim'&&T.length?'paused':backTo==='modes'?'modes':'title';party=0;if(s==='intro'&&inCareer)s='career';{const was=inCareer;if(s==='career'){if(!cfg.career)newCareer();inCareer=true;editing=SEAT[cfg.role]}else if(['title','modes','team'].includes(s))inCareer=false;if(was!==inCareer&&!inCareer)dress(myTeam(),other(myTeam()))}if(s!=='career')overAsk=0;if(['title','modes','career','team'].includes(s))train=null;
  if(s==='help'&&screen!=='help')backTo=screen;
  if(s==='paused'&&screen!=='play'&&screen!=='help')return;
  if(s!=='play'&&s!=='paused'&&s!=='help'&&s!=='end'&&s!=='bench')demo();
  if(['title','modes','team','squad','pick','intro','career','story'].includes(s))restoreRole();if(s!=='play'&&s!=='bench')Voice.hush();
  if(s==='team'){if(pickFor){if(!cfg.foe||cfg.foe===cfg.team||group(cfg.foe)!==group(cfg.team))cfg.foe=other(cfg.team)}else if(!cfg.team)cfg.team='sgr'}
  if(s==='career'&&screen!=='story'&&cfg.career){ready4();const k=Story.due();if(k)return Story.play(k,()=>show('career'))}
  if(s==='intro'||s==='career'||s==='story'||s==='team'&&pickFor)ready4();else if(s==='team'||s==='pick'||s==='squad')dress(myTeam(),FOE.key&&FOE.key!==myTeam()?FOE.key:other(myTeam()));
  screen=s;if(!/^(play|paused|help|bench)$/.test(s)&&typeof Kept!=='undefined')Kept.drop();if(typeof Awake!=='undefined')s==='play'?Awake.on():Awake.off();scenery();M.paused=s==='paused'||s==='help'&&backTo==='paused'||s==='bench'&&M.phase!=='timeout';if(s!=='play'&&s!=='paused'&&s!=='help')Parade.stop();drop();
  document.querySelectorAll('#screens section').forEach(e=>e.hidden=e.id!==s);if(s!=='play'&&s!=='paused'&&s!=='help')Replay.clear();if(s!=='play'&&s!=='paused')Cut.stop();$('hud').hidden=s!=='play'||Replay.on||Parade.on||Best.on;$('parade').hidden=s!=='play'||!Parade.on;$('replay').hidden=s!=='play'||!Replay.on;
  if(typeof Net!=='undefined')Net.seen(s);if(s==='end'&&!quiet)ending();$('mvp').hidden=s!=='play'||!Best.on;if(s!=='play'&&s!=='paused')Best.stop();label();document.activeElement?.blur();
}
const restoreRole=()=>{if(homeView){cfg.view=homeView;homeView=0;lens(false)}if(homeRole){if(inCareer&&homeRole!==cfg.role)worn='';cfg.role=homeRole;homeRole=''}drill='';lesson=null};
function demo(){if(M.mode==='sim'&&T.length)return;if(M.net)Net.over();M.mode='sim';M.duo=false;Two.hide();M.done=false;M.len=15;if(!KIT.kit)dress(myTeam(),other(myTeam()));newMatch({lvl:1})}
function start(keep){
  Parade.stop();verdict=extra=null;youWas='';goAt=-9;$('umpire').hidden=true;restoreRole();if(M.net)Net.over();if(keep?.game)cfg.game=keep.game;inCareer=cfg.game==='career';Voice.met=Voice.told=false;Replay.clips=[];Best.done=null;ready4();if(keep?.foe&&TEAMS[keep.foe])dress(myTeam(),keep.foe);M.duo=cfg.game==='duo';$('hud').toggleAttribute('data-duo',M.duo);$('two').hidden=!M.duo;if(M.duo){homeView=cfg.view;cfg.view=2}else Two.hide();if(aiming())return startTargets();prime();
  const g=cfg.game,from=cfg.dist==='short'&&g!=='lives'?10:0;Replay.clear();M.mode='play';M.secs=0;M.done=false;M.len=cfg.dist==='25'&&g!=='lives'?25:15;if(keep?.len)M.len=keep.len;M.gifts=inCareer?careerGifts():null;$('note').textContent='';$('call').className='';
  newMatch({lvl:g==='cup'?CUPLVL[cfg.lvl][cfg.cup.r]:g==='career'?careerLvl():g==='lives'?0:M.duo?1:cfg.lvl,us:KIT.key,them:FOE.key,keep:{wave:keep?keep.score[0]/5|0:0,...keep||{score:[from,from],lives:g==='lives'?3:null}},rot:keep&&keep.rot});if(M.duo)Two.begin();show('play');score();snapCam();
}
function prime(){if(!prime[cfg.light]){prime[cfg.light]=1;renderer.compile(scene,camera);renderer.compile(armScene,armCam);if(!Cut.cam&&cfg.cuts!==false)Cut.build();
  // draw every hidden thing once in a corner of two dots: some phones only finish a material when it is first drawn, and that is a freeze in the middle of a rally
  beginPeople();const was=[],halls=new Set([...stage,...Object.values(faceOn),...Object.values(HU.who).flatMap(h=>[h.mesh,h.cast,h.line])]);for(const o of scene.children)if(!halls.has(o))o.traverse(m=>{if(!(m.isMesh||m.isSprite||m.isPoints||m.isLine)||!m.material)return;was.push([m,m.visible,m.frustumCulled,m.count]);m.visible=true;m.frustumCulled=false;if(m.isInstancedMesh&&!m.count)m.count=1});
  renderer.setScissor(0,0,2,2);renderer.setScissorTest(true);try{renderer.render(scene,camera);if(Cut.cam)renderer.render(scene,Cut.cam)}finally{renderer.setScissorTest(false);for(const [m,v,f,n] of was){m.visible=v;m.frustumCulled=f;if(m.isInstancedMesh)m.count=n}}}} // get every material ready now, so nothing stutters the first time it appears
function startTargets(){prime();
  if(!homeRole)homeRole=cfg.role;if(/spikes|blocks/.test(aimKind())&&!['O','P','M'].includes(cfg.role)){cfg.role='O';if(inCareer){worn='';dress(KIT.key,FOE.key)}}
  goal={of:train?5:10,n:0,s:0,h:[0,0,0,0]};M.mode='target';M.done=false;$('note').textContent='';$('call').className='';newMatch({lvl:0,us:KIT.key,them:FOE.key});show('play');pickMe();nextBall();snapCam();
}
function nextBall(){
  const g=aimKind(),s=g==='serves',late=goal.n>=goal.of/2;feed({serves:'serve',spikes:'attack',passes:'dig',blocks:'block'}[g]);
  if(g==='passes'){const q=setSpot(T[0]);goal.x=q.x;goal.z=q.z;goal.r=late?78:98}else if(g==='blocks')goal.r=0;
  else{goal.x=s?rnd(300,520):rnd(230,500);goal.z=rnd(-190,190);goal.r=s?(late?85:120):(late?115:150)}score();
}
function ringScore(){ // how close the ball landed
  const g=aimKind(),pass=g==='passes',wall=g==='blocks',d=wall?0:Math.hypot(ball.x-goal.x,ball.z-goal.z)/goal.r,mine=M.by===me,ok=pass?ball.x<0&&mine:ball.x>0&&mine&&(g==='serves'||M.kind==='spike'),p=wall?(!mine?0:ball.x>0?3:2):!ok||d>1?0:d<.35?3:d<.7?2:1;
  goal.n++;goal.s+=p;goal.h[p]++;if(p){snd.cheer();burst({x:ball.x,y:12,z:ball.z},'#ffe35c',p*9,330,4)}else snd.groan();
  call(p===3?(wall?'Blocked!':'Bullseye!'):p?`+${p}`:'Missed',!p,wall?(p?p<3?'You touched it, but it fell on your side':'':'Line up with the hitter and jump as they swing'):p?'':pass&&!mine?'It got past you':pass&&ball.x>0?'It went over the net':!pass&&ball.x<0?'It has to clear the net':`${Math.max(.1,(d-1)*goal.r/84).toFixed(1)} m from the ring`);score();
}
function startDrill(kind){
  if(!homeRole)homeRole=cfg.role;const fit={attack:'O',block:'M',set:'S',dig:cfg.role,serve:cfg.role}[kind];
  if(drill!==kind){drill=kind;cfg.role=kind==='attack'&&['O','P','M'].includes(homeRole)||kind==='block'&&['O','P','M'].includes(homeRole)?homeRole:fit}
  M.mode='drill';M.duo=false;$('hud').removeAttribute('data-duo');$('two').hidden=true;Two.hide();M.done=false;if(!T.length||screen!=='play'){newMatch({lvl:0,us:KIT.key,them:FOE.key});M.mode='drill';show('play')}
  pickMe();feed(kind);score();
}
function ending(){
  const g=cfg.game,s=M.score,w=s[0]>s[1],c=cfg.cup,said=(a,b,next,go)=>{$('won').textContent=a;$('wontext').textContent=b;$('next').textContent=next;$('next').onclick=go};let stats=[['Winners',M.mine.spikes],['Blocks',M.mine.blocks],['Aces',M.mine.aces],['Passes',M.mine.digs]];
  const record=(k,v)=>{const was=cfg.best[k]||0;if(v>was){cfg.best[k]=v;save();return was?`A new best. You had ${was}.`:'Your first score to beat.'}return`Your best is ${was}.`};
  if(M.duo){const [a,b]=M.duel;stats=[['Winners','spikes'],['Blocks','blocks'],['Aces','aces'],['Passes','digs']].map(([n,k])=>[n,`${a[k]} : ${b[k]}`]);if(M.net)said(w?'You win!':'Your friend wins',`${(w?KIT:FOE).name} beat ${(w?FOE:KIT).name} ${Math.max(...s)} to ${Math.min(...s)}.`,'Back to the room',()=>show('net'));else said(w?'Player 1 wins':'Player 2 wins',`${(w?KIT:FOE).name} beat ${(w?FOE:KIT).name} ${Math.max(...s)} to ${Math.min(...s)}.`,'Play again',()=>start())}
  else if(lesson){stats=LESSON.map(q=>[q[1],3]).slice(0,4);said('Lesson done','You have passed, set, hit, blocked and served. Now try it in a match.','Play a match',()=>{cfg.game='match';save();cfg.team?show('intro'):toTeam('new')});lesson=null}
  else if(train){const r=trainResult(goal.s);stats=aimKind()==='blocks'?[['Blocked',goal.h[3]],['Touched',goal.h[2]],['Missed',goal.h[0]]]:[['Middle',goal.h[3]],['2 points',goal.h[2]],['1 point',goal.h[1]],['Missed',goal.h[0]]];said(...r,'Back to your career',()=>show('career'))}
  else if(aiming()){stats=[['Middle',goal.h[3]],['2 points',goal.h[2]],['1 point',goal.h[1]],['Missed',goal.h[0]]];said(`${goal.s} of 30`,record(g,goal.s),'Go again',()=>start())}
  else if(g==='lives')said(`${s[0]} point${s[0]===1?'':'s'}`,`${FOE.name} took your last life. `+record('lives',s[0]),'Go again',()=>{worn='';FOE={};start()});
  else if(g==='career'){const q=careerResult(w);said(...q,cfg.career.pts?'Train your player':'Back to your career',()=>show('career'))}
  else if(g==='cup'&&w){const r=c.r;cupWin(c);if(r===3){cfg.titles++;cfg.cup=null;party=1;said(KIT.state?'National champions!':'World champions!',`${KIT.name} beat ${FOE.name} ${s[0]} to ${s[1]} in the final.`,'Start a new cup',()=>show('intro'))}else said(`${KIT.name} go through`,`${s[0]} to ${s[1]} against ${FOE.name}. Next is the ${ROUNDS[c.r].toLowerCase()}, against ${TEAMS[cupFoe(c)].name}.`,'Next round',()=>show('intro'));save()}
  else said(w?`You beat ${FOE.name}`:`${FOE.name} win`,`${s[0]} to ${s[1]}. `+(w?(cfg.lvl<2?'Try them on a harder setting, or pick a new opponent.':'On hard, too.'):'So close. Shake it off and go again.'),w?'New opponent':'Try again',()=>{if(w){cfg.foe=other(myTeam(),FOE.key);save();show('intro')}else start()});
  {const b=$('stabs').children;b[1].textContent=split()?'Team 1 players':'Your players';b[2].textContent=split()?'Team 2 players':'Their players'}
  hero();$('stats').innerHTML=stats.map(([a,b])=>`<div><dd>${b}</dd><dt>${a}</dt></div>`).join('');
}
$('roles').innerHTML=Object.entries(POSITIONS).map(([k,q])=>`<button data-r="${k}">${q.name}</button>`).join('');
{const l=(t,a)=>`<h3>${t}</h3>`+a.map(k=>`<button data-t="${k}">${flag(k)}${TEAMS[k].name}</button>`).join('');$('teams').innerHTML=l('State schools',STATES)+l('Countries',['my',...NATIONS.filter(k=>k!=='my')])}
const toTeam=(r,f=0)=>{route=r;pickFor=f;show('team')},toPick=r=>{route=r;show('pick')};
/* The squad editor: name, number and looks of all seven players */
function squadForm(typing){
  const k=myTeam(),list=roster(k),p=list[editing],sw=(id,cols,now)=>$(id).innerHTML=Object.entries(cols).map(([n,c])=>`<button data-c="${c}" aria-label="${n}" aria-pressed="${c===now}" class="${c===now?'here':''}" style="background:${c}"></button>`).join('');
  $('sqhead').innerHTML=`${flag(k)} ${TEAMS[k].name}`;$('sqlist').innerHTML='';list.forEach((q,i)=>{if(q.none)return;const b=document.createElement('button');b.dataset.p=i;b.setAttribute('aria-pressed',i===editing);if(i===editing)b.className='on';b.innerHTML='<b></b><span></span>';b.firstChild.textContent=q.num;b.lastChild.textContent=q.name;$('sqlist').append(b)});
  $('sqjob').textContent=JOBS[editing];$('sqmove').textContent=ACTS[actOf(editing)];$('sqcard').innerHTML=inCareer?'':traitCard(SLOTS[0][editing]);if(!typing){$('pname').value=p.name;$('pnum').value=p.num}$('pstyle').value=p.style;$('pextra').value=p.extra||'';sw('phair',HUES,p.hair);sw('pskin',Object.fromEntries(TONES.map((c,i)=>['Skin tone '+(i+1),c])),p.skin);
  $('psame').hidden=!(list.some((q,i)=>i!==editing&&q.num===p.num));$('sqreset').hidden=!cfg.squads[k];
}
let editT=0;function change(o,typing){const k=myTeam();if(inCareer&&editing===SEAT[cfg.role])cfg.career.me=cleanPlayer({...cfg.career.me,...o});else{const all=cfg.squads[k]=cfg.squads[k]||{};all[editing]={...all[editing],...o};cleanSquads()}save();squadForm(typing);clearTimeout(editT);editT=setTimeout(()=>{worn='';dress(k,FOE.key)},typing?250:0)}
const pickList=(id,o)=>$(id).innerHTML=Object.entries(o).map(([v,t])=>`<option value="${v}">${t}</option>`).join('');pickList('pstyle',STYLE_NAMES);pickList('pextra',EXTRAS);
$('sqlist').onclick=e=>{const b=e.target.closest('button');if(b){editing=+b.dataset.p;squadForm();$('sqlist').children[editing].focus()}};
$('pname').oninput=e=>{const v=e.target.value.trim();if(v)change({name:v},true)};const refill=()=>{const p=roster(myTeam())[editing];$('pname').value=p.name;$('pnum').value=p.num};$('pname').onblur=refill;$('pnum').oninput=e=>{const v=+e.target.value;if(v>=1&&v<=99)change({num:v|0},true)};$('pnum').onblur=refill;
$('pstyle').onchange=e=>change({style:e.target.value});$('pextra').onchange=e=>change({extra:e.target.value});for(const [id,f] of [['phair','hair'],['pskin','skin']])$(id).onclick=e=>{const b=e.target.closest('button');if(b){change({[f]:b.dataset.c});$(id).querySelector('.here')?.focus()}};
$('sqreset').onclick=()=>{delete cfg.squads[myTeam()];save();worn='';dress(myTeam(),FOE.key);squadForm()};
let editFrom='team';$('edit').onclick=()=>{editFrom='team';show('squad')};$('edit2').onclick=()=>{editFrom='pick';editing=Object.values({O:0,M:2,P:4,S:5,L:6})[['O','M','P','S','L'].indexOf(cfg.role)];show('squad')};$('sqdone').onclick=()=>show(editFrom);$('sqsee').onclick=e=>{const b=e.target.closest('button');if(b)Card.to(b.dataset.see)};
const MOVES=[['Pass','Your player runs to the ball. Let go right as it reaches your arms. Drag to steer, flick hard to dive.','dig'],['Spike','Hold and drag to aim while you run in, let go to jump, then tap to spike. You can still change your aim in the air. Your drag picks the shot: toward the sideline is a line shot, across the court a sharp angle, a short pull back toward your own end rolls it over the block, and a full pull back tips it. Change your shots: they learn your favourite.','attack'],['Block','Hold to get ready and drag along the net to line up. Let go as their hitter swings. Your hands still move in the air.','block'],['Serve','Hold to fill the bar, drag toward a sideline to aim, let go in the yellow. The button picks a float serve, which wobbles, or a jump serve, which is faster and harder to control.','serve'],['Set','Flick toward the teammate you want to hit. In the front row, a tap drops it over instead.','set'],['Play calls','Between rallies, tap Attack to ask for a quick, high or back-row ball, and Block to send your blockers to one side. Mix them up: they notice a play you call again and again.',''],['Combos','Every hitter, middle blocker and setter has one partner. After a good pass time slows and a Combo button shows: tap it, or press C. Both players light up. One fakes, the other hits. If you are the one who fakes, tap to jump. The more points a pair makes together, the stronger its combo. The team needs a rally to recover before the next one.',''],['Powers','Every state has its own power: a tiger for Selangor, lightning for Kuala Lumpur, a turtle and waves for Terengganu, an eagle of fire for Negeri Sembilan. It rises with every special move, and you see it on spikes, serves, blocks, saves and sets.',''],['Two players','Play against a friend on one screen. Player 1 has the left team and the left half of the screen, or WASD, Space and F. Player 2 has the right team and the right half, or the arrows, Enter and K. Dragging, tapping and timing work as in every other match.',''],['Bench','Players tire. Open the bench to swap someone, or call a timeout so everybody recovers. Your coach also swaps tired players for you.',''],['Career','Every match earns skill points, more for a win or a strong game. Spend them on jumping, power, passing and serving, and climb from your school to the national team.',''],['Close calls','The referee can be wrong when the ball lands close to the line. Look at the line judge\'s flag: down is in, up is out. Press Check the video before the next serve. You may be wrong two times in a match.'],['Faults','Pushing into the net while you jump, diving under it, or a full bar on a jump serve gives the point away. You get a warning first for the net.']];
$('moves').innerHTML=MOVES.map(([a,b,k])=>`<div><h3>${a}</h3><p>${b}</p>${k?`<button data-drill="${k}">Practice</button>`:''}</div>`).join('');
$('screens').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;wake();
  if(b.dataset.go)b.dataset.go==='play'?(M.net?Net.again():M.mode==='drill'&&screen==='paused'?startDrill(drill):start()):show(b.dataset.go);
  if(b.dataset.drill){drill='';lesson=null;if(M.mode==='play')M.mode='sim',T=[];startDrill(b.dataset.drill);snapCam()}
  if(b.dataset.r){cfg.role=b.dataset.r;save();label()}
  if(b.dataset.game){const k=b.dataset.game;if(k==='net')Net.open();else if(k==='help')show('help');else if(k==='career'){cfg.game=k;save();show('career')}else{cfg.game=k;save();cfg.team?show('intro'):toTeam('new')}}
  if(b.dataset.t){cfg[pickFor?'foe':'team']=b.dataset.t;save();pickFor?dress(myTeam(),cfg.foe):dress(cfg.team,FOE.key&&FOE.key!==cfg.team?FOE.key:other(cfg.team));label();scenery()}
  if(b.dataset.move)pickMove(b.dataset.move);if(b.id==='moveup')raiseMove();if(b.dataset.skill)spendPoint(b.dataset.skill);if(b.dataset.ctab){ctab=b.dataset.ctab;careerForm();$('career').scrollTop=0}if(b.dataset.train){train={k:b.dataset.train};start()}if(b.dataset.gear!=null)pickGear(b.dataset.part,b.dataset.gear);const g=b.closest('[data-set]');if(g){cfg[g.dataset.set]=JSON.parse(b.dataset.v);if(g.dataset.set==='talk'){Voice.hush();Voice.sample()}save();label()}});
$('cgo').onclick=()=>{const go=()=>{start();Parade.play()},k=Story.before();k?Story.play(k,go):go()};$('storynext').onclick=()=>Story.next();$('storyskip').onclick=()=>Story.end();$('cstory').onclick=()=>Story.play(Object.keys(SCENES).filter(k=>Story.seen()[k]),()=>show('career'));$('cedit').onclick=()=>{editFrom='career';editing=SEAT[cfg.role];show('squad')};$('crole').onclick=()=>toPick('intro');$('creset').onclick=()=>{if(!overAsk){overAsk=1;careerForm();return}overAsk=0;newCareer();worn='';show('career')};
$('cnation').innerHTML=STATES.map(k=>`<option value="${k}">${TEAMS[k].name}, ${TEAMS[k].school}</option>`).join('');$('cnation').onchange=e=>{cfg.career.home=e.target.value;newSeason();save();fitLook();careerForm()};
$('learn').onclick=startLesson;$('srv').onclick=()=>{swapServe();$('srv').blur()};
$('myteam').onclick=()=>toTeam('title');$('myplayer').onclick=()=>toPick('title');$('toteam').onclick=()=>toTeam('intro');$('toplayer').onclick=$('swap').onclick=$('swap2').onclick=()=>toPick('intro');
$('tofoe').onclick=()=>{if(cfg.game==='cup'){cfg.cup=null;show('intro')}else toTeam('intro',1)};$('begin').onclick=()=>{start();if(/^(match|duo|cup)$/.test(cfg.game))Parade.play()};
$('phit').onclick=()=>{setPlay('hit');$('phit').blur()};$('pwall').onclick=()=>{setPlay('wall');$('pwall').blur()};$('bbench').onclick=openBench;$('soul').onclick=()=>{Soul.arm();$('soul').blur()};$('duo').onclick=()=>{Combo.ask();$('duo').blur()};$('bgo').onclick=closeBench;$('bout').onclick=()=>{if(timeout(0))$('bgo').focus()};$('stabs').onclick=e=>{const b=e.target.closest('button');if(b){statTab=b.dataset.k;statForm()}};
$('teamgo').onclick=()=>{save();route==='new'?show('pick'):show(route)};$('teamback').onclick=()=>show(route==='new'?'modes':route);$('pickgo').onclick=()=>show(route==='title'?'title':'intro');$('pickback').onclick=()=>route==='new'?show('team'):show(route);
showSpeed();$('resume').onclick=()=>show('play');$('pause').onclick=()=>show('paused');$('blang').onclick=$('blang2').onclick=()=>{cfg.lang=cfg.lang==='ms'?'en':'ms';save();Lang.set(cfg.lang==='ms');label();if(T.length)score()};$('bmute').onclick=$('bmute2').onclick=mute;$('bmusic').onclick=()=>{cfg.music=cfg.music?0:1;save();label()};$('blight').onclick=$('blight2').onclick=graphics;
$('bview').onclick=()=>{cfg.view={2:3,3:1,1:2}[cfg.view]||2;if(!homeRole)save();label();lens(false);snapCam()};$('bmove').onclick=()=>{cfg.auto=!cfg.auto;if(!homeRole)save();label()};

/* ---------- Camera ---------- */
let setBack=0,yaw=0,pitch=0,steer=0,eyeY=165,W=1,H=1,ratio=1,snap=true;const eye=V(),look=V();const snapCam=()=>{snap=true};
function fit(){W=innerWidth;H=innerHeight;resize(W,H,ratio);lens(true)}
function lens(menu){ // how much of the court fits in the picture: close, wide or widest
  const tall=W<H,f=menu?(tall?80:66):(tall?[80,97,109]:[66,79,91])[cfg.wide],a=menu?f:(tall?[80,89,96]:[66,73,80])[cfg.wide];
  if(camera.fov!==f||armCam.fov!==a){camera.fov=f;armCam.fov=a;camera.updateProjectionMatrix();armCam.updateProjectionMatrix()}
}
function still(){ // title, line-up and opponent shots: keep the subject clear of the panel
  const side=W>=760&&H>=480||H<480;camera.setViewOffset(W,H,side?-W*(H<480?.24:.17):0,side?0:H*(screen==='title'?.14:lineup()?.27:.15),W,H);
}
/* The television camera: high at the side, the whole court in the picture, following play with a slow hand.
   After a point it closes in on whoever won it. */
/* The walk to the serving line, at the first serve and at match point: a low camera behind the line, the server coming toward it with the ball */
const walking=()=>M.walk&&cfg.view!==1&&M.phase==='serve'&&M.mode==='play'&&M.t<1.75&&!M.toss&&!M.charging&&!ctl.down&&!calm.matches;
function walkCamera(dt){const s=server(),e=s.t.dir,u=clamp(M.t/1.75,0,1),tall=W<H;camera.fov=tall?64:44;camera.updateProjectionMatrix();camera.clearViewOffset();eye.set(over(s.t,-HALF-(tall?360:330)+u*26),lerp(74,96,u),s.t.dir*(200-u*30));camera.position.copy(eye);camera.lookAt(look.set(over(s.t,-HALF+260),lerp(112,104,u),s.t.dir*(tall?95:30)));yaw=-Math.PI/2;steer=yaw;snap=true}
const TVC={x:0,y:70,z:0,f:50,px:0,near:0};
function tvCamera(dt){
  const serving=M.phase==='serve',sv=server(),star=M.phase==='point'&&M.t>.55&&M.mode==='play'&&!party&&M.star,tall=W<H,w=W/H,wide=[.86,1,1.12][cfg.wide];
  let x,y,z,f;if(star){x=star.x;y=star.y+112;z=star.z;f=clamp(2*Math.atan((tall?105:78)/Math.hypot(900-star.z,200)/Math.min(1,w*1.1))*180/Math.PI,9,30)}
  else{x=serving?(sv?clamp(sv.x*.40,-250,250):0):clamp(ball.x*.34+(split()&&me2?(me.x+me2.x)/2:me.x)*.12,-210,210);if(split())x=tall?clamp(ball.x*.7,-420,420):x*.35;else if(tall)x=clamp(serving&&sv!==me?me.x*.75:ball.x*.6+me.x*.3,-420,420);y=72+clamp((ball.y-240)*.16,0,46);z=-20;const half=split()?(tall?560:800):(tall?365:760)*wide;f=clamp(2*Math.atan(half/820/w)*180/Math.PI,34,tall?84:split()?78:62)}
  const cut=snap||(TVC.was&&!star),k=cut?1:1-Math.exp(-dt*(star?5:2.9)),j=star&&!TVC.was?1:k;TVC.was=!!star;
  TVC.x+=(x-TVC.x)*j;TVC.y+=(y-TVC.y)*j;TVC.z+=(z-TVC.z)*j;TVC.f+=(f-TVC.f)*j;TVC.px+=((star?star.x*.5:TVC.x*.55)-TVC.px)*j;snap=false;
  const sh=calm.matches?0:shake*shake*2.4,t=clock,sway=calm.matches?0:1;yaw=-Math.PI/2;pitch=-.3;steer=yaw;setBack=0;eyeY=238;
  eye.set(TVC.px,star?205:tall?430:418,star?700:tall?800:800);eye.x+=Math.sin(t*.9)*1.2*sway+rnd(-sh,sh);eye.y+=Math.sin(t*.7+1)*.9*sway+rnd(-sh,sh);
  camera.fov=TVC.f;camera.updateProjectionMatrix();camera.position.copy(eye);camera.lookAt(look.set(TVC.x,TVC.y,TVC.z));
}
function aimCamera(dt){
  const row=lineup();if(!me||row){
    lens(true);still();if(row==='story')Story.camera();else if(row==='one'){const free=W<H?Math.max(130,(screen==='career'?$('career').getBoundingClientRect().top+46:$('squad').getBoundingClientRect().top+58)):H,k=screen==='squad'?Card.k:0,whole=screen==='career'&&ctab==='gear',d=W<H?lerp(whole?215:98,258,k)*H/free/(2*Math.tan(camera.fov*Math.PI/360)):lerp(whole?300:screen==='squad'?150:190,400,k);eye.set(-400+d,lerp(whole?120:150,126,k),-d*.16);look.set(-400,lerp(whole?(W<H?98:92):W<H?146:screen==='squad'?140:134,W<H?116:112,k),0);if(W<H)camera.setViewOffset(W,H,0,(H-free)/2-6,W,H)}else if(row==='own'){const d=W<H?330:300;const z=W<H?-([1,3,4,0,2][Object.keys(POSITIONS).indexOf(cfg.role)]-2)*52:0;eye.set(-60-(330-d),128,snap?z:eye.z+(z-eye.z)*Math.min(1,dt*8));look.set(-400,112,eye.z)}
    else if(row==='star'){const m=M.mvp,e=m.side?1:-1,tall=W<H,free=tall?Math.max(150,$('won').getBoundingClientRect().top-8):H,d=225;if(tall){camera.fov=Math.min(112,2*Math.atan(52*H/free/d)*180/Math.PI);camera.updateProjectionMatrix()}eye.set(e*330-e*d,tall?136:118,d*.18);look.set(e*330,tall?136:98,0);if(tall)camera.setViewOffset(W,H,0,(H-free)/2,W,H)}
    else if(row==='huddle'){const e=M.caller===1?1:-1,x=e*400;eye.set(x-e*90,215,W<H?60:150);look.set(x,92,450)}
    else if(row==='hero'){const a=calm.matches?0:Math.sin(clock*.22),tall=W<H,d=tall?430:340;eye.set(HEROX+a*26,tall?84:66,d);look.set(HEROX+a*6,tall?-52:118,0)}
    else if(row){eye.set(40,120,0);look.set(400,112,0)}
    else{const a=calm.matches?.6:clock*.05;eye.set(-430+Math.sin(a)*70,150+Math.sin(a*.7)*30,330+Math.cos(a)*60);look.set(40,190,-20)}
    camera.position.copy(eye);camera.lookAt(look);snap=row!=='own';return;
  }
  camera.clearViewOffset();lens(false);const back=[265,345,415][cfg.wide],third=cfg.view===3,serving=M.phase==='serve',sv=server();
  if(coachCam()){coachCamera();return}if(walking()){walkCamera(dt);return}if(cfg.view===2){tvCamera(dt);return}
  let tx=ball.x,ty=ball.y,tz=ball.z;const air=me.y>0;
  if(serving){tx=300;ty=sv===me?(M.toss?ball.y+20:190):170;tz=sv===me?M.aimZ*.5:me.z*.35+(sv.side?sv.z*.3:0);if(sv!==me&&sv.side){tx=HALF;ty=150;tz=sv.z*.7}}
  else if(M.phase==='point'){tx=lerp(ball.x,260,.6);tz=ball.z*.5;ty=150}
  else if(me.task==='attack'&&air){tx=lerp(ball.x,280,.62);tz=lerp(ball.z,0,.45);ty=lerp(ball.y,90,.55);if(M.mode==='target'){tz=lerp(tz,goal.z,.6);tx=lerp(tx,goal.x,.4)}}
  else if(me.task==='block'){tx=Math.max(ball.x,70);tz=lerp(ball.z,me.z,.25);ty=lerp(ball.y,200,.35)}
  let wy=Math.atan2(tz-me.z,tx-me.x),wp;if(ball.x<me.x&&!serving&&Math.abs(tx-me.x)<70)wy=Math.sign(tz-me.z||1)*Math.min(Math.abs(wy),1.2);
  const setting=!third&&!air&&!serving&&M.mode!=='sim'&&(me.task==='set'&&me.hitIn<.75||me.did==='set'&&me.bumpT<.3);setBack+=((setting?36:0)-setBack)*(snap?1:1-Math.exp(-dt*7)); // setting: lean the view back, so the ball drops into the hands you see
  if(setting)wy=Math.atan2(ball.z-me.z,Math.max(0,ball.x-me.x)+70);
  const lim=third?.75:me.task==='attack'&&!air?1.35:1.7;wy=clamp(third?wy*.6:wy,-lim,lim);
  wp=third?clamp(Math.atan2(ty-215,Math.hypot(tx-me.x,tz-me.z)+250)*.7-.1,-.42,W<H?.16:.05):clamp(Math.atan2(ty-me.y-160,Math.max(60,Math.hypot(tx-me.x,tz-me.z))),-.72,1.02);
  if(!third){const top=W<H?.42:.3,up=Math.atan2(ball.y-me.y-160,Math.max(20,Math.hypot(ball.x-me.x,ball.z-me.z)+setBack));if(me.task==='attack'&&air)wp=clamp(up-(W<H?.6:.48),-.24,.3)-(M.mode==='target'?.13:0);else if(setting)wp=clamp(up-.2,0,.6);else if(M.toss?.jump&&sv===me)wp=clamp(up-(W<H?.5:.38),0,.62);else if(wp>0)wp=clamp(wp-top*Math.min(1,wp/.6),0,.42)} // keep the ball high in the picture and the court in sight
  const k=snap?1:1-Math.exp(-dt*(third?4.5:me.task==='dig'&&me.hitIn<.35?15:8.5));yaw+=(wy-yaw)*k;pitch+=(wp-pitch)*k;steer+=((ctl.down||keys.left||keys.right||keys.up||keys.down?steer:yaw)-steer)*(snap?1:Math.min(1,dt*10)); // directions stay put while you steer
  const pass=me.pose==='dig'&&!me.y&&M.phase==='rally'||me.did==='dig'&&me.bumpT<.35,low=third?0:me.up*(pass?44:20)+me.sq*4+(me.lunge>0?60:0);eyeY+=((third?[238,262,286][cfg.wide]:163)-low-eyeY)*(snap?1:1-Math.exp(-dt*12));snap=false;
  const bob=calm.matches||third||me.y?0:Math.sin(me.run*1.15)*Math.min(1,Math.hypot(me.vx,me.vz)/300)*2.4,sh=calm.matches?0:shake*shake*7;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  if(third)eye.set(clamp(me.x-c*back,-972,-70),me.y*.55+eyeY,clamp(me.z-s*back,-670,670));else eye.set(me.x+c*(9-setBack),me.y+eyeY+bob,me.z+s*(9-setBack));
  eye.x+=rnd(-sh,sh);eye.y+=rnd(-sh,sh);const cp=Math.cos(pitch);camera.position.copy(eye);camera.lookAt(look.set(eye.x+c*cp*100,eye.y+Math.sin(pitch)*100,eye.z+s*cp*100));
}

const scenery=()=>{setPlace(placeNow());return backdrop({own:KIT.tint,one:KIT.tint,foe:FOE.tint}[lineup()]||'')};

/* ---------- Drawing the match ---------- */
let splitEv=-1,splitAt=0;
function lowOf(p){ // how low someone should be right now: tall between plays, down when the ball is about to come
  const t=p.t,o=T[1-p.side],f=front(p);
  if(M.phase==='serve')return p===server()?0:M.toss?(p.side===M.server?.3:f?.4:.95):M.ready&&p.side!==M.server?(f?.1:.3):0;
  if(M.phase!=='rally')return 0;
  if(M.kind==='serve'&&M.last!==p.side)return f?.45:.95;
  if(M.last!==p.side||p.task==='defend')return p.task==='block'?.35:o.n===2||M.kind==='spike'?1:o.n===1?.6:.35;
  return t.n===2?.6:.25}
function person(p,dt){
  const foeSide=p.side,r=foeSide?(isLibero(p)?LIBF:FOE):looks(p)==='ivy'?LIB:KIT,lk=looks(p),v=Math.hypot(p.vx,p.vz),moving=v>45&&!p.y;
  const close=(p.pose==='dig'||p.pose==='set')&&p.task!=='defend'&&p.hitIn<(p.pose==='dig'?.44:.6)&&M.phase==='rally';p.up+=((close||p.lunge>0||p.pose==='guard'&&0?1:0)-p.up)*(1-Math.exp(-dt*11));
  let tx=ball.x,ty=ball.y,tz=ball.z;if(M.phase==='timeout'){tx=over(p.t,-400);tz=436;ty=165}const S=M.star;if(M.phase==='point'&&M.t>.45&&S&&M.mode==='play'){if(M.won===p.side&&p!==S){tx=S.x;tz=S.z;ty=S.y+165}else if(p===S){const k=p.t.men.filter(q=>q!==p);tx=k.reduce((a,q)=>a+q.x,0)/5;tz=k.reduce((a,q)=>a+q.z,0)/5;ty=150}}
  let want=Math.atan2(tz-p.z,tx-p.x);const fwd=p.side?Math.PI:0;let off=((want-fwd+Math.PI)%TAU+TAU)%TAU-Math.PI;off=clamp(off,-1.25,1.25);
  let body=fwd+off*.6;const far=Math.hypot(p.go.x-p.x,p.go.z-p.z)>55,walks=moving&&(M.phase==='rally'?v>190:v>60&&far);if(walks)body=Math.atan2(p.vz,p.vx);if(p.task==='attack'||p.y||p.task==='block')body=fwd+off*.2;if(p.lunge>0)body=fwd+clamp(((Math.atan2(fall(36).z-p.z,fall(36).x-p.x)-fwd+Math.PI)%TAU+TAU)%TAU-Math.PI,-1.9,1.9);if(M.phase==='serve'&&!walks)body=fwd;if(M.phase==='timeout'&&!walks)body=want;if(M.phase==='point'&&M.t>.45&&M.won===p.side&&M.mode==='play'&&!walks)body=want;
  const live0=M.phase==='rally'&&M.kind!=='block';let d=((body-p.face+Math.PI)%TAU+TAU)%TAU-Math.PI;p.face+=d*(1-Math.exp(-dt*(live0&&p.bumpT<.34?1.5:live0?12:7)));const hd=((want-p.face+Math.PI)%TAU+TAU)%TAU-Math.PI;
  const point=M.phase==='point'&&M.t>.25,won=M.won===p.side,srv=M.phase==='serve'&&p===server();
  const c=Math.cos(p.face),s=Math.sin(p.face),live=M.phase==='rally';
  const joy=point&&won&&M.star,play=M.mode==='play',near=joy&&play&&p!==M.star&&Math.hypot(p.x-M.star.x,p.z-M.star.z)<84;
  if(M.by===p&&p.bumpT<.07)p.did=M.kind==='bump'?(M.touches[p.side]===2?'set':'dig'):M.kind;if(!live)p.did='';
  if(M.ev!==splitEv){splitEv=M.ev;splitAt=clock}const theirs=live&&M.last!==p.side;
  const leap=srv&&M.toss&&M.toss.jump?M.toss:null;const near1=live&&p.task!=='defend'&&(p.pose==='dig'||p.pose==='set')&&p.hitIn<.6&&!p.y,sw=p.swing; // where the ball meets them, in their own directions
  if(p.bumpT>.02||p.mark==null){let q=null;if(sw>0&&srv&&M.toss){const e=Math.max(0,ARC-(.24-sw));q=leap?[over(p.t,-HALF+92)-p.x-p.vx*e,176,p.dir*8]:[p.dir*45,180,p.dir*8]}else if(sw>0&&p.bumpT>.25){const e=Math.max(0,ARC-(.24-sw));q=[ball.x+ball.vx*e-p.x-p.vx*e,ball.y+(ball.vy-.5*G*e)*e-p.y-(p.y>0?(p.vy-.5*PG*e)*e:0),ball.z+ball.vz*e-p.z-p.vz*e]}else if(near1&&p.bumpT>.3){if(p.pose==='set'){const f=fall(HIGH);q=[f.x-p.x-p.vx*Math.min(f.t,.1),HIGH,f.z-p.z-p.vz*Math.min(f.t,.1)]}else if(p.lunge>0){const f=fall(36);q=[f.x-p.x-p.vx*Math.min(f.t,.1),36,f.z-p.z-p.vz*Math.min(f.t,.1)]}else{const b=meet(p);if(b)q=[b.f*p.dir,b.u,b.z]}}else if(live&&p.y>0&&!(sw>0)&&p.pose==='guard'&&Math.abs(ball.x-p.x)<110&&Math.hypot(ball.y-p.y-172,ball.z-p.z)<80)q=[ball.x-p.x,ball.y-p.y,ball.z-p.z]
    if(q)p.mark=[q[0]*c+q[2]*s,q[1],q[2]*c-q[0]*s];else if(p.bumpT>.5)p.mark=null}
  const tiredBy=weary(p);return{id:p,low:lowOf(p),sig:M.phase==='serve'&&!M.toss&&p.side===M.server&&front(p)&&p.seed%1.3<.75,way:wayOf(lk),wet:play?clamp((.9-energy(p))/.62,0,1):0,mf:p.mark?p.mark[0]:null,mu:p.mark?p.mark[1]:null,ms:p.mark?p.mark[2]:0,dt,v,vf:v?(p.vx*c+p.vz*s)/v:1,vs:v?(p.vz*c-p.vx*s)/v:0,vy:p.vy,task:leap||live&&p.task==='fake'?'attack':live?p.task:'',hitIn:leap?leap.T-leap.t:p.hitIn??9,bumpT:p.bumpT,did:p.did,toss:srv&&M.toss&&!(leap&&leap.t>.33)?Math.min(M.toss.t,leap?.3:9):null,joy:joy?M.t-.25:null,star:joy&&p===M.star,near,split:theirs?clock-splitAt:9,rest:M.phase==='serve'&&!moving&&p!==server()&&tiredBy>.5&&!M.toss&&!M.ready,full:p===me||p.seed*7%3<1,follow:M.by===p&&(M.kind==='spike'||M.kind==='serve')&&p.bumpT<.45?1:0,served:M.kind==='serve',aim:p===me&&p.swing>0&&p.shot&&p.bumpT>.3?clamp((p.shot.z-ball.z)/300,-1,1):p.aimed?p.aimed.a:0,shot:p===me&&p.swing>0&&p.shot&&p.bumpT>.3?shotOf(p.shot.d,p.shot.z,p.shot.tip,p.shot.roll):p.aimed?p.aimed.k:'',x:p.x,y:p.y,z:p.z,face:p.face,look:lk,size:FOLK[lk].big?1.06:1,shoes:SHOES[FOLK[lk].num%SHOES.length](r),...wear(r),moving,air:p.y>0,run:p.run,swing:p.swing,ready:p.up,pose:p.lunge>0?'dive':p.pose,t:clock,seed:p.seed,cheer:point&&won&&!p.y,sad:point&&!won&&!p.y,hold:srv&&M.ready&&!p.swing&&!M.toss,carry:srv&&!M.ready&&!M.toss,ball:srv&&(!M.toss||M.toss.t<.16),look2:hd,tilt:Math.atan2(ty-p.y-165,Math.hypot(tx-p.x,tz-p.z)+30)};
}
const SHOES=[()=>'#f1f1f0',()=>'#23272f',()=>'#f1f1f0',()=>'#f0602a',()=>'#2c4f9e',()=>'#1fa79c',()=>'#f1f1f0',()=>'#c9e23f',()=>'#d8344a']; // white ones carry the team's colours
const wear=t=>({team:t.name.toUpperCase(),kit:t.kit,shorts:t.shorts,trim:t.trim,third:t.third,badge:t.key,stripe:t.stripe,veil:t.veil,under:t.under,side:t.side,sleeve:t.sleeve});
const HEROX=-330; // where the team stands on the title screen
const wayOf=l=>FOLK[l].way??(FOLK[l].num*3+FOLK[l].name.length*5+SLOTS.flat().indexOf(l))%7; // how this player celebrates
function drawPeople(dt){
  beginPeople();
  const row=lineup();if(row==='star'){const m=M.mvp,now=performance.now()/1000,q=now%6.4,jump=q<4.2&&!calm.matches;drawPerson({x:m.side?330:-330,y:0,z:0,face:m.side?Math.PI:0,look:m.look,size:sizeOf(m.look),...wear(m.look==='ivy'?LIB:m.look==='c'?LIBF:m.side?FOE:KIT),id:'mvp',dt,t:now,seed:1,way:wayOf(m.look),calm:jump?0:1,wave:!jump&&!calm.matches&&q>4.8?1:0,joy:jump?q:null,star:jump,cheer:true,wet:.6})}
  else if(row==='one')Card.draw(dt);
  else if(row==='story')Story.draw(dt);
  else if(row==='own'){Object.entries(POSITIONS).forEach(([k,q],i)=>{const on=k===cfg.role,n=[1,3,4,0,2][i]-2;const l=k==='L',z=-n*(W<H?52:58),x=on?-300:-345;drawPerson({x,y:0,z,face:on?0:z*.004,look:q.look,size:FOLK[q.look].big?1.06:1,...wear(l?LIB:KIT),id:'pick'+k,dt,t:clock,seed:i,calm:on?4:[5,3,2,3,5][i]});if(on)ballMesh.position.set(x+4,FOLK[q.look].big?86:82,z+27)})}
  else if(row==='hero'){[['kai',-150,-26,3],['leo',-94,-6,5],['zoe',-20,26,4],['maya',54,0,3],['b',116,10,1],['ivy',172,-22,5]].forEach(([l,x,z,c],i)=>drawPerson({show:!calm.matches&&Math.floor(clock/2.6)%7===i,x:HEROX+x*(W<H?.84:1),y:0,z,face:Math.PI/2-x*.0012,look:l,size:sizeOf(l),...wear(l==='ivy'&&!KIT.state&&KIT.key!=='my'?LIB:KIT),id:'hero'+l,dt,t:clock,seed:i*1.3,calm:l==='zoe'?4:FOLK[l].stance||c,wave:l==='b'&&!calm.matches&&clock%7<1.6?1:0}));ballMesh.position.set(HEROX-20*(W<H?.84:1)-27,82*sizeOf('zoe'),30)}
  else if(row&&row!=='huddle'){['d','h','f','g','e','i'].forEach((l,i)=>drawPerson({x:345+(i&1)*42,y:0,z:(i-2.5)*(W<H?42:52),face:Math.PI,look:l,size:FOLK[l].big?1.06:1,...wear(FOE),id:'intro'+i,dt,t:clock,seed:i,calm:[3,2,5,3,1,5][i]}))}
  else{const men=[];for(const t of T)for(const p of t.men){if(M.mode==='target'&&t.side&&M.drill!=='block')continue;const o=person(p,dt);men.push(o);if(p===me&&cfg.view===1&&!row){const e=1/(1+p.y*.012);put('shade',_m.makeScale(66*e+14,1,54*e+12).setPosition(p.x,.9,p.z));continue}drawPerson(o)}if(screen==='play')Replay.record(men)}
  if(!row||row==='huddle')sidelines(dt);
  endPeople();
}
function armPose(){
  const p=me,w={L:'idle',R:'idle'},v=Math.hypot(p.vx,p.vz),both=k=>({L:k,R:k});
  if(M.phase==='serve'&&M.toss?.jump&&p===server()&&M.toss.t>.33)return p.y>0?{L:'point',R:p.swing>.05?'swing':'wind'}:both('run');
  if(M.phase==='serve')return p===server()?(M.charging||M.toss?{L:'toss',R:p.swing>.05?'swing':'wind'}:{L:'toss',R:'idle'}):both('idle');
  if(p.swing>.02&&p.y||p.swing>.1)return{L:'idle',R:p.swing>.24-ARC-.03?'swing':'after'};
  if(p.y>0)return p.task==='attack'?{L:'point',R:'wind'}:p.bumpT<.4&&M.kind!=='block'?{L:'idle',R:'after'}:both('block');
  if(p.lunge>0)return both('dig');if(p.bumpT<.42&&/^(dig|set)$/.test(p.did))return both(p.did);if(p.bumpT<.35&&p.did==='serve')return{L:'idle',R:'after'};
  if(p.task==='dig'&&p.hitIn<.5||p.pose==='dig'&&p.hitIn<.4)return both('dig');if(p.task==='set'&&p.hitIn<.7)return both('set');
  if(p.task==='attack'&&p.hitIn<apexT+.18)return{L:'idle',R:'after'};return v>120?both('run'):w;
}
/* The same arms the others see, moved into your own view: the platform under the ball, and the hand that hits it */
const passAt={B:null};
function trueArms(w,dt){
  const p=me,out={},half=armCam.fov*Math.PI/360,r=Math.tan(half)/Math.tan(camera.fov*Math.PI/360),way=p.bumpT<.45&&!p.y?yaw:p.face,c=Math.cos(way),s=Math.sin(way),S=1.16;
  const see=(f,u,z)=>{const v=V(p.x+f*c-z*s,p.y+u,p.z+f*s+z*c).applyMatrix4(camera.matrixWorldInverse);return v.set(v.x*r*S,v.y*r*S,v.z*S)};camera.updateMatrixWorld();
  if(w.L==='dig'&&w.R==='dig'&&!p.y){
    const want=p.mark||[57,80,0],g=!passAt.B||p.bumpT<.45?1:1-Math.exp(-dt*20);passAt.B=passAt.B?passAt.B.map((q,i)=>lerp(q,want[i],g)):want.slice();const k=p.bumpT<.45?ease(p.bumpT/.13)*(1-ease((p.bumpT-.2)/.3)):0,q=platform(passAt.B,k);
    const on=p.bumpT<.45?1-ease((p.bumpT-.16)/.29):p.hitIn<.28?ease(1-p.hitIn/.28):0,pts=[-1,1].map(e=>{const i=e<0?14:17,sh=[q[3]+4,q[4]-3,q[5]+e*12.5],far=(v,j)=>v+(q[i+j]-sh[j])*.1,wr=[far(q[i],0),far(q[i+1],1),q[i+2]],el=sh.map((v,j)=>lerp(v,wr[j],.5));el[2]+=e*3.5;return[sh,el,wr].map(v=>see(...v))});
    const mid=pts[0][2].clone().add(pts[1][2]).multiplyScalar(.5),at=Math.atan2(mid.y,-mid.z),spot=p.mark?see(...p.mark):mid,low=Math.max(0,-half*.72-at),up=Math.max(low,lerp(low,clamp(Math.atan2(spot.y,-spot.z)-at+.03,0,.5),on)),turn=V(1,0,0); // while you look up at the ball, the hands stay at the bottom of the picture
    pts.forEach((t,i)=>{for(const v of t)v.applyAxisAngle(turn,up);const el=Math.atan2(t[1].y,-t[1].z),off=-half*1.12;if(el>off)t[1].applyAxisAngle(turn,off-el);const d=t[2].clone().sub(t[1]).normalize(),n=see(q[14]+2,q[15]+20,0).sub(see(q[14]+2,q[15],0)).applyAxisAngle(turn,up).normalize(),o=out[i?'R':'L']=[t[1],t[2],d,n];o.speed=p.bumpT<.12||p.hitIn<.12?60:22});return out}
  passAt.B=null;
  if(w.L==='set'&&w.R==='set'&&!p.y&&p.mark&&(p.hitIn<.3||p.bumpT<.3)){ // both hands cup the ball where it really comes down, then push through it
    const b=see(...p.mark),l=b.length();b.multiplyScalar(clamp(l,44,58)/l);const k=p.bumpT<.3?ease(p.bumpT/.14):0,top=Math.tan(half*.6)*-b.z;b.y=Math.min(b.y,top);
    for(const [n,e] of [['L',-1],['R',1]]){out[n]=[V(b.x+e*(25-k*6),b.y-38+k*10,b.z+15),V(b.x+e*(13.5-k*4),b.y-11+k*9,b.z+5-k*6),V(-e*.3,.92,-.2),V(-e*.62,.25,-.74)];const el=out[n][0];el.y=Math.min(el.y,Math.tan(half*1.16)*el.z-2);out[n].speed=p.hitIn<.12||p.bumpT<.15?45:16}}
  if(w.R==='swing'&&p.mark&&p.swing>0){ // the hand goes through the ball you see
    const b=see(...p.mark),l=b.length();b.multiplyScalar(clamp(l,40,52)/l);const top=Math.tan(half*.86)*-b.z;b.y=Math.min(b.y,top);
    const wr=V(b.x+3.5,b.y-7.5,b.z+6);out.R=[V(wr.x+10,wr.y-33,wr.z+9),wr,V(-.12,.9,-.42),V(-.05,-.42,-.9)];out.R.speed=p.swing<.2?60:30}
  else if(w.R==='after')out.R=Object.assign([],{speed:30});
  return out;
}
/* Until it is thrown, the ball lies in the server's hand, wherever that hand is */
function inHand(){
  if(M.phase!=='serve'||M.toss&&M.toss.from||lineup())return;const p=server();if(p===me&&cfg.view===1){p.palm=null;return}
  const q=humanOf(looks(p)).palm;if(!q)return;p.palm=q;ball.x=p.x+q[0];ball.y=p.y+q[1];ball.z=p.z+q[2];ballMesh.position.set(ball.x,ball.y,ball.z);ballShade.position.x=ball.x;ballShade.position.z=ball.z;
}
const turnBall=()=>{const w=Math.hypot(ball.wx,ball.wy,ball.wz);if(w>.05)ballMesh.rotateOnWorldAxis(_d.set(ball.wx/w,ball.wy/w,ball.wz/w),w*DT)};
function marks(){
  const row=lineup();ballMesh.visible=!row||row==='own'||row==='hero';goalMark.visible=goalBeam.visible=M.mode==='target'&&!row&&goal.r>0;if(goalMark.visible){goalMark.position.x=goalBeam.position.x=goal.x;goalMark.position.z=goalBeam.position.z=goal.z;goalMark.scale.set(goal.r,goal.r,goal.r);goalBeam.scale.set(goal.r,1,goal.r)}ballMesh.position.set(ball.x,ball.y,ball.z);
  ballShade.visible=!row;ballShade.position.x=ball.x;ballShade.position.z=ball.z;const s=clamp(1-ball.y/900,.45,1);ballShade.scale.set(s,s,s);
  const live=me&&M.phase==='rally'&&screen==='play';landing.visible=aimMark.visible=aimHead.visible=spotMark.visible=headMark.visible=false;printMark.visible=M.phase==='point'&&!!M.doubt;if(printMark.visible){printMark.position.x=M.doubt.x;printMark.position.z=M.doubt.z}
  if(live&&path.length){const f=fall(R);landing.visible=true;landing.position.x=f.x;landing.position.z=f.z;const q=.7+Math.min(1.6,f.t)*.7;landing.scale.set(q,q,q)}
  if(live&&!cfg.auto&&me.t.ours&&me.t.as===me&&me.y===0){spotMark.visible=true;spotMark.position.x=me.go.x;spotMark.position.z=me.go.z}
  Two.marks();if(me&&!split()&&cfg.view===2&&screen==='play'&&M.phase!=='point'){const s=camera.position.distanceTo(headMark.position.set(me.x,me.y+215,me.z))*Math.tan(camera.fov*Math.PI/360)*Math.max(.05,42/H);headMark.scale.set(s,s,1);headMark.visible=true} // the arrow over your player
  if(me&&!split()&&cfg.view!==1&&screen==='play'&&!spotMark.visible){spotMark.visible=true;spotMark.position.x=me.x;spotMark.position.z=me.z} // so you can find yourself
  if(live&&!split()&&me.task==='attack'&&(me.y>0||me.hitIn<1.3)){const a=aimShot(tipping());aimMark.visible=true;aimMark.position.x=a.d;aimMark.position.z=a.z;if(cfg.view!==2){const s=camera.position.distanceTo(aimHead.position.set(a.d,70,a.z))*Math.tan(camera.fov*Math.PI/360)*Math.max(.075,58/H);aimHead.scale.set(s,s,1);aimHead.visible=true}}
  if(me&&M.phase==='serve'&&hand(server())&&M.ready){aimMark.visible=true;{const q=M.charging?M.charge:.6;aimMark.position.x=over(server().t,M.jump?160+560*q:130+548*q)}aimMark.position.z=M.aimZ}
  trail.unshift([ball.x,ball.y,ball.z]);trail.length=Math.min(trail.length,14);trailPts.visible=ball.hot>0&&ballShade.visible;showSpin(ball.wx,ball.wy,ball.wz,ballMesh.visible&&M.phase!=='serve',(!!M.super||!!M.attack?.combo)&&ball.hot);
  {const c=me&&M.phase==='rally'&&screen==='play'&&(T[0].asked||M.combo&&!M.combo.side&&M.combo);pairMarks.forEach((m,i)=>{m.visible=!!c;if(c){const p=c.men[i],k=1+.14*Math.sin(clock*11);m.position.x=p.x;m.position.z=p.z;m.scale.set(k,k,k)}})} // rings under the two who are playing the combo
}
const sweet=()=>(M.jump?[.52,.84]:[.48,.88]).map(v=>.7+(v-.7)/(1-.25*gift('serve'))); // the yellow part of the serve bar
const vis=(id,on)=>{const s=$(id).style,v=on?'visible':'hidden';if(s.visibility!==v)s.visibility=v};
let cueWas='',youWas='';
function stick0(id){const th=ctl.down&&!ctl.key;vis(id,th);if(th){const [r,u]=vec();$(id).style.transform=`translate(${ctl.x0}px,${ctl.y0}px)`;$(id).firstElementChild.style.transform=`translate(${r*50}px,${-u*50}px)`}}
function overlay(dt){
  if(screen!=='play'||!me)return;noteT-=dt;if(noteT<0&&$('note').textContent)$('note').textContent='';if((hintT-=dt)<0&&$('timing').className)$('timing').className='';lessonTick();
  let p=me;const live=M.phase==='rally',serveMine=M.phase==='serve'&&server()===p;let text='',now=false,tt=9;
  if(serveMine&&M.toss)text='';else if(serveMine&&M.ready)text=M.charging?(touchy||!ctl.key?'Drag to aim, let go in the yellow':'Arrows aim, release in the yellow'):(touchy?'Hold to serve':'Hold Space or the mouse to serve');
  else if(live){const key=!touchy&&!ctl.down;
    if(p.task==='attack'){if(p.y>0){tt=clamp((ball.y-p.y-205)/Math.max(120,p.vy-ball.vy),0,.4);if(ctl.hit<=0){const a=aimShot(tipping()),[r,u]=aimNow();text=Math.hypot(r,u)>.2?{hard:'Hard spike',line:'Line shot',cross:Math.abs(me.z)<=90?'Sharp angle':'Cross-court',roll:'Roll shot over the block',tip:'Tip'}[shotOf(a.d,a.z,a.tip,a.roll)]:touchy?'Tap to spike, or drag to aim':'Space to spike, arrows to aim';now=true}}else{tt=p.hitIn-apexT-.02;now=tt<.13&&tt>-.12;text=ctl.wait?'Ready to jump':now?(key?'Jump!':'Let go to jump!'):tt>0?(key?'Hold an arrow to aim, then jump':'Drag to aim, let go to jump'):''}}
    else if(p.task==='dig'){tt=p.hitIn;now=tt<.17;text=now?(touchy?'Now! Tap or let go':'Now!'):cfg.auto?'Get ready to pass':'Run to the ring'}
    else if(p.task==='fake'&&!p.y&&!M.combo?.sold){tt=fall(300).t-.3;now=ball.y>225;text=now?(key?'Jump! Fool the block':'Tap! Jump to fool the block'):'Get ready to jump'}
    else if(p.task==='set'){tt=p.hitIn;now=tt<.35;text=p.t.want?`Setting to ${called(p.t.want)}, ${FOLK[looks(p.t.want)].num}`:front(p)?(key?'Arrow and Space to set, E to tip it over':'Flick to set, tap to tip it over'):key?'Arrow and Space to set':'Flick to a teammate'}
    else if(p.task==='block'&&p.hitIn<1.5&&!p.y){const at=T[1].as||T[1].hitter;now=!!at&&at.y>12;tt=p.hitIn;text=now?(key?'Jump!':'Let go to block!'):key?'Line up, Space to block':'Hold and line up your block'}}
  const both=split()&&Two.overlay(dt);if(both){p=both.p;now=both.now;tt=both.tt;text=''}
  if(M.left>0&&M.phase==='serve'&&hand(server())&&!M.toss){text=`Serve now! ${M.left}`;now=true}
  {const on=canAsk(0)&&!split(),b=$('bask');if(on&&$('timing').className)$('timing').className='';if(b.hidden===on){b.hidden=!on;if(on)b.lastElementChild.textContent=`${T[0].checks} left${touchy?'':', press R'}`}if(on)b.style.setProperty('--left',clamp((PAUSE+M.hold-.3-M.t)/(PAUSE+M.hold-.75),0,1))}
  document.body.classList.toggle('coachcut',coachCam());{const l=looks(me);if(l!==youWas){if(youWas&&M.mode==='play'&&!split()&&M.phase==='serve'){call(`You play ${FOLK[l].name}`,0,l===liberoOf(0)?'The libero is back on court':cfg.role==='L'?'The libero may not serve, and comes back when this serve ends':'Back at the net');snapCam()}youWas=l}}
  if(text+now!==cueWas){cueWas=text+now;$('cue').textContent=text;$('cue').className=now?'now':''}
  duoButton();soulBar();if(((cardT-=dt)<0||$('umpire').className==='rule'&&(M.phase==='serve'||M.phase==='rally'))&&!$('umpire').hidden)$('umpire').hidden=true;{const c=tense()&&M.phase!=='point'?'tense':'';if($('hud').className!==c)$('hud').className=c}{const c=canBench()&&!M.charging&&(M.phase!=='point'||M.t>1.4)?'lit':'';if($('plays').className!==c)$('plays').className=c}
  $('map').style.opacity=M.phase==='serve'||M.phase==='point'?1:0;vis('meter',!split()&&serveMine&&M.ready&&!M.toss);vis('srv',!split()&&serveMine&&!M.charging&&!M.toss);if(serveMine){const t=M.jump?'Jump serve':'Float serve';if($('srvname').dataset.v!==t){$('srvname').dataset.v=t;$('srvname').textContent=t}const [a,b]=sweet(),g=`${a*100|0}% ${b*100|0}%`;if($('meter').dataset.g!==g){const m=$('meter');m.dataset.g=g;m.style.setProperty('--a',a*100+'%');m.style.setProperty('--z',b*100+'%')}}if(serveMine)$('meter').firstElementChild.style.left=M.charge*100+'%';
  // ring round the ball, or an arrow at the edge when it is out of sight
  const v=look.set(ball.x,ball.y,ball.z).project(camera),behind=v.z>1,x=(v.x*.5+.5)*W,y=(.5-v.y*.5)*H,off=behind||x<8||x>W-8||y<8||y>H-8;
  const ring=live&&!off&&tt<1.1&&(p.t.as===p||p.task==='block'&&p.hitIn<1.5);vis('ring',ring);
  if(ring){$('ring').style.transform=`translate(${x}px,${y}px)`;$('shrink').setAttribute('r',22+Math.max(0,tt)*70);$('ring').classList.toggle('now',now)}
  vis('arrow',live&&off);if(live&&off){let dx=v.x*W,dy=-v.y*H;if(behind){dx=-dx;dy=-dy}const l=Math.max(Math.abs(dx)/(W/2-40),Math.abs(dy)/(H/2-150))||1;$('arrow').style.transform=`translate(${W/2+dx/l}px,${H/2+dy/l}px) rotate(${Math.atan2(dy,dx)}rad)`}
  stick0('thumb');if(split())Two.turn(()=>stick0('thumb2'));else vis('thumb2',false)
}

/* Speed lines and the white flash of a hard hit, drawn over the picture */
const fx=$('fx'),fc=fx.getContext('2d');let fxOn=false;
function speedLines(dt){
  rush=Math.max(0,rush-dt*1.5);flash=Math.max(0,flash-dt*9);flash=Math.min(flash,.22);rush=Math.min(rush,.7);const k=calm.matches||screen!=='play'?0:rush;
  if(k<=.02&&(flash<=0||calm.matches)){if(fxOn){fc.clearRect(0,0,fx.width,fx.height);fxOn=false}return}
  if((lineT-=dt)>0&&flash<=0)return;lineT=.06;fxOn=true;if(fx.width!==W||fx.height!==H){fx.width=W;fx.height=H}fc.clearRect(0,0,W,H);
  const v=look.set(ball.x,ball.y,ball.z).project(camera),cx=clamp((v.x*.5+.5)*W,W*.25,W*.75),cy=clamp((.5-v.y*.5)*H,H*.25,H*.6),far=Math.hypot(W,H);
  if(flash>0&&!calm.matches){fc.fillStyle=`rgba(255,253,245,${flash*.5})`;fc.fillRect(0,0,W,H)}
  for(let i=0;i<46*k+10;i++){const a=rnd(0,TAU),r=Math.min(W,H)*rnd(.5,.78)*(1.25-k*.35),w=rnd(.004,.02);fc.fillStyle=i%4?`rgba(255,253,245,${.35+k*.4})`:`rgba(26,20,32,${.3+k*.35})`;fc.beginPath();fc.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);fc.lineTo(cx+Math.cos(a-w)*far,cy+Math.sin(a-w)*far);fc.lineTo(cx+Math.cos(a+w)*far,cy+Math.sin(a+w)*far);fc.fill()}
}

/* Spirit: a thin bar under each side of the scoreboard, and the button when yours is full */
let duoWas='';
function duoButton(){const t=T[0],c=Combo.offer(),on=t?.asked,k=c?c.name:on?'on':'';if(k===duoWas)return;duoWas=k;const n=$('duo');n.hidden=!k;n.className=on?'on':'';if(c){n.children[0].textContent=Lang.name('Combo!');n.children[1].textContent=Combo.names(c).join(' + ');n.children[2].textContent=touchy?'Tap now':'Press C now'}else if(on){n.children[2].textContent='Coming next'}}
let soulWas='';
function soulBar(){
  const on=Soul.on(),a=on?Math.round(T[0].soul||0):-1,b=on?Math.round(T[1].soul||0):-1,can=on&&!!me&&Soul.can(T[0]),back=on&&!!T[0]?.back,key=a+','+b+','+!!T[0]?.armed+can+back+','+KIT.key+(a>99&&me?moveFor(me,Soul.next())+Soul.next():'');if(key===soulWas)return;soulWas=key;
  for(const [i,v] of [a,b].entries()){const e=$('e'+i);e.hidden=v<0;e.className=v>=100?'full':'';e.firstElementChild.style.width=Math.max(0,v)+'%'}
  const n=$('soul');n.hidden=a<100&&!can&&!back;n.className=back?'back on':can?'back':T[0]?.armed?'armed':'';if(can||back){n.firstElementChild.textContent=Lang.name('Counter!');n.lastElementChild.textContent=back?'Coming next':touchy?'Tap now':'Press F now';return}if(a<100||!me)return;const kind=Soul.next();n.firstElementChild.textContent=moveFor(me,kind)[0];n.lastElementChild.textContent=T[0]?.armed?'Coming next':`Special ${kind}${touchy?'':': F'}`
}

/* ---------- The loop ---------- */
let then=0,acc=0,pace=1;
function tempo(){ // time stretches when it is your moment
  if(!me||M.phase!=='rally')return 1;if(M.duo){if(T.some(t=>Soul.can(t)))return .5;const air=[me,me2].some(p=>p&&p.task==='attack'&&p.y>0);return cfg.slow?air?.5:.8:.92}if(Soul.can(T[0]))return cfg.slow?.3:.5;if(Combo.offer())return cfg.slow?.36:.6;if(!cfg.slow)return .92;const p=me;
  if(p.task==='attack'){if(p.y>0)return ctl.hit>0?.8:.26;const t=p.hitIn-apexT;return t<.3&&t>-.15?.42:.9}
  if(p.task==='dig'&&p.hitIn<.42)return .45;if(p.task==='set'&&p.hitIn<.6)return .42;
  if(p.task==='block'){const a=T[1].as||T[1].hitter;if(a&&a.y>5&&T[1].n===2)return .38}return .9;
}
let punch=0; // a clean hit holds the picture for a blink, so you feel it
function frame(now){
  requestAnimationFrame(frame);watchSpeed(now-then);const real=clamp((now-then)/1000||.016,.001,.05);then=now; // never backwards: a late picture would fold everyone up
 
  Voice.tick();Music.tick(real);if(Parade.on&&!M.paused&&screen==='play'){Parade.frame(real);hearCrowd(real);return}if(Best.on&&!M.paused&&screen==='play'){Best.frame(real);hearCrowd(real);return}if(Replay.due())Replay.play();if(Replay.on&&!M.paused&&screen==='play'){replayFrame(real);hearCrowd(real);return}
  let dt=0;if(M.net===2){if(!M.paused&&screen!=='end')dt=Net.follow(real)}else if(!M.paused&&screen!=='end'&&!(M.net&&Net.wait)){pace+=(tempo()-pace)*(1-Math.exp(-real*14));dt=Cut.held()?0:real*pace*(punch>0?.1:1);punch-=real;acc+=dt;while(acc>=DT&&!Cut.held()){drive();if(M.duo)Two.turn(drive);step(DT);acc-=DT;turnBall()}if(Cut.held())acc=0}
  if(screen==='play'&&M.mode==='play'){const a=M.secs|0;M.secs=(M.secs||0)+Math.min(real,.1);if((M.secs|0)!==a||!$('clock').textContent)$('clock').textContent=`${M.secs/60|0}:${String((M.secs|0)%60).padStart(2,'0')}`}else if(M.mode!=='play'&&$('clock').textContent)$('clock').textContent='';
  shake=Math.max(0,shake-real*2.2);marks();aimCamera(real);eyeAt.value.copy(camera.position);Cut.draw(M.paused?0:real);drawFlight(dt||.0001,camera.position);speedLines(real);drawPeople(screen==='end'?real:dt||.0001);inHand();if(party&&!calm.matches&&Math.random()<real*20)burst({x:eye.x+Math.cos(yaw)*rnd(120,340)+rnd(-160,160),y:eye.y+rnd(120,220),z:eye.z+Math.sin(yaw)*200+rnd(-200,200)},[KIT.tint,KIT.trim,'#ffe35c','#fffdf5'][Math.random()*4|0],12,190,5.5);drawBits(screen==='end'?real:dt);cheerCrowd(clock,M.cheer>0&&!calm.matches);
  drawNet(dt);warm();Kept.put();floorPictures();renderer.clear();renderer.render(scene,camera);
  if(me&&cfg.view===1&&(screen==='play'||screen==='paused'||screen==='bench')&&!lineup()){const pose=armPose();drawArms(pose,dt,18,calm.matches?0:Math.sin(me.run*1.15)*Math.min(1,Math.hypot(me.vx,me.vz)/300)*2.2+Math.sin(clock*2)*.3,W/H,trueArms(pose,dt));armSkin(FOLK[looks(me)].skin,FOLK[looks(me)].gear?.arm||(FOLK[looks(me)].style==='tudung'?underOf(me.side?FOE:KIT):''));renderer.clearDepth();renderer.render(armScene,armCam);if(pose.L==='dig'&&pose.R==='dig'&&!me.y&&M.phase==='rally'&&ball.y>me.y+(me.lunge>0?8:me.mark?me.mark[1]-16:60)&&Math.hypot(ball.x-me.x,ball.z-me.z)<220)ballInFront()}
  cameraGlow();if(M.net)Net.frame(real);
  overlay(real);hearCrowd(real);hearFeet(real);
}
function replayFrame(real){ // the match stands still while the tape runs
  const dt=Replay.advance(real);if(!Replay.on){aimCamera(real);return}
  Replay.camera(real);eyeAt.value.copy(camera.position);drawFlight(dt||1e-4,camera.position);beginPeople();Replay.people(dt);sidelines(dt);endPeople();drawBits(dt);cheerCrowd(clock+Replay.age,!calm.matches);
  drawNet(dt);floorPictures();renderer.clear();renderer.render(scene,camera);cameraGlow();
}
function boot(old){
  try{if(cfg.lighter!==1){cfg.lighter=1;cfg.tier=0}if(cfg.gfx==='auto')tier=Math.max(cfg.tier,least());ratio=best();initWorld($('view'));setTier(tier)}catch(e){$('load').textContent='This browser could not start 3D graphics, which the game needs. Try another browser or turn on hardware acceleration.';console.error(e);return}
  $('load').hidden=true;addEventListener('resize',fit);fit();renderer.domElement.addEventListener('webglcontextlost',()=>{if(screen==='play')show('paused')});renderer.domElement.addEventListener('webglcontextrestored',repaint);
  if(old&&old.score){start(old);show('paused')}else show('title');requestAnimationFrame(frame);
}
const matchNow=()=>M.mode==='play'&&!M.done&&T.length?{bench:T.map(t=>({soul:t.soul||0,book:t.book,fit:t.fit,outs:t.outs,subs:t.subs,on:t.men.map(p=>p.sub)})),score:M.score,server:M.server,mine:M.mine,best:M.best,rot:T.map(t=>t.rot),game:cfg.game,foe:FOE.key,len:M.len,lives:M.lives}:{};
const hot=window.claude?.hot;hot?.snapshot?.(matchNow);
/* If the phone closes the page in the middle of a match, the match is there again when the page comes back. Leaving on purpose forgets it */
const Kept={at:'',put(){if(M.net||M.mode!=='play'||M.phase!=='serve'||M.done)return;const at=M.score+'/'+M.server;if(at===this.at)return;this.at=at;try{localStorage.courtMatch=JSON.stringify({...matchNow(),kept:Date.now()})}catch(e){}},
  drop(){if(this.at==null)return;this.at=null;try{localStorage.removeItem('courtMatch')}catch(e){}},
  get(){try{const o=JSON.parse(localStorage.courtMatch||'null');localStorage.removeItem('courtMatch');return o&&o.score&&Date.now()-o.kept<12e5?o:null}catch(e){return null}}};
addEventListener('pagehide',()=>Kept.drop());
/* Keep the screen on during a match, where the browser allows it */
const Awake={lock:null,on(){if(this.lock||!navigator.wakeLock||document.hidden)return;this.lock=1;navigator.wakeLock.request('screen').then(l=>{this.lock=l;l.addEventListener('release',()=>this.lock=null)}).catch(()=>{})},off(){if(this.lock&&this.lock.release)this.lock.release().catch(()=>{});if(this.lock!==1)this.lock=null}};
/* The phone took the 3D away and gave it back: paint again what was not kept */
function repaint(){for(const l in faces){for(const m in faces[l])faces[l][m].dispose();delete faces[l]}for(const l in shirtPics){shirtPics[l].t.dispose();delete shirtPics[l]}for(const k in HU.who)HU.who[k].kit='';renderer.shadowMap.needsUpdate=true;snapCam()}
const letters='ABC0123456789'+[...new Set(Object.values(POOL).map(p=>p[0]).join('')+Object.values(cfg.squads).flatMap(q=>Object.values(q).map(p=>p.name||'')).join(''))].map(c=>c+c.toUpperCase()).join('');
document.fonts?.load('40px Knewave').catch(()=>{}); // for the names of the special moves
const ready=d=>Promise.race([document.fonts?Promise.all([document.fonts.load('700 40px "Barlow Condensed"',letters)]):0,new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>boot(d));
const back=d=>ready(d?.score?d:Kept.get()||d);if(hot?.ready)hot.ready(back);else back(hot?.data);
