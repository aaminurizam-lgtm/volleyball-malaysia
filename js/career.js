'use strict';
/* Career: your own player starts in a school team and works up to the national team. Each league is a short season with a table: finish in the top two to go through.
   Matches and training earn points for four skills, a rival follows you all the way, and good seasons unlock shoes and sleeves. */
const LADDER=[
  {name:'Zone league',n:3,lvl:[0,.12,.28]},
  {name:'National schools league',n:3,lvl:[.45,.6,.8]},
  {name:'Elite league',n:4,lvl:[.9,1.05,1.2,1.35]},
  {name:'National team',foes:[0,1,2,3],lvl:[1.35,1.5,1.7,1.95]}
];
const ZONES=[['pls','kdh','png','prk'],['sgr','kul','pjy','nsn'],['mlk','jhr','phg','sgr'],['ktn','trg','phg','jhr'],['sbh','swk','lbn','pjy']]; // schools near each other meet first
const SKILLS={jump:['Jump','Reach higher at the net'],power:['Power','Hit harder'],pass:['Passing','Cleaner passes and sets'],serve:['Serving','A wider yellow zone']}, SEAT={O:0,M:2,P:4,S:5,L:6}, MAXED=10;
let inCareer=false, ctab='season';
/* Short training sessions, one before each match: five balls, for the skill you choose */
const TRAIN={jump:['blocks','Blocking'],power:['spikes','Spiking'],pass:['passes','Passing'],serve:['serves','Serving']};
/* What you can wear. Each one is unlocked by something you do */
const GEAR={shoe:{'':['Team shoes','','',()=>true],ember:['Ember','#f0602a','Win your first match',c=>c.won>0],mint:['Mint','#1fa67a','Score 10 points',c=>c.scored>=10],sky:['Sky','#2f7de0','Reach the National schools league',c=>c.st>0||c.champ>0],violet:['Violet','#7a45c9',"Beat your rival's team",c=>c.rv.won>0],gold:['Gold','#d9a520','Win with the national team',c=>c.champ>0]},
  arm:{'':['Bare arms','','',()=>true],white:['White','#eceae4','Train 3 times',c=>c.tn>2],black:['Black','#23262d','Win 5 matches',c=>c.won>4],blue:['Blue','#2450a8','Reach the Elite league',c=>c.st>1||c.champ>0],red:['Red','#c42f36',"Beat your rival's team 3 times",c=>c.rv.won>2]}};
const RIVAL={name:'Zarul',full:'Zarul Haikal',bio:'Your rival. Wants every ball, and remembers every point.',num:13,skin:TONES[2],hair:'#1a1516',style:'spike',eyes:'#6a3a18',from:{asian:.9},extra:'',mark:'',lash:0,brow:12,eye:[.95,.78,.06,.9],head:[1,1.05,.98],rival:true};
/* The move of your own: won with your first match, then made stronger */
const MOVE_UP=[0,0,3,5], MOVE_TEXT=['','','Stronger','Stronger still, and you keep some spirit for the next one'];
const costOf=l=>l<4?1:l<7?2:3, giftOf=l=>l<4?(l-4)/10:(l-4)/6, rung=()=>{const c=cfg.career,r=LADDER[c.st];if(c.st===3)return r;const zone=ZONES.find(z=>z.includes(c.home))||ZONES[1],near=zone.filter(k=>k!==c.home),far=STATES.filter(k=>k!==c.home&&!near.includes(k)),at=STATES.indexOf(c.home);return{...r,team:c.home,foes:c.st?Array.from({length:r.n},(_,i)=>far[(at+c.st*5+i*3)%far.length]):near.slice(0,3)}};
const careerTeam=()=>rung().team||cfg.career.nation, rivalTeam=()=>cfg.career.st<3?rung().foes[rung().foes.length-1]:cfg.career.draw[3];
const closest=(l,c)=>l.slice().sort((a,b)=>apart(a,c)-apart(b,c))[0];
const allOpen=c=>Object.entries(GEAR).flatMap(([p,l])=>Object.entries(l).filter(([k,g])=>k&&g[3](c)).map(([k])=>p+k));
function newCareer(){
  Combo.forget();  const nation='my',home=TEAMS[cfg.team]?.state?cfg.team:'sgr',i=SEAT[cfg.role],{name,num,skin,hair,style,extra}=squadOf(home)[i];
  cfg.career={v:1,home,st:0,w:0,pts:2,sk:{jump:2,power:2,pass:2,serve:2},nation,draw:drawFoes(nation),me:{name,num,skin:closest(TONES,skin),hair,style,extra:extra||''},played:0,won:0,scored:0,champ:0,seen:{},ev:null,rv:{won:0,lost:0,pts:0,me:0},wear:{shoe:'',arm:''},mv:{i:0,l:0},tn:0,trained:false,tab:null};newSeason();save();
}
function drawFoes(nation){const o=[];for(const l of [['th','id','ph'],['kr','cn','in','jp'],NATIONS,NATIONS]){const q=l.filter(k=>k!==nation&&!o.includes(k));o.push(q[Math.random()*q.length|0])}return o} // the neighbours first, then Asia, then the world

