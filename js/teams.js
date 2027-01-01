'use strict';
/* National teams: their flags, colours and way of playing. The players are made up. */
const STYLES={ // how a team leans: [what you are told, changes to how it plays]
  wall:['Tall blockers. Hit around their hands.',l=>{l.block=Math.min(.8,l.block+.15)}],
  power:['Hard hitters. Get your passes up early.',l=>{l.pow*=1.05;l.wild*=.9;l.spike=Math.min(.98,l.spike+.05)}],
  speed:['Quick feet and a fast attack.',l=>{l.spd*=1.04;l.react*=.85}],
  floor:['They dig nearly everything. Be patient.',l=>{l.err*=.92;l.save=Math.min(.8,l.save+.15)}],
  serve:['Heavy servers who aim for the gaps.',l=>{l.serve=[l.serve[0]+.1,Math.min(.93,l.serve[1]+.08)];l.smart=Math.min(.95,l.smart+.1)}]
};
const N=(name,code,kit,trim,shorts,tint,style)=>({name,code,kit,trim,shorts,tint,style}), WHITE='#fffdf5';
const TEAMS={
  ar:N('Argentina','ARG','#6db4e8',WHITE,'#1d2a4d','#7dbdea','floor'),
  br:N('Brazil','BRA','#f7d117','#12813f','#1f3fa8','#58b878','power'),
  bg:N('Bulgaria','BUL','#f4f1e8','#1c8a5a','#1c8a5a','#6dbd98','power'),
  cm:N('Cameroon','CMR','#0f7a4a','#ffd23e','#c8202c','#5fb68c','wall'),
  ca:N('Canada','CAN','#d52b1e',WHITE,'#1f1f28','#ea8078','wall'),
  cn:N('China','CHN','#d92b20','#ffd23e','#d92b20','#ec8a6c','wall'),
  cu:N('Cuba','CUB','#b3152a',WHITE,'#1d3f9a','#7f9ee0','power'),
  cz:N('Czechia','CZE','#1d3f8a','#e0303c','#e0303c','#7f9bdc','serve'),
  fr:N('France','FRA','#2348a8','#e63946','#f4f1e8','#86a5ea','floor'),
  de:N('Germany','GER','#23232b','#e8b923','#c8202c','#e8bf4e','serve'),
  in:N('India','IND','#2f7fd6','#f58a2c','#1d3f7a','#f2a765','speed'),
  id:N('Indonesia','INA','#d8232f',WHITE,'#f4f1e8','#ec8686','speed'),
  it:N('Italy','ITA','#1f5fd0',WHITE,'#1f5fd0','#7faaf0','serve'),
  jp:N('Japan','JPN','#cf2030',WHITE,'#1f2430','#ee9298','speed'),
  my:N('Malaysia','MAS','#1d2f80','#ffc928','#15193a','#8ea0ee','speed'),
  nl:N('Netherlands','NED','#f36c21',WHITE,'#1d2a4d','#f7a26f','wall'),
  ph:N('Philippines','PHI','#1f3fa8','#ffd23e','#1f3fa8','#82a0ea','speed'),
  pl:N('Poland','POL','#f4f1e8','#d4213d','#d4213d','#ea8794','power'),
  rs:N('Serbia','SRB','#c7243a','#24408e','#24408e','#8fa6de','wall'),
  kr:N('South Korea','KOR','#f4f1e8','#c8243c','#1f3f8f','#93aede','floor'),
  th:N('Thailand','THA','#39329a','#e84a5a','#39329a','#a39ce6','speed'),
  tr:N('Türkiye','TUR','#d81f2a',WHITE,WHITE,'#ea7d80','serve'),
  ua:N('Ukraine','UKR','#ffd83a','#1f62c4','#1f62c4','#7fb0ee','floor'),
  us:N('USA','USA','#1b2a5c','#d0263a','#1b2a5c','#90a4da','power')
};
const NATIONS=Object.keys(TEAMS); // the school teams join the list in states.js

