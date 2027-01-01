'use strict';
/* Everything around the rallies: line-ups before the match, the umpire's signals, coaches and reserves, the bench screen and the statistics afterwards. */

/* ---------- The umpire ---------- */
let verdict=null,subAt=-9; // verdict: the last call, {side, fault}
function signal(){ // what the umpire's arms are saying right now: [sign, side]
  if(M.mode!=='play'||Replay.on||Parade.on)return null;
  if(M.phase==='timeout')return M.t<4?['time',0]:null;
  if(M.phase==='point'&&verdict){if(M.t<.15)return null;if(M.t<1.05)return['point',verdict.side];if(M.done&&M.t>2)return['end',0];return M.t<2.3?[verdict.fault,verdict.side]:null}
  if(M.phase==='serve'){if(clock-subAt<1.5)return['sub',0];if(M.ready&&!M.toss&&M.t<1.6)return['go',M.server]}return null;
}
const PICTO={ // arms of the little umpire on the card, drawn from the front
  point:s=>s?'M30 25H56':'M30 25H4',in:()=>'M30 25L14 46M30 25L44 40',out:()=>'M30 25L17 30V8M30 25L43 30V8',touch:()=>'M30 25L42 32V12M30 25L16 24L30 10H46',time:()=>'M30 25L42 32V14M30 25L20 20L32 12H52',sub:()=>'M30 25L16 34H36M30 25L44 30H24',end:()=>'M30 25L16 36L38 26M30 25L44 36L22 26'};
let cardT=0;
function card(sign,side,title,text='',secs=2.2){
  cardT=secs;$('umpire').innerHTML=`<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="12" r="6"/><path d="M30 20V42L23 58M30 42L37 58"/><path class="arms" d="${PICTO[sign](side)}"/></svg><b></b><span></span>`;const e=$('umpire');e.children[1].textContent=title;e.children[2].textContent=text;e.className='';e.hidden=false;
}
function rule(d){ // after every point: what the umpire saw
  const fault=d.what==='out'?'out':d.out||d.what==='tool'?'touch':'in';verdict={side:d.side,fault};const t=d.side?FOE:KIT;
  card(fault,d.side,{in:'Ball in',out:'Ball out',touch:'Touched, then out'}[fault],M.lives!=null&&d.side?'You lose a life':M.done?`${t.name} win`:`Point ${t.name}`,2.4);$('umpire').className='rule';
}

