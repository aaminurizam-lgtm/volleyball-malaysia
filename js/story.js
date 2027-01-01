'use strict';
/* The career as a story: short talks in the hall between matches, with your captain, a friend, the coach and your rival.
   Each scene is a list of lines: who, how they feel, the words in English and in Malay. {me} {cap} {pal} {team} {school} {foe} {rival} are filled in.
   Who: C the coach, K the captain, F a friend, R the rival, M you. */
const SCENES={
  start:{name:['A new player','Pemain baharu'],lines:[
    ['C','calm','So you are {me}. Welcome to {school}. Practice starts at four, every day.','Jadi kamulah {me}. Selamat datang ke {school}. Latihan mula pukul empat, setiap hari.'],
    ['K','grin','I am {cap}, the captain. Do not worry, nobody here bites. Well, {pal} might.','Saya {cap}, kapten pasukan. Jangan risau, tiada siapa di sini menggigit. Kecuali {pal}, mungkin.'],
    ['F','teeth','Only when we lose a ball we could have saved!','Hanya bila kita terlepas bola yang boleh diselamatkan!'],
    ['C','cool','What do you want from volleyball, {me}?','Apa yang kamu mahu daripada bola tampar, {me}?'],
    ['M','firm','To play for Malaysia.','Bermain untuk Malaysia.'],
    ['C','firm','Then it starts with the Zone league. The top two go through. Show me you can be one of them.','Kalau begitu, mulakan dengan Liga Zon. Dua teratas mara. Tunjukkan kamu mampu.'],
    ['K','shout','One team, one spirit!','Satu Pasukan, Satu Semangat!']]},
  first:{name:['The first whistle','Wisel pertama'],lines:[
    ['K','calm','First match. Nervous?','Perlawanan pertama. Gementar?'],
    ['M','sad','A little.','Sedikit.'],
    ['F','grin','Good. It means you care. If the ball comes at me, it is not touching this floor.','Bagus. Maknanya kamu ambil berat. Kalau bola datang ke arah saya, ia takkan cecah lantai.'],
    ['C','firm','Keep it simple. Pass, set, hit. Let {foe} make the mistakes.','Main mudah. Sangga, umpan, rejam. Biar {foe} yang buat silap.'],
    ['M','shout','Let us go!','Ayuh!']]},
  win1:{name:['That sound','Bunyi itu'],lines:[
    ['F','shout','Did you hear the hall when the last point dropped?','Dengar tak sorakan dewan masa mata terakhir tadi?'],
    ['M','joy','I want to hear it again.','Saya nak dengar lagi.'],
    ['K','grin','Everybody does, after the first one. Now eat something. We train tomorrow.','Semua orang pun begitu selepas kali pertama. Sekarang pergi makan. Esok latihan.']]},
  loss1:{name:['The quiet bus','Bas yang sunyi'],lines:[
    ['M','sad','I let everybody down.','Saya mengecewakan semua orang.'],
    ['K','calm','There are six of us on court. Nobody loses alone.','Kita berenam di gelanggang. Tiada siapa kalah seorang diri.'],
    ['C','cool','Remember the three balls you wanted back. Tomorrow we practise those three.','Ingat tiga bola yang kamu mahu ulang. Esok kita berlatih tiga bola itu.'],
    ['M','firm','I will be there early.','Saya akan datang awal.']]},
  duel0:{name:['Number 13','Nombor 13'],lines:[
    ['R','cool','{team}? I asked for a hard match today.','{team}? Saya minta lawan yang sukar hari ini.'],
    ['F','teeth','Who is that?','Siapa itu?'],
    ['K','firm','{rival}, number 13. Hits everything, forgets nothing. Do not listen. Watch the shoulder, not the mouth.','{rival}, nombor 13. Rejam semua bola, ingat semuanya. Jangan dengar. Tengok bahu, bukan mulut.'],
    ['R','grin','You are the new one. {me}, right? I will remember that when I write down my points.','Kamu yang baharu itu. {me}, kan? Saya akan ingat bila saya kira mata saya.'],
    ['M','firm','Write it after the last ball.','Kiralah selepas bola terakhir.'],
    ['R','roar','See you at the net!','Jumpa di jaring!']]},
  won0:{name:['A name to remember','Nama untuk diingati'],lines:[
    ['R','teeth','One match. That is all it was.','Satu perlawanan. Itu saja.'],
    ['M','calm','Good game, {rival}.','Permainan yang bagus, {rival}.'],
    ['R','firm','Do not be kind. Be better next time, because I will be.','Jangan berbaik-baik. Jadi lebih baik lain kali, sebab saya pun akan begitu.'],
    ['F','grin','I think you just made a friend.','Rasanya kamu baru dapat kawan.'],
    ['K','cool','A rival. That is worth more.','Seorang pesaing. Itu lebih berharga.']]},
  lost0:{name:['One step behind','Selangkah di belakang'],lines:[
    ['R','grin','Good effort. Really. But I read you like a book.','Usaha yang bagus. Betul. Tapi saya boleh baca permainan kamu.'],
    ['M','teeth','Then I will write a new one.','Kalau begitu saya akan tulis yang baharu.'],
    ['C','cool','You hit the same corner four times. So change corners, and get up.','Kamu rejam ke penjuru yang sama empat kali. Jadi tukar penjuru, dan bangun.'],
    ['M','firm','Again tomorrow, Coach?','Esok lagi, Cikgu?'],
    ['C','calm','Again tomorrow.','Esok lagi.']]},
  up1:{name:['The whole country','Seluruh negara'],lines:[
    ['K','joy','Through! The National schools league! I have waited two years for this.','Mara! Liga Sekolah Kebangsaan! Dua tahun saya tunggu saat ini.'],
    ['F','shout','New halls, new hitters, new floors to slide on!','Dewan baharu, perejam baharu, lantai baharu untuk saya terjun!'],
    ['C','firm','Every team there won its zone. Nobody will be surprised by you any more. So surprise yourselves.','Semua pasukan di sana juara zon. Tiada siapa akan terkejut dengan kamu lagi. Jadi kejutkan diri sendiri.'],
    ['M','firm','Then we train harder.','Kalau begitu kita berlatih lebih kuat.']]},
  fail:{name:['Once more from the start','Sekali lagi dari mula'],lines:[
    ['K','sad','So close. Third place feels worse than last.','Hampir sangat. Rasanya lebih pedih daripada tempat terakhir.'],
    ['C','calm','The table is empty again, and so is the floor. What do you see?','Jadual kosong semula, dan gelanggang pun kosong. Apa yang kamu nampak?'],
    ['M','firm','Another chance.','Satu lagi peluang.'],
    ['F','teeth','Then what are we waiting for?','Habis, tunggu apa lagi?']]},
  train:{name:['After practice','Selepas latihan'],lines:[
    ['F','calm','Lights are off, the cleaner wants to go home, and you are still serving.','Lampu dah padam, pak cik dewan nak balik, dan kamu masih berlatih servis.'],
    ['M','teeth','One more. I nearly have it.','Satu lagi. Saya hampir dapat.'],
    ['F','grin','That is what you said twenty balls ago. Fine. I will pass, you hit.','Itu yang kamu cakap dua puluh bola tadi. Baiklah. Saya sangga, kamu rejam.'],
    ['M','joy','Best friend a player ever had.','Kawan terbaik seorang pemain.']]},
  duel1:{name:['A different look','Pandangan berbeza'],lines:[
    ['R','firm','You made it here. I hoped you would.','Kamu sampai juga. Saya memang berharap begitu.'],
    ['M','cool','Missed me?','Rindu saya?'],
    ['R','grin','I missed having to jump properly. {team} make me work. Most teams do not.','Saya rindu lompat sungguh-sungguh. {team} buat saya berpeluh. Pasukan lain tidak.'],
    ['K','shout','Then get ready to sweat!','Kalau begitu, bersedia untuk berpeluh!']]},
  won1:{name:['Respect','Hormat'],lines:[
    ['R','sad','I had that last ball. I had it.','Bola terakhir tadi sepatutnya milik saya.'],
    ['M','calm','You nearly did.','Memang hampir.'],
    ['R','cool','What did you change? Your run-up is slower at the start.','Apa yang kamu ubah? Larian kamu lebih perlahan di awal.'],
    ['M','grin','You read it again. I will need a new book.','Kamu baca lagi. Saya perlukan buku baharu.']]},
  lost1:{name:['What the rival saw','Apa yang dilihat pesaing'],lines:[
    ['R','calm','You look at the corner before you hit it. Every time.','Kamu pandang penjuru sebelum merejam. Setiap kali.'],
    ['M','firm','Why are you telling me?','Kenapa beritahu saya?'],
    ['R','cool','Because beating you when you are bad at it is boring.','Sebab menang ke atas kamu yang cuai itu membosankan.'],
    ['F','grin','I hate that I like that one.','Geram pula saya suka orang itu.']]},
  up2:{name:['The Elite eight','Lapan elit'],lines:[
    ['C','firm','Elite league. People with notebooks will sit in the stands now. Do not play for the notebooks.','Liga Elit. Kini ada orang dengan buku catatan di tempat duduk. Jangan main untuk mereka.'],
    ['K','calm','Who do we play for, then?','Habis, kita main untuk siapa?'],
    ['C','joy','For the one next to you.','Untuk orang di sebelah kamu.'],
    ['F','shout','That is {me}, and {me} is standing on my foot!','Itu {me}, dan {me} sedang pijak kaki saya!']]},
  duel2:{name:['Two tickets','Dua tiket'],lines:[
    ['R','firm','They say the national team needs one more player.','Katanya pasukan kebangsaan perlukan seorang lagi pemain.'],
    ['M','cool','I heard two.','Saya dengar dua.'],
    ['R','grin','Then we had better both be good today.','Kalau begitu, elok kita berdua hebat hari ini.'],
    ['M','shout','Do not you dare go easy!','Jangan berani bermain sambil lewa!'],
    ['R','roar','Never have!','Tak pernah!']]},
  won2:{name:['The phone call','Panggilan telefon'],lines:[
    ['R','joy','My phone rang. A club abroad. They want me next season.','Telefon saya berbunyi. Kelab luar negara. Mereka mahu saya musim depan.'],
    ['M','joy','{rival}, that is huge!','{rival}, itu hebat!'],
    ['R','firm','It means the next time we meet, the flags will be bigger.','Maknanya bila kita bertemu lagi, benderanya lebih besar.']]},
  lost2:{name:['Head up','Angkat muka'],lines:[
    ['R','calm','Stand up. They are watching, and not only me.','Bangun. Mereka sedang memerhati, bukan saya sahaja.'],
    ['M','teeth','I lost.','Saya kalah.'],
    ['R','firm','You lost and nobody left the hall until the last ball. That is what they wrote down.','Kamu kalah, tapi tiada siapa keluar dewan sehingga bola terakhir. Itu yang mereka catat.']]},
  up3:{name:['The blue shirt','Jersi biru'],lines:[
    ['C','joy','A letter for you. Read it out.','Ada surat untuk kamu. Bacalah.'],
    ['M','sad','It says Malaysia. It says my name.','Tertulis Malaysia. Tertulis nama saya.'],
    ['C','calm','You told me on the first day. I wrote it down, in case you forgot.','Kamu beritahu saya pada hari pertama. Saya catat, kalau-kalau kamu lupa.'],
    ['M','firm','I did not forget.','Saya tidak pernah lupa.'],
    ['C','firm','Four countries stand in front of you, and the last one has a number 13. Go and show them our floor.','Empat negara menanti, dan yang terakhir ada nombor 13. Pergilah, tunjukkan semangat dewan kita.']]},
  abroad:{name:['New team-mates','Rakan baharu'],lines:[
    ['K','calm','So you are {me}. I watched you from the other side of the net once. I did not enjoy it.','Jadi kamulah {me}. Saya pernah tengok kamu dari seberang jaring. Tidak seronok langsung.'],
    ['F','grin','States do not matter here. There is one badge on the shirt.','Negeri tidak penting di sini. Hanya ada satu lencana di jersi.'],
    ['K','shout','For Malaysia, for victory!','Demi Malaysia, Demi Kemenangan!'],
    ['M','shout','For Malaysia, for victory!','Demi Malaysia, Demi Kemenangan!']]},
  duel3:{name:['The biggest flags','Bendera terbesar'],lines:[
    ['R','cool','Here we are. I play for {foe} now. I told you the flags would be bigger.','Sampai juga. Kini saya bermain untuk {foe}. Saya dah kata benderanya lebih besar.'],
    ['M','calm','You came a long way from the Zone league.','Jauh kamu datang dari Liga Zon.'],
    ['R','firm','I had someone to chase. So did you.','Saya ada seseorang untuk dikejar. Kamu pun.'],
    ['M','grin','One more time, then?','Sekali lagi, kalau begitu?'],
    ['R','roar','One more time. Do not blink!','Sekali lagi. Jangan berkelip!']]},
  lost3:{name:['Not the end','Bukan penamat'],lines:[
    ['K','sad','One match. We were one match away.','Satu perlawanan. Hanya satu perlawanan lagi.'],
    ['M','teeth','Same flag. Same floor. We ask them again.','Bendera yang sama. Gelanggang yang sama. Kita cabar lagi.'],
    ['K','firm','Then wipe your face, and let us go and ask.','Kalau begitu, lap muka kamu, dan mari kita cabar.']]},
  champ:{name:['Listen','Dengarlah'],lines:[
    ['K','shout','Champions! {me}, we are champions!','Juara! {me}, kita juara!'],
    ['R','calm','Well played. Really. I would only lose this one to you.','Syabas. Sungguh. Saya hanya rela kalah kepada kamu.'],
    ['M','joy','Same time next year, {rival}?','Masa yang sama tahun depan, {rival}?'],
    ['R','grin','I have already booked the hall.','Saya dah tempah dewan.'],
    ['F','calm','Shh. Listen. They are playing our song.','Syy. Dengar. Lagu kita sedang dimainkan.']]}
};
const Story={id:'',n:0,t:0,after:null,queue:[],cast:{},
  seen:()=>cfg.career.seen||(cfg.career.seen={}),
  /* What has to be told now: before a match, or on coming back to the career page */
  before(){const c=cfg.career,s=this.seen();this.rt='';if(careerFoe()===rivalTeam()&&!s['duel'+c.st])return'duel'+c.st;if(c.st===3&&!s.abroad)return'abroad';return!c.played&&!s.first?'first':''},
  due(){const c=cfg.career,s=this.seen(),e=c.ev;c.ev=null;const not=(...l)=>l.find(k=>SCENES[k]&&!s[k])||'';
    if(!e)return!c.played&&!c.tn?not('start'):'';if(e.train)return c.tn>2?not('train'):'';
    this.rt=e.rt||'';const l=e.champ?['champ']:[e.duel&&(e.win?'won':'lost')+e.st,e.up?'up'+c.st:e.fail&&'fail'];const q=l.filter(k=>k&&SCENES[k]&&!s[k]);return q.length?q:not(e.win?'win1':'loss1')},
  play(ids,after){ids=[ids].flat().filter(k=>SCENES[k]);if(!ids.length)return after();this.queue=ids.slice(1);this.after=after;this.id=ids[0];this.n=0;this.t=0;this.at=null;for(const k of ids)this.seen()[k]=1;save();show('story')},
  castOf(){ // who speaks: your captain and friend are whoever really stands beside you
    const me0=SLOTS[0][SEAT[cfg.role]],free=l=>l!==me0&&!FOLK[l].none,cap=['zoe','b','maya'].find(free),pal=['ivy','leo','b'].find(l=>free(l)&&l!==cap);return{M:me0,K:cap,F:pal,C:'boss',R:'zarul'}},
  fill(s){const q=this.castOf(),n=l=>FOLK[l].name;return s.replace(/\{(\w+)\}/g,(_,k)=>({me:n(q.M),cap:n(q.K),pal:n(q.F),team:KIT.name,school:KIT.school||KIT.name,foe:Lang.name(FOE.name),rival:RIVAL.name})[k])},
  form(){
    const s=SCENES[this.id];if(!s)return;const [who,mood,en,ms]=s.lines[this.n],q=this.castOf(),l=q[who],ours=who!=='R',t=ours?KIT:TEAMS[this.rt||rivalTeam()],col=who==='C'?'#2b3240':t.kit,i=Lang.on?1:0,box=$('storybox');
    $('storytitle').textContent=s.name[i];$('storywho').textContent=who==='C'?['Coach Rahman','Cikgu Rahman'][i]:who==='M'?`${FOLK[l].name}${[', you',', anda'][i]}`:FOLK[l].name;$('storytext').textContent=this.fill(i?ms:en);
    box.style.setProperty('--c',col);box.style.setProperty('--k',inkOn(col));box.className=/shout|roar/.test(mood)?'loud':'';void box.offsetWidth;box.classList.add('in');this.t=0;this.len=(i?ms:en).length*.045;
    $('storynext').textContent=this.n<s.lines.length-1||this.queue.length?'Next':'Carry on'},
  next(){const s=SCENES[this.id];if(!s)return;if(++this.n<s.lines.length){snd.squeak(null,.02);return this.form()}if(this.queue.length){const k=this.queue.shift();this.id=k;this.n=0;this.at=null;return this.form()}this.end()},
  end(){const f=this.after;this.after=null;this.id='';this.queue=[];if(f)f()},
  draw(dt){
    const s=SCENES[this.id];if(!s)return;this.t+=dt;const q=this.castOf(),[who,mood]=s.lines[this.n],all=[...new Set(s.lines.map(l=>l[0]))],order=all.filter(k=>k!=='M');order.splice(Math.ceil(order.length/2),0,...all.includes('M')?['M']:[]);const gap=62,at=k=>(order.indexOf(k)-(order.length-1)/2)*gap,sx=at(who),talk=this.t<this.len&&Math.sin(this.t*15)>-.1;
    const open={calm:'joy',cool:'joy',firm:'joy',grin:'joy',joy:'calm',sad:'sad',teeth:'shout',shout:'teeth',roar:'shout',grit:'shout'}[mood];
    order.forEach((k,i)=>{const l=q[k],x=at(k),on=k===who,rt=TEAMS[this.rt||rivalTeam()],kit=k==='C'?{kit:'#242a35',shorts:'#1b2029',trim:KIT.kit,team:' ',long:true}:k==='R'?{...wear(rt),badge:this.rt||rivalTeam()}:wear(l==='ivy'?LIB:KIT),turn=clamp((x-sx)/130,-.8,.8);
      drawPerson({x:HEROX+x,y:0,z:on?14:0,face:Math.PI/2+(on?clamp(-x/300,-.25,.25):turn*.75),look:l,size:sizeOf(l),...kit,shoes:'#f1f1f0',id:'story'+k,dt,t:clock,seed:i*1.7,calm:k==='C'?5:FOLK[l].stance||[3,2,1,3][i%4],mood:on?(talk?open:mood):(mood==='roar'||mood==='shout')&&k!=='R'?'firm':'calm',nod:on?1:0,look2:on?0:-turn*.5})})},
  camera(){ // the picture moves to whoever speaks
    const s=SCENES[this.id];if(!s)return;const who=s.lines[this.n][0],all=[...new Set(s.lines.map(l=>l[0]))],o=all.filter(k=>k!=='M');o.splice(Math.ceil(o.length/2),0,...all.includes('M')?['M']:[]);const x=(o.indexOf(who)-(o.length-1)/2)*62,loud=/shout|roar/.test(s.lines[this.n][1]),tall=W<H,free=Math.max(120,$('storybox').getBoundingClientRect().top-20),want=[x,loud?92:120];
    this.at=this.at&&!calm.matches?this.at.map((v,i)=>v+(want[i]-v)*.16):want;const [cx,d0]=this.at,f=26,span=d0*.72,d=span/2/Math.tan(f*Math.PI/360);camera.fov=f;camera.updateProjectionMatrix();
    eye.set(HEROX+cx*.9,136,d*H/free);look.set(HEROX+cx,tall?136:134,14);camera.setViewOffset(W,H,0,(H-free)/2-8,W,H)}
};