/* ---------- Flags, drawn 90 by 60 ---------- */
const flagArt=(()=>{
  const bands=(...l)=>c=>{const n=l.reduce((a,q)=>a+(q[1]||1),0);let y=0;for(const q of l){const h=60*(q[1]||1)/n;c.fillStyle=q[0]||q;c.fillRect(0,y,90,h+.3);y+=h}};
  const H=(...l)=>bands(...l.map(q=>Array.isArray(q)?q:[q,1])),V=(...l)=>c=>l.forEach((q,i)=>{c.fillStyle=q;c.fillRect(i*90/l.length,0,90/l.length+.3,60)});
  const disc=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
  const star=(c,x,y,r,col,rot=0,n=5,q=.382)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<n*2;i++){const a=rot-Math.PI/2+i*Math.PI/n,k=i&1?r*q:r;c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}c.fill()};
  const poly=(c,col,...p)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
  const also=(...f)=>c=>f.forEach(q=>q(c));
  return{
    ar:also(H('#74acdf','#fff','#74acdf'),c=>star(c,45,30,7.6,'#f6b40e',0,16,.6)),
    br:c=>{c.fillStyle='#009739';c.fillRect(0,0,90,60);poly(c,'#fedd00',45,5,82,30,45,55,8,30);disc(c,45,30,14,'#012169');c.save();c.beginPath();c.arc(45,30,14,0,TAU);c.clip();c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(38,58,31,0,TAU);c.stroke();for(const [x,y] of [[38,34],[42,38],[47,36],[52,38],[45,41],[36,38],[50,25]])star(c,x,y,1.3,'#fff');c.restore()},
    bg:H('#fff','#00966e','#d62612'), cm:also(V('#007a5e','#ce1126','#fcd116'),c=>star(c,45,30,8.5,'#fcd116')),
    ca:c=>{c.fillStyle='#fff';c.fillRect(0,0,90,60);c.fillStyle='#d52b1e';c.fillRect(0,0,22.5,60);c.fillRect(67.5,0,22.5,60);const p=[[90,2030],[45,1167],[156,1069],[1015,1220],[899,900],[919,827],[1860,65],[1648,-34],[1614,-113],[1800,-685],[1258,-570],[1185,-608],[1080,-855],[657,-401],[546,-458],[750,-1510],[423,-1321],[332,-1348],[0,-2000]];c.beginPath();for(const [x,y] of p)c.lineTo(45-x/80,30+y/80);for(const [x,y] of p.slice().reverse())c.lineTo(45+x/80,30+y/80);c.fill()},
    cn:c=>{c.fillStyle='#ee1c25';c.fillRect(0,0,90,60);star(c,15,15,9,'#ffde00');for(const [x,y] of [[30,6],[36,12],[36,21],[30,27]])star(c,x,y,3,'#ffde00',Math.atan2(15-y,15-x)+Math.PI/2)},
    cu:also(H('#002a8f','#fff','#002a8f','#fff','#002a8f'),c=>{poly(c,'#cf142b',0,0,52,30,0,60);star(c,17,30,9,'#fff')}),
    cz:also(H('#fff','#d7141a'),c=>poly(c,'#11457e',0,0,45,30,0,60)), fr:V('#0055a4','#fff','#ef4135'), de:H('#000','#dd0000','#ffce00'),
    in:also(H('#ff9933','#fff','#138808'),c=>{c.strokeStyle='#000080';c.lineWidth=1.4;c.beginPath();c.arc(45,30,8.2,0,TAU);c.stroke();c.lineWidth=.5;c.beginPath();for(let i=0;i<24;i++){const a=i*TAU/24;c.moveTo(45,30);c.lineTo(45+Math.cos(a)*8,30+Math.sin(a)*8)}c.stroke();disc(c,45,30,1.6,'#000080')}),
    id:H('#e70011','#fff'), it:V('#009246','#fff','#ce2b37'), jp:c=>{c.fillStyle='#fff';c.fillRect(0,0,90,60);disc(c,45,30,18,'#bc002d')},
    my:c=>{for(let i=0;i<14;i++){c.fillStyle=i&1?'#fff':'#cc0001';c.fillRect(0,i*60/14,90,60/14+.2)}c.fillStyle='#010066';c.fillRect(0,0,45,60*8/14);disc(c,18,17,11,'#ffcc00');disc(c,21.6,17,9.6,'#010066');star(c,29,17,8.4,'#ffcc00',0,14,.55)},
    nl:H('#ae1c28','#fff','#21468b'),
    ph:also(H('#0038a8','#ce1126'),c=>{poly(c,'#fff',0,0,52,30,0,60);disc(c,17.5,30,5,'#fcd116');c.strokeStyle='#fcd116';c.lineWidth=1.8;c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8;c.moveTo(17.5+Math.cos(a)*6,30+Math.sin(a)*6);c.lineTo(17.5+Math.cos(a)*10,30+Math.sin(a)*10)}c.stroke();star(c,5,9.5,3,'#fcd116',.5);star(c,5,50.5,3,'#fcd116',2.6);star(c,44,30,3,'#fcd116',Math.PI/2)}),
    pl:H('#fff','#dc143c'), rs:H('#c6363c','#0c4076','#fff'),
    kr:c=>{c.fillStyle='#fff';c.fillRect(0,0,90,60);const t=Math.atan(2/3);c.save();c.translate(45,30);c.save();c.rotate(t);c.fillStyle='#cd2e3a';c.beginPath();c.arc(0,0,15,Math.PI,TAU);c.fill();c.fillStyle='#0047a0';c.beginPath();c.arc(0,0,15,0,Math.PI);c.fill();disc(c,-7.5,0,7.5,'#cd2e3a');disc(c,7.5,0,7.5,'#0047a0');c.restore();c.fillStyle='#000';
      for(const [a,bars] of [[Math.PI+t,'111'],[-t,'010'],[t,'000'],[Math.PI-t,'101']]){c.save();c.rotate(a);for(let i=0;i<3;i++){const x=23.6+i*3.75;if(bars[i]==='1')c.fillRect(x,-7.5,2.5,15);else{c.fillRect(x,-7.5,2.5,6.9);c.fillRect(x,.6,2.5,6.9)}}c.restore()}c.restore()},
    th:H('#a51931','#f4f5f8',['#2d2a4a',2],'#f4f5f8','#a51931'),
    tr:c=>{c.fillStyle='#e30a17';c.fillRect(0,0,90,60);disc(c,31,30,15,'#fff');disc(c,34.8,30,12,'#e30a17');star(c,51,30,7.5,'#fff',-Math.PI/2)},
    ua:H('#0057b7','#ffd700'),
    us:c=>{for(let i=0;i<13;i++){c.fillStyle=i&1?'#fff':'#b31942';c.fillRect(0,i*60/13,90,60/13+.2)}c.fillStyle='#0a3161';c.fillRect(0,0,36,60*7/13);for(let j=0;j<9;j++)for(let i=0;i<(j&1?5:6);i++)star(c,3+i*6+(j&1?3:0),3.2+j*3.23,1.5,'#fff')}
  };
})();
const flagUrl={};
function flag(k){if(!flagUrl[k]){const c=document.createElement('canvas');c.width=270;c.height=180;const g=c.getContext('2d');g.scale(3,3);flagArt[k](g);flagUrl[k]=c.toDataURL()}return`<img class="flag" src="${flagUrl[k]}" alt="">`}