/* ---------- Coaches, reserves and players walking off ---------- */
const coachAt=[{},{}], sizeOf=l=>FOLK[l].big>1.06?1.06:1;
function walk(w,x,z,speed,dt){ // one step toward a place, for anyone who is not in the match
  if(w.x==null||Math.hypot(w.x-x,w.z-z)>520){w.x=x;w.z=z}const dx=x-w.x,dz=z-w.z,l=Math.hypot(dx,dz),v=Math.min(speed,l*4);w.v=v;if(l>1){w.x+=dx/l*v*dt;w.z+=dz/l*v*dt}w.to=v>40?Math.atan2(dz,dx):null;return w;
}
const turnTo=(w,a,dt)=>{w.face??=a;w.face+=(((a-w.face+Math.PI)%TAU+TAU)%TAU-Math.PI)*(1-Math.exp(-dt*7));return w.face};
const shown=(x,y,z)=>{_a.set(x,y,z).project(camera);return _a.z<1&&Math.abs(_a.x)<1.2&&Math.abs(_a.y)<1.3};
function sidelines(dt){
  const s=signal();drawPerson({x:0,y:131.5,z:-(ZH+96),face:Math.PI/2,look:'ref',size:1,kit:'#fffdf5',shorts:'#20303a',trim:'#20303a',t:clock,dt,seed:3,calm:1,long:true,shoes:'#1b1e24',sign:s?s[0]:'',side:s?s[1]:0,u:clamp(M.t-.1,0,1.4)});
  if(Parade.on||!T.length||cfg.view===2&&screen==='play'&&M.phase!=='timeout')return;camera.updateMatrixWorld();
  for(const t of T){const e=t.side?1:-1,f=t.side?FOE:KIT,c=coachAt[t.side],out=M.phase==='timeout',w=walk(c,e*(out?400:clamp(300+ball.x*e*.12,250,390)),out?436:548,120,dt);
    const face=turnTo(c,w.to??(out?-Math.PI/2+Math.sin(clock*.7)*.9:Math.atan2(ball.z-w.z,ball.x-w.x)),dt);if(shown(w.x,90,w.z))drawPerson({x:w.x,y:0,z:w.z,face,look:t.side?'boss2':'boss',size:1.02,kit:'#242a35',shorts:'#1b2029',trim:f.kit,team:' ',long:true,shoes:'#f1f1f0',id:'coach'+t.side,t:clock,dt,seed:5+t.side,calm:w.to!=null?0:[3,5][t.side],sign:out&&w.to==null?'talk':'',moving:w.to!=null,v:w.v,vf:1,vs:0});
    if(cfg.light)continue;const busy=new Set(t.men.map(looks));for(const l of M.leave||[])busy.add(l.look);
    members(t.side).filter(l=>!busy.has(l)).forEach((l,i)=>{const x=e*(260+i*46),z=618;if(i>5||!shown(x,60,z))return;drawPerson({x,y:0,z,face:-Math.PI/2+clamp((ball.x-x)*.0012,-.5,.5),look:l,size:sizeOf(l),...wear(l==='ivy'?LIB:l==='c'?LIBF:f),id:'seat'+l,t:clock,dt,seed:i*1.7+t.side,sit:1,glad:M.phase==='point'&&M.won===t.side&&M.t>.2&&M.mode==='play',look2:clamp(-(ball.x-x)*.0006,-.8,.8)})})}
  M.leave=(M.leave||[]).filter(l=>{const e=l.side?1:-1;walk(l,e*330,572,230,dt);l.t+=dt;const f=l.side?FOE:KIT;if(l.v<12||l.t>6)return false;drawPerson({x:l.x,y:0,z:l.z,face:turnTo(l,l.to??Math.PI/2,dt),look:l.look,size:sizeOf(l.look),...wear(f),id:'off'+l.look,t:clock,dt,seed:2,moving:l.to!=null,v:l.v,vf:1,vs:0,wet:clamp((.85-(T[l.side].fit[l.look]??1))/.6,0,1)});return true});
}

/* ---------- Line-ups: the camera walks along both teams ---------- */
const Parade={on:false,t:0,side:1,LEN:5.4,
  play(){if(!T.length)return;this.on=true;this.t=0;this.side=1;this.who=-1;this.began=performance.now();Replay.info={won:1};for(const s of [0,1])members(s).forEach((l,i)=>shirtPic(l,wear(i===6?(s?LIBF:LIB):s?FOE:KIT)));$('parade').hidden=false;$('hud').hidden=true;this.title();snd.cheer(.7)},
  title(){Voice.lineup(this.side);const t=this.side?FOE:KIT;this.who=-1;$('pteam').innerHTML=flag(t.key)+t.name},
  stop(){if(!this.on)return;this.on=false;$('parade').hidden=true;$('hud').hidden=screen!=='play';camera.clearViewOffset();lens(false);snap=true;M.t=0;cueWas=''},
  skip(){if(this.on&&performance.now()-this.began>300){Replay.info={won:0};Replay.wipe();this.stop()}},
  frame(real){
    this.t+=real;if(this.t>this.LEN){if(this.side){this.side=0;this.t=0;this.title();Replay.info={won:0};Replay.wipe();snd.cheer(1)}else{Replay.wipe();this.stop();return}}
    const s=this.side,e=s?1:-1,row=SLOTS[s].slice(0,7),gap=66,u=clamp((this.t-.25)/(this.LEN-.9),0,1),at=calm.matches?Math.min(6,Math.floor(u*7)):u*6,n=Math.round(at),zOf=i=>(i-3)*gap*(s?-1:1),far=W<H?235:205;
    if(n!==this.who){this.who=n;const k=FOLK[row[n]],mine=!s&&me&&looks(me)===row[n];$('pname2').textContent=k.full||k.name;$('pnum2').textContent=k.num;$('pjob').textContent=JOBS[n]+(mine?', you':k.cap||!k.full&&n===0&&!row.some(l=>FOLK[l].cap)?', captain':'')}
    ballMesh.visible=ballShade.visible=landing.visible=aimHead.visible=aimMark.visible=spotMark.visible=headMark.visible=goalMark.visible=goalBeam.visible=trailPts.visible=false;showSpin(0,0,0,false);
    const z=zOf(at);eye.set(e*(310-far),142,z-34*(s?-1:1));camera.clearViewOffset();camera.fov=W<H?38:34;camera.updateProjectionMatrix();camera.position.copy(eye);camera.lookAt(look.set(e*310,118,z));eyeAt.value.copy(eye);
    beginPeople();const t=performance.now()/1000;row.forEach((l,i)=>{const d=zOf(i)-z,near=i===n;drawPerson({x:e*310,y:0,z:zOf(i),face:s?Math.PI:0,look:l,size:sizeOf(l),...wear(i===6?(s?LIBF:LIB):s?FOE:KIT),id:'parade'+l,dt:real,t,seed:i*1.3,calm:FOLK[l].stance||[1,2,1,3,2,1,5][i],wave:near&&i%3!==2&&!FOLK[l].stance?1:0,show:near,nod:near?1:0,look2:clamp(Math.atan2(d,far)*(s?1:-1),-.6,.6)*(near?1:.35),tilt:.06})});sidelines(real);endPeople();
    drawBits(real);cheerCrowd(clock+this.t,!calm.matches);drawNet(real);warm();floorPictures();renderer.clear();renderer.render(scene,camera);cameraGlow();
  }
};

