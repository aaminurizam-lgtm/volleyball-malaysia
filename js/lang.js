'use strict';
/* Bahasa Melayu. The game is written in English; when Malay is chosen, every piece of text is looked up here as it reaches the page.
   One line each: English | Malay. {a} {b} {c} stand for a name or a number, which is looked up too. Text that is missing stays in English. */
const MALAY=`
You|Anda
you|anda
Them|Lawan
Bench|Simpanan
change|tukar
Skip|Langkau
Replay|Main semula
Volleyball|Bola Tampar
Quick match|Perlawanan pantas
One match against any team|Satu perlawanan, mana-mana pasukan
One match against any team.|Satu perlawanan menentang mana-mana pasukan.
National Cup|Piala Kebangsaan
16 state schools|16 sekolah negeri
16 state schools, four rounds to win. Play as a country for the World Cup.|16 sekolah negeri, empat pusingan untuk menang. Pilih negara untuk Piala Dunia.
Career|Kerjaya
School to Malaysia|Dari sekolah ke Malaysia
Start at school, grow your player, play for Malaysia.|Bermula di sekolah, tingkatkan pemain, wakili Malaysia.
Three lives|Tiga nyawa
Lose three points and it ends.|Hilang tiga mata dan permainan tamat.
Spike targets|Sasaran rejaman
Ten sets. Hit the rings.|Sepuluh umpanan. Kenakan gelang.
Serve targets|Sasaran servis
Ten serves. Hit the rings.|Sepuluh servis. Kenakan gelang.
Practice|Latihan
A guided lesson, or one skill at a time.|Pelajaran berpandu, atau satu kemahiran satu masa.
All games|Semua permainan
How to play|Cara bermain
Opening the hall…|Membuka dewan…
Choose a game|Pilih permainan
Back|Kembali
Edit this squad|Ubah skuad ini
Running|Larian
Automatic|Automatik
Manual|Manual
View|Pandangan
TV camera|Kamera TV
Behind|Dari belakang
Own eyes|Mata sendiri
Camera|Kamera
Close|Dekat
Wide|Luas
Widest|Paling luas
Edit|Ubah
Choose this player|Pilih pemain ini
Watch|Tonton
Face|Wajah
Move|Aksi
Turn around|Pusing
Jump spike|Rejaman lompat
Jump serve|Servis lompat
Float serve|Servis apung
Two-hand block|Adangan dua tangan
Overhead set|Umpanan atas kepala
Lunge dig|Sangga rendah
Diving save|Terjunan
Name|Nama
Number|Nombor
Another player has this number too.|Pemain lain juga memakai nombor ini.
Hair|Rambut
Extra|Tambahan
Hair colour|Warna rambut
Skin|Kulit
Reset squad|Set semula skuad
Done|Siap
Rivals|Lawan
Easy|Mudah
Normal|Biasa
Hard|Sukar
Match|Perlawanan
From 10 all|Dari 10 sama
To 15|Hingga 15
To 25|Hingga 25
Place|Tempat
School hall|Dewan sekolah
Outdoors|Luar
Arena|Arena
Speed|Kelajuan
Slow key moments|Perlahan saat penting
Real speed|Kelajuan sebenar
Your team|Pasukan anda
Your player|Pemain anda
Season|Musim
Skills|Kemahiran
Skills ({a})|Kemahiran ({a})
Gear|Pakaian
Settings|Tetapan
Shoes|Kasut
Arm sleeves|Sarung lengan
Edit player|Ubah pemain
Change position|Tukar posisi
School|Sekolah
Start over|Mula semula
Watch your story again|Tonton semula kisah anda
Start the guided lesson|Mulakan pelajaran berpandu
Paused|Dijeda
Pause|Jeda
Keep playing|Teruskan bermain
Replays|Main semula
On|Buka
Off|Tutup
Close-ups|Gambar dekat
Comments|Ulasan
Voice|Suara
Timing hints|Petua masa
Start again|Mula semula
Change player|Tukar pemain
Leave the match|Keluar perlawanan
Attack|Serangan
Block|Adangan
Free|Bebas
Quick|Pantas
High|Tinggi
Back row|Baris belakang
Follow|Ikut
Left|Kiri
Middle|Tengah
Right|Kanan
Coach|Jurulatih
Swaps tired players|Tukar pemain letih
Leaves it to you|Terpulang kepada anda
Play on|Teruskan
Both teams|Kedua-dua
Your players|Pemain anda
Their players|Pemain lawan
Other games|Permainan lain
Next|Seterusnya
Carry on|Teruskan
Keyboard: arrows or WASD run and aim, Space acts, the arrow toward your own end with Space rolls the ball over the block, E dives or tips, Q changes serve, 1 and 2 change your plays, B opens the bench, V changes view, P pauses. Tap or press Space to skip a replay.|Papan kekunci: anak panah atau WASD untuk lari dan sasar, Space untuk bertindak, anak panah ke arah gelanggang sendiri bersama Space untuk menggolek bola melepasi adangan, E untuk terjun atau tip, Q menukar servis, 1 dan 2 menukar taktik, B membuka simpanan, V menukar pandangan, P untuk jeda. Ketik atau tekan Space untuk melangkau main semula.
Seen by the TV camera you play from left to right: drag right to hit deep, up or down for the far or near sideline, and left to roll or tip. Playing in the middle, drag toward either sideline in the air for a sharp angle past the block. In a career, train before each match, finish in the top two to move up, and keep ahead of your rival.|Dari kamera TV anda bermain dari kiri ke kanan: seret ke kanan untuk rejaman dalam, ke atas atau ke bawah untuk garisan tepi jauh atau dekat, dan ke kiri untuk bola golek atau tip. Jika bermain di tengah, seret ke mana-mana garisan tepi semasa di udara untuk sudut tajam melepasi adangan. Dalam kerjaya, berlatih sebelum setiap perlawanan, tamatkan musim dalam dua teratas untuk mara, dan kekal di hadapan pesaing anda.
The commentator's voice was made with ElevenLabs (elevenlabs.io). Body and face shapes come from the free MakeHuman library (makehumancommunity.org).|Suara pengulas dibuat dengan ElevenLabs (elevenlabs.io). Bentuk badan dan wajah daripada pustaka percuma MakeHuman (makehumancommunity.org).
Pass|Sangga
Set|Umpan
Spike|Rejam
Serve|Servis
Your player runs to the ball. Let go right as it reaches your arms. Drag to steer, flick hard to dive.|Pemain anda berlari ke bola. Lepaskan sebaik bola sampai ke lengan. Seret untuk mengemudi, kuis kuat untuk terjun.
Hold and drag to aim while you run in, let go to jump, then tap to spike. You can still change your aim in the air. Your drag picks the shot: toward the sideline is a line shot, across the court a sharp angle, a short pull back toward your own end rolls it over the block, and a full pull back tips it. Change your shots: they learn your favourite.|Tahan dan seret untuk menyasar semasa berlari masuk, lepaskan untuk melompat, kemudian ketik untuk merejam. Sasaran masih boleh diubah di udara. Seretan memilih pukulan: ke arah garisan tepi untuk rejaman lurus, merentas gelanggang untuk sudut tajam, tarik sedikit ke belakang untuk bola golek melepasi adangan, dan tarik penuh untuk tip. Ubah pukulan anda: mereka mempelajari kegemaran anda.
Hold to get ready and drag along the net to line up. Let go as their hitter swings. Your hands still move in the air.|Tahan untuk bersedia dan seret di sepanjang jaring untuk sejajar. Lepaskan ketika perejam mereka menghayun. Tangan anda masih boleh bergerak di udara.
Hold to fill the bar, drag toward a sideline to aim, let go in the yellow. The button picks a float serve, which wobbles, or a jump serve, which is faster and harder to control.|Tahan untuk mengisi bar, seret ke garisan tepi untuk menyasar, lepaskan di kawasan kuning. Butang memilih servis apung yang bergoyang, atau servis lompat yang lebih laju dan lebih sukar dikawal.
Flick toward the teammate you want to hit. In the front row, a tap drops it over instead.|Kuis ke arah rakan yang anda mahu merejam. Di baris depan, ketikan menjatuhkan bola ke seberang.
Play calls|Arahan taktik
Between rallies, tap Attack to ask for a quick, high or back-row ball, and Block to send your blockers to one side. Mix them up: they notice a play you call again and again.|Antara rali, ketik Serangan untuk meminta bola pantas, tinggi atau baris belakang, dan Adangan untuk menghantar pengadang ke satu sisi. Pelbagaikan: mereka perasan taktik yang sama berulang kali.
Players tire. Open the bench to swap someone, or call a timeout so everybody recovers. Your coach also swaps tired players for you.|Pemain akan letih. Buka simpanan untuk menukar pemain, atau minta masa rehat supaya semua pulih. Jurulatih juga menukar pemain yang letih untuk anda.
Every match earns skill points, more for a win or a strong game. Spend them on jumping, power, passing and serving, and climb from your school to the national team.|Setiap perlawanan memberi mata kemahiran, lebih banyak jika menang atau bermain hebat. Gunakan untuk lompatan, kuasa, sanggaan dan servis, dan naik dari sekolah ke pasukan kebangsaan.
Your player runs by themselves. Let go, or tap, right as the ball reaches your arms.|Pemain anda berlari sendiri. Lepaskan, atau ketik, sebaik bola sampai ke lengan.
Flick toward a teammate just as the ball drops into your hands.|Kuis ke arah rakan sebaik bola jatuh ke tangan anda.
Hold while you run in and drag to choose the direction, let go to jump. In the air, tap to spike.|Tahan semasa berlari masuk dan seret untuk memilih arah, lepaskan untuk melompat. Di udara, ketik untuk merejam.
Hold and drag along the net to line up with their hitter. Let go as they swing.|Tahan dan seret di sepanjang jaring untuk sejajar dengan perejam mereka. Lepaskan ketika mereka menghayun.
Hold to fill the bar, let go in the yellow. The button switches between a float and a jump serve.|Tahan untuk mengisi bar, lepaskan di kawasan kuning. Butang menukar antara servis apung dan servis lompat.
Press Space right as the ball reaches your arms. Your player runs by themselves.|Tekan Space sebaik bola sampai ke lengan. Pemain anda berlari sendiri.
Hold an arrow toward a teammate and press Space as the ball drops into your hands.|Tahan anak panah ke arah rakan dan tekan Space ketika bola jatuh ke tangan anda.
Hold an arrow to choose the direction and press Space to jump. In the air, press Space to hit.|Tahan anak panah untuk memilih arah dan tekan Space untuk melompat. Di udara, tekan Space untuk memukul.
Line up with the arrows and press Space as their hitter swings.|Sejajarkan dengan anak panah dan tekan Space ketika perejam mereka menghayun.
Hold Space to fill the bar and let go in the yellow. Q switches between a float and a jump serve.|Tahan Space untuk mengisi bar dan lepaskan di kawasan kuning. Q menukar antara servis apung dan servis lompat.
Good timing|Masa yang tepat
A little early|Awal sedikit
A little late|Lewat sedikit
Too early|Terlalu awal
Too late|Terlalu lewat
A little soft|Kurang kuat
A little strong|Terlebih kuat
Too soft|Terlalu lemah
Too strong|Terlalu kuat
Good power|Kuasa yang baik
Hit it yourself for more power|Pukul sendiri untuk lebih kuasa
Next: {a}|Seterusnya: {a}
Loose pass|Sangga longgar
Good pass|Sangga baik
Perfect!|Sempurna!
Loose set|Umpan longgar
Good set|Umpan baik
Act right as the ball arrives|Bertindak sebaik bola sampai
Quick!|Pantas!
Back row!|Baris belakang!
Yours!|Giliran anda!
Low and fast. Jump early|Rendah dan laju. Lompat awal
Hit it from behind the line|Pukul dari belakang garisan
Read!|Dibaca!
They saw the tip coming. Hit the next one|Mereka nampak tip itu. Rejam yang seterusnya
They waited right there. Try another spot|Mereka sudah menunggu di situ. Cuba tempat lain
Spike!|Rejam!
Hard spike!|Rejaman padu!
Line shot!|Rejaman lurus!
Cross-court!|Rejaman silang!
Roll shot!|Bola golek!
Tip!|Tip!
Hit at {a} m, {b} km/h|Dipukul pada {a} m, {b} km/j
{a} km/h|{a} km/j
Soft, and over the block|Lembut, melepasi adangan
Blocked!|Diadang!
Blocked|Diadang
Off your hands|Terkena tangan anda
Got a touch|Ada sentuhan
Off the block!|Kena adangan!
Off the block|Kena adangan
A new team steps on court|Pasukan baharu masuk gelanggang
Winner!|Mata anda!
Ace!|Ace!
Stuffed!|Disekat!
Saved!|Selamat!
Smashed down!|Rejaman padu!
What a hit|Hebat
{a} touches|{a} sentuhan
Your point|Mata anda
Point!|Mata!
Their point|Mata lawan
Out off their hands. Your point|Keluar dari tangan mereka. Mata anda
{a} used the block|{a} guna adangan
They hit it out|Mereka pukul keluar
It landed out|Bola jatuh di luar
Ace serve|Servis ace
{a} touches in that rally|{a} sentuhan dalam rali itu
{a}, number {b}|{a}, nombor {b}
Timeout|Masa rehat
{a} substitution|Pertukaran {a}
{a} for {b}|{a} ganti {b}
Lives|Nyawa
Lesson {a} of {b}: {c}, {d} of 3|Pelajaran {a} daripada {b}: {c}, {d} daripada 3
Practice, as many tries as you like|Latihan, cuba seberapa banyak yang anda mahu
Ball {a} of {b}, {c} points|Bola {a} daripada {b}, {c} mata
Ball {a} of {b}, {c} point|Bola {a} daripada {b}, {c} mata
Against {a}|Menentang {a}
Match point|Mata penamat
First to {a}|Pertama ke {a}
Front row, right|Baris depan, kanan
Front row, middle|Baris depan, tengah
Front row, left|Baris depan, kiri
Back row, right|Baris belakang, kanan
Back row, middle|Baris belakang, tengah
Back row, left|Baris belakang, kiri
Running at {a} pictures a second, smooth.|Berjalan pada {a} gambar sesaat, lancar.
Running at {a} pictures a second, a little slow.|Berjalan pada {a} gambar sesaat, agak perlahan.
Running at {a} pictures a second, slow.|Berjalan pada {a} gambar sesaat, perlahan.
Sound is off|Bunyi ditutup
Sound is on|Bunyi dibuka
Graphics: auto|Grafik: auto
Graphics: best|Grafik: terbaik
Graphics: light|Grafik: ringan
Auto run|Lari auto
Manual run|Lari manual
Outside|Penyerang sisi
Opposite|Penyerang kanan
Setter|Pengumpan
Libero|Libero
outside|penyerang sisi
middle|pengadang tengah
opposite|penyerang kanan
setter|pengumpan
libero|libero
Reserve outside|Simpanan sisi
Reserve middle|Simpanan tengah
Reserve opposite|Simpanan kanan
Reserve setter|Simpanan pengumpan
captain|kapten
Pick your team|Pilih pasukan
Won {a} time|Menang {a} kali
Won {a} times|Menang {a} kali
{a} next|{a} seterusnya
Best {a} of 30|Terbaik {a} daripada 30
Best {a}|Terbaik {a}
{a}, {b} to spend|{a}, {b} untuk digunakan
First round|Pusingan pertama
Quarter-final|Suku akhir
Quarter-finals|Suku akhir
Semi-final|Separuh akhir
Semi-finals|Separuh akhir
Final|Akhir
first round|pusingan pertama
quarter-final|suku akhir
quarter-finals|suku akhir
semi-final|separuh akhir
semi-finals|separuh akhir
final|akhir
round of 16|pusingan 16
Round of 16|Pusingan 16
Choose your opponent|Pilih lawan
Choose your team|Pilih pasukan anda
State schools|Sekolah negeri
Countries|Negara
Play {a}|Lawan {a}
Play as {a}|Main sebagai {a}
Play the {a}|Main {a}
strong at the net.|kuat di jaring.
big hitters.|perejam kuat.
quick feet.|kaki pantas.
great in defence.|hebat bertahan.
strong servers.|servis kuat.
{a}: {b}|{a}: {b}
{a} v {b}|{a} lawan {b}
Ten sets come your way. Spike each one into the ring: 3 points for the middle, 2 and 1 further out.|Sepuluh umpanan untuk anda. Rejam setiap satu ke dalam gelang: 3 mata di tengah, 2 dan 1 lebih jauh.
Ten serves. Land each one in the ring: 3 points for the middle, 2 and 1 further out.|Sepuluh servis. Jatuhkan setiap satu di dalam gelang: 3 mata di tengah, 2 dan 1 lebih jauh.
Every point you lose costs a life. A new, stronger team arrives every 5 points. {a} are first.|Setiap mata yang hilang bersamaan satu nyawa. Pasukan baharu yang lebih kuat datang setiap 5 mata. {a} yang pertama.
National Cup, {a}.|Piala Kebangsaan, {a}.
World Cup, {a}.|Piala Dunia, {a}.
World Cup|Piala Dunia
Tall blockers.|Pengadang tinggi.
Hit around their hands.|Pukul mengelak tangan mereka.
Hard hitters.|Perejam kuat.
Get your passes up early.|Naikkan sanggaan lebih awal.
Quick feet and a fast attack.|Kaki pantas dan serangan laju.
They dig nearly everything.|Mereka menyangga hampir semua bola.
Be patient.|Bersabar.
Heavy servers who aim for the gaps.|Servis berat yang mencari ruang kosong.
New draw|Undian baharu
Opponent|Lawan
Start|Mula
Step on court|Masuk gelanggang
Bullseye!|Tepat!
Missed|Tersasar
You touched it, but it fell on your side|Anda sentuh, tetapi bola jatuh di sebelah anda
Line up with the hitter and jump as they swing|Sejajar dengan perejam dan lompat ketika mereka menghayun
It got past you|Bola melepasi anda
It went over the net|Bola melepasi jaring
It has to clear the net|Bola mesti melepasi jaring
{a} m from the ring|{a} m dari gelang
Winners|Mata serangan
Blocks|Adangan
Aces|Ace
Passes|Sangga
A new best.|Rekod baharu.
You had {a}.|Sebelum ini {a}.
Your first score to beat.|Skor pertama untuk dipecahkan.
Your best is {a}.|Terbaik anda {a}.
Lesson done|Pelajaran tamat
You have passed, set, hit, blocked and served.|Anda sudah menyangga, mengumpan, merejam, mengadang dan membuat servis.
Now try it in a match.|Sekarang cuba dalam perlawanan.
Play a match|Main perlawanan
Touched|Disentuh
2 points|2 mata
1 point|1 mata
Back to your career|Kembali ke kerjaya
{a} of 30|{a} daripada 30
{a} of 15|{a} daripada 15
{a} of {b}|{a} daripada {b}
Go again|Cuba lagi
{a} points|{a} mata
{a} point|{a} mata
{a} took your last life.|{a} mengambil nyawa terakhir anda.
Train your player|Latih pemain anda
National champions!|Juara kebangsaan!
World champions!|Juara dunia!
{a} beat {b} {c} to {d} in the final.|{a} menewaskan {b} {c}-{d} di perlawanan akhir.
Start a new cup|Mulakan piala baharu
{a} go through|{a} mara
{a} go through!|{a} mara!
{a} to {b} against {c}.|{a}-{b} menentang {c}.
Next is the {a}, against {b}.|Seterusnya {a}, menentang {b}.
Next round|Pusingan seterusnya
You beat {a}|Anda menewaskan {a}
{a} win|{a} menang
{a} to {b}.|{a}-{b}.
{a} to {b}|{a}-{b}
Try them on a harder setting, or pick a new opponent.|Cuba tahap lebih sukar, atau pilih lawan baharu.
On hard, too.|Pada tahap sukar pula.
So close.|Hampir sangat.
Shake it off and go again.|Lupakan dan cuba lagi.
New opponent|Lawan baharu
Try again|Cuba lagi
Kills|Mata rejaman
Attacks scored|Serangan berjaya
Digs|Sangga
Errors|Kesilapan
Player|Pemain
Points|Mata
Hits|Rejam
Player of the match|Pemain terbaik
Watch again|Tonton semula
That's you!|Itu anda!
Assists|Umpanan
{a}, you!|{a}, anda!
{a}, Player 1!|{a}, Pemain 1!
{a}, Player 2!|{a}, Pemain 2!
{a}, {b}|{a}, {b}
{a} kill|{a} rejaman
{a} kills|{a} rejaman
{a} block|{a} adangan
{a} blocks|{a} adangan
{a} ace|{a} ace
{a} aces|{a} ace
{a} dig|{a} sangga
{a} digs|{a} sangga
{a} assist|{a} bantuan
{a} assists|{a} bantuan
Timeout, {a}|Masa rehat, {a}
Your bench|Simpanan anda
Everyone gets some strength back.|Semua pemain pulih sedikit tenaga.
{a} substitutions left.|{a} pertukaran lagi.
{a} substitution left.|{a} pertukaran lagi.
Tired players are slower and miss more.|Pemain letih lebih perlahan dan lebih kerap silap.
No substitutions left.|Tiada pertukaran lagi.
{a}. Bring on {b}, {c}%|{a}. Masukkan {b}, {c}%
{a}, energy {b}%.|{a}, tenaga {b}%.
Their sets so far: {a} on your left, {b} in the middle, {c} on your right.|Umpanan mereka setakat ini: {a} di kiri anda, {b} di tengah, {c} di kanan anda.
Their sets are counted here as the match goes on.|Umpanan mereka dikira di sini sepanjang perlawanan.
Timeout ({a} left)|Masa rehat (tinggal {a})
No timeouts left|Tiada masa rehat lagi
Free choice|Pilihan bebas
High ball|Bola tinggi
Follow the ball|Ikut bola
Cover left|Jaga kiri
Cover middle|Jaga tengah
Cover right|Jaga kanan
Ball in|Bola masuk
In by {a} cm|Masuk {a} cm
Out by {a} cm|Keluar {a} cm
Serve out|Servis keluar
Serve in the net|Servis kena jaring
Into the net|Kena jaring
Three touches, not over|Tiga sentuhan, tidak melepasi jaring
Too slow to serve|Terlalu lambat servis
Delay warning|Amaran lengah masa
In by {a} cm.|Masuk {a} cm.
Out by {a} cm.|Keluar {a} cm.
Close calls|Bola dekat garisan
The referee can be wrong when the ball lands close to the line.|Pengadil boleh tersilap apabila bola jatuh dekat garisan.
Look at the line judge's flag: down is in, up is out.|Lihat bendera penjaga garisan: ke bawah bermaksud masuk, ke atas bermaksud keluar.
Press Check the video before the next serve.|Tekan Semak video sebelum servis seterusnya.
You may be wrong two times in a match.|Anda boleh tersilap dua kali dalam satu perlawanan.
Faults|Kesalahan
Pushing into the net while you jump, diving under it, or a full bar on a jump serve gives the point away.|Menolak jaring semasa melompat, terjun di bawahnya, atau bar penuh semasa servis lompat akan menghadiahkan mata kepada lawan.
You get a warning first for the net.|Untuk jaring, anda diberi amaran dahulu.
Check the video|Semak video
{a} left|Tinggal {a}
{a} left, press R|Tinggal {a}, tekan R
Video check|Semakan video
{a} ask for the video|{a} minta semakan video
The call: ball out|Keputusan: bola keluar
The call: ball in|Keputusan: bola masuk
The call is changed|Keputusan diubah
The call stands|Keputusan kekal
Call changed|Keputusan diubah
Their point after all|Mata untuk mereka
You were right!|Anda betul!
The point is yours|Mata untuk anda
{a} video checks left|Tinggal {a} semakan video
{a} video check left|Tinggal {a} semakan video
No video checks left|Tiada lagi semakan video
Very close.|Sangat dekat.
Out|Keluar
In|Masuk
Net touch|Sentuh jaring
Under the net|Lintas bawah jaring
Foot on the line|Kaki pijak garisan
Number {a}.|Nombor {a}.
You touched the net|Anda menyentuh jaring
Too far under the net|Terlalu jauh di bawah jaring
A full bar takes you over the line|Bar penuh membawa anda melepasi garisan
Careful!|Hati-hati!
Diving under the net is a fault|Terjun di bawah jaring satu kesalahan
Touching the net is a fault|Menyentuh jaring satu kesalahan
They know your game|Mereka baca permainan anda
They wait for the tip.|Mereka menunggu bola tip.
Hit it hard|Rejam kuat-kuat
They close your left side.|Mereka tutup sebelah kiri anda.
They close your right side.|Mereka tutup sebelah kanan anda.
Hit right, or tip|Pukul ke kanan, atau tip
Hit left, or tip|Pukul ke kiri, atau tip
You always serve there.|Anda selalu servis ke situ.
Aim at another place|Sasar tempat lain
They were waiting on the other side|Mereka menunggu di sebelah lain
Serve within 8 seconds.|Servis dalam masa 8 saat.
Next time it costs the point|Lain kali hilang satu mata
Libero in|Libero masuk
Libero out|Libero keluar
Serve now! {a}|Servis sekarang! {a}
Serve now!|Servis sekarang!
You play {a}|Anda main sebagai {a}
The libero is back on court|Libero kembali ke gelanggang
The libero may not serve, and comes back when this serve ends|Libero tidak boleh servis, dan kembali selepas giliran servis ini
Back at the net|Kembali ke barisan depan
They took too long to serve|Mereka terlalu lambat servis
More than 8 seconds to serve|Servis lebih daripada 8 saat
The libero takes over in the back row.|Libero mengambil alih di barisan belakang.
Never serves or attacks.|Tidak servis atau merejam.
Ball out|Bola keluar
Touched, then out|Disentuh, kemudian keluar
You lose a life|Anda hilang satu nyawa
Point {a}|Mata {a}
Highlights|Detik terbaik
{a}, {b} km/h|{a}, {b} km/j
Block by {a}|Adangan oleh {a}
Sharp angle|Sudut tajam
Cross-court|Rejaman silang
Line shot|Rejaman lurus
Hard spike|Rejaman padu
Roll shot over the block|Golek melepasi adangan
Tip|Tip
Tap to spike, or drag to aim|Ketik untuk rejam, atau seret untuk sasar
Space to spike, arrows to aim|Space untuk rejam, anak panah untuk sasar
Ready to jump|Sedia melompat
Jump!|Lompat!
Let go to jump!|Lepaskan untuk lompat!
Get ready to jump|Bersedia melompat
Drag to aim, let go to jump|Seret untuk sasar, lepaskan untuk lompat
Hold an arrow to aim, then jump|Tahan anak panah untuk sasar, kemudian lompat
Now! Tap or let go|Sekarang! Ketik atau lepaskan
Now!|Sekarang!
Get ready to pass|Bersedia menyangga
Run to the ring|Lari ke gelang
Setting to {a}, {b}|Umpan kepada {a}, {b}
Arrow and Space to set, E to tip it over|Anak panah dan Space untuk umpan, E untuk tip
Flick to set, tap to tip it over|Kuis untuk umpan, ketik untuk tip
Arrow and Space to set|Anak panah dan Space untuk umpan
Flick to a teammate|Kuis ke arah rakan
Let go to block!|Lepaskan untuk adang!
Line up, Space to block|Sejajar, Space untuk adang
Hold and line up your block|Tahan dan sejajarkan adangan
Hold to serve|Tahan untuk servis
Hold Space or the mouse to serve|Tahan Space atau tetikus untuk servis
Drag to aim, let go in the yellow|Seret untuk sasar, lepaskan di kuning
Arrows aim, release in the yellow|Anak panah menyasar, lepaskan di kuning
Zone league|Liga Zon
National schools league|Liga Sekolah Kebangsaan
Elite league|Liga Elit
National team|Pasukan kebangsaan
Zone|Zon
Schools|Sekolah
Elite|Elit
Jump|Lompatan
Reach higher at the net|Capai lebih tinggi di jaring
Power|Kuasa
Hit harder|Pukul lebih kuat
Passing|Sanggaan
Cleaner passes and sets|Sanggaan dan umpanan lebih kemas
Serving|Servis
A wider yellow zone|Kawasan kuning lebih luas
Stamina|Stamina
overall|keseluruhan
Blocking|Adangan
Spiking|Rejaman
Team shoes|Kasut pasukan
Ember|Bara
Mint|Pudina
Sky|Langit
Violet|Ungu
Gold|Emas
Win your first match|Menang perlawanan pertama
Score 10 points|Jaringkan 10 mata
Reach the National schools league|Capai Liga Sekolah Kebangsaan
Reach the Elite league|Capai Liga Elit
Beat your rival's team|Tewaskan pasukan pesaing
Win with the national team|Menang bersama pasukan kebangsaan
Bare arms|Tanpa sarung
White|Putih
Black|Hitam
Blue|Biru
Red|Merah
Train 3 times|Berlatih 3 kali
Win 5 matches|Menang 5 perlawanan
Beat your rival's team 3 times|Tewaskan pasukan pesaing 3 kali
{a} for the win|{a} untuk kemenangan
{a} for playing|{a} kerana bermain
{a} for a strong game|{a} untuk permainan hebat
{a} as player of the match|{a} sebagai pemain terbaik
{a} for beating {b}|{a} kerana menewaskan {b}
{a} for outscoring {b}, {c} to {d}|{a} kerana mengatasi mata {b}, {c}-{d}
{a} call you up!|{a} memanggil anda!
You finished {a} in the {b}.|Anda menduduki tempat {a} dalam {b}.
Next is the {a}.|Seterusnya {a}.
{a} in the {b}|Tempat {a} dalam {b}
The top two go through, so a new season begins.|Dua teratas mara, jadi musim baharu bermula.
{a} are {b} in the table.|{a} di tempat {b} dalam jadual.
Champions!|Juara!
You led {a} past four rivals.|Anda memimpin {a} melepasi empat lawan.
You earn {a} skill points: {b}.|Anda dapat {a} mata kemahiran: {b}.
You earn {a} skill point: {b}.|Anda dapat {a} mata kemahiran: {b}.
New to wear: {a}.|Pakaian baharu: {a}.
{a} and {b}|{a} dan {b}
{a} shoes|Kasut {a}
{a} sleeves|Sarung lengan {a}
{a} practice earns you {b} skill points.|Latihan {a} memberi anda {b} mata kemahiran.
{a} practice earns you {b} skill point.|Latihan {a} memberi anda {b} mata kemahiran.
No skill point this time.|Tiada mata kemahiran kali ini.
You need 6.|Anda perlukan 6.
11 earns two.|11 memberi dua.
{a} of {b} won, {c} points scored.|Menang {a} daripada {b}, {c} mata dijaringkan.
{a} of {b} won, {c} point scored.|Menang {a} daripada {b}, {c} mata dijaringkan.
{a} of {b} won, {c} points scored, champion {d} time.|Menang {a} daripada {b}, {c} mata dijaringkan, juara {d} kali.
{a} of {b} won, {c} points scored, champion {d} times.|Menang {a} daripada {b}, {c} mata dijaringkan, juara {d} kali.
Your first match is waiting.|Perlawanan pertama menanti anda.
{a} matches|{a} perlawanan
Beat all four to be champions|Tewaskan keempat-empat untuk jadi juara
Beaten|Ditewaskan
{a}'s team|Pasukan {a}
{a}: the top two go through|{a}: dua teratas mara
Team|Pasukan
Played|Main
Won|Menang
Lost|Kalah
Your rival: {a}, {b}|Pesaing anda: {a}, {b}
You have won {a} of {b} against them.|Anda menang {a} daripada {b} menentang mereka.
You have not met yet.|Anda belum bertemu lagi.
This season you have scored {a} and {b} {c}.|Musim ini anda menjaringkan {a} dan {b} {c}.
Finish ahead for 2 extra skill points.|Tamat di hadapan untuk 2 mata kemahiran tambahan.
Beat them for an extra skill point.|Tewaskan mereka untuk satu mata kemahiran tambahan.
Training is done.|Latihan selesai.
Play a match, then you can train again.|Main satu perlawanan, kemudian anda boleh berlatih lagi.
Training: five balls before each match.|Latihan: lima bola sebelum setiap perlawanan.
6 points earn a skill point, 11 earn two.|6 mata memberi satu mata kemahiran, 11 memberi dua.
Every skill is full|Semua kemahiran penuh
{a} skill points to spend|{a} mata kemahiran untuk digunakan
{a} skill point to spend|{a} mata kemahiran untuk digunakan
Play and train to earn skill points|Main dan berlatih untuk mendapat mata kemahiran
Full|Penuh
{a} pts|{a} mata
{a} pt|{a} mata
Improve {a}, complete|Tingkatkan {a}, lengkap
Improve {a}, costs {b}|Tingkatkan {a}, kos {b}
Tap again to erase this career|Ketik lagi untuk memadam kerjaya ini
Your rival.|Pesaing anda.
Messy|Kusut
Short crop|Potongan pendek
Short and spiky|Pendek dan pacak
Buzz cut|Sangat pendek
Swept to the side|Sikat ke tepi
Brushed up|Sikat ke atas
Middle part|Belah tengah
Curls|Kerinting
Short and choppy|Pendek berlapis
Straight fringe|Jambul lurus
Bob|Bob
Shoulder length|Paras bahu
Long|Panjang
Tied back|Diikat ke belakang
Ponytail|Ekor kuda
Long plait|Tocang panjang
Two plaits|Dua tocang
Half up|Separuh ikat
Side ponytail|Ekor kuda tepi
Pixie cut|Potongan pixie
Bun|Sanggul
Tudung|Tudung
Nothing extra|Tiada tambahan
Sports glasses|Cermin mata sukan
Headband|Ikat kepala
What a hit!|Rejaman hebat!
Bang!|Bam!
No chance!|Tiada harapan!
Hammered down!|Dihentak ke bawah!
That is unstoppable!|Tak dapat dihalang!
Down the line!|Lurus di tepi garisan!
Right on the line, brilliant!|Tepat di garisan, cemerlang!
Sharp, across the court!|Tajam, merentas gelanggang!
What an angle!|Sudut yang hebat!
Rolled over the block, and it drops!|Golek melepasi adangan, dan jatuh!
So soft, what a touch!|Lembutnya, sentuhan hebat!
The tip falls!|Tip itu jatuh!
Oh, that is cheeky!|Oh, nakal sungguh!
It drops!|Bola jatuh!
Nobody could reach it!|Tiada siapa sempat!
What a serve!|Servis yang hebat!
Nobody touches it, that's an ace!|Tiada siapa menyentuhnya, itu ace!
What a wall!|Bagai tembok!
Straight back down!|Terus ke bawah!
Huge block!|Adangan besar!
Off the block and out, clever!|Kena adangan dan keluar, bijak!
Used the hands, so smart!|Guna tangan lawan, bijak!
What a dig!|Sanggaan hebat!
Kept alive!|Bola masih hidup!
Great reading!|Bacaan yang hebat!
How did that stay up?|Macam mana bola itu tak jatuh?
What a rally!|Rali yang hebat!
Nobody wants to lose this one!|Tiada siapa mahu kalah mata ini!
This is brilliant volleyball!|Bola tampar yang cemerlang!
Still going!|Masih berterusan!
Unbelievable!|Sukar dipercayai!
How long can they keep this up?|Berapa lama mereka boleh bertahan?
Listen to this crowd!|Dengar sorakan penonton!
Quick one!|Bola pantas!
Through the middle!|Melalui tengah!
From the back row!|Dari baris belakang!
Up they go!|Mereka melompat!
Off the hands!|Kena tangan!
What a finish!|Penamat yang hebat!
After all that!|Selepas semua itu!
Take a breath!|Tarik nafas!
Four in a row!|Empat mata berturut-turut!
We are level!|Kedudukan seri!
Match point!|Mata penamat!
One more point wins it!|Satu mata lagi untuk menang!
It's all over!|Tamat sudah!
What a victory!|Kemenangan yang hebat!
They've done it!|Mereka berjaya!
What a match!|Perlawanan yang hebat!
Hello everybody, and welcome to the arena!|Selamat datang semua ke arena!
Hello, volleyball fans, and what a night we have!|Hai peminat bola tampar, malam yang hebat menanti!
It's World Cup time!|Masa untuk Piala Dunia!
This is the World Cup final!|Inilah perlawanan akhir Piala Dunia!
A big day for our young player!|Hari besar untuk pemain muda kita!
Here they come!|Mereka datang!
It's the big rivalry tonight!|Persaingan besar malam ini!
The rival strikes again!|Pesaing menyerang lagi!
The serve misses.|Servis tersasar.
That one is given away.|Mata percuma.
It's out!|Keluar!
Just past the line.|Sedikit melepasi garisan.
A mistake there.|Kesilapan di situ.
They could not control it.|Mereka gagal mengawalnya.
And that is that.|Begitulah kesudahannya.
A tough one to lose.|Kekalahan yang pedih.
So close, but not today.|Hampir, tetapi bukan hari ini.
A touch at the net.|Sentuhan di jaring.
Timeout.|Masa rehat.
Time to talk.|Masa untuk berbincang.
They stop the clock.|Mereka hentikan masa.
A change on court.|Pertukaran di gelanggang.
No room for mistakes now.|Tiada ruang untuk silap sekarang.
All the momentum is theirs.|Momentum milik mereka.
They are very tall at the net.|Mereka sangat tinggi di jaring.
They hit the ball hard.|Mereka memukul dengan kuat.
They are quick.|Mereka pantas.
They defend everything.|Mereka mempertahankan semuanya.
They serve hard.|Servis mereka kuat.
Here are the best moments.|Inilah detik-detik terbaik.
Let's see that again.|Mari tonton sekali lagi.
Watch this once more.|Tonton sekali lagi.
Player of the match!|Pemain terbaik!
That is the end of the run.|Tamatlah larian ini.
Here are tonight's teams!|Inilah pasukan malam ini!
{a} up against {b}!|{a} menentang {b}!
All square!|Seri!
{a}, all square!|{a}, seri!
Welcome!|Selamat datang!
It's {a} against {b}.|{a} menentang {b}.
{a} against {b}.|{a} menentang {b}.
And here come {a}!|Dan inilah {a}!
{a} wears number {b}.|{a} memakai nombor {b}.
Match point, {a}!|Mata penamat, {a}!
One more point and {a} win it!|Satu mata lagi dan {a} menang!
{a} all.|{a} sama.
{a} to serve.|{a} membuat servis.
{a} have all the momentum.|Momentum milik {a}.
What a dig from {a}!|Sanggaan hebat daripada {a}!
{a} keeps it alive!|{a} menyelamatkan bola!
Great reading by {a}!|Bacaan hebat oleh {a}!
Here is {a}!|Inilah {a}!
Timeout, {a}.|Masa rehat, {a}.
{a} comes on for {b}.|{a} masuk menggantikan {b}.
Point {a}.|Mata {a}.
{a} win it, {b} to {c}!|{a} menang, {b}-{c}!
{a} points!|{a} mata!
Player of the match: {a}, number {b}.|Pemain terbaik: {a}, nombor {b}.
Skin tone {a}|Warna kulit {a}
black|hitam
dark|gelap
brown|perang
light|perang muda
blond|perang cerah
red|merah
grey|kelabu
blue|biru
pink|merah jambu
Change serve|Tukar servis
Match time|Masa perlawanan
The volleyball court, seen from your player|Gelanggang bola tampar, dari pandangan pemain anda
Brazil|Brazil
Cameroon|Cameroon
Canada|Kanada
France|Perancis
Germany|Jerman
Italy|Itali
Japan|Jepun
Netherlands|Belanda
Philippines|Filipina
South Korea|Korea Selatan
Türkiye|Türkiye
Ukraine|Ukraine
USA|Amerika Syarikat
Every point you lose costs a life.|Setiap mata yang hilang bersamaan satu nyawa.
A new, stronger team arrives every 5 points.|Pasukan baharu yang lebih kuat datang setiap 5 mata.
{a} are first.|{a} yang pertama.
Ten sets come your way.|Sepuluh umpanan untuk anda.
Ten serves.|Sepuluh servis.
Spike each one into the ring: 3 points for the middle, 2 and 1 further out.|Rejam setiap satu ke dalam gelang: 3 mata di tengah, 2 dan 1 lebih jauh.
Land each one in the ring: 3 points for the middle, 2 and 1 further out.|Jatuhkan setiap satu di dalam gelang: 3 mata di tengah, 2 dan 1 lebih jauh.
Passes serves and hits from the left.|Menyangga servis dan merejam dari kiri.
Always busy.|Sentiasa sibuk.
Blocks everything and hits through the middle.|Mengadang semuanya dan merejam dari tengah.
Jumps highest and hits from the right.|Lompat paling tinggi dan merejam dari kanan.
Stays in the back row and digs.|Kekal di baris belakang dan menyangga.
Never attacks.|Tidak pernah menyerang.
Takes the second touch and picks who attacks.|Mengambil sentuhan kedua dan memilih siapa menyerang.
Balanced all-rounders with a lightning quick attack|Serba boleh dan seimbang dengan serangan sepantas kilat
High-tempo city offence|Serangan kota yang rancak
Heavy power serving and a wall of blocks|Servis padu dan adangan bagai tembok
Trick plays and feints|Gerak tipu dan helah
Aggressive at the net|Agresif di jaring
High stamina, made for long rallies|Stamina tinggi, sesuai untuk rali panjang
Relentless, with the whole hall behind them|Tidak kenal penat, dengan sokongan seluruh dewan
Ironclad floor defence and counterattacks|Pertahanan kebal dan serangan balas
A heavyweight block and crushing attacks|Adangan berat dan serangan menghancurkan
Synchronised combination attacks|Serangan gabungan yang serentak
High-pressure serving and brave digs|Servis bertekanan tinggi dan sanggaan berani
Underdog speed that is hard to read|Kepantasan yang sukar dibaca
Explosive jumping, high above the net|Lompatan meletup, tinggi melepasi jaring
Fierce spirit and endless comebacks|Semangat waja dan kebangkitan tanpa henti
Textbook precision|Ketepatan seperti dalam buku teks
Fluid movement and sudden swings|Pergerakan lancar dan rejaman mengejut
Bring on {a}, {b}%|Masukkan {a}, {b}%
Number of players|Bilangan pemain
Special moves|Jurus istimewa
Special move|Jurus istimewa
Special move: F|Jurus istimewa: F
Coming next|Seterusnya
Special ready!|Jurus sedia!
Press the special button|Tekan butang jurus
Press F|Tekan F
Watch out!|Awas!
Their special move is ready|Jurus lawan sudah sedia
Here it comes!|Ini dia!
On your next save, or a spike|Selamatan atau rejaman
On your next big play|Pada aksi anda seterusnya
Special spike|Jurus rejaman
Special serve|Jurus servis
Special set|Jurus umpanan
Special block|Jurus adangan
Special save|Jurus menyelamat
Special spike: F|Jurus rejaman: F
Special serve: F|Jurus servis: F
Special set: F|Jurus umpanan: F
Special block: F|Jurus adangan: F
Special save: F|Jurus menyelamat: F
Own move: spike|Jurus sendiri: rejaman
Own move: serve|Jurus sendiri: servis
Own move: set|Jurus sendiri: umpanan
Own move: block|Jurus sendiri: adangan
Own move: save|Jurus sendiri: menyelamat
Your own move: special spike|Jurus anda sendiri: rejaman
Your own move: special set|Jurus anda sendiri: umpanan
Your own move: special block|Jurus anda sendiri: adangan
Your own move: special save|Jurus anda sendiri: menyelamat
Win your first match to earn it.|Menangi perlawanan pertama untuk memperolehnya.
Until then you use your school's move.|Sebelum itu anda guna jurus sekolah.
Level {a} of 3|Tahap {a} daripada 3
Full strength|Kuasa penuh
Next: stronger|Seterusnya: lebih kuat
Next: stronger still, and you keep some spirit for the next one|Seterusnya: lebih kuat lagi, dan sebahagian semangat kekal untuk jurus berikutnya
You have earned a special move of your own.|Anda memperoleh jurus istimewa sendiri.
Choose its name under Skills.|Pilih namanya di bahagian Kemahiran.
Music|Muzik
Quiet|Perlahan
Music is on|Muzik dibuka
Music is off|Muzik ditutup
Good passes, blocks and points fill the orange bar under your score.|Sanggaan yang baik, adangan dan mata mengisi bar jingga di bawah skor anda.
When it is full, press the special button (F on a keyboard) and your next spike, serve, set, block or save becomes a special move.|Apabila penuh, tekan butang jurus (F pada papan kekunci) dan rejaman, servis, umpanan, adangan atau penyelamatan anda seterusnya menjadi jurus istimewa.
Near the net you block, at the back you save.|Dekat jaring anda mengadang, di belakang anda menyelamat.
Every player on the school teams has a move of their own, shown on their card.|Setiap pemain pasukan sekolah mempunyai jurus sendiri, seperti pada kad mereka.
In a career you earn yours with your first win, choose its name, and make it stronger with skill points.|Dalam kerjaya anda memperoleh jurus sendiri dengan kemenangan pertama, memilih namanya, dan menguatkannya dengan mata kemahiran.
The other team can do it too.|Pasukan lawan juga boleh melakukannya.
Combo|Gabungan
Combos|Gabungan
Combo with|Gabungan dengan
Teamwork {a} of 3|Kerjasama {a} daripada 3
Teamwork {a} of 3, {b} more points to go up|Kerjasama {a} daripada 3, {b} mata lagi untuk naik
Teamwork {a} of 3, 1 more point to go up|Kerjasama {a} daripada 3, 1 mata lagi untuk naik
Try a combo|Cuba gabungan
Tap Attack until it says Combo|Ketik Serangan hingga tertulis Gabungan
Press 1 until Attack says Combo|Tekan 1 hingga Serangan tertulis Gabungan
A partner is on the bench|Seorang rakan di bangku simpanan
{a} + {b}|{a} + {b}
{a} + {b}.|{a} + {b}.
{a} + {b}: {c}|{a} + {b}: {c}
Needs a good pass|Perlukan sanggaan yang baik
Jump to fool their block|Lompat untuk menipu adangan
Good fake!|Tipu daya hebat!
You pulled a blocker away|Anda menarik seorang pengadang
They saw it coming|Mereka sudah menjangka
Call something else for a while|Cuba serangan lain dahulu
Combo point!|Mata gabungan!
Teamwork up!|Kerjasama meningkat!
Jump! Fool the block|Lompat! Tipu adangan
Tap! Jump to fool the block|Ketik! Lompat untuk menipu adangan
Every hitter, middle blocker and setter has one partner.|Setiap perejam, pengadang tengah dan pengumpan mempunyai seorang rakan.
Tap Attack until it says Combo: after a good pass the pair plays its combo.|Ketik Serangan hingga tertulis Gabungan: selepas sanggaan yang baik, pasangan itu melakukan gabungan mereka.
One fakes, the other hits.|Seorang menipu, seorang lagi merejam.
If you are the one who fakes, tap to jump.|Jika anda yang menipu, ketik untuk melompat.
The more points a pair makes together, the stronger its combo.|Lebih banyak mata dikutip bersama, lebih kuat gabungannya.
Counter!|Balas!
Combo!|Gabungan!
Press C now|Tekan C sekarang
You hit!|Anda merejam!
You hit! Get ready|Anda merejam! Bersedia
You fake: tap to jump|Anda menipu: ketik untuk lompat
You fake: jump!|Tipu: lompat!
Your set!|Umpanan anda!
No combo|Tiada gabungan
The set went wrong|Umpanan tersasar
After a good pass time slows and a Combo button shows: tap it, or press C.|Selepas sanggaan yang baik, masa menjadi perlahan dan butang Gabungan muncul: ketik butang itu, atau tekan C.
Both players light up.|Kedua-dua pemain menyala.
Tap now|Ketik sekarang
Press F now|Tekan F sekarang
Strike back!|Serangan balas!
With all the power of your save|Dengan segala kuasa penyelamatan anda
When their special spike or serve is coming and your bar is at least half full, press Counter: your team stops it and strikes back with power.|Apabila rejaman atau servis istimewa lawan datang dan bar anda sekurang-kurangnya separuh penuh, tekan Balas: pasukan anda menghalangnya dan menyerang balas dengan kuasa.
The team needs a rally to recover before the next one.|Pasukan perlu satu rali untuk pulih sebelum gabungan seterusnya.
Two players|Dua pemain
You against a friend, on one screen.|Anda menentang rakan, pada satu skrin.
Team 1|Pasukan 1
Team 2|Pasukan 2
Team 1 players|Pemain pasukan 1
Team 2 players|Pemain pasukan 2
Choose team 1|Pilih pasukan 1
Choose team 2|Pilih pasukan 2
Both: {a}|Berdua: {a}
Player 1|Pemain 1
Player 2|Pemain 2
Player 1!|Pemain 1!
Player 2!|Pemain 2!
Player 1 wins|Pemain 1 menang
Player 2 wins|Pemain 2 menang
Player 1: WASD, Space, F|Pemain 1: WASD, Space, F
Player 2: arrows, Enter, K|Pemain 2: anak panah, Enter, K
{a} beat {b} {c} to {d}.|{a} menewaskan {b} {c}-{d}.
Play again|Main lagi
Hit!|Rejam!
Jump to block!|Lompat untuk mengadang!
Line up your block|Sejajarkan adangan anda
Let go in the yellow|Lepaskan di kuning
Press K now|Tekan K sekarang
Special spike: K|Jurus rejaman: K
Special serve: K|Jurus servis: K
Special set: K|Jurus umpanan: K
Special block: K|Jurus adangan: K
Special save: K|Jurus menyelamat: K
Player 1 touches the left half of the screen, player 2 the right half.|Pemain 1 menyentuh bahagian kiri skrin, pemain 2 bahagian kanan.
Drag to move and aim, tap or let go to act.|Seret untuk bergerak dan menyasar, ketik atau lepaskan untuk beraksi.
Best on a tablet or computer, held sideways.|Paling sesuai pada tablet atau komputer, dipegang melintang.
Player 1, on the left: WASD to move and aim, Space to act, F for the special.|Pemain 1, di kiri: WASD untuk bergerak dan menyasar, Space untuk beraksi, F untuk jurus istimewa.
Player 2, on the right: arrows, Enter, and K for the special.|Pemain 2, di kanan: anak panah, Enter, dan K untuk jurus istimewa.
Both can use a touch screen too.|Kedua-duanya boleh juga menggunakan skrin sentuh.
Powers|Kuasa
Every state has its own power: a tiger for Selangor, lightning for Kuala Lumpur, a turtle and waves for Terengganu, an eagle of fire for Negeri Sembilan.|Setiap negeri mempunyai kuasanya sendiri: harimau untuk Selangor, kilat untuk Kuala Lumpur, penyu dan ombak untuk Terengganu, helang api untuk Negeri Sembilan.
It rises with every special move, and you see it on spikes, serves, blocks, saves and sets.|Ia muncul bersama setiap jurus istimewa, dan anda melihatnya pada rejaman, servis, adangan, penyelamatan dan umpanan.
Play against a friend on one screen.|Bermain menentang rakan pada satu skrin.
Player 1 has the left team and the left half of the screen, or WASD, Space and F.|Pemain 1 memegang pasukan kiri dan bahagian kiri skrin, atau WASD, Space dan F.
Player 2 has the right team and the right half, or the arrows, Enter and K.|Pemain 2 memegang pasukan kanan dan bahagian kanan skrin, atau anak panah, Enter dan K.
Dragging, tapping and timing work as in every other match.|Seretan, ketikan dan masa berfungsi seperti dalam perlawanan lain.
Two phones|Dua telefon
You against a friend, each on your own phone.|Anda lawan kawan, masing-masing dengan telefon sendiri.
Create room|Buat bilik
Or type your friend's code|Atau taip kod kawan anda
Join|Masuk
Send the link|Hantar pautan
Link copied|Pautan disalin
Leave|Keluar
Your friend|Kawan anda
Your friend!|Kawan anda!
Your friend wins|Kawan anda menang
Back to the room|Kembali ke bilik
One of you creates a room and gives the code to the other. It works best when both phones are on the same Wi-Fi.|Seorang buat bilik dan beri kod kepada yang seorang lagi. Paling lancar jika kedua-dua telefon guna Wi-Fi yang sama.
Making a room|Sedang membuat bilik
Your friend opens the same website, presses Two phones and types this code.|Kawan anda buka laman web yang sama, tekan Dua telefon dan taip kod ini.
Looking for the room|Sedang mencari bilik
Your friend is here. Start when you are both ready.|Kawan anda sudah masuk. Mula apabila kedua-dua sudah bersedia.
You are in. Your friend starts the match.|Anda sudah masuk. Kawan anda yang memulakan perlawanan.
You both chose {a}.|Anda berdua memilih {a}.
These two teams do not play each other.|Dua pasukan ini tidak bertemu.
Your friend will play as {a}.|Kawan anda akan bermain sebagai {a}.
The code has four letters.|Kod itu ada empat huruf.
There is no room with that code. Check the four letters.|Tiada bilik dengan kod itu. Semak empat huruf itu.
That room already has two people.|Bilik itu sudah ada dua orang.
The phones could not reach each other. Put both on the same Wi-Fi and try again.|Kedua-dua telefon tidak dapat berhubung. Guna Wi-Fi yang sama dan cuba lagi.
No connection. Check your internet and try again.|Tiada sambungan. Semak internet anda dan cuba lagi.
Your friend has left the room.|Kawan anda telah keluar dari bilik.
Your friend has left the match.|Kawan anda telah keluar dari perlawanan.
Your friend has paused the match.|Kawan anda menghentikan perlawanan seketika.
Waiting for your friend's phone.|Menunggu telefon kawan anda.
Getting ready.|Bersedia.`;
const Lang={on:false,dict:null,rules:[],memo:new Map(),miss:new Set(),was:new WeakMap(),at:new WeakMap(),
  build(){ // the plain lines go in a dictionary; the ones with {a} become patterns, longest first
    const d=this.dict=new Map();for(const l of MALAY.split('\n')){const i=l.indexOf('|');if(i<0)continue;const en=l.slice(0,i),ms=l.slice(i+1);if(!/\{\w\}/.test(en)){d.set(en,ms);continue}
      const keys=[];const re=en.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{(\w)\}/g,(_,k)=>{keys.push(k);return/^\{a\}-\{b\}\.?$/.test(ms)?'(\\d+)':'(.+?)'});this.rules.push({re:new RegExp('^'+re+'$'),keys,ms,n:en.replace(/\{\w\}/g,'').length})}
    this.rules.sort((a,b)=>b.n-a.n)},
  name(s){return this.on?this.tr(s):s},
  nth:s=>s.replace(/^(\d+)(st|nd|rd|th)$/,'ke-$1'),
  one(s){
    const d=this.dict.get(s)??BIO_MS[s];if(d!=null)return d;if(!/[a-z]{2}/i.test(s))return s;{const l=s.split(/, (?=\d+ (?:for|as) )/);if(l.length>1)return l.map(p=>this.deep(p)).join(', ')}if(/^\d+(st|nd|rd|th)$/.test(s))return this.nth(s);
    if(/[a-z][.!]$/.test(s)){const q=this.dict.get(s.slice(0,-1))??BIO_MS[s.slice(0,-1)];if(q!=null)return q+s.slice(-1)}
    {const c=s[0]?.toUpperCase()+s.slice(1);if(c!==s){const r=this.dict.get(c)??this.dict.get(c.replace(/\.$/,''));if(r!=null)return r[0].toLowerCase()+r.slice(1)+(/\.$/.test(s)&&!/\.$/.test(r)?'.':'')}}
    for(const r of this.rules){if(r.n<2&&s.length>60)continue;const m=s.match(r.re);if(!m)continue;const got=Object.fromEntries(r.keys.map((k,i)=>[k,this.deep(m[i+1])]));return r.ms.replace(/\{(\w)\}/g,(_,k)=>got[k])}
    return null},
  deep(s){const q=this.one(s);if(q!=null)return q;if(s.includes(', '))return s.split(', ').map(p=>this.deep(p)).join(', ');this.miss.add(s);return s},
  tr(s){ // whole, or sentence by sentence
    if(this.memo.has(s))return this.memo.get(s);const [,a,t,b]=s.match(/^(\s*)([\s\S]*?)(\s*)$/);if(!t)return s;let out=null;const parts=t.split(/(?<=[.!?])\s+/);
    if(parts.length>1){const q=this.dict.get(t)??BIO_MS[t];out=q??parts.map(p=>{const r=this.one(p);if(r==null)this.miss.add(p);return r??p}).join(' ')}else{out=this.one(t);if(out==null){this.miss.add(t);out=this.deep(t)}}
    out=a+out+b;if(this.memo.size>1500)this.memo.clear();this.memo.set(s,out);return out},
  text(n){if(n.parentElement?.closest('[data-own],script,style'))return;const w=this.was.get(n);if(w&&n.data===w.ms)return;const ms=this.tr(n.data);if(ms!==n.data){this.was.set(n,{en:n.data,ms});n.data=ms}},
  label(e){const v=e.getAttribute?.('aria-label');if(!v)return;const w=this.at.get(e);if(w&&v===w.ms)return;const ms=this.tr(v);if(ms!==v){this.at.set(e,{en:v,ms});e.setAttribute('aria-label',ms)}},
  walk(e,f,g){if(e.nodeType===3)return f(e);if(e.nodeType!==1)return;const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);g(e);let n;while(n=w.nextNode())n.nodeType===3?f(n):g(n)},
  set(on){ // turn it on or off for everything that is on the page now
    if(!this.dict)this.build();on=!!on;if(on===this.on)return;this.on=on;document.documentElement.lang=on?'ms':'en';
    if(!this.eye)this.eye=new MutationObserver(l=>{for(const m of l){if(m.type==='attributes')this.label(m.target);else if(m.type==='characterData')this.text(m.target);else for(const n of m.addedNodes)if(n.isConnected)this.walk(n,q=>this.text(q),q=>this.label(q))}});
    if(on){this.walk(document.body,n=>this.text(n),e=>this.label(e));this.eye.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label']})}
    else{this.eye.disconnect();this.walk(document.body,n=>{const w=this.was.get(n);if(w&&n.data===w.ms)n.data=w.en;this.was.delete(n)},e=>{const w=this.at.get(e);if(w&&e.getAttribute('aria-label')===w.ms)e.setAttribute('aria-label',w.en);this.at.delete(e)})}}
};
