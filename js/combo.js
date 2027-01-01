'use strict';
/* Team combos. Everybody who attacks has one partner: the setter with one hitter, each middle blocker with another.
   When both partners are on court and the first pass is good, they can play their combo: one of them draws the block, the other hits.
   The more points a pair makes together, the better they know each other. Names are made up for this game:
   the setter's pair | the first middle's pair | the second middle's pair, each with the partner's place in the squad (0 and 1 outside, 4 opposite) */
const COMBOS={
sgr:'4Bayang Berkembar/Twin shadows|0Silang Harimau/Tiger cross|1Kejutan Belang/Striped surprise',
kul:'1Ekspres Kota/City express|4Lampu Isyarat/Traffic lights|0Jalan Pintas/Short cut',
jhr:'0Perintah Kilat/Lightning order|1Pintu Istana/Palace gate|4Serbuan Selatan/Southern charge',
png:'4Tukar Feri/Ferry switch|0Jambatan Kedua/Second bridge|1Helah Pulau/Island trick',
prk:'1Raungan Berdua/Double roar|4Lombong Gelap/Dark mine|0Cakar Bersilang/Crossed claws',
kdh:'0Angin Sawah/Paddy wind|1Bendang Beralun/Rolling fields|4Tuaian Pantas/Quick harvest',
ktn:'4Tali Wau/Kite string|1Rentak Rebana/Drum beat|0Gasing Berlaga/Clashing tops',
trg:'1Arus Senyap/Silent current|0Jala Nelayan/Fisher’s net|4Pasang Surut/Ebb and flow',
phg:'0Gading Kembar/Twin tusks|4Gema Gunung/Mountain echo|1Jejak Rimba/Jungle tracks',
mlk:'1Helah Laksamana/Admiral’s ruse|0Tipu Selat/Trick of the strait|4Kota Berpusing/Turning fort',
nsn:'4Tanduk Bersilang/Crossed horns|1Bara Berganda/Double embers|0Sayap Helang/Eagle wings',
pls:'1Jarum Kembar/Twin needles|4Tebu Manis/Sweet cane|0Lorong Utara/Northern lane',
sbh:'0Kabus Puncak/Summit mist|1Dua Bayu/Two winds|4Tangga Langit/Stairs to the sky',
swk:'4Sungai Bercabang/Forked river|0Tarian Kenyalang/Hornbill dance|1Gema Sape/Echo of the sape',
pjy:'0Formula Dua/Formula two|4Sudut Bertemu/Meeting angles|1Garis Simetri/Line of symmetry',
lbn:'1Pusaran Berdua/Double whirl|0Layar Bersilang/Crossed sails|4Umpan Pancing/Fishing bait',
my:'4Ribut Merdeka/Storm of freedom|0Satu Hati/One heart|1Harimau Kembar/Twin tigers'};
const ABROAD2=['Twin Comets','Scissor Cross','Mirror Image','Double Helix','Hidden Arrow','Ghost Step','Split Second','Crossfire','Echo Strike','Tandem Storm','Blind Side','Two-Step Thunder'], DUO=[5,2,3];
const TEAMWORK=[0,4,12]; // points a pair needs for level 1, 2 and 3
const Combo={shown:{},
  on:()=>M.mode==='play'&&!M.duo&&T.length>0, // not with two people: both sides get the same tools
  book(key){if(this['b'+key])return this['b'+key];const n=Object.keys(TEAMS).indexOf(key),l=COMBOS[key]?.split('|').map(q=>[+q[0],...q.slice(1).split('/')])||[0,1,2].map(i=>[[4,0,1],[0,4,1],[1,0,4]][n%3][i],0).map((to,i)=>[to,ABROAD2[(n*5+i*4)%12],'']);return this['b'+key]=l.map(([to,name,mean],i)=>({i,key,a:DUO[i],b:to,name,mean}))},
  team:side=>(side?FOE:KIT).key,
  id:c=>(inCareer?'c':'')+c.key+c.i,
  made(c){return cfg.bond?.[this.id(c)]|0}, level(c){const n=this.made(c);return TEAMWORK.filter(q=>n>=q).length},
  force(c,side){return side?1+.06*Math.max(0,T[1].ai.smart-.4)*2:[1,1,1.07,1.14][this.level(c)]},
  of(slot,key=KIT.key){return this.book(key).find(c=>c.a===slot||c.b===slot)||null}, // the combo of the player in this place of the squad
  /* The pairs that could play their combo in this rotation: both on court, and the middle blocker at the net */
  open(t){if(!this.on())return[];const at=s=>t.men.find(p=>!p.sub&&SLOTS[t.side].indexOf(starter(p))===s),l=[];
    for(const c of this.book(this.team(t.side))){const a=at(c.a),b=at(c.b);if(!a||!b||a.role==='M'&&!front(a))continue;l.push({...c,side:t.side,men:[a,b],kind:a.role==='S'?'flash':front(b)?'cross':'pipe',hit:b,fake:a.role==='S'?null:a})}return l},
  next(t){const l=this.open(t);return l.find(c=>c.men.includes(me))||l[(M.score[0]+M.score[1])%(l.length||1)]||null}, // yours, if you are part of one
  /* A good pass is on its way to your setter: now you can call for the combo. The button shows, and time slows until you choose */
  offer(){const t=T[0];if(!this.on()||M.phase!=='rally'||M.last!==0||M.touches[0]!==1||M.kind==='block'||t.asked||!t.ours||t.as?.role!=='S'||t.ev!==M.ev||plan0(t)==='combo'||M.score[0]+M.score[1]-(t.combod??-9)<2)return null;
    const f=fall(172);return f.t>.1&&Math.hypot(f.x-setSpot(t).x,f.z-setSpot(t).z)<72?this.next(t):null},
  ask(){const c=this.offer();if(!c)return false;this.middle(c);T[0].asked=c;emit('asked',{c});return true},
  /* The setter has the ball: is it a combo this time? */
  pick(t,p,q){
    const asked=t.asked;t.asked=null;if(!this.on()||p.role!=='S'||!tidy(t)||q<1&&!asked){if(asked)emit('lost',{c:asked});return null}const l=this.open(t),n=M.score[0]+M.score[1],rest=n-(t.combod??-9);let c=null;if(!l.length)return null;
    if(t.side){if(rest<2||Soul.ready(t)||Math.random()>t.ai.smart*(FOE.key==='mlk'?.6:.36))return null;c=l[Math.random()*l.length|0]}
    else if(asked)c=l.some(k=>k.i===asked.i)?asked:null;
    else if(plan0(t)==='combo')c=rest<2?null:p===me&&t.want?l.find(k=>k.hit===t.want):this.next(t);
    if(!c){if(asked)emit('lost',{c:asked});return null}if(!asked)this.middle(c);
    const s=Math.sign(base(c.men[1]).z)||1;t.combod=n;c.f=this.force(c,t.side);
    c.to={flash:setTarget(t,c.hit),cross:{x:over(t,-112),z:-s*48},pipe:{x:over(t,-235),z:-s*20},quick:{x:over(t,-90),z:0}}[c.kind];c.fz={cross:s*46,pipe:s*62,quick:s*118}[c.kind]||0;c.top={flash:front(c.hit)?368:400,cross:400,pipe:405,quick:312}[c.kind];c.asked=!!asked;return M.combo=c},
  middle(c){if(c.fake===me&&me&&Math.random()<.5)Object.assign(c,{kind:'quick',hit:me,fake:c.men[1]})}, // a middle blocker who plays it often gets the ball as well
  /* The decoy has jumped, or the ball went out fast: does their block fall for it? They learn when you call it every time */
  sell(c,k){const o=T[1-c.side];if(c.sold)return;c.sold=true;const g=c.side?0:Math.max(0,guessed())*(T[1].ai.learn||0);if(Math.random()<k*c.f*(1-1.5*g))o.fooled=1}, // one of their two blockers goes the wrong way
  jump(p){const c=M.combo;if(c&&c.fake===p&&M.touches[c.side]===2&&M.last===c.side&&fall(290).t>.08){const was=c.sold;this.sell(c,p===me?1:.85);if(p===me&&!was)emit('faked',{c,ok:!!T[1-c.side].fooled})}},
  point(side,what){const c=M.attack?.combo;if(!c||c.side!==side||what!=='kill'&&what!=='tool')return null;Soul.add(T[side],7);if(!side){const was=this.level(c),b=cfg.bond=cfg.bond||{};b[this.id(c)]=this.made(c)+1;c.up=this.level(c)>was;save()}return c},
  forget(){for(const k in cfg.bond)if(k[0]==='c'&&COMBOS[k.slice(1,-1)])delete cfg.bond[k]}, // a new career starts with new friends
  ok(){const b=cfg.bond&&typeof cfg.bond==='object'?cfg.bond:{};cfg.bond={};for(const k in b)if(/^c?[a-z]{2,3}[012]$/.test(k)&&b[k]>0)cfg.bond[k]=Math.min(999,b[k]|0)},
  names:c=>c.men.map(p=>FOLK[looks(p)].name),
  line(l){const s=SLOTS[0].indexOf(l),c=s>=0&&KIT.key&&this.of(s);if(!c)return'';const n=this.made(c),v=this.level(c),q=FOLK[SLOTS[0][c.a===s?c.b:c.a]];return`<p class="star duo"><span>Combo with <span data-own>${q.name}</span></span> <b data-own>${c.name}</b><small>${v>2?`Teamwork ${v} of 3`:`Teamwork ${v} of 3, ${TEAMWORK[v]-n} more point${TEAMWORK[v]-n===1?'':'s'} to go up`}</small></p>`}
};
