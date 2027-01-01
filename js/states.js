'use strict';
/* The sixteen school teams of the National Cup: thirteen states and three federal territories. Every player is made up.
   Each line: full name / name on the shirt / looks (sex, skin tone, hair) / what they are known for. In the order 1, 10, 3, 4, 5, 7. */
const STATE=(name,code,school,kit,trim,third,shorts,tint,style,motto,play)=>({...N(name,code,kit,trim,shorts,tint,style),third,school,motto,play,state:true});
Object.assign(TEAMS,{
  sgr:STATE('Selangor','SEL','SMK Harimau','#1f3fa6','#ffc928','#ffffff','#1f3fa6','#8ea6f2','speed','Satu Pasukan, Satu Semangat','Balanced all-rounders with a lightning quick attack'),
  kul:STATE('Kuala Lumpur','KUL','SMK Sentul Knights','#b81c33','#17161c','#f0bf3a','#17161c','#e58694','speed','Kota Tidak Pernah Tidur','High-tempo city offence'),
  jhr:STATE('Johor','JHR','SMK Indera Mahkota','#1a2a63','#d8283a','#ffffff','#1a2a63','#8c9fdd','serve','Luaskan Kuasa Di Jaring','Heavy power serving and a wall of blocks'),
  png:STATE('Pulau Pinang','PNG','SMK Pearl Strikers','#128f93','#ffffff','#1b2f5e','#1b2f5e','#6cc6c8','serve','Pintar, Pantas, Tepat','Trick plays and feints'),
  prk:STATE('Perak','PRK','SMK Silver Tigers','#1b1c22','#ffdd1f','#ffffff','#1b1c22','#d8c25a','wall','Aum Perak Menggegarkan Dewan','Aggressive at the net'),
  kdh:STATE('Kedah','KDH','SMK Hijau Kuning','#1d6b38','#ffdb2b','#0e3b1e','#0e3b1e','#7dbb8d','floor','Biar Jasa Jadi Kenangan','High stamina, made for long rallies'),
  ktn:STATE('Kelantan','KTN','SMK Kijang Emas','#9c1626','#ffffff','#f2c14a','#571019','#db7f8a','power','Gomo Kijang Gomo','Relentless, with the whole hall behind them'),
  trg:STATE('Terengganu','TRG','SMK Penyu Perkasa','#f3f4f2','#18b5b8','#17181d','#17181d','#7fd0d2','floor','Tenang Di Ombak, Garang Di Jaring','Ironclad floor defence and counterattacks'),
  phg:STATE('Pahang','PHG','SMK Tok Gajah','#ffd52e','#17171c','#ffffff','#17171c','#f0d468','wall','Hitam Putih Takkan Pudar','A heavyweight block and crushing attacks'),
  mlk:STATE('Melaka','MLK','SMK Hang Tuah','#0c8a59','#d6283a','#ffffff','#0a4a32','#6bbf9d','speed','Takkan Melayu Hilang Di Jaring','Synchronised combination attacks'),
  nsn:STATE('Negeri Sembilan','NSN','SMK Hobin Jang','#dfa21c','#c02231','#17161b','#17161b','#e8c06a','serve','Hobin Jang Hobin','High-pressure serving and brave digs'),
  pls:STATE('Perlis','PLS','SMK Singa Utara','#ffcf1f','#1c2c6e','#ffffff','#1c2c6e','#f3d468','speed','Kecil Tapi Berbisa','Underdog speed that is hard to read'),
  sbh:STATE('Sabah','SBH','SMK Kinabalu Peak','#4aaee6','#d42b36','#ffffff','#17407a','#8ccbf0','power','Di Bawah Bayu, Di Atas Jaring','Explosive jumping, high above the net'),
  swk:STATE('Sarawak','SWK','SMK Kenyalang','#1a191e','#d3222f','#ffcc2b','#1a191e','#e07a82','power','Agi Idup Agi Ngelaban','Fierce spirit and endless comebacks'),
  pjy:STATE('Putrajaya','PJY','SMK Wawasan Elite','#372e86','#c3c8d4','#e6b93c','#211b55','#a39be0','floor','Sains, Disiplin, Kemenangan','Textbook precision'),
  lbn:STATE('Labuan','LBN','SMK Mutiara Bay','#0f6fb5','#ff7f50','#ffffff','#0c3d66','#77b4e0','speed','Laju Seperti Angin Laut','Fluid movement and sudden swings')
});
Object.assign(TEAMS.sgr,{stripe:true,veil:'#2347ac',under:'#1d1d23'}); // blue shorts with a yellow stripe, a blue tudung over black sleeves
for(const k in KIT_MORE)Object.assign(TEAMS[k],KIT_MORE[k]);
const STATES=Object.keys(TEAMS).filter(k=>TEAMS[k].state);
Object.assign(TEAMS.my,{kit:'#1d2f80',trim:'#ffc928',third:'#ffffff',shorts:'#15193a',tint:'#8ea0ee',motto:'Demi Malaysia, Demi Kemenangan!'});
const CAST={
sgr:`Faris Hakim/Faris/m1messy hair:#4b3022 face:shout act:spike/Charismatic leader, razor-sharp sets and surprise dump spikes./Ketua berkarisma, umpanan tajam dan tip mengejut.
Nurul Aina/Aina/f1tudung face:firm act:dig/An ace with relentless stamina and pinpoint cross-court spikes./Jaguh dengan stamina luar biasa dan rejaman silang yang tepat.
Mei Ling Tan/Mei Ling/f0lob hair:#1f212b face:shout act:spike/Energetic high-jumper with a fast approach./Pelompat tinggi bertenaga dengan larian pantas.
Wei Jian Lim/Wei Jian/m0neat hair:#1b212c face:cool stance:7 glasses/A tactician who reads setters and shuts down lanes./Ahli taktik yang membaca pengumpan dan menutup laluan.
Arjun Raj/Arjun/m3choppy hair:#1b1a1f face:teeth stance:6 act:dive/Fearless diving specialist with magnetic receives./Pakar terjunan tanpa gentar dengan sanggaan bagai magnet.
Irfan Zulkifli/Irfan/m2quiff hair:#2a1f1b face:roar stance:5 act:spike/Cool-headed until the swing. A heavy jump serve./Tenang sehingga hayunan bermula. Servis lompat yang berat.
Syahmi Hazim/Syahmi/m1neat hair:#1b2133 face:calm act:set/Backup setter. Never rushes a ball./Pengumpan simpanan. Tidak pernah tergesa-gesa.
Kavita Devi/Kavita/f4slick hair:#1d191c face:shout act:block/Two hands over the net and a wrist snap./Dua tangan melepasi jaring dan libasan pergelangan.
Danish Haikal/Danish/m1messy hair:#80583a face:grin stance:4 act:serve/Comes on to serve, and comes on smiling./Masuk untuk servis, dan masuk dengan senyuman.`,
kul:`Daniel Ong/Daniel/m1quiff hair:#5b2a1f face:grin act:set stance:4/Flashy, streetball-style playmaker./Pengumpan bergaya jalanan yang penuh gaya.
Puteri Balqis/Balqis/f2tudung face:cool act:dig stance:3/Calm back-row stabiliser and emergency setter./Penstabil barisan belakang yang tenang, pengumpan kecemasan.
Priya Nair/Priya/f4half hair:#1a1416 face:teeth act:spike stance:1/Lightning-fast back-row attacker./Penyerang barisan belakang sepantas kilat.
Hakim Nordin/Hakim/m3crop hair:#17141a face:roar act:block stance:5/Towering blocker who dominates the net./Pengadang tinggi yang menguasai jaring.
Darren Koh/Darren/m1spike hair:#b98a3c face:grin act:dive stance:6 headband/Trash-talking speedster who chases every ball./Si pantas bermulut lantang yang mengejar setiap bola.
Syafiq Roslan/Syafiq/m2messy hair:#211a1e face:firm act:spike stance:7/Clutch finisher when the score is level./Penamat andalan ketika mata seri.`,
jhr:`Adam Iskandar/Adam/m2swept hair:#1a1d2c face:firm act:set stance:5/Disciplined commander with iron nerves./Komander berdisiplin dengan saraf besi.
Siti Zulaikha/Zulaikha/f3tudung face:calm act:dig stance:3/Unshakeable receiver of serves./Penerima servis yang tidak tergugat.
Chloe Yap/Chloe/f1bun hair:#3a2320 face:shout act:spike stance:1/Power spiker who hits from high above./Perejam kuat yang memukul dari tempat tinggi.
Kavinesh Subramaniam/Kavinesh/m5curls hair:#16121a face:teeth act:block stance:2/Coordinates the double block./Menyelaras adangan berdua.
Aidil Fikri/Aidil/m2buzz hair:#1b1718 face:teeth act:dive stance:6/Low to the floor, a specialist in last-second saves./Rendah di lantai, pakar menyelamat pada saat akhir.
Jason Chew/Jason/m1messy hair:#4a3a33 face:roar act:serve stance:4/Cannon jump server./Servis lompat bagai meriam.`,
png:`Marcus Goh/Marcus/m1curtain hair:#2b2f45 face:grin act:set stance:4/Master of deceptive back sets and tips./Pakar umpanan belakang dan tip yang memperdaya.
Farah Hanis/Farah/f2tudung face:cool act:spike stance:1/Sharp court vision, finds the open corners./Penglihatan tajam, mencari penjuru kosong.
Kavita Devi/Kavita/f4pony hair:#1d191c face:shout act:spike stance:3/Unpredictable spiker with a wrist snap./Perejam yang sukar dijangka dengan libasan pergelangan.
Bryan Teh/Bryan/m1crop hair:#1a1a20 glasses face:cool act:block stance:7/Quiet, analytical blocker./Pengadang pendiam yang suka menganalisis.
Luqman Hakim/Luqman/m3messy hair:#3a2418 face:teeth act:dive stance:6/Reflex machine on tipped balls./Mesin refleks untuk bola tip.
Amira Safiyya/Amira/f2bob hair:#2c1f2b face:firm act:serve stance:4/Float serve specialist./Pakar servis apung.`,
prk:`Harith Danial/Harith/m2spike hair:#1a171b face:roar act:set stance:5/Loud, passionate leader./Ketua yang lantang dan bersemangat.
Anis Sofea/Anis/f2half hair:#2a1a17 face:teeth act:dig stance:1/Tireless defender who turns digs into attacks./Pertahanan tanpa penat yang menukar sanggaan menjadi serangan.
Ethan Ng/Ethan/m1messy hair:#8f929c face:shout act:spike stance:7/Jumps high and hangs in the air./Lompat tinggi dan tergantung di udara.
Siva Kumar/Siva/m5crop hair:#15121a face:firm act:block stance:5/The Iron Gate in the middle of the net./Pintu Besi di tengah jaring.
Qistina Maya/Qistina/f2tudung face:grin act:dig stance:2/Cheerful morale booster with crisp passes./Penaik semangat yang ceria dengan sanggaan kemas.
Rizal Effendi/Rizal/m3swept hair:#241b18 face:roar act:spike stance:3/Heavy line-shot specialist./Pakar rejaman lurus yang berat.`,
kdh:`Akmal Azhar/Akmal/m3crop hair:#1c1817 face:calm act:set stance:5/Steady tempo controller who never panics./Pengawal tempo yang tidak pernah panik.
Nurin Jazlina/Nurin/f2tudung face:firm act:spike stance:1/All-court marathon runner./Pelari maraton di seluruh gelanggang.
Xin Yi Ooi/Xin Yi/f1twin hair:#1e222c face:teeth act:spike stance:3/Relentless at hitting off the block./Tidak jemu memukul ke tangan pengadang.
Thinesh Rao/Thinesh/m4messy hair:#1b1518 face:cool act:block stance:2/Takes the sting out of spikes with a soft touch./Melembutkan rejaman dengan sentuhan halus.
Haziq Firdaus/Haziq/m2buzz hair:#1d191a face:shout act:dive stance:6 headband/Never lets a rally die./Tidak pernah membiarkan rali mati.
Najwa Hanim/Najwa/f3tudung face:grin act:spike stance:4/Tactical roll-shot attacker./Penyerang taktikal dengan bola golek.`,
ktn:`Nik Arif/Nik Arif/m3messy hair:#231917 face:roar act:set stance:5/Fires up the entire hall every point./Membakar semangat seluruh dewan setiap mata.
Che Wan Aisyah/Aisyah/f2tudung face:shout act:dig stance:1/High-energy digger and quick hitter./Penyangga bertenaga dan perejam pantas.
Ryan Lee/Ryan/m1spike hair:#7a3a22 face:teeth act:spike stance:7/Fearless, bounces the ball straight down./Tanpa gentar, menghentak bola terus ke bawah.
Wan Haikal/Haikal/m3quiff hair:#1a1618 face:roar act:block stance:2/Explosive sideways blocker./Pengadang sisi yang meletup.
Meena Krishnan/Meena/f5bun hair:#17131a face:firm act:dive stance:6/Covers half the court single-handedly./Menjaga separuh gelanggang seorang diri.
Tengku Danish/Danish/m2curtain hair:#2d2026 face:cool act:serve stance:4/Big-game server./Pemain servis untuk perlawanan besar.`,
trg:`Muaz Zakaria/Muaz/m3swept hair:#1a1c22 face:calm act:set stance:3/Patient strategist who waits for openings./Ahli strategi sabar yang menunggu peluang.
Humaira Solehah/Humaira/f2tudung face:firm act:dig stance:1/Pinpoint accurate back-row defender./Pertahanan belakang yang sangat tepat.
Darryl Tan/Darryl/m1messy hair:#4b352a face:shout act:spike stance:7/Power hitter with a late swing./Perejam kuat dengan hayunan lewat.
Viknesh Muniandy/Viknesh/m5crop hair:#15131a face:cool act:block stance:5/Patient blocker./Pengadang yang penyabar.
Intan Suraya/Intan/f3pony hair:#221816 face:calm act:dig stance:6/Seamless anchor of the receive./Tonggak penerimaan yang licin.
Aiman Shafiq/Aiman/m2curls hair:#2a1d18 face:roar act:spike stance:4/Crushes the ball from the left./Menghentam bola dari kiri.`,
phg:`Zaim Mustaffa/Zaim/m3buzz hair:#1a1718 face:roar act:spike stance:5/Broad-shouldered powerhouse captain./Kapten gagah berbahu lebar.
Laila Sari/Laila/f3bob hair:#1d1618 face:teeth act:spike stance:1/Fearless against giant blockers./Tidak gentar menghadapi pengadang gergasi.
Kenneth Chong/Kenneth/m1quiff hair:#2b2a33 face:roar act:spike stance:7/The Cannon from the left wing./Si Meriam dari sayap kiri.
Darshan Singh/Darshan/m4bun hair:#17131a face:firm act:block stance:5/Tallest middle blocker in the tournament./Pengadang tengah tertinggi dalam kejohanan.
Nadia Izzati/Nadia/f2tudung face:calm act:dig stance:3/Absorbs heavy spikes effortlessly./Menyerap rejaman berat dengan mudah.
Faez Rahman/Faez/m3messy hair:#3b2417 face:shout act:spike stance:4/High-arc back-row attacker./Penyerang belakang dengan lengkung tinggi.`,
mlk:`Tuah Razak/Tuah/m3swept hair:#1b1517 face:cool act:set stance:5 headband/Runs three-player decoy combinations./Mengatur gerak tipu tiga pemain.
Adriana Lee/Adriana/f1side hair:#4a2c22 face:firm act:spike stance:1/Smooth from dig to spike./Lancar daripada sangga ke rejam.
Shalini Menon/Shalini/f4side hair:#181318 face:teeth act:spike stance:3/Quick slide-attack specialist./Pakar serangan gelincir yang pantas.
Alif Imran/Alif/m2spike hair:#201a22 face:shout act:block stance:2/Fast along the net./Pantas di sepanjang jaring.
Kelvin Sim/Kelvin/m1crop hair:#35303a face:teeth act:dig stance:6/Fearless chest-level digger./Penyangga berani separas dada.
Izzah Syahirah/Izzah/f2tudung face:grin act:spike stance:7/Sharp cross-court finisher./Penamat silang yang tajam.`,
nsn:`Khairul Anuar/Khairul/m3messy hair:#201719 face:roar act:spike stance:5/High-intensity rival energy./Tenaga pesaing yang membara.
Jasmin Kaur/Jasmin/f3braid hair:#2b1a17 face:teeth act:serve stance:4/Fearless jump-float server./Servis apung lompat tanpa gentar.
Faizul Nizam/Faizul/m3crop hair:#1a1619 face:shout act:spike stance:7/Explosive approach speed./Larian masuk yang meletup.
Jia Hao Yap/Jia Hao/m1spike hair:#6a4a26 face:grin act:block stance:2/Aggressive hunter of the stuff block./Pemburu adangan yang agresif.
Sofia Ariffin/Sofia/f2tudung face:teeth act:dive stance:6/Dive-and-roll recovery expert./Pakar terjun dan guling.
Praveen Kumar/Praveen/m5swept hair:#16121a face:firm act:spike stance:3/Splits the block with high hits./Membelah adangan dengan rejaman tinggi.`,
pls:`Nabil Ashraf/Nabil/m2curtain hair:#2d1f1b face:grin act:set stance:2/Tiny frame, massive heart, super-fast hands./Badan kecil, semangat besar, tangan sangat pantas.
Dayana Putri/Dayana/f2tudung face:calm act:dig stance:1/Holds the team together without errors./Menyatukan pasukan tanpa kesilapan.
Samuel Ong/Samuel/m1messy hair:#33261f face:teeth act:spike stance:7 headband/Scrappy, beats taller blocks off their hands./Gigih, menewaskan pengadang tinggi melalui tangan mereka.
Harvinder Gill/Harvinder/m3bun hair:#1c1619 face:cool act:block stance:5/Blocks on perfect timing./Mengadang pada masa yang tepat.
Hidayah Ismail/Hidayah/f3tudung face:firm act:dive stance:6/Quickest first step in the north./Langkah pertama terpantas di utara.
Razif Omar/Razif/m3quiff hair:#1e1a24 face:grin act:spike stance:4/Sneaky attacker on the second touch./Penyerang licik pada sentuhan kedua.`,
sbh:`Jayden Mojigoh/Jayden/m2messy hair:#54331f face:cool act:spike stance:7/Effortless, sky-high jumps./Lompatan setinggi langit tanpa susah payah.
Ellysa Liew/Ellysa/f1twin hair:#1f1d26 face:shout act:spike stance:1/All-round ace in the air./Jaguh serba boleh di udara.
Aaron Binting/Aaron/m3spike hair:#1b1617 face:roar act:spike stance:5/Spikes straight over double blocks./Merejam terus melepasi adangan berdua.
Clarissa Wong/Clarissa/f1pixie hair:#2e211f face:firm act:block stance:3/High-reach roof specialist./Pakar adangan dengan capaian tinggi.
Syahmi Japar/Syahmi/m3crop hair:#191519 face:teeth act:dive stance:6/Agile, acrobatic rescuer./Penyelamat lincah dan akrobatik.
Natasha Anak Jimmy/Natasha/f2half hair:#3a201a face:teeth act:serve stance:4 headband/High-speed top-spin server./Servis pusingan atas berkelajuan tinggi.`,
swk:`Gerald Anak Bantin/Gerald/m3curtain hair:#17141a face:roar act:set stance:5/Never-say-die captain./Kapten yang pantang menyerah.
Melissa Anak Ujang/Melissa/f2pony hair:#2c1a16 face:cool act:spike stance:1/Switches from power to finesse./Bertukar daripada kuasa kepada kehalusan.
Desmond Chia/Desmond/m1quiff hair:#25222b face:roar act:spike stance:7/Thunderous back-row cannon./Meriam belakang yang bergemuruh.
Nurul Izzah/Nurul/f2tudung face:teeth act:block stance:2/Relentless at the net./Tidak kenal penat di jaring.
Ravi Chandran/Ravi/m5crop hair:#14121a face:calm act:dig stance:6/Calm in the eye of the storm./Tenang di tengah ribut.
Evelyn Ting/Evelyn/f1pixie hair:#4d2022 face:grin act:spike stance:4/Sharp diagonal cutter./Pemotong pepenjuru yang tajam.`,
pjy:`Rayyan Mikael/Rayyan/m2swept hair:#1b1e2a glasses face:cool act:set stance:7/Sets with robotic precision./Mengumpan setepat robot.
Alesya Zahra/Alesya/f2bun hair:#281c1a face:calm act:dig stance:3/Disciplined and error-free./Berdisiplin dan tanpa kesilapan.
Zachary Tan/Zachary/m1curtain hair:#3b2f2c face:firm act:spike stance:5/A perfectly timed textbook swing./Hayunan buku teks pada masa yang sempurna.
Ashvin Nair/Ashvin/m4messy hair:#18141b glasses face:cool act:block stance:5/Calculates angles in an instant./Mengira sudut dalam sekelip mata.
Balqis Huda/Balqis/f3tudung face:calm act:dig stance:1/Always stands exactly where the ball lands./Sentiasa berdiri tepat di tempat bola jatuh.
Lucas Lim/Lucas/m1crop hair:#5a5f6e face:firm act:spike stance:4/Calculated line-shot specialist./Pakar rejaman lurus yang penuh perkiraan.`,
lbn:`Haziq Azlan/Haziq/m3curls hair:#1f191c face:cool act:set stance:4/Smooth, unpredictable setter./Pengumpan licin yang sukar dijangka.
Sheryl Ho/Sheryl/f1bob hair:#6a3b2a face:firm act:spike stance:1/Adapts to any opponent./Menyesuaikan diri dengan mana-mana lawan.
Dinesh Selvam/Dinesh/m5messy hair:#16121a face:roar act:spike stance:7/Wild ace who turns matches around./Jaguh liar yang mengubah perlawanan.
Fatin Nabila/Fatin/f2tudung face:shout act:block stance:3/Net defender with quick reactions./Pertahanan jaring dengan tindak balas pantas.
Gabriel Sia/Gabriel/m1spike hair:#a8632f face:grin act:dive stance:6/Energetic diving specialist./Pakar terjunan yang bertenaga.
Afiqah Rahman/Afiqah/f3pony hair:#241816 face:teeth act:serve stance:4 headband/Ace with a curving spin serve./Jaguh dengan servis berpusing yang melengkung.`};
/* The roster names six players for most teams, nine for SMK Harimau. These fill the bench: a second middle blocker, then a reserve outside, middle, opposite and setter */
const BENCH={
kul:'Azrul Hisham/Azrul/m3crop Vanessa Lau/Vanessa/f1pony Kumar Ganesan/Kumar/m5buzz Irdina Sofiya/Irdina/f2tudung Joshua Lim/Joshua/m1swept',
jhr:'Megat Farhan/Farhan/m3quiff Hui Min Teo/Hui Min/f1lob Redzuan Salleh/Redzuan/m3messy Pavithra Suresh/Pavithra/f4bun Izzat Hakimi/Izzat/m2neat',
png:'Jun Wei Khoo/Jun Wei/m1messy Alya Batrisyia/Alya/f2tudung Shankar Pillai/Shankar/m5crop Zi Qian Lee/Zi Qian/f1half Hafiz Azmi/Hafiz/m2choppy',
prk:'Shahrul Nizam/Shahrul/m3buzz Kai Xin Foo/Kai Xin/f1bob Vikram Singh/Vikram/m4bun Maisarah Aziz/Maisarah/f3tudung Yong Sheng Wong/Yong Sheng/m1spike',
kdh:'Ammar Zulfadli/Ammar/m3swept Deepa Raman/Deepa/f4braid Boon Keat Lim/Boon Keat/m1buzz Hana Insyirah/Hana/f2tudung Ridhwan Saad/Ridhwan/m3curls',
ktn:'Wan Azim/Azim/m3crop Siew Ling Chan/Siew Ling/f1lob Nik Shahmi/Shahmi/m2curls Nik Amalina/Amalina/f2tudung Hari Prasad/Hari/m5messy',
trg:'Syed Imran/Imran/m2messy Batrisya Hani/Batrisya/f3tudung Zhi Hao Ong/Zhi Hao/m1quiff Anjali Kumari/Anjali/f4braid Khalis Rosli/Khalis/m3neat',
phg:'Amirul Hakim/Amirul/m3spike Suraya Hamid/Suraya/f2tudung Logan Raj/Logan/m4quiff Pei Shan Gan/Pei Shan/f1bun Taufiq Jamal/Taufiq/m3choppy',
mlk:'Johan Affandi/Johan/m2swept Christina Lopez/Christina/f2side Jebat Rahman/Jebat/m3spike Iman Safwa/Iman/f2tudung Wen Jie Chua/Wen Jie/m1curtain',
nsn:'Danial Haqim/Danial/m2quiff Aqilah Zain/Aqilah/f3tudung Tamil Selvan/Selvan/m5crop Li Ting Ho/Li Ting/f1slick Hazwan Idris/Hazwan/m3messy',
pls:'Fikri Hamdan/Fikri/m3crop Mei Xuan Goh/Mei Xuan/f1twin Arif Budiman/Arif/m2choppy Syuhada Noor/Syuhada/f2tudung Ganesh Moorthy/Ganesh/m5curls',
sbh:'Alvin Gimbang/Alvin/m2curtain Juliana Majalap/Juliana/f2braid Jerome Lojuta/Jerome/m3swept Siti Norain/Norain/f3tudung Kelly Chin/Kelly/f1bob',
swk:'Brandon Anak Jali/Brandon/m2messy Stephanie Lai/Stephanie/f1lob Hafizuddin Bujang/Hafizuddin/m3buzz Felicia Anak Kudi/Felicia/f2pixie Awang Syazwan/Syazwan/m2neat',
pjy:'Irsyad Naim/Irsyad/m2neat Yasmin Adelia/Yasmin/f2tudung Dominic Yeo/Dominic/m1crop Kirthana Devan/Kirthana/f4twin Ammar Haris/Haris/m3swept',
lbn:'Azlan Shah/Azlan/m3messy Nadhirah Yusof/Nadhirah/f2tudung Terence Chin/Terence/m1curtain Marina Abdullah/Marina/f3side Suresh Nathan/Suresh/m5quiff'};
const NET_BIO='Quick feet, and quicker hands at the net./Kaki pantas, tangan lebih pantas di jaring.|Reads the setter and is there first./Membaca pengumpan dan sampai dahulu.|Long arms. Closes the gap in the block./Lengan panjang. Menutup ruang di adangan.|Hits the fast ball before the block is up./Merejam bola pantas sebelum adangan naik.|Patient, with a heavy pair of hands./Sabar, dengan sepasang tangan yang berat.|Jumps late and still gets there./Lompat lewat tetapi tetap sempat.|Tallest in class since the age of ten./Paling tinggi dalam kelas sejak umur sepuluh tahun.|Says little, blocks a lot./Kurang bercakap, banyak mengadang.|Loves a stuffed ball more than lunch./Lebih suka adangan daripada makan tengah hari.'.split('|'),
  BIOS3=[NET_BIO,'Comes on for the long rallies./Masuk untuk rali yang panjang.|Passes first, hits second, smiles always./Sangga dahulu, rejam kemudian, sentiasa senyum.|Short run-up, hard swing./Larian pendek, hayunan kuat.|Serves short when you expect long./Servis pendek ketika anda jangka jauh.|First one in the hall, last one out./Orang pertama masuk dewan, orang terakhir keluar.|Hits the line when everyone expects the corner./Rejam ke garisan ketika semua menjangka penjuru.'.split('|'),NET_BIO,'Waits all match for one big swing./Menunggu sepanjang perlawanan untuk satu rejaman besar.|Hits high and never looks down./Rejam tinggi dan tidak pernah pandang bawah.|Rolls it over the block when it matters./Golek bola melepasi adangan pada saat penting.|Strong from the back row./Kuat dari baris belakang.|Brings noise, energy and a jump serve./Membawa sorakan, tenaga dan servis lompat.|Calm on the last ball./Tenang pada bola terakhir.'.split('|'),'Quick hands and a quicker tip./Tangan pantas, tip lebih pantas.|Talks all the time, and everybody listens./Bercakap tanpa henti, dan semua mendengar.|Never sets the same ball twice./Tidak pernah mengumpan bola yang sama dua kali.|Softest fingers in the school./Jari paling lembut di sekolah.|Slows the game down when it gets wild./Memperlahankan permainan apabila terlalu rancak.|Knows every hitter\'s favourite ball./Tahu bola kegemaran setiap perejam.'.split('|')];
