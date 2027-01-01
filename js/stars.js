'use strict';
/* Star moves. Every player on the school rosters has one move of their own, made up for this game: name / meaning / kind.
   Kinds: s spike, t set, v serve, b block, d save. They stand in the same order as the players in states.js. */
const STARS={
sgr:'Tip Bayang/Shadow touch/t|Silang Kilat/Crossing flash/s|Lompat Awan/Cloud jump/s|Pintu Tertutup/Closed door/b|Tangan Magnet/Magnet hands/d|Servis Taufan/Typhoon serve/v|Umpan Senyap/Silent set/t|Dinding Libas/Whipping wall/b|Servis Senyum/Smiling serve/v',
kul:'Umpan Jalanan/Street set/t|Tenang Seribu/A thousand calms/d|Kilat Belakang/Back-row flash/s|Tembok Menara/Tower wall/b|Kejar Angin/Wind chaser/d|Mata Terakhir/The last point/s',
jhr:'Arahan Besi/Iron order/t|Teguh Berdiri/Standing firm/d|Hentak Langit/Sky slam/s|Dua Gerbang/Twin gates/b|Saat Akhir/Last second/d|Meriam Selatan/Southern cannon/v',
png:'Umpan Ilusi/Illusion set/t|Penjuru Kosong/The empty corner/s|Kilas Ombak/Wave flick/s|Kiraan Tepat/The exact sum/b|Refleks Kilat/Lightning reflex/d|Servis Terapung/Floating serve/v',
prk:'Laungan Juara/Champion’s shout/t|Balas Serang/Strike back/d|Gantung Udara/Hanging in the air/s|Pintu Besi/Iron gate/b|Senyum Pagi/Morning smile/d|Garis Bijih/Tin line/s',
kdh:'Rentak Tenang/Calm beat/t|Larian Maraton/Marathon run/s|Hujung Jari/Fingertips/s|Sentuhan Kapas/Cotton touch/b|Rali Abadi/Endless rally/d|Golek Padi/Rolling rice/s',
ktn:'Semangat Wau/Spirit of the kite/t|Api Kecil/Little flame/d|Paku Bumi/Earth nail/s|Sisi Meletup/Side blast/b|Separuh Gelanggang/Half the court/d|Servis Gasing/Spinning top serve/v',
trg:'Umpan Sabar/Patient set/t|Jarum Laut/Sea needle/d|Ayunan Lewat/Late swing/s|Batu Karang/Coral rock/b|Sauh Emas/Golden anchor/d|Ombak Kiri/Left wave/s',
phg:'Bahu Gergasi/Giant shoulder/t|Tanpa Gentar/Without fear/s|Meriam Kiri/Left cannon/s|Banjaran Tinggi/High mountains/b|Serap Guntur/Swallow the thunder/d|Lengkung Pelangi/Rainbow arc/s',
mlk:'Tipu Tiga/Triple trick/t|Aliran Sungai/River flow/s|Gelincir Pantas/Quick slide/s|Pagar Kota/Fort wall/b|Dada Waja/Steel chest/d|Silang Tajam/Sharp cross/s',
nsn:'Bara Merah/Red ember/t|Apung Berani/Bold float/v|Larian Roket/Rocket run/s|Pemburu Jaring/Net hunter/b|Terjun Guling/Dive and roll/d|Belah Dinding/Wall splitter/s',
pls:'Tangan Pantas/Fast hands/t|Simpulan Kuat/Strong knot/d|Hujung Tangan/Off the hands/s|Detik Tepat/The exact moment/b|Langkah Pertama/First step/d|Curi Mata/Point thief/s',
sbh:'Umpan Puncak/Summit set/t|Jaguh Udara/Ace of the air/s|Atas Awan/Above the clouds/s|Bumbung Kabus/Roof of mist/b|Akrobat Rimba/Jungle acrobat/d|Pusaran Laju/Fast whirl/v',
swk:'Pantang Menyerah/Never give up/t|Kuasa Halus/Soft power/s|Guruh Belakang/Back-row thunder/s|Jaring Rimba/Jungle net/b|Mata Ribut/Eye of the storm/d|Potong Pepenjuru/Diagonal cut/s',
pjy:'Mod Robot/Robot mode/t|Sifar Ralat/Zero errors/d|Buku Teks/By the book/s|Sudut Sempurna/Perfect angle/b|Titik Jatuh/Landing point/d|Garis Kiraan/Calculated line/s',
lbn:'Umpan Licin/Slippery set/t|Tukar Rentak/Change of beat/s|Ombak Liar/Wild wave/s|Pukat Laut/Sea net/b|Lompat Ikan/Leaping fish/d|Servis Lengkung/Curving serve/v'};
const KINDS={s:'spike',t:'set',v:'serve',b:'block',d:'save'}, KIND_OF={O:'spike',P:'spike',M:'block',S:'set',L:'save'};
/* Anyone can use these when it is not their own kind of move */
const COMMON={set:['Umpan Gelap','Hidden set','Shadow Set'],serve:['Servis Meriam','Cannon serve','Cannon Serve'],block:['Tembok Besi','Iron wall','Iron Wall'],save:['Tangan Ajaib','Miracle hands','Miracle Hands']};
/* In a career your player earns a move of their own. You choose its name, and make it stronger with skill points */
const MINE4={spike:[['Naga Langit','Sky dragon'],['Petir Senja','Dusk lightning'],['Taufan Merah','Red typhoon'],['Bintang Jatuh','Falling star']],
  set:[['Benang Emas','Golden thread'],['Bayang Bulan','Moon shadow'],['Angin Rahsia','Secret wind'],['Umpan Hilang','Vanishing set']],
  block:[['Gunung Berapi','Volcano'],['Tembok Naga','Dragon wall'],['Tangan Gergasi','Giant hands'],['Benteng Malam','Night fortress']],
  save:[['Nyawa Kedua','Second life'],['Sayap Pelindung','Guarding wings'],['Cermin Air','Water mirror'],['Kilat Bumi','Ground lightning']]};
const starBook={};for(const k in STARS)STARS[k].split('|').forEach((l,i)=>{const [n,m,q]=l.split('/'),full=CAST[k].split('\n')[i]?.split('/')[0],v=[n,m,KINDS[q]];if(full){starBook[k+full]=v;starBook[full]||=v}});
const starLook=(l,key,role)=>{const f=FOLK[l];if(!f)return null;if(f.rival)return['Taring Hitam','Black fang','spike'];return f.full&&(starBook[key+f.full]||(TEAMS[key]?.state||key==='my')&&starBook[f.full])||(f.cap&&!JURUS[key]?[ABROAD[(Object.keys(TEAMS).indexOf(key)+3)%ABROAD.length],'',KIND_OF[role]]:null)};
const ownMove=()=>{const c=inCareer&&cfg.career;if(!c||!(c.mv?.l>0))return null;const k=KIND_OF[cfg.role];return[...MINE4[k][c.mv.i],k]};
const starOf=p=>!p?null:p===me&&inCareer?ownMove():starLook(looks(p),(p.side?FOE:KIT).key,p.role);
/* The name of what somebody is about to do: their own move, or the team's */
function moveFor(p,kind){const s=starOf(p),key=(p.side?FOE:KIT).key;if(s&&s[2]===kind)return s;if(kind==='spike')return moveOf(key);const c=COMMON[kind];return JURUS[key]?[c[0],c[1]]:[c[2],'']}
const moveForce=(p,kind)=>{const s=starOf(p);return s&&s[2]===kind?p===me&&inCareer?[1,1.05,1.14,1.22][cfg.career.mv.l]:1.08:1}; // a move of your own is stronger
