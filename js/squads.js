'use strict';
/* Up to eleven made-up players for every team, and the changes you make to them. Order: outside, outside, middle, middle, opposite, setter, libero, then a reserve outside, middle, opposite and setter. */
const TONES=['#f0c8a8','#e4b28c','#d09a70','#b67d54','#93603f','#6e4531','#523427'], HUES={black:'#1e1817',dark:'#3a2821',brown:'#5e402b',light:'#8b6740',blond:'#c6a262',red:'#96492a',grey:'#8d8d90',blue:'#3d6fc4',pink:'#d9689a'};
const STYLE_NAMES={messy:'Messy',crop:'Short crop',spike:'Short and spiky',buzz:'Buzz cut',swept:'Swept to the side',quiff:'Brushed up',curtain:'Middle part',curls:'Curls',choppy:'Short and choppy',neat:'Straight fringe',bob:'Bob',lob:'Shoulder length',long:'Long',slick:'Tied back',pony:'Ponytail',bun:'Bun',braid:'Long plait',twin:'Two plaits',half:'Half up',side:'Side ponytail',pixie:'Pixie cut',tudung:'Tudung'}, EXTRAS={'':'Nothing extra',glasses:'Sports glasses',headband:'Headband'};
const SLOTS=[['maya','b','kai','a','leo','zoe','ivy','j','k','l','m'],['f','i','d','g','e','h','c','n','o','p','q']], JOBS=['Outside','Outside','Middle','Middle','Opposite','Setter','Libero','Reserve outside','Reserve middle','Reserve opposite','Reserve setter'];
const POOL={ // surnames, skin tones (light to dark), hair colours
  ar:['Acosta Ferreyra Molina Romero Ledesma Bustos Peralta Quiroga Medina Sosa Villalba',[1,2,1,2,3],'dark brown black light'], br:['Moura Pires Teixeira Barros Nogueira Ramalho Prado Antunes Siqueira Fonseca Guedes',[1,2,3,4,5,3],'black dark brown'],
  bg:['Iliev Marinov Stoyanov Kolev Vasilev Rusev Petkov Todorov Hristov Angelov Dimov',[0,1,1,2],'dark brown black light'], cm:['Mbarga Fotso Ndongo Essomba Tchami Ateba Nkeng Njoya Abena Bekono Manga',[5,6,5,6,4],'black'],
  ca:['Tremblay MacLeod Fraser Gagnon Campbell Singh Roy Lavoie Mercer Grant Wong',[0,1,0,3,5],'brown light blond dark red'], cn:['Lin Zhou Xu Sun He Guo Tang Ma Hu Gao Luo',[0,1,1,2],'black dark'],
  cu:['Valdés Ortega Rojas Cabrera Peña Duarte Fuentes Batista Lezcano Montes Serrano',[3,4,5,6,5],'black dark'], cz:['Novák Dvořák Černý Kučera Horák Veselý Beneš Pokorný Marek Hájek Jelínek',[0,0,1],'brown light blond dark'],
  fr:['Moreau Girard Fontaine Lambert Roussel Blanc Mercier Chevalier Renard Diallo Perrin',[0,1,4,5,1],'dark brown black light'], de:['Becker Vogel Hartmann Krüger Lorenz Seidel Winter Brandt Keller Ziegler Albrecht',[0,0,1,4],'light blond brown dark'],
  in:['Sharma Nair Reddy Khan Patil Thomas Bose Menon Yadav Gill Das',[3,4,3,5,4],'black'], id:['Pratama Wijaya Santoso Hidayat Siregar Setiawan Gunawan Nugroho Lubis Saputra Halim',[2,3,3,4],'black dark'],
  it:['Conti Greco Ferri Marchetti Bellini Fontana Gallo Rinaldi Moretti Longo Serra',[0,1,1,2],'dark brown black light'], jp:['Mori Fujita Okada Endo Kubo Ueda Hara Noda Hirano Sugi Arai',[0,1,1],'black dark'],
  nl:['de|Vries Bakker Visser Smit Mulder Bos Dekker Kuipers Hoekstra Postma Blom',[0,0,1,5],'blond light brown'],
  ph:['Reyes Santos Cruz Mendoza Garcia Ramos Villanueva Bautista Navarro Aquino Salazar',[2,3,3,4],'black dark'], pl:['Mazurek Pawlak Sikora Lisowski Zaremba Kowalik Urban Borowski Gajda Wrona Czajka',[0,0,1],'light blond brown dark'],
  rs:['Ilić Marković Đurić Savić Tomić Lukić Pavlović Nikolić Stanić Perić Jović',[0,1,1],'dark brown black'], kr:['Kang Yoon Seo Cho Baek Shin Moon Han Oh Noh Ahn',[0,1,1],'black dark'],
  th:['Srisuk Chaiyo Wongsa Thongdee Boonmee Saetang Kamol Phanit Rattana Somchai Intha',[2,3,2,4],'black dark'], tr:['Kaya Demir Aydın Arslan Polat Çelik Koç Şahin Yıldız Doğan Aksoy',[0,1,2,2],'dark black brown'],
  ua:['Bondar Melnyk Shevchuk Tkach Moroz Lysenko Kravets Rudenko Hnatiuk Savchuk Petrenko',[0,0,1],'light brown blond dark'], us:['Carter Hayes Brooks Foster Reed Morgan Ellis Walker Price Jordan Lopez',[0,1,3,5,6],'dark brown blond black']
};
const made={};
/* How a player's face works under pressure. Some are written down; the rest follow from what the player is known for */
function faceFrom(p,i){const b=(p.bio||'').toLowerCase(),has=q=>q.test(b);
  return has(/calm|quiet|patient|steady|robotic|calculat|textbook|analy|strateg|angles|error-free/)?'cool':has(/loud|passion|cannon|thunder|powerhouse|rival|fires up|wild|explosive|aggressive/)?'roar':has(/cheerful|flashy|trash|sneaky|smooth|tiny|energetic|trick|decept/)?'grin':has(/iron|tireless|unshak|anchor|discipl|accurate|tactic|precision|absorbs|always/)?'firm':i===6||has(/fearless|never|rescue|dive/)?'teeth':['shout','teeth','shout','roar','firm','shout','grin'][(p.name.length*3+p.num)%7]}
