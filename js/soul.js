'use strict';
/* Spirit and special moves. Good play fills a team's spirit. When it is full you can call for your special move:
   your next spike, serve, set, block or save stops time, and the name of the move is painted across the picture.
   The other side does the same to you. Every school has its own move, and so do its players (stars.js). */
const JURUS={sgr:['Libasan Harimau','Tiger swipe'],kul:['Kilat Menara','Tower lightning'],jhr:['Hentaman Mahkota','Crown smash'],png:['Arus Mutiara','Pearl current'],prk:['Cakar Perak','Silver claw'],kdh:['Badai Jelapang','Rice field storm'],
  ktn:['Lompatan Kijang','Leaping deer'],trg:['Gelombang Penyu','Turtle wave'],phg:['Hentakan Gajah','Elephant stomp'],mlk:['Panah Laksamana','Admiral’s arrow'],nsn:['Helang Merah','Red eagle'],pls:['Ngauman Utara','Northern roar'],
  sbh:['Puncak Kinabalu','Mountain peak'],swk:['Sayap Kenyalang','Hornbill wing'],pjy:['Garis Tepat','The exact line'],lbn:['Angin Laut','Sea wind'],my:['Guruh Timur','Thunder from the east']};
const ABROAD=['Comet Drop','Sky Breaker','Night Arrow','Thunder Line','Iron Hammer','Falling Star','Storm Front','White Lightning'];
const moveOf=k=>JURUS[k]||[ABROAD[Object.keys(TEAMS).indexOf(k)%ABROAD.length],''];
const Soul={FULL:100,
  on:()=>M.mode==='play'&&(M.net===2?M.soulOn:cfg.soul!==false)&&T.length>0,
  add(t,n){if(!this.on())return;const was=t.soul||0;t.soul=clamp(was+n,0,this.FULL);if(was<this.FULL&&t.soul>=this.FULL)emit('full',{side:t.side})},
  ready:t=>(t?.soul||0)>=100,
  /* Power against power. When their special spike or serve is on its way, half a bar of spirit is enough to answer it:
     a blocker already in the air shuts it down, or somebody throws themselves under it, and your next spike strikes back */
  COST:50, TURN:[.12,.2,.28], // how often the other side answers yours, by level
  coming(side){const s=M.super;return this.on()&&M.phase==='rally'&&!!s&&s.side!==side&&M.by===s&&(M.kind==='spike'||M.kind==='serve')},
  can(t){return!!t&&this.coming(t.side)&&!t.back&&(t.soul||0)>=this.COST},
  counter(t){if(!this.can(t))return false;t.back=true;t.armed=false;if(t.ev===M.ev)this.answer(t);emit('counter',{side:t.side});return true},
  answer(t){if(!t.ours||t.out||t.n)return;const h=this.hero(t,fall(PASS[1]));if(h){t.as=t.hero=h;t.wait=t.ex=t.ez=0;t.save=true}},
  paid(t){t.back=false;t.armed=false;t.soul=Math.max(0,(t.soul||0)-this.COST);t.riposte=true},
  arm(side=0){if(M.net===2&&!side){Net.send({t:'soul'});return true}const t=T[side];if(this.can(t))return this.counter(t);if(!this.on()||!this.ready(t)||t.armed)return false;t.armed=true;emit('armed',{side});return true},
  lent:(h=me)=>/[LS]/.test(roleOf(h))||h&&h.role==='M'&&!front(h), // those who cannot attack just now leave it to a teammate
  wants(t,p){const h=handOf(t);return t.armed&&h&&h!==p&&(front(h)||/[OP]/.test(h.role))&&!/[LS]/.test(roleOf(h))},
  /* Does this touch become the special one? Yours when you called for it; the other side picks its moments */
  fires(p,kind){const t=p.t;if(!this.on()||!this.ready(t))return false;if(t.side&&!M.duo&&kind==='block'&&this.coming(t.side))return false;if(t.side&&!M.duo)return Math.random()<(starOf(p)?.[2]===kind?{spike:1,serve:.6,set:.7,block:.8,save:.75}:{spike:.9,serve:.3,set:.3,block:.35,save:.25})[kind];return!!t.armed&&(hand(p)||kind==='spike'&&this.lent(handOf(t)))},
  use(p,kind,back){const t=p.t;t.armed=false;M.force=moveForce(p,kind);if(back)this.paid(t);else t.soul=p===me&&inCareer&&cfg.career.mv?.l>2&&starOf(p)?.[2]===kind?40:kind==='save'?25:0;emit('super',{p,kind,back:!!back})}, // a save only keeps the ball alive, so some spirit stays
  next(h=me){if(!h)return'spike';if(M.phase==='serve'&&server()===h)return'serve';return starOf(h)?.[2]||{S:'set',L:'save'}[h.role]||'spike'}, // what the button would most likely give you now
  /* A hard ball is on its way to the floor: who throws themselves at it? */
  hero(t,f){if(!this.on()||t.out)return null;if(t.back){const l=t.men.filter(p=>!p.y).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-(hand(a)?60:0)-Math.hypot(b.x-f.x,b.z-f.z)+(hand(b)?60:0));return l[0]||null}if(!this.ready(t))return null;const far=p=>Math.hypot(p.x-f.x,p.z-f.z)-60,can=p=>p&&!front(p)&&!p.y&&far(p)<RUN*2.3*Math.max(0,f.t-.04);
    if(!t.side||M.duo){const h=handOf(t);return t.armed&&can(h)?h:null}const l=t.men.filter(can).sort((a,b)=>far(a)-far(b)),p=l.find(q=>starOf(q)?.[2]==='save')||l[0];return p&&(!t.side||!this.coming(t.side))&&this.fires(p,'save')?p:null},
  point(side,what){const a=T[side],b=T[1-side],d=M.score[side]-M.score[1-side];this.add(a,/kill|ace|block|tool/.test(what)?13:8);this.add(b,d>3?15:9)}, // falling behind stirs them up
  touch(p,n,q,hard){this.add(p.t,n!==1?1:hand(p)?[1,3,7][q]+(hard?5:0):hard?6:2)}
};
/* The name of a move, painted with a wide brush: the letters sit unevenly, and the bristles leave dry streaks */
const Brush={
  paint(cv,text,col,edge,foe){
    const q=Math.min(2,devicePixelRatio||1),w=cv.width=Math.max(2,Math.round(cv.clientWidth*q)),h=cv.height=Math.max(2,Math.round(cv.clientHeight*q)),c=cv.getContext('2d'),words=text.split(' ');let s=0;const rnd1=(()=>{for(const k of text)s=s*31+k.charCodeAt(0)|0;return()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;return(s>>>1)/2147483648}})();
    const lines=words.length>2?[words.slice(0,-1).join(' '),words.at(-1)]:words,font=z=>`${z}px Knewave, "Barlow Condensed", sans-serif`;c.font=font(100);const wide=Math.max(...lines.map(l=>c.measureText(l).width)),z=Math.min(w*.88/wide*100,h*.78/lines.length);
    const layer=document.createElement('canvas');layer.width=w;layer.height=h;const g=layer.getContext('2d'),put=f=>lines.forEach((l,i)=>{g.font=font(z);const W1=g.measureText(l).width;let x=foe?w*.05+i*z*.25:w*.95-W1-(lines.length-1-i)*z*.25;const y=h*.5+(i-(lines.length-1)/2)*z*.92+z*.33;s=i*977+text.length;
      for(const k of l){const r=rnd1(),e=rnd1(),a=g.measureText(k).width;g.save();g.translate(x+a/2,y+(r-.5)*z*.10);g.rotate((e-.5)*.14);g.scale(1+(r-.5)*.1,1+(e-.5)*.18);g.textAlign='center';f(k);g.restore();x+=a}});
    g.lineJoin='round';put(k=>{g.strokeStyle='#0d0b12';g.lineWidth=z*.25;g.strokeText(k,0,0)});put(k=>{g.fillStyle=edge;g.fillText(k,0,0)}); // what shows through the dry streaks
    const top=document.createElement('canvas');top.width=w;top.height=h;const ink1=g.getImageData?top.getContext('2d'):null;{const keep=g.canvas;ink1.drawImage(keep,0,0);g.clearRect(0,0,w,h);put(k=>{g.fillStyle=g.strokeStyle=col;g.lineWidth=z*.035;g.strokeText(k,0,0);g.fillText(k,0,0)})}
    g.globalCompositeOperation='destination-out';g.lineCap='round';for(let i=0;i<90;i++){const x=rnd1()*w,y=rnd1()*h,l=z*(.3+rnd1()*1.1);g.globalAlpha=.3+rnd1()*.5;g.lineWidth=Math.max(.8,z*.004+rnd1()*rnd1()*z*.016);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y-z*.07*rnd1(),x+l,y-z*.05);g.stroke()}g.globalAlpha=1;g.globalCompositeOperation='source-over';
    c.save();c.translate(w/2,h/2);c.rotate(-.10);c.translate(-w/2,-h/2);c.drawImage(top,0,0);c.drawImage(layer,0,0);
    c.fillStyle=col;for(let i=0;i<16;i++){const x=w*(foe?.05:.25)+rnd1()*w*.7,y=h*(rnd1()<.5?.06+rnd1()*.12:.82+rnd1()*.12),r=z*(.01+rnd1()*rnd1()*.06);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}c.restore()},
  /* torn edges for the panel: a path in a box of w by h, always the same tear */
  tear(w,h,d){const p=new Path2D(),n=26,o=(i,k)=>(Math.sin(i*2.3+k)*.5+Math.sin(i*5.7+k*3)*.35+Math.sin(i*11.9+k)*.25);p.moveTo(-9,d+o(0,1)*d*.6);for(let i=0;i<=n;i++){const x=i/n*w;p.lineTo(x,d+o(i,1)*d*.7);p.lineTo(x+w/n*.55,d+o(i+.5,2)*d*.7)}p.lineTo(w+9,h-d);for(let i=n;i>=0;i--){const x=i/n*w;p.lineTo(x,h-d-o(i,4)*d*.7);p.lineTo(x-w/n*.4,h-d-o(i+.5,5)*d*.7)}p.closePath();return p}
};
