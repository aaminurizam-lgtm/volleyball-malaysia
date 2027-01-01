'use strict';
/* Two phones, one match. The phone that made the room runs the match; the other one shows it turned round, so both people see their own team on
   their own side and keep their own camera, buttons and words. It sends back what its person does.
   This file is only part of the website: the page inside Claude may not talk to other phones. PeerJS lets the two phones find each other. */
const Net={peer:null,conn:null,host:false,code:'',state:'idle',note1:'',wait:false,friend:null,sent:0,rtt:.03,el:null,
  ABC:'ABCDEFGHJKMNPRTUVWXY',NAME:'volleyball-malaysia-',RATE:.033,
  can:()=>typeof Peer!=='undefined'&&typeof RTCPeerConnection!=='undefined',
  /* ---------- The room ---------- */
  build(){
    const e=document.createElement('section');e.id='net';e.hidden=true;e.innerHTML=`<h2>Two phones</h2><p id="nettext" aria-live="polite"></p>
    <div id="netnew"><button class="go" id="netmake">Create room</button><form id="netform"><label for="netcode">Or type your friend's code</label><div class="row"><input id="netcode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD"><button id="netjoin">Join</button></div></form></div>
    <div id="netroom"><b id="netshow" data-own></b><button id="netshare">Send the link</button></div>
    <div id="netteams"></div>
    <div class="opt" id="netlen"><span>Match</span><div class="tabs" data-set="dist"><button data-v='"short"'>From 10 all</button><button data-v='"15"'>To 15</button><button data-v='"25"'>To 25</button></div></div>
    <div class="tabs" id="netpick"><button id="netteam">Your team</button><button id="netrole">Your player</button></div>
    <div class="row"><button id="netback">Leave</button><button class="go" id="netgo">Step on court</button></div>`;$('screens').append(e);
    const n=document.createElement('p');n.id='netnote';n.hidden=true;n.setAttribute('aria-live','polite');$('touch').after(n);this.el=n;
    $('netmake').onclick=()=>this.make();$('netform').onsubmit=q=>{q.preventDefault();wake();this.join($('netcode').value)};$('netcode').oninput=q=>q.target.value=q.target.value.toUpperCase().replace(/[^A-Z]/g,'');
    $('netback').onclick=()=>{this.close();show('modes')};$('netgo').onclick=()=>this.again();$('netteam').onclick=()=>toTeam('net');$('netrole').onclick=()=>toPick('net');
    $('netshare').onclick=()=>{const u=this.link();if(navigator.share&&touchy)navigator.share({title:'Volleyball Malaysia',text:`Volleyball Malaysia: ${this.code}`,url:u}).catch(()=>{});else navigator.clipboard?.writeText(u).then(()=>{$('netshare').textContent='Link copied'},()=>{$('netshare').textContent=u})};
  },
  link(){return location.origin+location.pathname+'?room='+this.code},
  open(code){if(!this.can())return;if(!cfg.team){cfg.team='sgr';save()}this.state='idle';this.note1='';show('net');if(code)this.join(code)},
  form(){
    const s=this.state,f=this.friend,on=s==='ready',mine=TEAMS[myTeam()],same=on&&this.host&&this.them()!==f.team;
    $('nettext').textContent=this.note1||{idle:'One of you creates a room and gives the code to the other. It works best when both phones are on the same Wi-Fi.',making:'Making a room',waiting:'Your friend opens the same website, presses Two phones and types this code.',joining:'Looking for the room',ready:same?(f.team===myTeam()?`You both chose ${mine.name}.`:'These two teams do not play each other.')+` Your friend will play as ${TEAMS[this.them()].name}.`:this.host?'Your friend is here. Start when you are both ready.':'You are in. Your friend starts the match.'}[s];
    $('netnew').hidden=s!=='idle';$('netroom').hidden=!/waiting/.test(s);$('netshow').textContent=this.code;$('netlen').hidden=$('netgo').hidden=!(on&&this.host);$('netpick').hidden=!on;$('netteams').hidden=!on;
    $('netteam').textContent='Your team';$('netrole').textContent='Your player';
    if(on){const row=(who,k,r)=>`<div><small>${who}</small>${flag(k)}<b>${TEAMS[k].name}</b><span>${POSITIONS[r].name}</span></div>`;$('netteams').innerHTML=row('You',myTeam(),cfg.role)+row('Your friend',this.host?this.them():f.team,f.role)}
  },
  say(text,state){this.note1=text;if(state)this.state=state;if(screen==='net')this.form()},
  opts(){const o={debug:0};return Object.assign(o,window.PEERAT||{})},
  make(tries=0){
    this.close();this.host=true;this.code=Array.from({length:4},()=>this.ABC[Math.random()*this.ABC.length|0]).join('');this.say('','making');const p=this.peer=new Peer(this.NAME+this.code,this.opts());this.watch();
    p.on('open',()=>{if(p===this.peer){clearTimeout(this.late);this.say('','waiting')}});
    p.on('connection',c=>{if(p!==this.peer||this.conn){c.on('open',()=>{c.send({t:'full'});setTimeout(()=>c.close(),400)});return}this.take(c)});
    p.on('error',e=>{if(p!==this.peer)return;if(e.type==='unavailable-id'&&tries<4)return this.make(tries+1);this.failed(e.type)});
    p.on('disconnected',()=>{if(p===this.peer&&!p.destroyed&&!this.conn)p.reconnect()});
  },
  join(code){
    code=String(code||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);if(code.length!==4)return this.say('The code has four letters.','idle');
    this.close();this.host=false;this.code=code;this.say('','joining');const p=this.peer=new Peer(this.opts());this.watch();
    p.on('open',()=>{if(p===this.peer)this.take(p.connect(this.NAME+code,{reliable:true,serialization:'json'}))});
    p.on('error',e=>{if(p===this.peer)this.failed(e.type)});
  },
  watch(){clearTimeout(this.late);this.late=setTimeout(()=>{if(this.state==='making'||this.state==='joining')this.failed('late')},20000)},
  failed(type){if(this.conn?.open)return;this.close();this.say(type==='peer-unavailable'?'There is no room with that code. Check the four letters.':type==='full'?'That room already has two people.':type==='late'?'The phones could not reach each other. Put both on the same Wi-Fi and try again.':'No connection. Check your internet and try again.','idle')},
  take(c){
    this.conn=c;c.on('open',()=>{if(c!==this.conn)return;this.hello()});c.on('data',d=>{if(c===this.conn)this.hear(d)});
    const gone=()=>{if(c!==this.conn)return;const was=this.state==='ready';this.close();if(was||this.state!=='idle'){this.say(was?'Your friend has left the room.':'The phones could not reach each other. Put both on the same Wi-Fi and try again.','idle');if(screen!=='net')show('net')}};c.on('close',gone);c.on('error',gone)},
  close(){clearTimeout(this.late);clearInterval(this.beat);const c=this.conn,p=this.peer;this.conn=this.peer=this.friend=null;this.wait=false;friendSquad=null;this.state='idle';this.note1='';if(M.net)this.over();try{c?.send({t:'bye'})}catch(e){}if(p)setTimeout(()=>{try{p.destroy()}catch(e){}},c?250:0)},
  send(o){const c=this.conn;if(c?.open)try{c.send(o)}catch(e){console.warn(e)}},
  hello(){this.send({t:'hi',team:myTeam(),role:cfg.role,srv:cfg.srv==='jump'?1:0,list:cfg.squads?.[myTeam()]||null})},
  them(){const a=myTeam(),b=this.friend.team;const g=group(a);if(b!==a&&g===group(b))return b;if(this.alt===a||!g.includes(this.alt))this.alt=other(a);return this.alt}, // teams of one kind play each other, and never themselves
  seen(s){ // a new screen is shown
    if(!this.el)return;if(this.conn||this.peer){if(M.net&&this.conn){const p=s==='paused'||s==='help';if(p!==this.mine){this.mine=p;this.host?this.push(true):this.send({t:'hold',on:+p})}}if(this.state==='ready'&&/^(net|team|pick)$/.test(s)&&!M.net)this.hello();if(!/^(net|team|pick|play|paused|help|end)$/.test(s))this.close()}
    if(M.net)document.body.dataset.net=M.net;else delete document.body.dataset.net;if(s!=='play')this.el.hidden=true;if(s==='net')this.form()},
  /* ---------- What the other phone says. Nothing from outside is trusted: numbers are checked, words are looked up ---------- */
  word:v=>typeof v==='string'&&/^[a-zA-Z0-9 ]{0,14}$/.test(v)?v:'',
  num:(v,a=-1e5,b=1e5)=>typeof v==='number'&&v===v?clamp(v,a,b):0,
  hear(d){
    if(!d||typeof d!=='object')return;const n=this.num,G=Two.ctl;
    if(d.t==='hi'){const list={};if(d.list&&typeof d.list==='object')for(let i=0;i<11;i++)if(d.list[i]&&typeof d.list[i]==='object'){const q=cleanPlayer(d.list[i]);if(q.name)q.name=q.name.replace(/[<>&"'`]/g,'')||'Player';list[i]=q}
      this.friend={team:TEAMS[d.team]?d.team:'jhr',role:POSITIONS[d.role]?d.role:'O',srv:d.srv?'jump':'float',list};const first=this.state!=='ready';this.state='ready';this.note1='';clearTimeout(this.late);
      if(first){snd.cheer?.(.6);clearInterval(this.beat);this.beat=setInterval(()=>this.send({t:'ping',a:performance.now()}),1000);if(!this.host)this.hello()}if(screen==='net')this.form()}
    else if(d.t==='ping')this.send({t:'pong',a:n(d.a,0,1e12)});
    else if(d.t==='pong'){const r=(performance.now()-n(d.a,0,1e12))/1000;if(r>=0&&r<3)this.rtt+=(r-this.rtt)*.25}
    else if(d.t==='bye'){this.conn?.close()}
    else if(d.t==='full')this.failed('full');
    else if(d.t==='left'){if(M.net){this.over(true);this.say('Your friend has left the match.');show('net')}}
    else if(this.host&&M.net===1){
      if(d.t==='i'){G.v=[n(d.r,-1,1),n(d.u,-1,1)];G.go=[-n(d.x,-1,1),-n(d.z,-1,1)];M.auto2=!!d.a;M.view2=n(d.w,1,3);if(!d.d)G.down=false;if(Array.isArray(d.c))G.pick={d:n(d.c[0],130,600),z:-n(d.c[1],-285,285)};if(d.k)G.key=true}
      else if(d.t==='p')Two.turn(()=>press(!!d.k));
      else if(d.t==='r')Two.turn(()=>{const go=ctl.down&&!ctl.skip;G.v=[n(d.r,-1,1),n(d.u,-1,1)];G.flick=[-n(d.x,-1,1),-n(d.z,-1,1)];if(go&&playing()&&M.phase==='rally')act({r:G.v[0],u:G.v[1],flick:!!d.f,hard:!!d.h,soft:!!d.s});ctl.down=false});
      else if(d.t==='srv')Two.turn(swapServe);else if(d.t==='soul')Soul.arm(1);
      else if(d.t==='hold'){this.wait=!!d.on;G.down=false}
    }else if(!this.host){if(d.t==='go')this.start2(d);else if(M.net===2&&d.t==='s')this.take1(d);else if(M.net===2&&d.t==='hint')timing(n(d.o,-9,9),n(d.g,0,9),n(d.f,.001,9),d.w?['soft','strong']:undefined)}
  },
  tell(o,g,f,w){this.send({t:'hint',o,g,f,w:w&&w[0]==='soft'?1:0})},
  /* ---------- Starting and stopping ---------- */
  again(){ // the phone that made the room starts the match
    if(!this.host||this.state!=='ready')return;const a=myTeam(),b=this.them(),len=cfg.dist==='25'?25:15,from=cfg.dist==='short'?10:0;
    this.send({t:'go',us:a,them:b,role:cfg.role,len});this.begin(1,a,b,this.friend.team===b?this.friend.list:null,b,this.friend.role,len);
    const G=Two.ctl;Object.assign(G,{net:true,v:[0,0],go:[0,0],flick:[0,0],pick:null,down:false,wait:false,jump:0,hit:0,aimEv:-1});M.srv2=this.friend.srv;M.auto2=true;this.last={};this.ev=[];
    newMatch({lvl:1,us:KIT.key,them:FOE.key,keep:{score:[from,from]}});show('play');score();snapCam();this.push(true)},
  begin(way,us,them,list,key,role,len){
    Parade.stop();Best.stop?.();Replay.clear();Replay.clips=[];Best.done=null;verdict=extra=null;youWas='';goAt=-9;$('umpire').hidden=true;restoreRole();inCareer=false;Voice.met=Voice.told=false;M.net=way;M.duo=true;M.role2=role;this.wait=this.mine=false;this.v=0;this.quiet=0;
    friendSquad=list?{k:key,list}:null;worn='';dress(us,them);$('hud').removeAttribute('data-duo');$('two').hidden=true;Two.hide();prime();M.mode='play';M.secs=0;M.done=false;M.len=len;M.gifts=null;M.soulOn=true;$('note').textContent=$('call').textContent='';$('note').className=$('call').className=''},
  start2(d){ // on the friend's phone: the same match, with the teams the other way round
    const us=TEAMS[d.them]?d.them:'jhr',them=TEAMS[d.us]&&d.us!==us?d.us:other(us);wakeSoft();this.begin(2,us,them,this.friend?.list,them,POSITIONS[d.role]?d.role:'O',d.len===25?25:15);
    newMatch({lvl:1,us,them});this.now=null;show('play');score();snapCam()},
  over(quiet){if(!M.net)return;const done=M.done;M.net=0;Two.ctl.net=false;this.wait=false;friendSquad=null;worn='';delete document.body.dataset.net;if(this.el)this.el.hidden=true;if(!quiet&&!done)this.send({t:'left'})},
  /* ---------- From the phone that runs the match ---------- */
  ref:p=>p?p.side*6+p.i:-1,
  PK:{x:1,y:1,z:1,vx:0,vy:0,vz:0,run:1,tapT:2,owe:2,slow:2,sq:2,pose:'',task:''}, PT:{bumpT:1,swing:-1,lunge:-1,hitIn:-1}, // numbers and how many decimals to keep; clocks that run by themselves and are sent only when they jump
  MK:['phase','kind','ev','charging','rally','best','done','walked','walk','ready','shot','centre','jump','len','left','more'],
  note(k,d){if(k==='next'&&!M.done)return;const e={k,b:[ball.x,ball.y,ball.z,ball.vx,ball.vy,ball.vz,ball.hot].map(v=>Math.round(v))};for(const f of ['p','to','by'])if(d[f])e[f]=this.ref(d[f]);for(const f of ['q','n','hard','quick','back','jump','c','side','what','shot','kind','how','stuff','wipe','v','y','x','z','dir','out','in'])if(d[f]!=null)e[f]=typeof d[f]==='number'?+d[f].toFixed(3):d[f];
    if(d.p)e.a=[+d.p.y.toFixed(1),+d.p.vy.toFixed(0)];if(k==='sub'||k==='libero'){e.out=SLOTS[d.p.side].indexOf(d.out);e.in=SLOTS[d.p.side].indexOf(d.in)}this.ev.push(e)},
  book(t){const o={};for(const l in t.book)o[SLOTS[t.side].indexOf(l)]=t.book[l];return o}, fit(t){const o={};for(const l in t.fit)o[SLOTS[t.side].indexOf(l)]=+t.fit[l].toFixed(3);return o},
  push(now){ // what changed since the last picture
    const L=this.last;if(M.net!==1||!L)return;const t=performance.now()/1000;if(!now&&!this.ev.length&&t-this.sent<this.RATE)return;this.sent=t;
    const keep=(o,k,v,id)=>{const q=typeof v==='object'?JSON.stringify(v):v;if(L[id+k]!==q){L[id+k]=q;o[k]=v}},s={t:'s',c:+clock.toFixed(4),v:M.paused||this.wait||Cut.held()?0:+(pace*(punch>0?.1:1)).toFixed(3),p:[],T:[]};
    for(const tm of T)for(const p of tm.men){const o={},id='p'+this.ref(p);for(const k in this.PK){const n=this.PK[k],v=p[k];if(v==null)continue;keep(o,k,typeof n==='string'?v:+(+v).toFixed(n),id)}
      for(const k in this.PT){const v=p[k];if(v==null)continue;const q=L[id+k],r=this.PT[k],would=q?r<0&&k!=='hitIn'?Math.max(0,q[0]-(clock-q[1])):q[0]+r*(clock-q[1]):null;if(would==null||Math.abs(would-v)>.02&&!(k==='bumpT'&&v>3)){L[id+k]=[v,clock];o[k]=+v.toFixed(3)}}
      keep(o,'g',[Math.round(p.go.x),Math.round(p.go.z)],id);keep(o,'s',p.sub?SLOTS[p.side].indexOf(p.sub):-1,id);keep(o,'a',p.aimed?[p.aimed.k,+p.aimed.a.toFixed(2)]:0,id);s.p.push(Object.keys(o).length?o:0)}
    T.forEach((m,i)=>{const o={};for(const k of ['rot','n','outs','sort','quick','ours','out','armed','back','riposte','srv'])if(m[k]!=null)keep(o,k,m[k],'t'+i);keep(o,'soul',Math.floor(m.soul||0),'t'+i);for(const k of ['as','hitter','last','hero','want'])keep(o,k,this.ref(m[k]),'t'+i);s.T.push(o)});
    const o=s.m={};for(const k of this.MK)if(M[k]!=null)keep(o,k,M[k],'m');for(const k of ['score','touches'])keep(o,k,M[k].slice(),'m');for(const k of ['server','last','won'])keep(o,k,M[k]??0,'m');for(const k of ['by','star','super','tool'])keep(o,k,this.ref(M[k]),'m');
    keep(o,'aimZ',Math.round(M.aimZ||0),'m');keep(o,'force',+(M.force||1).toFixed(2),'m');keep(o,'chT',M.charging?+M.chT.toFixed(3):0,'m');keep(o,'att',M.attack?[this.ref(M.attack.p),M.attack.kind]:0,'m');keep(o,'toss',M.toss?[+M.toss.t.toFixed(3),M.toss.T,M.toss.jump?1:0]:0,'m');keep(o,'me',[this.ref(me),this.ref(me2)],'m');keep(o,'soulOn',cfg.soul!==false,'m');keep(o,'mvp',M.mvp?[M.mvp.side,SLOTS[M.mvp.side].indexOf(M.mvp.look)]:0,'m');
    s.mt=+M.t.toFixed(3);s.b=[ball.x,ball.y,ball.z,ball.vx,ball.vy,ball.vz,ball.wx,ball.wy,ball.wz].map(v=>+v.toFixed(1)).concat(+ball.wob.toFixed(3),+ball.age.toFixed(3),ball.hot);
    if(this.ev.some(e=>/^(point|sub)$/.test(e.k))||!L.full){L.full=1;s.bk=T.map(this.book);s.ft=T.map(this.fit);s.du=M.duel}if(this.ev.length){s.e=this.ev;this.ev=[]}if(M.paused)s.hold=1;this.send(s)},
  /* ---------- On the friend's phone ---------- */
  man(n){n=this.num(n,-1,11)|0;return n<0?null:T[n<6?1:0].men[n%6]}, // their first team is our second
  take1(d){
    const n=this.num,w=this.word,old=this.now,first=!old,was=M.phase,evWas=M.ev,eyes=first?null:[...T[0].men,...T[1].men].map(p=>[p.x,p.y,p.z]),b0=[ball.x,ball.y,ball.z],serve0=this.raw;
    const lag=first?0:n(d.c,0,1e9)-clock;this.now=performance.now();clock=n(d.c,0,1e9);M.t=n(d.mt,0,999);this.v=n(d.v,0,1);this.held=!!d.hold;
    if(Array.isArray(d.p))d.p.forEach((o,i)=>{if(!o||i>11)return;const p=this.man(i);for(const k in this.PK)if(k in o){const r=this.PK[k];p[k]=typeof r==='string'?w(o[k]):/^(x|z|vx|vz)$/.test(k)?-n(o[k]):n(o[k])}for(const k in this.PT)if(k in o)p[k]=n(o[k]);
      if(Array.isArray(o.g)){p.go.x=-n(o.g[0]);p.go.z=-n(o.g[1])}if('s' in o)p.sub=SLOTS[p.side][n(o.s,-1,10)|0]||null;if('a' in o)p.aimed=Array.isArray(o.a)?{k:w(o.a[0]),a:n(o.a[1],-1,1)}:null});
    if(Array.isArray(d.T))d.T.forEach((o,i)=>{const t=T[1-i];if(!t||!o)return;for(const k of ['rot','n','outs','soul'])if(k in o)t[k]=n(o[k],0,1e4);for(const k of ['quick','ours','out','armed','back','riposte','srv'])if(k in o)t[k]=!!o[k];if('sort' in o)t.sort=w(o.sort);for(const k of ['as','hitter','last','hero','want'])if(k in o)t[k]=this.man(o[k])});
    const m=d.m||{};for(const k of this.MK)if(k in m)M[k]=typeof m[k]==='string'?w(m[k]):typeof m[k]==='boolean'?m[k]:n(m[k]);for(const k of ['score','touches'])if(Array.isArray(m[k]))M[k]=[n(m[k][1],0,999)|0,n(m[k][0],0,999)|0];for(const k of ['server','last','won'])if(k in m)M[k]=m[k]?0:1;for(const k of ['by','star','super','tool'])if(k in m)M[k]=this.man(m[k]);
    if('aimZ' in m)M.aimZ=-n(m.aimZ);if('force' in m)M.force=n(m.force,0,3);if('chT' in m)M.chT=n(m.chT,0,999);if('soulOn' in m)M.soulOn=!!m.soulOn;if('att' in m)M.attack=Array.isArray(m.att)&&this.man(m.att[0])?{p:this.man(m.att[0]),kind:w(m.att[1])}:null;if('toss' in m)M.toss=Array.isArray(m.toss)?{t:n(m.toss[0],0,9),T:n(m.toss[1],.1,9),jump:!!m.toss[2]}:null;
    if(Array.isArray(m.me)){me2=this.man(m.me[0]);const q=this.man(m.me[1]);if(q!==me){me=q;ctl.wait=false;snapSoon()}}
    const deal=(t,o,f)=>{const r={};if(o&&typeof o==='object')for(const i in o){const l=SLOTS[t.side][i];if(l)r[l]=f(o[i])}return r},six=q=>Object.fromEntries(WORK.map(k=>[k,n(q?.[k],0,999)]));
    if(Array.isArray(d.bk))T.forEach((t,i)=>{t.book=deal(t,d.bk[1-i],six);t.fit=deal(t,d.ft?.[1-i],v=>n(v,0,1));const q=d.du?.[1-i];M.duel[i]=Object.fromEntries(['spikes','blocks','aces','digs'].map(k=>[k,n(q?.[k],0,999)]))});M.mine=M.duel[0];
    if('mvp' in m){const s=Array.isArray(m.mvp)?1-(m.mvp[0]?1:0):-1,l=s<0?null:SLOTS[s][n(m.mvp[1],0,10)|0];M.mvp=l?{look:l,side:s,b:T[s].book[l]||six()}:null}
    if(Array.isArray(d.b)){const b=d.b.map(v=>n(v));[ball.x,ball.y,ball.z,ball.vx,ball.vy,ball.vz,ball.wx,ball.wy,ball.wz,ball.wob,ball.age,ball.hot]=[-b[0],b[1],-b[2],-b[3],b[4],-b[5],-b[6],b[7],-b[8],b[9],b[10],b[11]]}
    if(M.phase==='serve'){const q=this.raw=[ball.x,ball.y,ball.z,clock];if(serve0&&clock-serve0[3]>.004&&clock-serve0[3]<.2){const h=clock-serve0[3];this.drift=[0,1,2].map(i=>clamp((q[i]-serve0[i])/h,-1500,1500))}else this.drift=[0,0,0]}else this.raw=null;
    if(M.ev!==evWas&&M.phase!=='serve'||first)this.trace();
    if(Array.isArray(d.e))for(const e of d.e.slice(0,40))this.event(e);
    const lead=Math.min(.12,this.rtt)*this.v;for(let i=Math.round(lead/DT);i>0;i--)this.ahead();
    if(eyes&&lag<.5){const near1=(a,v,k,far)=>Math.abs(a-v)<far?v+(a-v)*k:v;[...T[0].men,...T[1].men].forEach((p,i)=>{p.x=near1(eyes[i][0],p.x,.6,70);p.z=near1(eyes[i][2],p.z,.6,70);if(p.y>0&&eyes[i][1]>0)p.y=near1(eyes[i][1],p.y,.5,40)});if(M.ev===evWas&&was===M.phase){ball.x=near1(b0[0],ball.x,.5,80);ball.y=near1(b0[1],ball.y,.5,80);ball.z=near1(b0[2],ball.z,.5,80)}}
  },
  trace(){path0=tick;path=[];const b={...ball};for(let i=0;i<600;i++){path.push([b.x,b.y,b.z,b.vy]);if(b.y<R&&b.vy<0)break;stepBall(b,DT)}},
  event(e){ // tell this phone's screen and speakers what happened, seen from this side
    if(!e||typeof e!=='object')return;const n=this.num,w=this.word,k=w(e.k);if(!/^(ready|toss|serve|dig|set|hit|jump|land|floor|point|swing|spike|tip|block|net|full|armed|super|counter|riposte|sub|next|go|delay|libero|careful)$/.test(k))return;const d={};
    for(const f of ['p','to','by'])if(f in e)d[f]=this.man(e[f]);for(const f of ['hard','quick','back','jump','stuff','wipe'])if(f in e)d[f]=!!e[f];for(const f of ['q','n','c','v','y'])if(f in e)d[f]=n(e[f]);for(const f of ['what','shot','kind','how'])if(f in e)d[f]=w(e[f]);if('side' in e)d.side=e.side?0:1;if('z' in e)d.z=-n(e.z);if('x' in e)d.x=-n(e.x);if('dir' in e)d.dir=-n(e.dir,-1,1);
    if(/^(toss|serve|dig|set|jump|land|swing|spike|tip|block|super|riposte|sub|libero|careful)$/.test(k)&&!d.p)return;if(k==='super'&&!/^(spike|serve|set|block|save)$/.test(d.kind))return;
    if(k==='point'){d.out=!!e.out;d.yours=!!d.by&&d.by===me&&d.side===0;d.combo=null}if(k==='sub'||k==='libero'){const S=SLOTS[d.p.side];d.out=S[n(e.out,0,10)|0];d.in=S[n(e.in,0,10)|0];M.leave.push({look:d.out,side:d.p.side,x:d.x??d.p.x,z:d.z??d.p.z,t:0});d.p.mark=null}
    const b=Array.isArray(e.b)?e.b.map(v=>n(v)):null,keep={...ball},p=d.p,y0=p?[p.y,p.vy]:0;if(b)Object.assign(ball,{x:-b[0],y:b[1],z:-b[2],vx:-b[3],vy:b[4],vz:-b[5],hot:b[6]});if(p&&Array.isArray(e.a)){p.y=n(e.a[0]);p.vy=n(e.a[1])}
    try{emit(k,d)}finally{Object.assign(ball,keep);if(y0)[p.y,p.vy]=y0}},
  ahead(){ // one small step of time, until the next news comes
    clock+=DT;tick++;M.t+=DT;if(M.charging){M.chT+=DT;const u=(M.chT/1.25)%2;M.charge=u<1?u:2-u}else if(M.phase==='serve'&&!M.toss)M.charge=0;if(M.toss)M.toss.t+=DT;
    for(const t of T)for(const p of t.men){p.x+=p.vx*DT;p.z+=p.vz*DT;if(p.y>0){p.vy-=PG*DT;p.y=Math.max(0,p.y+p.vy*DT)}p.bumpT+=DT;p.swing=Math.max(0,p.swing-DT);p.lunge=Math.max(0,p.lunge-DT);p.sq*=.928;if(p.hitIn!=null)p.hitIn-=DT}
    if(M.phase==='serve'){const q=this.drift||[0,0,0];ball.x+=q[0]*DT;ball.y+=q[1]*DT;ball.z+=q[2]*DT}else{stepBall(ball,DT);if(ball.y<R){ball.y=R;if(ball.vy<0)bounce(ball)}}},
  follow(real){ // instead of playing the match, this phone follows it
    if(!this.now)return 0;if(performance.now()-this.now>400)return 0;if(Cut.held())return 0;const dt=real*this.v;this.acc=(this.acc||0)+dt;while(this.acc>=DT){this.ahead();this.acc-=DT;turnBall()}
    const s=server();if(M.phase==='serve'&&s===me&&cfg.view===1&&!M.toss&&M.ready){ball.x=me.x+me.dir*80;ball.y=124+(M.charging?M.charge*40:0);ball.z=me.z-me.dir*10}return dt},
  letGo({r,u,flick,hard,soft}){const [a,b]=aimVec([r,u]),c=Math.cos(yaw),s=Math.sin(yaw),q=v=>+v.toFixed(3);this.input(true);this.send({t:'r',r:q(a),u:q(b),x:q(c*u-s*r),z:q(s*u+c*r),f:+!!flick,h:+!!hard,s:+!!soft})},
  input(now){ // where the finger or the keys point, as this player sees the court and as the court lies
    const [r,u]=vec(),[a,b]=aimVec([r,u]),c=Math.cos(steer),s=Math.sin(steer),q=v=>+v.toFixed(2),pick=me&&me.task==='attack'&&M.phase==='rally'?openSide():null,o={t:'i',r:q(a),u:q(b),x:q(c*u-s*r),z:q(s*u+c*r),d:+!!ctl.down,a:+!!cfg.auto,w:cfg.view};if(pick)o.c=[Math.round(pick.d),Math.round(pick.z)];
    const id=JSON.stringify(o),t=performance.now();if(!now&&id===this.was&&t-(this.wasT||0)<250)return;this.was=id;this.wasT=t;this.send(o);if(me)aimKept(me,r,u)},
  /* Once for every picture */
  frame(){
    if(M.net===1){if(!M.paused||this.wait)this.push()}else if(screen==='play'&&me)this.input();
    const quiet=M.net===2&&this.now&&performance.now()-this.now>1500,text=screen!=='play'||M.done?'':M.net===1&&this.wait||M.net===2&&this.held?'Your friend has paused the match.':quiet?'Waiting for your friend\'s phone.':M.net===2&&!this.now?'Getting ready.':'';if(this.el.hidden!==!text)this.el.hidden=!text;if(text&&this.el.textContent!==text&&this.was1!==text){this.was1=text;this.el.textContent=text}if(!text)this.was1=''}
};
const wakeSoft=()=>{try{wake()}catch(e){}}, snapSoon=()=>{if(cfg.view!==2)snapCam()};
if(Net.can()){GAMES.net=['Two phones','You against a friend, each on your own phone.'];Net.build();
  const room=new URLSearchParams(location.search).get('room');if(room){const go=()=>{if($('load').hidden&&screen==='title'){history.replaceState(null,'',location.pathname);Net.open(room)}else setTimeout(go,150)};setTimeout(go,150)}}