/* ---------- The bench screen ---------- */
const pct=v=>Math.round(clamp(v,0,1)*100), fresh01=v=>v>.6?'#3fb950':v>.33?'#ffe35c':'#ff6a4d';
const canBench=()=>M.mode==='play'&&!M.done&&(M.phase==='serve'&&!M.toss||M.phase==='point'||M.phase==='timeout');
function openBench(){if(screen==='play'&&canBench()&&!Replay.on&&!Parade.on){Replay.next=null;show('bench')}}
function closeBench(){const was=M.phase==='timeout';if(was)carryOn();show('play');if(was)snapCam()}
function benchForm(){
  const t=T[0],out=M.phase==='timeout';$('bhead').textContent=out?`Timeout, ${M.caller?FOE.name:KIT.name}`:'Your bench';
  $('btext').textContent=out?'Everyone gets some strength back.':t.subs?`${t.subs} substitution${t.subs===1?'':'s'} left. Tired players are slower and miss more.`:'No substitutions left.';
  $('blist').innerHTML='';for(const p of t.men){const l=inPlace(p),k=FOLK[l],r=p.sub?starter(p):reserve(p),can=p!==me&&t.subs>0&&!t.men.some(m=>m!==p&&inPlace(m)===r)&&!M.done,e=t.fit[l]??1,b=document.createElement(can?'button':'div');
    b.innerHTML='<b></b><span></span><i><u></u></i><small></small>';b.children[0].textContent=k.num;b.children[1].textContent=k.name;b.children[2].firstChild.style.cssText=`width:${pct(e)}%;background:${fresh01(e)}`;b.children[3].textContent=p===me?'You':can?`${POSITIONS[p.role].name}. Bring on ${FOLK[r].name}, ${pct(t.fit[r]??1)}%`:POSITIONS[p.role].name;b.setAttribute('aria-label',`${k.num} ${k.name}, energy ${pct(e)}%. ${b.children[3].textContent}`);
    if(can)b.onclick=()=>{if(swapIn(p,r))benchForm()};$('blist').append(b)}
  const s=M.seenAt||[0,0,0],n=s[0]+s[1]+s[2];$('bseen').textContent=n?`Their sets so far: ${s[0]} on your left, ${s[1]} in the middle, ${s[2]} on your right.`:'Their sets are counted here as the match goes on.';
  $('bout').textContent=t.outs?`Timeout (${t.outs} left)`:'No timeouts left';$('bout').disabled=!t.outs||out||M.phase==='point'&&M.done;$('bout').hidden=out;
}
const spin=(o,k)=>{const l=Object.keys(o);return l[(l.indexOf(k)+1)%l.length]};
function setPlay(what){if(what==='hit')cfg.hit=spin(HITS,cfg.hit);else cfg.wall=spin(WALLS,cfg.wall);save();plays();if(what==='hit'&&cfg.hit==='combo'){cfg.combod=9;const c=Combo.next(T[0]);call(c?c.name:'Combo',0,c?`${Combo.names(c).join(' + ')}. Needs a good pass`:'A partner is on the bench')}snd.squeak(me,.03)}
function plays(){const s=(id,a,b)=>{const e=$(id);e.firstChild.textContent=a;e.lastChild.textContent=b};s('phit','Attack',HITS[cfg.hit]);s('pwall','Block',WALLS[cfg.wall]);$('phit').className=cfg.hit==='free'?'':'set';$('pwall').className=cfg.wall==='read'?'':'set'}

