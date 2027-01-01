'use strict';
/* The commentator: recorded lines (js/clips.js), joined to fit what really happens in the match.
   The words on the screen are the words you hear. With "Words only" they can also name the players. */
const WORDS={hd1:'What a hit!',hd2:'Bang! No chance!',hd3:'Hammered down!',hd4:'That is unstoppable!',ln1:'Down the line!',ln2:'Right on the line, brilliant!',cr1:'Sharp, across the court!',cr2:'What an angle!',ro1:'Rolled over the block, and it drops!',ro2:'So soft, what a touch!',ti1:'The tip falls!',ti2:'Oh, that is cheeky!',kl1:'It drops!',kl2:'Nobody could reach it!',ac1:'Ace! What a serve!',ac2:"Nobody touches it, that's an ace!",bl1:'Blocked! What a wall!',bl2:'Straight back down!',bl3:'Huge block!',to1:'Off the block and out, clever!',to2:'Used the hands, so smart!',
  dg1:'What a dig!',dg2:'Kept alive!',dg3:'Great reading!',dg4:'How did that stay up?',ra1:'What a rally!',ra2:'Nobody wants to lose this one!',ra3:'This is brilliant volleyball!',rb1:'Still going! Unbelievable!',rb2:'How long can they keep this up?',rc1:'Listen to this crowd!',qk1:'Quick one!',qk2:'Through the middle!',bk1:'From the back row!',up1:'Up they go!',hn1:'Off the hands!',lg1:'What a finish!',lg2:'After all that!',lg3:'Take a breath!',four:'Four in a row!',level:'We are level!',mp1:'Match point!',mp2:'One more point wins it!',win1:"It's all over! What a victory!",win2:"They've done it! What a match!",hi1:'Hello everybody, and welcome to the arena!',hi2:'Hello, volleyball fans, and what a night we have!',cup:"It's World Cup time!",final:'This is the World Cup final!',young:'A big day for our young player!',here:'Here they come!',
  rv1:"It's the big rivalry tonight!",rv2:'The rival strikes again!',se1:'The serve misses.',se2:'That one is given away.',ou1:"It's out!",ou2:'Just past the line.',er1:'A mistake there.',er2:'They could not control it.',lose1:'And that is that. A tough one to lose.',lose2:'So close, but not today.',net:'A touch at the net.',tm1:'Timeout. Time to talk.',tm2:'They stop the clock.',sub:'A change on court.',mp3:'No room for mistakes now.',mom:'All the momentum is theirs.',wall:'They are very tall at the net.',power:'They hit the ball hard.',speed:'They are quick.',floor:'They defend everything.',serve:'They serve hard.',reel:'Here are the best moments.',re1:"Let's see that again.",re2:'Watch this once more.',mvp:'Player of the match!',run:'That is the end of the run.',teams:"Here are tonight's teams!",vs:'up against',sq:'All square!'};