const BIO_MS={}; // what each player is known for, in Malay
const NATURAL={m:['#1a1516','#1d1718','#241b1a','#2e211c'],f:['#191415','#201818','#2a1e1b','#35251f']};
function student(line,num,k,i){ // turns one line of the sheet into a player
  const [full,name,code,bio='',ms]=line.split('/'),[looks,...more]=code.split(' '),extra=more.find(q=>!q.includes(':'))||'',own=Object.fromEntries(more.filter(q=>q.includes(':')).map(q=>q.split(':'))),sex=looks[0],r=seeded(full+k),warm=[.02,.0,-.015][r()*3|0],skin=C(TONES[+looks[1]]);skin.offsetHSL(0,0,warm);const f=sex==='f';if(ms)BIO_MS[bio]=ms;
  return{name,full,bio,num,skin:TONES[+looks[1]],hair:NATURAL[sex][r()*4|0],style:looks.slice(2),extra,eyes:['#4f2f1c','#452818','#5a3820','#3d2416'][r()*4|0],from:{asian:[1,1,.9,.8,.35,.3][+looks[1]]},
    big:i===2||i===3||i===8?1.09:i===4||i===9?1.05:i===6?.95:1,lash:f?1:0,brow:f?6:9+r()*3,eye:[.98+r()*.08,(f?1:.86)+r()*.16,.02+r()*.08,.96+r()*.1],head:[.98+r()*.04,.96+r()*.06,.97+r()*.08],mark:r()>.9?'mole':'',cap:num===1,...(own.face?{mark:''}:{}),...own,...(own.stance?{stance:+own.stance}:{})};
}
function students(k){ // the sheet's six, each in their own place, and five for the bench
  const s=k==='my'?'sgr':k,six=CAST[s].split('\n');
  if(k==='sgr')return[1,2,3,7,5,0,4,8,null,null,6].map((at,i)=>at==null?{none:true,name:'',num:0}:student(six[at],[1,10,3,4,5,7,2,8,9][at],k,i)); // nine players: two on the bench
  const r=seeded(k+'bench'),t=STATES.indexOf(k),seat=[1,2,3,null,5,0,4],nums=[1,10,3,4,5,7],spare=[6,2,8,9,11],star=(st,who)=>{const q=CAST[st].split('\n').find(l=>l.startsWith(who)).split('/');q[3]=`Called up from ${TEAMS[st].name}. ${q[3]}`;q[4]=`Dipanggil dari ${TEAMS[st].name}. ${q[4]}`;return q.join('/')};
  const five=k==='my'?[star('phg','Darshan'),star('sbh','Aaron'),star('sbh','Clarissa'),star('swk','Gerald'),star('pjy','Rayyan')]:BENCH[k].match(/[^/]+\/[^/]+\/\S+/g).map((q,b)=>`${q.trim()} face:${['firm','teeth','cool','roar','grin','calm','shout'][(t*3+b*2+(r()*2|0))%7]} stance:${[3,1,2,7,5,1,4][(t+b*3)%7]}/${BIOS3[b][(t*(b===2?2:1)+(b===2?5:b))%BIOS3[b].length]}`);let b=0;
  return Array.from({length:11},(_,i)=>{const at=seat[i];return at!=null?student(six[at],nums[at],k,i):student(five[b],spare[b++],k,i)});
}
/* ---------- Badges. The schools have their own emblems (emblems.js); Malaysia has a shield with a sign. Drawn in a box of 100 by 100 ---------- */
const SIGN={
  my:(c,P,O)=>{O(0,4,18);c.strokeStyle='#14225e';c.lineWidth=2.6;for(const a of [0,2.1,4.2]){c.beginPath();c.arc(Math.cos(a)*18,4+Math.sin(a)*18,18,a+2.15,a+4.1);c.stroke();c.beginPath();c.arc(Math.cos(a)*25,4+Math.sin(a)*25,18,a+2.4,a+3.9);c.stroke()}for(const x of [-16,0,16])P([x-4,-24,x+4,-24,x,-33])}, // c: the picture, a: main colour, b: second colour
};
function badge(c,k,x,y,s){ // s: height
  if(EMBLEM[k]){c.save();c.translate(x,y);c.scale(s/100,s/100);EMBLEM[k](c);c.restore();return}const t=TEAMS[k];if(!SIGN[k])return;const dark=pale(t.kit)?t.shorts:t.kit,gold=pale(t.trim)?t.trim:pale(t.third)?t.third:'#ffd23e';c.save();c.translate(x,y);c.scale(s/100,s/100);
  const shield=(q,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(-38*q,-44*q);c.quadraticCurveTo(0,-54*q,38*q,-44*q);c.bezierCurveTo(44*q,8*q,26*q,36*q,0,52*q);c.bezierCurveTo(-26*q,36*q,-44*q,8*q,-38*q,-44*q);c.fill()};
  shield(1,gold);shield(.88,C(dark).multiplyScalar(.55).getStyle());shield(.80,C(dark).lerp(C('#10142c'),.25).getStyle());c.translate(0,-2);c.scale(1.08,1.08);
  const P=(l,alt)=>{c.fillStyle=alt?C(dark).multiplyScalar(.5).getStyle():gold;c.beginPath();for(let i=0;i<l.length;i+=2)c.lineTo(l[i],l[i+1]);c.fill()},O=(a,b,r,alt)=>{c.fillStyle=alt?'#10142c':gold;c.beginPath();c.arc(a,b,r,0,TAU);c.fill()};SIGN[k](c,P,O);c.restore();
}
for(const k of STATES)flagArt[k]=c=>{const t=TEAMS[k];c.fillStyle=t.kit;c.fillRect(0,0,90,60);c.fillStyle=t.trim;c.beginPath();c.moveTo(54,60);c.lineTo(78,0);c.lineTo(90,0);c.lineTo(90,60);c.fill();c.fillStyle=t.third;c.beginPath();c.moveTo(48,60);c.lineTo(72,0);c.lineTo(78,0);c.lineTo(54,60);c.fill();badge(c,k,31,30,55)};
const group=k=>TEAMS[k]?.state?STATES:NATIONS; // schools play schools, countries play countries