/* ---------- The season ---------- */
const ROW=()=>({p:0,w:0,l:0,d:0,pts:0});
function newSeason(){const c=cfg.career,r=rung();c.w=0;c.trained=false;c.rv.pts=c.rv.me=0;c.tab=c.st<3?Object.fromEntries([r.team,...r.foes].map(k=>[k,ROW()])):null}
function enter(a,b,x,y){ // a result in the table: three points for a win, one for losing by only two
  const t=cfg.career.tab;if(!t)return;for(const [k,f,g] of [[a,x,y],[b,y,x]]){const q=t[k];q.p++;q.d+=f-g;if(f>g){q.w++;q.pts+=3}else{q.l++;if(g-f<=2)q.pts++}}
}
function otherGames(day){ // the matches you do not play in, spread evenly over the season
  const r=rung(),f=r.foes,n=f.length,pairs=[];for(let g=1;g<n;g++)for(let i=0;i+g<n;i++)pairs.push([i,i+g]);
  pairs.filter((_,i)=>i%n===day).forEach(([a,b])=>{const p=clamp(.5+(r.lvl[a]-r.lvl[b])*.9,.15,.85),w=Math.random()<p,x=15,y=5+(Math.random()*9|0);enter(f[a],f[b],w?x:y,w?y:x)});
}
const placing=()=>Object.entries(cfg.career.tab||{}).sort(([,a],[,b])=>b.pts-a.pts||b.w-a.w||b.d-a.d);
const nth=n=>n+(['th','st','nd','rd'][n]||'th');
function careerOk(){ // a saved career is checked before it is used. Careers from before the season tables are brought up to date
  const c=cfg.career;if(!c||c.v!==1||!LADDER[c.st]||!(c.w>=0&&c.w<LADDER[c.st].lvl.length)||!c.sk)return false;if(!STATES.includes(c.home))c.home=STATES.includes(cfg.team)?cfg.team:'sgr';c.nation='my';c.w|=0;
  for(const k in SKILLS)c.sk[k]=clamp(c.sk[k]|0,0,MAXED);for(const k of ['pts','played','won','scored','champ','tn'])c[k]=Math.max(0,c[k]|0);
  if(!Array.isArray(c.draw)||c.draw.length!==4||!c.draw.every(k=>NATIONS.includes(k)&&k!==c.nation))c.draw=drawFoes(c.nation);c.me=cleanPlayer(c.me||{});
  c.mv={i:clamp(c.mv?.i|0,0,3),l:clamp(c.mv?.l|0,0,3)};if(c.won>0)c.mv.l=Math.max(1,c.mv.l);
  const rv=c.rv&&typeof c.rv==='object'?c.rv:{};c.rv={};for(const k of ['won','lost','pts','me'])c.rv[k]=Math.max(0,rv[k]|0);c.trained=!!c.trained;c.seen=c.seen&&typeof c.seen==='object'?c.seen:{};c.ev=c.ev&&typeof c.ev==='object'?c.ev:null;
  c.wear={shoe:GEAR.shoe[c.wear?.shoe]?.[3](c)?c.wear.shoe:'',arm:GEAR.arm[c.wear?.arm]?.[3](c)?c.wear.arm:''};
  const r=rung(),keys=c.st<3?[r.team,...r.foes]:[];if(c.st===3)c.tab=null;
  else if(!c.tab||Object.keys(c.tab).length!==keys.length||!keys.every(k=>c.tab[k]&&['p','w','l','d','pts'].every(q=>Number.isFinite(c.tab[k][q])))){const w=c.w,{pts,me}=c.rv;newSeason();c.rv.pts=pts;c.rv.me=me;for(let i=0;i<w;i++){enter(r.team,r.foes[i],15,11);otherGames(i)}c.w=w}
  return true;
}
const careerFoe=()=>{const r=rung(),f=r.foes[cfg.career.w];return typeof f==='number'?cfg.career.draw[f]:f};
const careerLvl=()=>clamp(rung().lvl[cfg.career.w]+(cfg.lvl-1)*.45,0,2);
const careerGifts=()=>Object.fromEntries(Object.entries(cfg.career.sk).map(([k,v])=>[k,giftOf(v)]));
const rivalSeat=()=>({M:2,P:4})[cfg.role]??0;
function careerMe(k,l){ // your player takes the same place in every team you join, and your rival faces you
  const c=cfg.career;if(!inCareer||!c)return l;const take=(i,who)=>{const was=l[i];l.forEach((p,j)=>{if(j===i)return;if(p.num===who.num)p.num=was.num;if(p.name===who.name)p.name=was.name});l[i]={...was,...who}};
  if(k===careerTeam()){const i=SEAT[cfg.role]??0;take(i,{...c.me,full:'',bio:'',name:c.me.name||l[i].name,num:c.me.num||l[i].num,gear:{shoe:GEAR.shoe[c.wear.shoe][1],arm:GEAR.arm[c.wear.arm][1]}})}
  else if(k===rivalTeam())take(rivalSeat(),RIVAL);return l;
}
Object.assign(FOLK,{zarul:{...RIVAL,face:'roar',stance:5,gear:null}});const fitLook=()=>{worn='';dress(careerTeam(),careerFoe())};
const scoring=()=>['O','M','P'].includes(cfg.role); // only attackers race the rival for points
function careerResult(win){ // after a match: points for your player, the table, and maybe the next step. Returns what to say
  const c=cfg.career,r=rung(),b=T[0].book[looks(me)]||{},own=M.mine.spikes+M.mine.blocks+M.mine.aces,had=allOpen(c),foeKey=careerFoe(),duel=foeKey===rivalTeam(),why=[win?'3 for the win':'1 for playing'];let got=win?3:1;
  const add=(n,t)=>{got+=n;why.push(`${n} ${t}`)};if(own>=5||(b.dig||0)>=8||(b.ast||0)>=8)add(1,'for a strong game');if(M.mvp&&!M.mvp.side&&M.mvp.look===looks(me))add(1,'as player of the match');if(duel&&win)add(1,`for beating ${RIVAL.name}`);
  const size=M.len>15?3:cfg.dist==='short'?1:2,rl=SLOTS[1][rivalSeat()],q=T[1].book[rl]||{};c.rv.pts+=duel?(q.kill||0)+(q.blk||0)+(q.ace||0):Math.round(rnd(.7,2.7)*size);c.rv.me+=own;if(duel)c.rv[win?'won':'lost']++;
  c.played++;c.scored+=own;let learnt='';if(win){c.won++;if(!(c.mv?.l>0)){c.mv={i:c.mv?.i||0,l:1};learnt=' You have earned a special move of your own. Choose its name under Skills.'}}c.trained=false;const ev=c.ev={win,duel,st:c.st,rt:rivalTeam()};const name=KIT.name,foe=FOE.name,sc=`${M.score[0]} to ${M.score[1]}. `;let head=win?`You beat ${foe}`:`${foe} win`,extra='';
  if(c.st<3){enter(r.team,foeKey,M.score[0],M.score[1]);otherGames(c.w);c.w++;
    if(c.w>=r.foes.length){const at=placing().findIndex(([k])=>k===r.team)+1,up=at<=2;
      if(scoring()&&c.rv.me>c.rv.pts)add(2,`for outscoring ${RIVAL.name}, ${c.rv.me} to ${c.rv.pts}`);
      ev[up?'up':'fail']=1;if(up){c.st++;const t=TEAMS[careerTeam()].name;head=c.st===3?`${t} call you up!`:`${name} go through!`;extra=`You finished ${nth(at)} in the ${r.name}${c.st<3?`. Next is the ${LADDER[c.st].name}`:''}. `;party=1}else{head=`${nth(at)} in the ${r.name}`;extra='The top two go through, so a new season begins. '}newSeason()}
    else extra=`${name} are ${nth(placing().findIndex(([k])=>k===r.team)+1)} in the table. `}
  else if(win&&++c.w>=4){c.champ++;ev.champ=1;c.draw=drawFoes(c.nation);if(scoring()&&c.rv.me>c.rv.pts)add(2,`for outscoring ${RIVAL.name}, ${c.rv.me} to ${c.rv.pts}`);head='Champions!';extra=`You led ${name} past four rivals. `;party=1;newSeason()}
  worn='';c.pts+=got;const fresh=allOpen(c).filter(k=>!had.includes(k)).map(k=>k.startsWith('shoe')?GEAR.shoe[k.slice(4)][0]+' shoes':GEAR.arm[k.slice(3)][0]+' sleeves');
  save();return[head,sc+extra+`You earn ${got} skill point${got>1?'s':''}: ${why.join(', ')}.`+(fresh.length?` New to wear: ${fresh.join(' and ')}.`:'')+learnt];
}
function trainResult(s){ // five balls, 15 points at most
  const c=cfg.career,had=allOpen(c),got=s>=11?2:s>=6?1:0;c.pts+=got;c.tn++;c.trained=true;c.ev={train:1};const fresh=allOpen(c).filter(k=>!had.includes(k));save();
  return[`${s} of 15`,(got?`${TRAIN[train.k][1]} practice earns you ${got} skill point${got>1?'s':''}.`:'No skill point this time. You need 6.')+(got===1?' 11 earns two.':'')+(fresh.length?` New to wear: ${GEAR.arm[fresh[0].slice(3)][0]} sleeves.`:'')];
}