/* ---------- Dressing the two teams ---------- */
const rgb=h=>{const c=C(h);return[c.r,c.g,c.b]},apart=(a,b)=>{const p=rgb(a),q=rgb(b);return Math.hypot((p[0]-q[0])*1.1,(p[1]-q[1])*1.4,(p[2]-q[2])*.9)},pale=h=>{const [r,g,b]=rgb(h);return r*.3+g*.59+b*.11>.55},inkOn=h=>pale(h)?'#14141b':'#fffdf5';
let KIT={},LIB={},FOE={};
function away(t,home){ // a second shirt when the colours are too close
  if(apart(t.kit,home.kit)>.55)return{...t};
  for(const kit of [t.trim,'#f4f1e8','#23232b'])if(apart(kit,home.kit)>.55)return{...t,kit,trim:apart(t.kit,kit)>.4?t.kit:t.shorts,shorts:kit};
  return{...t};
}
let LIBF={};
let worn='';
function dress(a,b){ // your team, their team
  const t=TEAMS[a]||TEAMS.sgr,o=TEAMS[b]||TEAMS.jhr,id=a+b+(inCareer?'career'+cfg.role:'');if(worn===id)return;worn=id;
  KIT={...t,key:a};FOE={...away(o,t),key:b};
  const pick=[t.trim,t.shorts,'#f5832a','#2f9e8f',WHITE,'#23232b'].find(c=>apart(c,KIT.kit)>.6&&apart(c,FOE.kit)>.5)||t.trim;LIB={...KIT,kit:pick,shorts:pick,trim:apart(KIT.kit,pick)>.4?KIT.kit:inkOn(pick)};
  const alt=[o.trim,o.shorts,'#2f9e8f','#f5832a',WHITE,'#23232b'].find(c=>apart(c,FOE.kit)>.6&&apart(c,KIT.kit)>.5)||FOE.trim;LIBF={...FOE,kit:alt,shorts:alt,trim:apart(FOE.kit,alt)>.4?FOE.kit:inkOn(alt)};
  cast(a,0);cast(b,1);
  paintArena(KIT,FOE);
}
const other=(...not)=>{const l=group(not[0]||'sgr').filter(k=>!not.includes(k));return l[Math.random()*l.length|0]};
const skill=(list,l)=>{const i=Math.min(1,l|0),t=l-i,o={};for(const k in list[0]){const a=list[i][k],b=list[i+1][k];o[k]=Array.isArray(a)?a.map((v,n)=>lerp(v,b[n],t)):lerp(a,b,t)}return o};
const brain=(list,l,team)=>{const o=skill(list,l);STYLES[TEAMS[team]?.style||'speed'][1](o);return o};

