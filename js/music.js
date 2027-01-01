'use strict';
/* The music: one theme written for this game, in three versions. Slow for the menus, steady for a match, and fast for match point.
   Nothing is downloaded. Each version is worked out once by the browser, away from the picture, and then goes round and round. */
const Music={
  buf:{},busy:null,now:null,at:0,out:null,soft:null,
  BEAT:{menu:92,play:116,hot:148}, LOUD:{menu:.5,play:.27,hot:.46},
  /* Eight bars in D minor. Steps count up the five notes the tune is made of: D F G A C */
  CHORDS:[[50,57,65],[50,57,65],[46,58,65],[48,55,64],[50,57,65],[53,60,69],[43,58,62],[45,57,64]], BASS:[38,38,34,36,38,41,31,33],
  TUNE:'5..4 3.5. | 7...6..5 | 6..7 8.6. | 7....... | 5..4 3.5. | 8..7 6.5. | 7..6 5.4. | 3..4 3...', // one sign is half a beat
  RUN:'0323 1323 0323 4323', // what flows along underneath, one sign is a quarter of a beat
  HAND:{menu:'d...t.t.d...t.tt',play:'d..td.t.d.ttd.t.',hot:'d.ttd.ttdtttd.tt'}, // the hand drums: d is the deep middle of the skin, t is the rim
  note:n=>{const s=[0,3,5,7,10];return 62+12*Math.floor(n/5)+s[(n%5+5)%5]-12},
  make(k){
    const bpm=this.BEAT[k],beat=60/bpm,len=32*beat,tail=2.2,Off=window.OfflineAudioContext||window.webkitOfflineAudioContext,sr=44100,c=new Off(2,Math.ceil((len+tail)*sr),sr),hot=k==='hot',menu=k==='menu',hz=m=>440*2**((m-69)/12);
    const main=c.createGain(),wet=c.createDelay(1),back=c.createGain(),wg=c.createGain();main.connect(c.destination);wet.delayTime.value=beat*.75;back.gain.value=.34;wg.gain.value=.32;wet.connect(back).connect(wet);wet.connect(wg).connect(main);
    const noise=c.createBuffer(1,sr,sr);{const a=noise.getChannelData(0);for(let i=0;i<sr;i++)a[i]=Math.random()*2-1}
    const env=(t,a,d,v,to=main,pan=0)=>{const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0006,t+a+d);if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p).connect(to)}else g.connect(to);return g};
    const osc=(type,f,t,d,to,f2)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*.6);o.connect(to);o.start(t);o.stop(t+d);return o};
    const bar=(m,t,v,pan)=>{const f=hz(m),d=menu?1.3:.7,g=env(t,.003,d,v,main,pan);osc('sine',f,t,d,g);const h=env(t,.002,d*.35,v*.42,main,pan);osc('sine',f*2.76,t,d*.4,h);const e=env(t,.003,d*.6,v*.5,wet);osc('sine',f,t,d*.6,e)}; // a struck metal bar
    const pad=(m,t,d,v)=>{const q=c.createBiquadFilter(),g=c.createGain();q.type='lowpass';q.frequency.setValueAtTime(menu?700:hot?1500:900,t);q.frequency.linearRampToValueAtTime(menu?1100:hot?2600:1200,t+d*.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(hot?.04:.25));g.gain.setValueAtTime(v,t+d-.1);g.gain.linearRampToValueAtTime(0,t+d+.25);q.connect(g).connect(main);for(const s of [-5,6]){const o=osc('sawtooth',hz(m),t,d+.3,q);o.detune.value=s}};
    const bass=(m,t,d,v)=>{const q=c.createBiquadFilter(),g=env(t,.006,d,v);q.type='lowpass';q.frequency.value=hot?620:420;q.connect(g);osc('triangle',hz(m),t,d+.02,q);osc('sawtooth',hz(m),t,d+.02,q).detune.value=4};
    const puff=(t,d,v,f,type='bandpass',pan=0)=>{const s=c.createBufferSource(),q=c.createBiquadFilter();s.buffer=noise;q.type=type;q.frequency.value=f;q.Q.value=.9;s.connect(q).connect(env(t,.001,d,v,main,pan));s.start(t,Math.random()*.5);s.stop(t+d+.02)};
    const deep=(t,v,f=128)=>{osc('sine',f,t,.34,env(t,.002,.3,v),f*.5);puff(t,.03,v*.35,900)}, rim=(t,v,pan)=>{puff(t,.055,v,2300,'bandpass',pan);osc('triangle',430,t,.05,env(t,.001,.045,v*.5,main,pan),330)}, thump=(t,v)=>{osc('sine',150,t,.26,env(t,.002,.24,v),44)}, clap=(t,v)=>{for(const o of [0,.011,.024])puff(t+o,o?.13:.02,v,1700)};
    const tune=this.TUNE.replace(/[ |]/g,''),run=this.RUN.replace(/ /g,''),hand=this.HAND[k];
    for(let b=0;b<8;b++){const t0=b*4*beat,ch=this.CHORDS[b];
      for(const m of ch)pad(m,t0,4*beat,menu?.040:hot?.034:.026);
      if(menu)[0,2.5].forEach((q,i)=>bass(this.BASS[b]+(i?7:0),t0+q*beat,beat*1.4,.24));else for(let i=0;i<8;i++)bass(this.BASS[b]+(hot&&i%2?12:i===6?7:0),t0+i*beat/2,beat*(hot?.34:.42),i%2?.17:.25);
      for(let i=0;i<8;i++){const s=tune[b*8+i];if(s!=='.'&&(menu||hot||b>3))bar(this.note(+s+5),t0+i*beat/2+(menu?Math.random()*.012:0),menu?.16:hot?.15:.085,i%2?.18:-.12)}
      if(!menu||b%2)for(let i=0;i<16;i++){const m=ch[+run[i]%3]+12*(1+(run[i]>2));if(!menu||i%2===0)bar(m,t0+i*beat/4,(menu?.03:hot?.045:.035)*(i%4?.8:1.2),i%2?.5:-.5)}
      for(let i=0;i<16;i++){const q=hand[i],t=t0+i*beat/4+Math.random()*.005,v=(menu?.55:hot?1.1:.85)*(i%4?.8:1);if(q==='d')deep(t,.34*v);else if(q==='t')rim(t,.15*v,i%4===3?.3:-.25);if(!menu&&(hot||i%2===0))puff(t,.025,(i%4===2?.06:.035),8200,'highpass',.15)}
      if(!menu)for(let i=0;i<4;i++){if(hot||i%2===0)thump(t0+i*beat,hot?.5:.34);if(i%2)clap(t0+i*beat,hot?.17:.09)}
      if(hot&&b%4===3)for(let i=0;i<8;i++)clap(t0+(2+i/4)*beat,.03+.018*i); // a roll that leads into the next round
    }
    return new Promise((ok,no)=>{c.oncomplete=e=>ok(e.renderedBuffer);const p=c.startRendering();p?.then?.(ok,no)}).then(b=>{ // what still rings after the last bar is laid over the first, so it goes round without a gap
      const n=Math.round(len*sr),o=ac.createBuffer(2,n,sr);for(let ch=0;ch<2;ch++){const a=b.getChannelData(ch),d=o.getChannelData(ch);d.set(a.subarray(0,n));for(let i=n;i<a.length;i++)d[i-n]+=a[i]}return level(o,.8)});
  },
  need(k){if(this.buf[k]||this.busy)return;this.busy=k;this.make(k).then(b=>{this.buf[k]=b},()=>{this.buf[k]='none'}).then(()=>this.busy=null)},
  which(){if(screen==='end'||M.mode==='sim'||!['play','paused','help','bench'].includes(screen))return'menu';return M.mode==='play'&&!M.done&&(M.lives!=null?M.lives===1:Math.max(...M.score)>=M.len-1)?'hot':'play'},
  /* How loud just now: it steps back for the commentator, for a special move and for a pause */
  want(k){if(!cfg.music||cfg.mute||document.hidden)return 0;return this.LOUD[k]*cfg.music*(Voice.live?.42:1)*(Cut.held()?.35:1)*(Replay.on?.6:1)*(screen==='paused'||screen==='help'||screen==='bench'?.55:1)*(screen==='story'?.6:1)},
  tick(real){
    if(!ac||ac.state!=='running'||(this.at-=real)>0)return;this.at=.1;const k=this.which(),v=this.want(k),t=ac.currentTime;
    if(!this.out){this.out=ac.createGain();this.soft=ac.createBiquadFilter();this.soft.type='lowpass';this.soft.frequency.value=16000;this.out.gain.value=0;this.soft.connect(this.out).connect(bus)}
    this.out.gain.setTargetAtTime(v,t,v<this.v?.07:.3);this.v=v;this.soft.frequency.setTargetAtTime(Cut.held()?500:screen==='paused'||screen==='bench'?1400:16000,t,.06);
    if(!v){if(this.now&&(this.idle=(this.idle||0)+.1)>1.5)this.stop(.05);return}this.idle=0;
    this.need(k);if(!this.busy)for(const q of ['menu','play','hot'])this.need(q);
    if(this.now?.k===k||!this.buf[k]||this.buf[k]==='none')return;this.stop(k==='hot'?.12:.5);
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=this.buf[k];s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(k==='hot'?.12:.7));s.connect(g).connect(this.soft);s.start();this.now={k,s,g};
  },
  stop(d){const n=this.now;if(!n)return;this.now=null;n.g.gain.setTargetAtTime(0,ac.currentTime,d);n.s.stop(ac.currentTime+d*5)}
};