/* ---------- The career screen ---------- */
let overAsk=0;
function careerForm(){
  const c=cfg.career,r=rung(),t=TEAMS[careerTeam()],f=TEAMS[careerFoe()],last=c.st===3,rt=TEAMS[rivalTeam()],cheap=Object.values(c.sk).some(l=>l<MAXED&&costOf(l)<=c.pts)||c.mv.l>0&&c.mv.l<3&&MOVE_UP[c.mv.l+1]<=c.pts;
  $('chead').innerHTML=flag(careerTeam())+' ';$('chead').append(c.me.name||FOLK[POSITIONS[cfg.role].look].name);
  $('ctext').textContent=`${POSITIONS[cfg.role].name}, ${t.school||t.name}. `+(c.played?`${c.won} of ${c.played} won, ${c.scored} point${c.scored===1?'':'s'} scored${c.champ?`, champion ${c.champ} time${c.champ>1?'s':''}`:''}.`:'Your first match is waiting.');
  document.querySelectorAll('#ctabs button').forEach(b=>{const on=b.dataset.ctab===ctab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);if(b.dataset.ctab==='skills')b.textContent=cheap?`Skills (${c.pts})`:'Skills'});
  document.querySelectorAll('#career [data-page]').forEach(e=>e.hidden=e.dataset.page!==ctab);
  $('csteps').innerHTML=LADDER.map((q,i)=>`<li class="${i<c.st?'past':i===c.st?'now':''}"${i===c.st?' aria-current="step"':''}><b>${i===3?TEAMS[c.nation].name:['Zone','Schools','Elite'][i]}</b><span>${i<c.st?'Done':i<c.st+1?`${c.w+1} of ${q.lvl.length}`:`${q.lvl.length} matches`}</span></li>`).join('');
  $('ctable').innerHTML=last?'<caption>Beat all four to be champions</caption><tbody>'+c.draw.map((k,i)=>`<tr${i===c.w?' class="mine"':''}><th scope="row">${flag(k)}${TEAMS[k].name}</th><td>${i<c.w?'Beaten':i===c.w?'Next':k===rivalTeam()?`${RIVAL.name}'s team`:''}</td></tr>`).join('')+'</tbody>'
    :`<caption>${r.name}: the top two go through</caption><thead><tr><th scope="col">Team</th><th scope="col">Played</th><th scope="col">Won</th><th scope="col">Lost</th><th scope="col">Points</th></tr></thead><tbody>`+placing().map(([k,q],i)=>`<tr class="${k===r.team?'mine':''}${i===1?' line':''}"><th scope="row">${flag(k)}${TEAMS[k].name}</th><td>${q.p}</td><td>${q.w}</td><td>${q.l}</td><td>${q.pts}</td></tr>`).join('')+'</tbody>';
  $('crival').innerHTML=`<b>Your rival: ${RIVAL.name}, ${rt.name}</b><span>${c.rv.won+c.rv.lost?`You have won ${c.rv.won} of ${c.rv.won+c.rv.lost} against them. `:'You have not met yet. '}${scoring()?`This season you have scored ${c.rv.me} and ${RIVAL.name} ${c.rv.pts}. Finish ahead for 2 extra skill points.`:'Beat them for an extra skill point.'}</span>`;
  $('ctrain').innerHTML=Object.entries(TRAIN).map(([k,[,n]])=>`<button data-train="${k}"${c.trained?' disabled':''}>${n}</button>`).join('');$('ctrainw').textContent=c.trained?'Training is done. Play a match, then you can train again.':'Training: five balls before each match. 6 points earn a skill point, 11 earn two.';
  $('cpts').textContent=Object.values(c.sk).every(v=>v>=MAXED)&&c.mv.l>2?'Every skill is full':c.pts?`${c.pts} skill point${c.pts>1?'s':''} to spend`:'Play and train to earn skill points';
  $('cskills').innerHTML=Object.entries(SKILLS).map(([k,[a,b]])=>{const l=c.sk[k],max=l>=MAXED,p=costOf(l);return`<div><b>${a}</b><span>${b}</span><i role="img" aria-label="${l} of ${MAXED}">${'<u class="full"></u>'.repeat(l)}${'<u></u>'.repeat(MAXED-l)}</i><button data-skill="${k}"${max||c.pts<p?' disabled':''} aria-label="Improve ${a}, ${max?'complete':`costs ${p}`}">${max?'Full':`+1 <small>${p} pt${p>1?'s':''}</small>`}</button></div>`}).join('');
  {const kind=KIND_OF[cfg.role],{i,l}=c.mv,p=MOVE_UP[l+1];$('cmove').innerHTML=`<h3>Your own move: special ${kind}</h3>`+(l?`<div class="names">${MINE4[kind].map(([n],j)=>`<button data-move="${j}" class="${j===i?'on':''}" aria-pressed="${j===i}" data-own>${n}</button>`).join('')}</div><div class="up"><span>Level ${l} of 3</span><small>${l>2?'Full strength':`Next: ${MOVE_TEXT[l+1].toLowerCase()}`}</small><i role="img" aria-label="${l} of 3">${'<u class="full"></u>'.repeat(l)}${'<u></u>'.repeat(3-l)}</i><button id="moveup"${l>2||c.pts<p?' disabled':''}>${l>2?'Full':`+1 <small>${p} pts</small>`}</button></div>`:`<p>Win your first match to earn it. Until then you use your school's move.</p>`)+Combo.line(SLOTS[0][SEAT[cfg.role]])}
  for(const part in GEAR)$('g'+part).innerHTML=Object.entries(GEAR[part]).map(([k,[n,col,how,open]])=>{const ok=open(c),on=c.wear[part]===k;return`<button data-part="${part}" data-gear="${k}"${ok?'':' disabled'} class="${on?'on':''}" aria-pressed="${on}"><i style="background:${col||(part==='shoe'?t.trim:c.me.skin)}"></i><b>${n}</b>${ok?'':`<small>${how}</small>`}</button>`}).join('');
  $('cnation').value=c.home;$('cnation').disabled=c.st>0||c.w>0;$('crole').textContent=POSITIONS[cfg.role].name;$('cgo').textContent=`Play ${f.name}`;$('creset').textContent=overAsk?'Tap again to erase this career':'Start over';
}
function spendPoint(k){const c=cfg.career,l=c.sk[k],p=costOf(l);if(l>=MAXED||c.pts<p)return;c.pts-=p;c.sk[k]++;save();careerForm();snd.set();const b=$('cskills').querySelector(`[data-skill="${k}"]`);(b.disabled?$('cgo'):b).focus({preventScroll:true})}
function pickGear(part,k){const c=cfg.career;if(!GEAR[part]?.[k]?.[3](c))return;c.wear[part]=k;save();careerForm();fitLook();snd.set();$('g'+part).querySelector(`[data-gear="${k}"]`).focus({preventScroll:true})}
function pickMove(i){const c=cfg.career;c.mv.i=clamp(i|0,0,3);save();careerForm();snd.set();$('cmove').querySelector(`[data-move="${i}"]`)?.focus({preventScroll:true})}
function raiseMove(){const c=cfg.career,p=MOVE_UP[c.mv.l+1];if(!c.mv.l||c.mv.l>2||c.pts<p)return;c.pts-=p;c.mv.l++;save();careerForm();snd.kompang(.6);const b=$('moveup');(b.disabled?$('cgo'):b).focus({preventScroll:true})}