const members=side=>SLOTS[side].filter(l=>!FOLK[l].none); // most squads have eleven players, some have nine
function squadOf(k){ // the team as it comes
  if(made[k])return made[k];if(k==='my'||TEAMS[k].state)return made[k]=students(k);
  let s=[...k+'squad'].reduce((a,c)=>(a*31+c.charCodeAt(0))%2147483647,11);const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<6;i++)r();
  const mix=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l},[names,tones,hues]=POOL[k],hs=hues.split(' '),num=mix([...Array(20).keys()].map(i=>i+1)),cuts=mix(['spike','swept','quiff','curtain','curls','buzz','spike','bob','pony','long','bun']),first=mix(tones);
  return made[k]=names.split(' ').map((name,i)=>{const tone=TONES.indexOf(TONES[first[i%first.length]]),hue0=hs[r()*hs.length|0],hair=HUES[tone>3&&!['black','dark'].includes(hue0)?'dark':hue0],style=cuts[i],pale=['light','blond','red'].some(h=>HUES[h]===hair),long=['bob','pony','long','bun'].includes(style),q=r();
    const turn={pony:['pony','braid','side'],long:['half','braid','long'],bob:['bob','pixie','bob'],bun:['bun','twin','bun']}[style];return{name:name.replace('|',' '),num:num[i],skin:TONES[first[i%first.length]],hair,style:turn?turn[(num[i]+i)%3]:style,eyes:pale?['#5f86a8','#6b8a62','#7a6a4c'][r()*3|0]:['#4a2f20','#5b3a24','#3a2519'][r()*3|0],big:i===2||i===3||i===8?1.09:i===4||i===9?1.05:i===6?.95:1,
      lash:long||q<.2?1:0,brow:q<.4?11:8,eye:[.97+r()*.1,.82+r()*.3,r()*.16-.03,.9+r()*.15],head:[.98+r()*.05,.97+r()*.09,.94+r()*.12],extra:q>.9?'glasses':q>.8?'headband':'',mark:q>.42&&q<.5?'freckles':q>.5&&q<.56?'mole':''}});
}
let friendSquad=null; // the names and looks your friend chose for their team, in a match on two phones
const roster=k=>careerMe(k,squadOf(k).map((p,i)=>({...p,...(p.none?{}:(friendSquad&&friendSquad.k===k?friendSquad.list:cfg.squads?.[k])?.[i]||{})})));
function cast(k,side){roster(k).forEach((p,i)=>{const l=SLOTS[side][i];Object.assign(FOLK[l],{mark:'',extra:'',lash:0,gear:null,rival:false,from:null,full:'',bio:'',cap:false,act:'',stance:0,none:false,face:faceFrom(p,i),...p,...(p.style==='tudung'?{lash:1,extra:p.extra==='headband'?'':p.extra}:{})});if(!p.none)ownLook(FOLK[l]);forgetFace(l)})}
/* What sets one player apart from the next: the shape of eyes, brows and lips, how they smile or sulk, how a tudung is worn, knee pads and wristbands.
   It follows from the name, so the same player always looks the same */