/* ---------- After the match ---------- */
let statTab='both';
const sum=(t,k)=>Object.values(t.book).reduce((a,b)=>a+b[k],0);
function statForm(){
  const box=$('tables');document.querySelectorAll('#stabs button').forEach(b=>{const on=b.dataset.k===statTab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  if(statTab==='both'){const rows=[['Kills','kill'],['Blocks','blk'],['Aces','ace'],['Digs','dig'],['Errors','err']].map(([n,k])=>[n,sum(T[0],k),sum(T[1],k)]);const hit=t=>{const a=sum(t,'att');return a?Math.round(sum(t,'kill')/a*100):0};rows.splice(1,0,['Attacks scored',hit(T[0]),hit(T[1]),'%']);
    box.innerHTML=`<table class="versus"><thead><tr><th>${flag(KIT.key)}${KIT.code}</th><td></td><th>${FOE.code}${flag(FOE.key)}</th></tr></thead><tbody>${rows.map(([n,a,b,q=''])=>`<tr><td>${a}${q}</td><th scope="row">${n}<i><u style="width:${a+b?a/(a+b)*100:50}%;background:${KIT.tint}"></u><u style="flex:1;background:${FOE.tint}"></u></i></th><td>${b}${q}</td></tr>`).join('')}</tbody></table>`;return}
  const t=T[statTab==='ours'?0:1],list=SLOTS[t.side].filter(l=>t.book[l]).sort((a,b)=>points(t.book[b])-points(t.book[a])||t.book[b].dig+t.book[b].set-t.book[a].dig-t.book[a].set);
  box.innerHTML='<table><thead><tr><th scope="col">Player</th><th scope="col">Points</th><th scope="col">Hits</th><th scope="col">Block</th><th scope="col">Aces</th><th scope="col">Digs</th><th scope="col">Errors</th></tr></thead><tbody></tbody></table>';
  for(const l of list){const b=t.book[l],tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';th.textContent=`${FOLK[l].num} ${FOLK[l].name}`;if(me&&looks(me)===l)tr.className='mine';tr.append(th);for(const v of [points(b),`${b.kill}/${b.att}`,b.blk,b.ace,b.dig,b.err]){const td=document.createElement('td');td.textContent=v;tr.append(td)}box.querySelector('tbody').append(tr)}
}
function hero(){ // the player of the match card; false when there is none to show
  const m=M.mode==='play'&&cfg.game!=='lives'&&M.mvp;$('best').hidden=$('stabs').hidden=$('tables').hidden=!m;$('stats').hidden=!!m;if(!m)return false;
  const k=FOLK[m.look],b=m.b,n=(v,a)=>v?`${v} ${a}${v===1?'':'s'}`:'';$('best').innerHTML='<small>Player of the match</small><b></b><span></span><button id="rewatch">Watch again</button>';$('best').children[1].textContent=`${k.num} ${k.name}${split()&&[me,me2][m.side]&&looks([me,me2][m.side])===m.look?`, Player ${m.side+1}!`:me&&!m.side&&!split()&&looks(me)===m.look?', you!':`, ${(m.side?FOE:KIT).name}`}`;$('best').children[2].textContent=[n(b.kill,'kill'),n(b.blk,'block'),n(b.ace,'ace'),n(b.dig,'dig'),n(b.ast,'assist')].filter(Boolean).slice(0,4).join(', ');statTab='both';statForm();return true;
}