/* ---------- The National Cup for the sixteen schools, or the World Cup when you play as a country: four rounds ---------- */
const cupName=()=>TEAMS[myTeam()].state?'National Cup':'World Cup';
const ROUNDS=['Round of 16','Quarter-final','Semi-final','Final'],CUPLVL=[[0,0,.3,.6],[0,.4,.8,1.3],[.8,1.2,1.6,2]];
function newCup(team){const rest=group(team).filter(k=>k!==team),t=[team];while(t.length<16)t.push(rest.splice(Math.random()*rest.length|0,1)[0]);const i=Math.random()*16|0;[t[0],t[i]]=[t[i],t[0]];return{team,r:0,w:[t]}}
const cupOk=c=>c&&Array.isArray(c.w)&&c.r>=0&&c.r<4&&c.w[c.r]&&c.w[c.r].length===16>>c.r&&c.w.flat().every(k=>TEAMS[k]&&group(k)===group(c.team))&&c.w[c.r].includes(c.team);
const cupFoe=c=>{const l=c.w[c.r],i=l.indexOf(c.team);return l[i^1]};
function cupWin(c){const l=c.w[c.r],n=[];for(let i=0;i<l.length;i+=2)n.push(l[i]===c.team||l[i+1]===c.team?c.team:l[i+(Math.random()<.5?1:0)]);c.r++;c.w[c.r]=n}