const Voice={until:0,pri:0,id:0,live:false,said:{},buf:{},on4:[],box:null,
  can(){return!!ac&&!!window.CLIPS},
  clip(k){return this.buf[k]||(this.buf[k]=(async()=>{const s=atob(CLIPS[k]||CALLED[k]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return new Promise((ok,no)=>ac.decodeAudioData(b.buffer,ok,no))})().catch(()=>null))},
  has(k){return!!(window.CLIPS&&CLIPS[k]||window.CALLED&&CALLED[k])},
  word(k){return WORDS[k]||(k[0]==='@'?(TEAMS[k.slice(1)]?.name||''):k[0]==='#'?k.slice(1):k[0]==='&'?k.slice(1):'')},
  text(l){let s='';l.forEach((k,i)=>{const w=this.word(k),n=l[i+1],p=k[0]==='#'?(n?.[0]==='#'||n==='sq'?',':'.'):k[0]==='@'?(n==='vs'?'':'!'):k[0]==='&'?'!':'';s+=(i?' ':'')+w+p});return s},
  pick(key,n){let i=1+(Math.random()*n|0);if(n>1&&i===this.said[key])i=i%n+1;this.said[key]=i;return key+i},
  one(key,list){let i=Math.random()*list.length|0;if(list.length>1&&i===this.said[key])i=(i+1)%list.length;this.said[key]=i;return list[i]},
  async play(l,id){
    const bs=(await Promise.all(l.filter(k=>this.has(k)).map(k=>this.clip(k)))).filter(Boolean);if(id!==this.id||!bs.length||!loud())return;
    if(!this.box){this.box=ac.createGain();this.box.gain.value=1.15;this.box.connect(bus)}
    let t=ac.currentTime+.02;for(const b of bs){const s=ac.createBufferSource();s.buffer=b;s.connect(this.box);s.start(t);t+=b.duration+.03;this.on4.push(s)}
    const ms=(t-ac.currentTime)*1000;this.live=true;this.until=performance.now()+ms+150;this.end=this.until;
  },
  cut(){for(const s of this.on4)try{s.stop()}catch(e){}this.on4=[];this.live=false},
  /* pri 1: small talk, only when nobody is speaking. 2: a big moment, over small talk. 3: a point, over everything.
     l: the recorded lines. He is only heard: nothing he says is written on the screen */
  say(l,pri=1){
    if(cfg.talk==='off'||!/^(play|end)$/.test(screen)||M.paused)return false;const now=performance.now();if(now<this.until&&(pri<2||pri<=this.pri&&pri<3))return false;
    l=l.filter(k=>k&&(k[0]!=='@'||this.has(k)));const text=this.text(l);if(!text)return false;
    this.cut();const id=++this.id,long=text.length*56+500;this.pri=pri;this.until=now+long;this.end=0;
    if(!cfg.mute&&this.can())this.play(l,id);return true;
  },
  sample(){if(cfg.talk!=='voice'||cfg.mute)return;const id=++this.id,go=n=>{if(id!==this.id)return;if(this.can())this.hear('hi1',id);else if(n)setTimeout(()=>go(n-1),150)};this.cut();go(40)}, // so that you can hear it when you choose it
  async hear(k,id){const b=await this.clip(k);if(!b||id!==this.id||ac.state!=='running')return;const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=1.3;s.buffer=b;s.connect(g).connect(bus);s.start();this.on4.push(s)},
  hush(){this.id++;this.until=0;this.cut()},
  tick(){if(this.live&&performance.now()>this.end)this.live=false},

  /* ---------- What is said, and when ---------- */
  team:s=>s?FOE.name:KIT.name,key:s=>'@'+(s?FOE:KIT).key,
  who(p){const n=p?called(p):'';return this.has('&'+n)?'&'+n:''},
  score(){const [a,b]=M.score;return M.lives!=null?'':a===b?`${a} all.`:`${Math.max(a,b)}, ${Math.min(a,b)}.`},
  nums(){const [a,b]=M.score;return M.lives!=null||Math.max(a,b)>27?[]:a===b?['#'+a,'sq']:['#'+Math.max(a,b),'#'+Math.min(a,b)]},
  lineup(side){const t=side?FOE:KIT,g=cfg.game,known=this.has(this.key(0))&&this.has(this.key(1)),rest=g==='cup'&&cfg.cup?KIT.state?[]:cfg.cup.r===3?['final']:['cup']:inCareer?[careerFoe()===rivalTeam()?'rv1':'young']:[];
    if(side)this.say([this.pick('hi',2),...rest,...known?['teams',this.key(0),'vs',this.key(1)]:[]],3,`Welcome! It's ${KIT.name} against ${FOE.name}.`);
    else this.say(['here',this.key(0)],2,`And here come ${t.name}!`+(me?` ${FOLK[looks(me)].name} wears number ${FOLK[looks(me)].num}.`:''));this.met=true},
  on(k,d){
    if(M.mode!=='play'||cfg.talk==='off')return;const n=d.p?called(d.p):'',r=Math.random();
    if(k==='ready'){const near=M.lives==null&&Math.max(...M.score)>=M.len-1&&M.score[0]!==M.score[1],lead=M.score[0]>M.score[1]?0:1,who=server();if(!me)return;
      if(!this.met){this.met=true;return this.say([this.pick('hi',2),...this.has(this.key(0))&&this.has(this.key(1))?['teams',this.key(0),'vs',this.key(1)]:[]],2,`Welcome! ${this.team(0)} against ${this.team(1)}.`)}
      if(!this.told){this.told=true;if(this.say([this.key(1),FOE.style],2,`${FOE.name}: ${FOE.play?FOE.play+'.':WORDS[FOE.style]||''}`))return}
      if(near)return this.say(this.one('mp',[['mp1',this.key(lead)],['mp2'],['mp1','mp3']]),2,this.one('mpt',[`Match point, ${this.team(lead)}!`,`One more point and ${this.team(lead)} win it!`]));
      if(r<.34)this.say(this.nums(),1,`${this.score()} ${called(who)} to serve.`.trim());else if(r<.44&&M.run.n>=3&&(cfg.talk!=='voice'||this.has(this.key(M.run.side))))this.say([this.key(M.run.side),'mom'],1,`${this.team(M.run.side)} have all the momentum.`)}
    else if(k==='dig'||k==='set'){const q=M.rally;if(q===9||q===10)this.say([this.pick('ra',3)],2);else if(q===15||q===16)this.say([this.pick('rb',2)],2);else if(q===22)this.say(['rc1'],2);
      else if(k==='dig'&&d.hard&&d.n===1&&r<.6)this.say([this.pick('dg',4),d.p===me||r<.2?this.who(d.p):''],2,this.one('dig',[`What a dig from ${n}!`,`${n} keeps it alive!`,`Great reading by ${n}!`]));else if(k==='set'&&d.quick&&r<.35)this.say([this.pick('qk',2)]);else if(k==='set'&&d.back&&r<.35)this.say(['bk1'])}
    else if(k==='spike'&&r<.25)this.say([this.who(d.p)||'up1'],1,`Here is ${n}!`);
    else if(k==='block'&&!d.stuff&&r<.4)this.say([d.wipe?'hn1':'net']);
    else if(k==='timeout')this.say([this.pick('tm',2)],2,`Timeout, ${this.team(d.side)}. Time to talk.`);
    else if(k==='sub')this.say(['sub'],1,`${FOLK[d.in].name} comes on for ${FOLK[d.out].name}.`);
    else if(k==='point')this.point(d);
  },
  point(d){
    const w=this.team(d.side),W=this.key(d.side),by=d.by?called(d.by):'',B=this.who(d.by),A=M.attack,shot=d.what==='kill'&&A&&A.kind==='spike'&&A.p===d.by?M.shot:'',long=M.rally>11,mine=d.side===0||split();
    if(M.done){const [a,b]=M.score;return M.lives!=null?this.say(['run'],3,`That is the end of the run. ${a} points!`):this.say(mine?[this.pick('win',2),W]:[this.pick('lose',2)],3,`${w} win it, ${Math.max(a,b)} to ${Math.min(a,b)}!`)}
    let l,s='';const won=['ace','block','tool','kill'].includes(d.what);
    if(d.what==='ace')l=[this.pick('ac',2),B];else if(d.what==='block')l=[this.pick('bl',3),B];else if(d.what==='tool')l=[this.pick('to',2),B];
    else if(d.what==='kill')l=shot==='hard'?[this.pick('hd',4),B]:shot?[this.pick({line:'ln',cross:'cr',roll:'ro',tip:'ti'}[shot],2),B]:[this.pick('kl',2),W];
    else l=[this.pick(d.serve?'se':d.what==='out'?'ou':'er',2),W];
    s=this.word(l[0])+(won&&by?` ${by}!`:` Point ${w}.`);if(won&&!B&&Math.random()<.5)l.push(W);
    const [a,b]=M.score;let x=[];if(long)l.unshift(this.pick('lg',3)),s=this.word(l[0])+' '+s;else if(a===b&&a>11)x=['level'];else if(M.run.n===4)x=['four'];else if(Math.random()<.35)x=this.nums();
    if(won&&inCareer&&d.by&&FOLK[looks(d.by)].rival){const q=T[1].book[looks(d.by)]||{};if((q.kill||0)+(q.ace||0)+(q.blk||0)>1&&Math.random()<.6){l.splice(l.length>1?-1:1,0,'rv2');s+=' '+WORDS.rv2}} // from the rival's second point on
    l.push(...x);if(x.length)s+=' '+this.text(x);this.say(l,3,s);
  },
  ended(){const m=M.mvp;if(M.mode==='play'&&m&&cfg.game!=='lives'){const n=FOLK[m.look].name;this.say(['mvp',this.has('&'+n)?'&'+n:this.key(m.side)],2,`Player of the match: ${n}, number ${FOLK[m.look].num}.`)}}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)Voice.hush()});