function ownLook(k){
  const r=seeded((k.full||k.name)+'own'),pick=(...l)=>l[Math.min(l.length-1,r()*l.length|0)];
  k.own={joy:pick('joy','joy','beam','beam','wink'),sad:pick('sad','sad','pout','grit'),calm:/roar|firm|cool/.test(k.face)?'calm':pick('calm','smile','smile')};k.wow=/shout|grin|teeth|calm/.test(k.face)&&r()<.6;
  k.pad=pick('','','white','kit');k.band=pick('','','','white','trim');k.warm='';k.veil=0;k.arch=k.lid=k.lipW=k.lipH=0;k.moleAt=null;if(!k.lash)return;
  const old=k.eye||[1,1.05,.05,1],wide=r(),asian=k.from?.asian??.4;k.eye=[.95+r()*.15,.88+wide*.30,-.05+r()*.20,.92+wide*.16];k.head=[.98+r()*.04,.95+r()*.09,.92+r()*.09];
  k.lash=pick(1,1,2,3);k.brow=4.4+r()*3.8;k.arch=-3+r()*9;k.lid=r()<asian*.35?0:r()*5;k.lipW=.88+r()*.24;k.lipH=.88+r()*.30;k.mark=pick('','','','dimples','dimples','mole','freckles');if(k.mark==='freckles'&&TONES.indexOf(k.skin)>3)k.mark='dimples';
  k.moleAt=pick([168,6],[92,-2],[150,30],[108,26]);k.veil=pick(0,1,2,3);if(k.style!=='tudung')k.warm=pick('','','','dark','white');
}
function cleanPlayer(p){const q={};if(typeof p.name==='string'&&p.name.trim())q.name=p.name.slice(0,12);if(p.num>=1&&p.num<=99)q.num=p.num|0;if(TONES.includes(p.skin))q.skin=p.skin;if(/^#[0-9a-f]{6}$/i.test(p.hair))q.hair=p.hair;if(STYLE_NAMES[p.style])q.style=p.style;if(p.extra in EXTRAS)q.extra=p.extra;return q}
function cleanSquads(){ // saved changes are checked before they are used
  const out={},src=cfg.squads&&typeof cfg.squads==='object'?cfg.squads:{};
  for(const k in src)if(TEAMS[k])for(const i in src[k]){const p=src[k][i];if(!(i>=0&&i<11)||!p)continue;const q=cleanPlayer(p);(out[k]=out[k]||{})[i]=q}
  cfg.squads=out;
}

/* Every player has strengths: power, passing, speed and stamina. They add up to nothing over a squad, so no team gains by them, but who you play where matters. */
const TRAITS={pow:['Power','Hits harder'],dig:['Passing','Cleaner passes'],spd:['Speed','Runs faster'],sta:['Stamina','Tires later']},traitBox={};
function traitsOf(l){const k=FOLK[l],id=k.name+k.num+k.skin;if(traitBox[l]?.id===id)return traitBox[l];const r=seeded(id+l),t={id},i=Math.max(0,...SLOTS.map(q=>q.indexOf(l))),job=i===6?[-.7,.75,.35,0]:i===2||i===3?[.4,-.45,-.25,0]:i===4||i===5?[.5,-.1,0,0]:i===0||i===1?[-.3,.1,.1,.1]:[0,.05,.1,0];
  Object.keys(TRAITS).forEach((q,n)=>t[q]=clamp(job[n]+(r()+r()-1)*.75,-1,1));const m=(t.pow+t.dig+t.spd+t.sta)/4;for(const q in TRAITS)t[q]=clamp(t[q]-m*.6,-1,1);return traitBox[l]=t}
const rated=(l,q)=>Math.round(78+15*traitsOf(l)[q]), ratingOf=l=>{const v=Object.keys(TRAITS).map(q=>rated(l,q)).sort((a,b)=>b-a);return Math.round(v[0]*.4+v[1]*.3+v[2]*.2+v[3]*.1)};
function traitCard(l){return`<div class="ovr"><b>${ratingOf(l)}</b><small>overall</small></div><div class="bars">`+Object.entries(TRAITS).map(([q,[a]])=>`<div><span>${a}</span><i><u style="width:${rated(l,q)-40}%"></u></i><b>${rated(l,q)}</b></div>`).join('')+'</div>'+starLine(l)}
function starLine(l){const i=SLOTS[0].indexOf(l),m=starLook(l,KIT.key,['O','O','M','M','P','S','L','O','M','P','S'][i]);return(m?`<p class="star"><span>Own move: ${m[2]}</span> <b data-own>${m[0]}</b></p>`:'')+Combo.line(l)}
