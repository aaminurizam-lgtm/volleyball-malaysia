'use strict';
/* Every state school has its own shirt. Each drawing gets the front (or the back) of the shirt, drawn about its middle line:
   S(colour, points, opacity) draws a shape on both sides at once; points run from the middle (0) to the side seam (.25) and from the hem (0) to the neck (.9).
   One(colour, points) draws on one side only, from -.25 to .25. k: the colours. */
const CUTS=(()=>{
  const curve=(f,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[t,f(t)]}).flat(), pipe=(S,c,w=.018,d=0)=>S(c,[.045+d,.90,.045+d+w,.90,.205,.655-d*.6,.198,.645-d*.6]), hem=(S,c,h)=>S(c,[0,0,.25,0,.25,h,0,h]);
  return{
    kul:(S,One,k)=>{ // a skyline at night
      const H=[.20,.31,.24,.38,.17,.28,.42,.22,.33,.18];S(k.deep,[0,0,.25,0,.25,.60,0,.34],.7);H.forEach((h,i)=>{const x=-.25+i*.05;One(k.trim,[x,0,x+.046,0,x+.046,h,x+.03,h+.025,x+.016,h+.025,x,h]);for(let j=0;j<5;j++)for(const q of [.011,.028])if((i*7+j*3+q*900|0)%3)if(.05+j*.055<h-.04)One(k.third,[x+q,.05+j*.055,x+q+.008,.05+j*.055,x+q+.008,.075+j*.055,x+q,.075+j*.055],.9)});pipe(S,k.third);pipe(S,k.trim,.03,.018)},
    jhr:(S,One,k)=>{ // two arrows pointing down
      S(k.deep,[0,.12,.25,.44,.25,0,0,0],.8);S(k.trim,[0,.19,.25,.53,.25,.66,0,.32]);S(k.third,[0,.145,.25,.485,.25,.51,0,.17]);S(k.trim,[0,.03,.25,.33,.25,.36,0,.06],.8);S(k.third,[.05,.9,.075,.9,.13,.80,.118,.79])},
    png:(S,One,k)=>{ // pearls rising from the hem
      S(k.third,[.25,.72,.205,.55,.19,.30,.20,0,.25,0]);for(let r=0;r<9;r++)for(let i=-5;i<=5;i++){const x=i*.038+(r&1?.019:0),y=.035+r*.05,q=.0125*(1-r/10);if(Math.abs(x)<.185){const c=[];for(let a=0;a<12;a++)c.push(x+Math.cos(a*TAU/12)*q,y+Math.sin(a*TAU/12)*q*2);One(k.trim,c,.95)}}pipe(S,k.trim);S(k.trim,[.19,.30,.20,0,.207,0,.197,.30])},
    prk:(S,One,k)=>{ // claw marks from both sides
      for(const [y,l,w] of [[.66,.13,.05],[.53,.17,.06],[.39,.15,.06],[.25,.19,.055],[.12,.14,.05]])S(k.trim,[.25,y+w,.25-l*.5,y+w*.15-.02,.25-l,y-.10,.25-l*.45,y-.055,.25,y-.015]);S(k.third,[.05,.90,.062,.90,.20,.68,.194,.67])},
    kdh:(S,One,k)=>{ // leaves of rice, growing up from the hem
      for(const [x,y,l,t] of [[.0,0,.36,.0],[.05,0,.44,.035],[.10,0,.38,.06],[.15,0,.50,.055],[.20,0,.42,.04]])for(const f of [0,1]){const c=f?k.trim:k.deep,d=f?0:.012,w=.014+d;S(c,[x-w,y,x+w,y,x+t*.5+w*.9,y+l*.5,x+t,y+l+d*2,x+t*.35-w*.5,y+l*.5])}for(const [x,y] of [[.035,.44],[.06,.38],[.085,.46],[.155,.40],[.19,.52]])S(k.trim,[x,y,x+.010,y+.022,x,y+.05,x-.010,y+.022]);pipe(S,k.trim,.028)},
    ktn:(S,One,k)=>{ // pale shoulders over a gold line, and an arrow of antlers
      S(k.trim,[0,.93,0,.80,.10,.78,.25,.60,.25,.93]);S(k.third,[0,.80,0,.775,.10,.755,.25,.572,.25,.60,.10,.78]);S(k.deep,[0,0,.25,0,.25,.20,0,.10],.9);for(const [x,y,h] of [[.03,.08,.16],[.085,.10,.24],[.145,.13,.20],[.20,.16,.26]])S(k.third,[x-.006,y-.08,x+.006,y-.08,x+.008,y+h*.4,x+.032,y+h,x+.002,y+h*.52,x-.014,y+h*.8,x-.006,y+h*.3]);S(k.trim,[0,.0,.25,.0,.25,.03,0,.03])},
    trg:(S,One,k)=>{ // the sea, in three waves
      const W=(a,b,p,c)=>One(c,[-.25,0,...curve(x=>a+Math.sin(x*TAU/.25*b+p)*.035+Math.max(0,Math.sin(x*TAU/.25*b+p-.7))*.04,-.25,.25,40),.25,0]);W(.33,1,0,C(k.trim).lerp(C('#ffffff'),.55).getStyle());W(.23,1,1.3,k.trim);W(.12,1,2.5,k.third);pipe(S,k.trim,.03);pipe(S,k.third,.010,.036)},
    phg:(S,One,k)=>{ // two tusks
      S(k.trim,[.25,.72,.19,.52,.175,.30,.19,.12,.16,0,.25,0]);S(k.dark,[.19,.50,.120,.36,.055,.13,.045,.045,.115,.15,.175,.26],.5);S(k.third,[.185,.52,.125,.40,.06,.17,.040,.06,.12,.19,.178,.30]);pipe(S,k.trim,.030)},
    mlk:(S,One,k)=>{ // a sash over one shoulder
      One(k.deep,[-.25,0,.25,0,.25,.30,-.25,.0],.8);One(k.third,[-.215,.93,-.06,.93,.25,.235,.25,-.02,.18,0]);One(k.trim,[-.200,.93,-.075,.93,.25,.205,.25,.02,.195,0]);One(k.third,[-.145,.93,-.135,.93,.25,.115,.25,.09],.9)},
    nsn:(S,One,k)=>{ // roofs with horns, one above the other
      for(const [y,c] of [[.34,k.trim],[.22,k.third],[.10,k.trim]])S(c,[...curve(x=>y-.10+Math.pow(x/.25,2.2)*.30,0,.25,12),.25,y-.13+.16,...curve(x=>y-.17+Math.pow(x/.25,2)*.20,.25,0,12)]);S(k.third,[0,0,.25,0,.25,.04,0,.04]);S(k.trim,[.25,.80,.22,.66,.25,.60]);pipe(S,k.trim,.026)},
    pls:(S,One,k)=>{ // thin stripes, and a sting down each side
      for(let i=0;i<5;i++)S(k.trim,[.018+i*.036,0,.024+i*.036,0,.024+i*.036,.90,.018+i*.036,.90],.38);S(k.trim,[.25,.70,.215,.62,.195,.42,.222,.42,.185,.18,.214,.20,.19,0,.25,0]);S(k.third,[.208,.60,.187,.40,.214,.40,.177,.16,.205,.18,.183,0,.190,0,.214,.21,.186,.19,.223,.43,.196,.43,.214,.61]);pipe(S,k.trim,.030)},
    sbh:(S,One,k)=>{ // a mountain with snow-white peaks over a red line
      One(k.deep,[-.25,0,-.25,.26,-.17,.38,-.10,.26,.02,.46,.12,.30,.19,.40,.25,.28,.25,0],.9);One(k.third,[-.25,.26,-.17,.38,-.13,.313,-.155,.325,-.175,.29,-.205,.315,-.25,.215]);One(k.third,[.02,.46,.085,.356,.05,.375,.02,.33,-.02,.365,-.045,.35]);One(k.third,[.19,.40,.22,.34,.192,.355,.165,.345]);One('#173f78',[-.25,0,-.25,.12,-.12,.22,-.03,.12,.07,.24,.17,.13,.25,.19,.25,0]);S(k.trim,[0,0,.25,0,.25,.055,0,.055]);S(k.third,[0,.055,.25,.055,.25,.07,0,.07]);pipe(S,k.trim,.028)},
    swk:(S,One,k)=>{ // long feathers along the sides, a zigzag at the hem
      for(const [y,c] of [[.60,k.trim],[.47,k.third],[.34,k.trim],[.21,k.third]])S(c,[.25,y+.10,.17,y+.03,.125,y-.11,.155,y-.07,.19,y-.06,.25,y-.01]);for(const [y,c] of [[.60,k.third],[.47,k.trim],[.34,k.third],[.21,k.trim]])S(c,[.155,y-.02,.135,y-.085,.158,y-.055],1);for(let i=0;i<6;i++){const x=i*.0417;S(k.trim,[x,0,x+.0417,0,x+.0208,.085]);S(k.third,[x,.085,x+.0208,.0+.10,x+.0417,.085,x+.0417,.10,x+.0208,.115,x,.10])}pipe(S,k.trim,.020);pipe(S,k.third,.010,.026)},
    pjy:(S,One,k)=>{ // ruled lines and right angles
      S(k.deep,[.25,.80,.15,.60,.15,.24,.10,.14,.10,0,.25,0],.9);for(const [d,c] of [[0,k.trim],[.022,k.trim],[.044,k.third]])S(c,[.15+d,.60-d,.158+d,.60-d,.158+d,.235-d,.108+d,.135-d,.108+d,0,.10+d,0,.10+d,.14-d,.15+d,.24-d]);for(const [x,y] of [[.154,.60],[.176,.58],[.198,.56]])S(x>.19?k.third:k.trim,[x-.010,y,x,y+.02,x+.010,y,x,y-.02]);S(k.trim,[0,.0,.25,0,.25,.022,0,.022]);pipe(S,k.trim,.014);pipe(S,k.third,.008,.022)},
    lbn:(S,One,k)=>{ // wind off the sea, sweeping across
      const W=(a,w,c,q=1)=>One(c,[...curve(x=>a+Math.pow((x+.25)/.5,1.7)*.62,-.25,.25,20),...curve(x=>a-w*Math.sin((x+.25)/.5*2.6+.3)+Math.pow((x+.25)/.5,1.7)*.62,.25,-.25,20)],q);W(.20,.17,k.deep,.9);W(.16,.15,k.trim);W(.205,.03,k.third);W(-.02,.055,k.trim);W(.015,.018,k.third);pipe(S,k.trim,.026)}
  };
})();
const KIT_MORE={};
/* A tudung in the school's own colour, dark sleeves under it, sleeves of another colour, and a stripe down the shorts */
for(const [k,veil,more] of [['kul','#8c1529',{side:'#f0bf3a'}],['jhr','#26397f',{side:'#d8283a'}],['png','#0f767a',{sleeve:'#1b2f5e',side:'#ffffff'}],['prk','#2b2d36',{side:'#ffdd1f'}],['kdh','#1a6336',{side:'#ffdb2b'}],['ktn','#8a1422',{sleeve:'#ffffff',side:'#f2c14a'}],['trg','#149a9d',{side:'#18b5b8'}],['phg','#23232a',{sleeve:'#17171c',side:'#ffd52e'}],['mlk','#0a7049',{side:'#d6283a'}],['nsn','#96202c',{side:'#dfa21c'}],['pls','#263a8c',{sleeve:'#1c2c6e',side:'#ffcf1f'}],['sbh','#2c74b4',{side:'#ffffff'}],['swk','#9c1a25',{side:'#d3222f'}],['pjy','#463b9e',{side:'#c3c8d4'}],['lbn','#0d609e',{sleeve:'#0c3d66',side:'#ff7f50'}]])KIT_MORE[k]={veil,under:'#1d1d23',stripe:true,...more};
