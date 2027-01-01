'use strict';
/* How people move. A pose is a list of 26 numbers, all measured forward, up and right of the player:
   hips (forward, up, side), shoulders (forward, up, side), chest arch, twist, left foot, right foot, left hand, right hand, left elbow aim, right elbow aim.
   Moves are short strips of key poses on a clock. Body weight, planted feet and momentum between moves are added on top. */
const EL=[-.6,-.7,-.45],ER=[-.6,-.7,.45];
const P=(hip,sh,arch,tw,fl,fr,L,R,pl=EL,pr=ER)=>[...hip,...sh,arch,tw,...fl,...fr,...L,...R,...pl,...pr];
const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}, swell=(t,up,fade)=>t<0||t>9?0:Math.min(1,t/up)*Math.exp(-Math.max(0,t-up)*fade);
function along(K,t){ // a smooth curve through key poses [time, pose]
  if(t<=K[0][0])return K[0][1].slice();const n=K.length-1;if(t>=K[n][0])return K[n][1].slice();let i=0;while(K[i+1][0]<t)i++;
  const [t0,a]=K[i],[t1,b]=K[i+1],p=K[Math.max(0,i-1)],q=K[Math.min(n,i+2)],h=t1-t0,u=(t-t0)/h,u2=u*u,u3=u2*u,A=2*u3-3*u2+1,B=u3-2*u2+u,C2=-2*u3+3*u2,D=u3-u2;
  return a.map((v,k)=>A*v+B*h*(b[k]-p[1][k])/((t1-p[0])||1)+C2*b[k]+D*h*(q[1][k]-v)/((q[0]-t0)||1));
}
/* Attack jump, by seconds since take-off */
const COCK=P([6,80,0],[-9,125,0],12,-.85,[-45,36,-10],[-36,21,10],[40,161,-12],[-22,149,26],[.2,-.6,-1],[-.5,.75,.8]);
const LEAPS=[[0,P([1,74,0],[9,117,0],-1,-.1,[-15,4,-10],[-3,4,10],[30,112,-15],[22,104,18],EL,ER)],[.1,P([3,80,0],[2,125,0],5,-.32,[-22,9,-9],[-14,5,10],[34,156,-13],[12,142,22],[.2,-.7,-.8],[-.3,.2,1])],[.23,COCK],[.5,P([5,80,0],[-8,125,0],10,-.8,[-37,29,-10],[-28,16,10],[37,158,-13],[-21,148,26],[.2,-.6,-1],[-.5,.75,.8])]];
/* The swing: hips and elbow lead, the hand comes last. Contact is halfway */
const SWING=[[0,COCK],[.26,P([2,80,0],[-1,127,0],6,-.12,[-27,25,-9],[-14,14,10],[22,128,-17],[-15,158,19],[-.2,-.7,-.7],[.55,.8,.35])],[.5,P([-2,80,0],[9,128,-3],0,.36,[-13,15,-9],[-1,9,10],[9,103,-15],[31,179,7],[-.5,-.5,-.6],[.1,.25,1])],[.74,P([-5,80,0],[17,123,-4],-5,.66,[1,11,-10],[8,7,10],[3,95,-17],[59,126,1],[-.6,-.5,-.5],[-.1,.3,1])],[1,P([-6,79,0],[19,120,-4],-7,.74,[4,9,-10],[8,5,10],[4,94,-18],[36,86,-11],[-.6,-.4,-.5],[-.2,.1,1])]];
const ATTACK=[0,.05,ARC,.145,.24].map((t,i)=>[t,SWING[i][1]]);
/* Each kind of spike has its own arm: a ball sent across the body pulls the shoulders round, one sent the other way is cut with the
   hand turned out; a line shot reaches straight through; a roll shot climbs over the top of the ball; a tip stops at the touch */
function swung(q,o,el){
  const a=o.aim||0,k=o.shot,go=step01(.05,.19,el),out=1-step01(.3,.62,el),f=go*out,pre=step01(0,.07,el)*out,soft=k==='roll'||k==='tip';
  q[7]+=(a<0?-a*.3:-a*.34)*pre;q[19]+=(a<0?a*36:a*27)*f;q[5]+=a*3*f;
  if(k==='line'){q[17]+=9*f;q[18]+=12*f;q[7]-=.12*f}else if(k==='cross'){q[18]-=8*f;q[3]+=4*f}
  if(soft){const t=k==='tip';q[17]=lerp(q[17],t?45:52,f*.9);q[18]=lerp(q[18],t?176:150,f*.9);q[7]=lerp(q[7],.28,f*.7);q[3]=lerp(q[3],8,f*.6);q[4]=lerp(q[4],126,f*.6)}
  return q;
}
const AFTER=P([-3,78,0],[9,122,-1],-3,.25,[1,6,-11],[4,4,11],[20,103,-30],[27,98,22],[-.5,-.5,-.8],[-.5,-.4,.8]); // arms out, feet under the body
const BLOCK=[[0,P([-3,73,0],[3,116,0],-1,0,[-4,4,-13],[0,4,13],[20,124,-17],[20,124,17],[.1,-.9,-.7],[.1,-.9,.7])],[.11,P([-3,80,0],[3,125,0],0,0,[-12,6,-10],[-8,5,10],[20,164,-14],[20,164,14],[.3,-.3,-1],[.3,-.3,1])],[.25,P([-4,80,0],[5,127,0],-2,0,[-14,11,-9],[-9,7,10],[25,179,-11],[25,179,11],[.3,-.2,-1],[.3,-.2,1])],[.4,P([-8,80,0],[7,126,0],-5,0,[2,9,-9],[6,6,10],[37,173,-10],[37,173,10],[.3,-.2,-1],[.3,-.2,1])],[.62,P([-5,79,0],[6,123,0],-3,0,[1,6,-11],[4,4,11],[25,158,-15],[25,158,15],[.1,-.6,-1],[.1,-.6,1])]];
/* The run-up: long low steps, arms swing behind, plant. 1 is the moment of take-off */
const RUNUP=[[0,P([-3,73,0],[14,113,0],0,0,[-9,3,-10],[9,3,10],[28,86,-13],[22,84,13],[-1,-.5,-.4],[-1,-.5,.4])],[.45,P([-4,70,0],[17,109,0],-1,0,[-9,3,-10],[10,3,10],[2,70,-21],[4,70,21],[-1,.1,-.4],[-1,.1,.4])],[.85,P([-9,61,0],[19,100,0],-3,0,[12,3,-13],[-3,3,12],[-43,92,-25],[-43,92,25],[-.9,.5,-.3],[-.9,.5,.3])],[1,P([-9,57,0],[18,97,0],-3,0,[11,3,-14],[-4,3,13],[-36,78,-25],[-36,78,25],[-1,.3,-.3],[-1,.3,.3])],[1.12,P([-5,64,0],[14,106,0],-2,0,[9,3,-14],[-5,3,13],[2,70,-20],[2,70,20],[-1,0,-.4],[-1,0,.4])]];
/* Serving from the ground: toss, draw back, step in, hit at .5 */
const TOSS=[[0,P([-2,76,0],[2,120,0],2,-.35,[14,3,-10],[-15,3,11],[41,97,8],[-12,128,24],[0,-1,-.4],[-.6,.4,.8])],[.2,P([0,77,0],[1,122,0],4,-.5,[15,3,-10],[-15,3,11],[39,150,4],[-19,142,26],[.1,-.9,-.5],[-.6,.6,.8])],[.45,P([-3,77,0],[-5,121,0],8,-.75,[18,3,-10],[-14,3,11],[34,164,-4],[-22,144,26],[.2,-.7,-.8],[-.5,.75,.8])]];
const STRIKE=SWING.map(([t,p])=>{const q=p.slice();q[1]-=3;q[4]-=3;q.splice(8,6,lerp(15,20,t),3,-10,-14,3+4*t,11);for(const i of [15,18])q[i]-=3;return[t,q]});
const DIVE=[[0,P([-5,52,0],[21,70,0],2,0,[-44,12,-11],[-14,3,12],[56,56,-6],[56,56,6],[0,-1,-.6],[0,-1,.6])],[.15,P([-12,32,0],[29,45,0],4,0,[-76,24,-11],[-66,32,12],[76,24,-3],[76,24,3],[0,-1,-.6],[0,-1,.6])],[.33,P([-15,11,0],[28,17,0],6,0,[-88,16,-12],[-84,26,12],[80,7,-5],[80,7,6],[0,.2,-1],[0,.2,1])],[.55,P([-15,11,0],[27,18,0],6,0,[-88,11,-12],[-86,16,12],[74,6,-14],[74,6,14],[0,.3,-1],[0,.3,1])],[.82,P([-22,24,0],[17,45,0],-2,0,[-64,5,-12],[-52,8,13],[30,5,-19],[30,5,19],[-.7,.2,-1],[-.7,.2,1])],[1.06,P([-12,47,0],[14,86,0],-3,0,[-38,5,-12],[14,3,13],[24,49,-16],[28,58,17],[-.7,-.3,-.8],[-.7,-.3,.8])],[1.3,P([-9,66,0],[9,107,0],-2,0,[-12,3,-14],[9,3,14],[29,78,-13],[29,78,13])]];
const REACHES=[[0,P([0,54,0],[22,86,0],-2,0,[-34,5,-12],[20,5,13],[58,58,-4],[58,58,4],[0,-1,-.4],[0,-1,.4])],[.13,P([2,38,0],[32,68,0],-3,.1,[-56,5,-13],[30,3,14],[72,34,-3],[72,34,3],[0,-1,-.4],[0,-1,.4])],[.3,P([0,42,0],[27,74,0],-3,.05,[-50,4,-13],[27,3,14],[58,44,-10],[58,44,10],[-.2,-1,-.6],[-.2,-1,.6])],[.55,P([-8,63,0],[11,104,0],-2,0,[-12,3,-15],[10,3,15],[30,77,-13],[30,77,13])]];
const ROAR=[[0,P([0,78,0],[3,121,0],0,0,[-4,3,-11],[5,3,11],[16,90,-16],[16,90,16])],[.3,P([-11,58,0],[13,96,0],-5,0,[-9,3,-17],[9,3,17],[24,80,-19],[24,80,19],[-.8,-.3,-.7],[-.8,-.3,.7])],[.62,P([-10,60,0],[10,100,0],-3,.15,[-9,3,-17],[9,3,17],[20,84,-22],[26,96,21],[-.8,-.2,-.8],[-.8,-.2,.8])],[.95,P([0,78,0],[-3,122,0],6,0,[-5,3,-15],[6,3,15],[8,164,-29],[8,166,29],[-.2,0,-1],[-.2,0,1])],[1.6,P([0,77,0],[-3,121,0],6,0,[-5,3,-15],[6,3,15],[20,128,-45],[20,130,45],[-.3,-.5,-1],[-.3,-.5,1])]];
/* While these are on, the feet stay where they stand and take real steps */
const STEPS=/^(crouch|flex|ear|sky|low|point|clapup|ready|guard|dig|set|runup|shuffle|wait|rest|roar|hug|five|hips|head|slump|knees|clap|serve|swing0|spot)$/;
const HANDSDOWN=/^(crouch|flex|low|punch|knee|fist|run|calm1|calm4|calm5|pump|runup|slump|roar|clap|hips|rest)$/;

/* A pass: shoulders forward, arms straight and joined, the ball on the forearms just above the wrists.
   The whole body goes up, down or sideways so that this is true wherever the ball arrives. B is the ball: forward, up, right. */
const LOW=.36; // how far the arms point below the ball
function platform(B,k=0,long=0){ // long: how far one leg stretches out behind
  const f=clamp(B[0],20,84)+4*k,u=clamp(B[1],22,150)+15*k,s=clamp(B[2],-52,52),hip=[-15+9*long,57+5*k-12*long,0],sh=[14+8*long,97+6*k-11*long,0],e=s<0?1:-1,foot=q=>q===e?[lerp(-17,-72,long),3,q*(21+7*long)+mv[2]*.3]:[lerp(16,31,long),3,q*(21-2*long)+mv[2]*.3];
  let v=[f-sh[0],u-sh[1]+3,s],d=Math.hypot(...v)||1;const g=(1-42.5/d)*.92,mv=[clamp(v[0]*g,-16,20),clamp(v[1]*g,-32,30),clamp(v[2]*g,-24,24)];
  for(let i=0;i<3;i++){sh[i]+=mv[i];hip[i]+=mv[i]*(i===1?.62:.55)}hip[1]=clamp(hip[1],34,82);
  v=[f-sh[0],u-sh[1]+3,s-sh[2]];d=Math.hypot(...v)||1;v=v.map(q=>q/d);
  const n=[-v[0]*v[1],1-v[1]*v[1],-v[2]*v[1]],l=Math.hypot(...n)||1,c=Math.cos(LOW),w=Math.sin(LOW),a=v.map((q,i)=>q*c-n[i]/l*w),L=53.2,h=[sh[0]+a[0]*L,sh[1]-3+a[1]*L,sh[2]+a[2]*L],x=Math.hypot(a[0],a[2])||1,ex=-a[2]/x*2.9,ez=a[0]/x*2.9;
  return P(hip,sh,-5,clamp(-sh[2]*.006,-.2,.2),long>.02?foot(-1):[-17,3,-21+mv[2]*.3],long>.02?foot(1):[16,3,21+mv[2]*.3],[h[0]-ex,h[1],h[2]-ez],[h[0]+ex,h[1],h[2]+ez],[.1,-1,-.25],[.1,-1,.25]);
}
/* Walking, jogging and running are one movement: the foot on the floor goes back exactly as fast as the body goes on.
   Slow: long contact, straight back, loose arms. Fast: short contact, a lean, high heels and bent elbows that drive. */
function gait(o,st,up){
  const go=clamp((o.v-90)/240,0,1),D=lerp(.62,.35,go),S=lerp(25,38,clamp((o.v-40)/290,0,1))*clamp(o.v/90,.45,1),f=o.vf??1,z=o.vs||0,ph=st.ph=(st.ph||0)+o.v*(o.dt||.016)*D/(2*S),lift=lerp(8,37,go);
  const foot=(q,e)=>{q-=Math.floor(q);let x,y;if(q<D){const u=q/D;x=S*(1-2*u);y=3+(u>.7?(u-.7)*lerp(20,16,go):0)}else{const u=(q-D)/(1-D),w=u*u*(3-2*u);x=-S+2*S*w+10*go*Math.sin(u*Math.PI)*u;y=3+lerp(6,5,go)*(1-u)+Math.sin(Math.min(1,u*1.25)*Math.PI*.9)*lift}return[x*f-3*go,y,e*lerp(8.5,7,go)+x*z]};
  const s=Math.cos((ph-D/2+.01)*TAU)*(f<0?-1:1),hu=lerp(76.5,75,go)+lerp(1.3,2.8,go)*Math.cos((ph*2-lerp(.62,.9,go))*TAU),sf=lerp(2.5,18,go)*(f<0?-.4:1),su=hu+lerp(44.5,42.5,go),sw=lerp(13,24,go);
  const arm=e=>{const q=-e*s;return[sf+lerp(1,4,go)+sw*q+(1-go)*3*Math.max(0,q),su-lerp(50,25,go)+(q>0?lerp(6,15,go)*q:lerp(-1,5,go)*q),e*(lerp(23.5,19,go)-6*go*Math.max(0,q))]};
  const A=P([0,hu,s*lerp(2.6,1.8,go)],[sf,su,-s*1.5],1,lerp(.13,.36,go)*s,foot(ph,-1),foot(ph+.5,1),arm(-1),arm(1),[-1,lerp(-.1,-.45,go),-.35],[-1,lerp(-.1,-.45,go),.35]);
  if(o.joy!=null){const e=o.seed%2<1?17:14;A[e]=8;A[e+1]=su+46;A[e+2]=e>15?20:-20}
  if(up>.6&&o.pose==='dig')A.splice(14,6,sf+40,su-36,-3.2,sf+40,su-36,3.2);return A}
/* Waiting. Between plays people stand up straight, shift their weight and fidget; the closer the attack, the lower they get,
   down through the knees with the chest up. o.low says how low: 0 standing, 1 ready to dig */
const mixPose=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const SPECS=s=>[13,s+14.5,18.5]; // where the wrist is when a finger pushes the glasses up
function waiting(o,t,st,breath){
  const L=ease(st.low||0),id=o.seed||0,n=Math.floor(t/2.9),u=t-n*2.9,e=ease(u/.4)*(1-ease((u-2.2)/.5))*(1-clamp(L*2.2,0,1));let pick=Math.floor(Math.abs(Math.sin(n*12.9+id*78.2)*9973))%9;
  const w=Math.sin(t*.83+id*3)+.5*Math.sin(t*1.9+id),side=clamp(w*3.4,-4,4),h=79-Math.abs(side)*.35,s=h+44.5+breath*.7,b=Math.abs(Math.sin(t*8.2));
  const A=P([0,h,side],[2+.6*w,s,-side*.35],1.5,side*.02,[side>0?5:-3,3,-12.5],[side>0?-4:5,3,12.5],[5+side*.5,s-50,-24],[5-side*.5,s-50,24],[-1,0,-.5],[-1,0,.5]);
  const hands=(l,r,pl,pr)=>{[...l,...r,...(pl||[-.5,-.8,-.7]),...(pr||[-.5,-.8,.7])].forEach((v,i)=>A[14+i]=lerp(A[14+i],v,e))};
  const me1=FOLK[o.look]||{};
  if(o.sig)hands([-19,h+5,-4],[5,s-50,24],[-.6,.1,-1],[-1,0,.5]); // the team serving: hidden signs behind the back
  else if(me1.extra==='glasses'&&(pick===1||pick===5||pick===7)){if(e>.3)st.atR='specs';hands([5,s-50,-24],SPECS(s),[-1,0,-.5],[.35,-1,.55]);pick=-1}
  else if(me1.stance===5&&(pick===1||pick===7)){if(e>.35)st.atL=st.atR='fold';hands([20,s-18,6],[12,s-21,-4],[-.1,-1,-.55],[-.1,-1,.55])}
  else if(pick===1||pick===7){if(e>.35){st.atL='hip';if(pick===1)st.atR='hip'}}
  if(!o.sig&&pick===1&&me1.stance!==5)hands([-5,h+10,-22],[-5,h+10,22],[-.5,.1,-1],[-.5,.1,1]);
  else if(pick===2){const k=Math.sin(t*17)*3;hands([8+k,s-46,-22],[8-k,s-46,22],[-1,-.1,-.6],[-1,-.1,.6])}
  else if(pick===3){A[1]+=b*4*e-2*e;A[4]+=b*4*e-2*e;A[9]+=Math.max(0,b-.5)*5*e;A[12]+=Math.max(0,b-.5)*5*e;hands([16,s-32+b*3,-17],[16,s-32+b*3,17])}
  else if(pick===4){const q=Math.abs(Math.sin(t*7.4));hands([29,s-19,-3-q*9],[29,s-19,3+q*9])}
  else if(pick===5)hands([5,s-50,-24],[13,s+19+Math.sin(t*6)*2,3+Math.sin(t*6)*5],[-1,0,-.5],[.3,-.5,1]);
  else if(pick===6){const q=Math.sin(t*3.6);hands([25,s-5,-26*q],[25,s-9,26*q],[.1,-.3,-1],[.1,-.3,1]);A[7]+=.16*q*e}
  else if(!o.sig&&pick===7&&me1.stance!==5)hands([-5,h+10,-22],[46,s-6,16],[-.5,.1,-1],[0,-1,.5]);
  if(L<.01)return A;
  const r=Math.sin(t*3.1+id),f=L>.55&&!o.moving?(L-.55)*9:0,pat=Math.sin(t*15+id),hop=(o.split??9)<.34?Math.sin(o.split/.34*TAU)*5:0;
  const B=P([-9,63+r*1.2-hop+Math.abs(pat)*f*.3,r*2],[8,105+r*1.4-hop+Math.abs(pat)*f*.3,r*1.6],-1,0,[-5,3+Math.max(0,pat)*f,-20],[6,3+Math.max(0,-pat)*f,20],[30,79+r*2-hop,-16],[30,79-r*2-hop,16]);
  if(me1.stance===6){if(L>.5)st.fist=true;return mixPose(A,CROUCH(r*2,Math.max(0,pat)*f,Math.max(0,-pat)*f,hop),L)}
  return mixPose(A,B,L)}
/* The libero's own stance: knees wide, hips low, fists ready */
const CROUCH=(w=0,a=0,b=0,hop=0)=>P([-13,55+Math.abs(w)*.5-hop,w],[10,95+Math.abs(w)*.5-hop,w*.8],-2,0,[-2,3+a,-33],[2,3+b,33],[27,68-hop,-31],[27,68-hop,31],[-.5,-.2,-1],[-.5,-.2,1]);
function pose(o,t,st){
  const breath=Math.sin(t*2.1),up=o.ready||0,sw=o.swing||0,age=o.bumpT??9,rose=o.vy==null?.25:(JUMP-o.vy)/PG,sq=swell(age,.03,10)*4;
  if(o.sit){ // on the bench
    const n=Math.floor(o.seed*1.9)%3,g=o.glad?Math.abs(Math.sin(t*7)):0;
    if(g)return['sit',P([-3,49+g*4,0],[2,95+g*5,0],2,0,[29,3,-12],[29,3,12],[14,146+g*8,-22],[14,146+g*8,22],[.1,-.5,-1],[.1,-.5,1])];
    return['sit',P([-3,49,0],n?[14,89+breath,0]:[1,95+breath,0],n?-4:1,0,[30,3,-12],[n===2?22:31,3,12],n===1?[31,66,-4]:[27,57,-13],n===1?[31,66,4]:[27,57,13],[-.3,-.8,-1],[-.3,-.8,1])]}
  if(o.sign){ // the umpire's signals, and a coach talking
    const h=79,s=h+45+breath*.4,hang=e=>[3,s-50,e*23.5],go=(L,R,pl=[-1,0,-.5],pr=[-1,0,.5],lean=0)=>['sign'+o.sign,P([0,h,2],[2,s,lean],1,0,[6,3,-13],[-3,3,13],L,R,pl,pr)],q=Math.sin(t*9),a=ease((o.u||0)/.55);
    if(o.sign==='point')return o.side?go([6,s+1,-66],hang(1),[0,-1,-.3]):go(hang(-1),[6,s+1,66],undefined,[0,-1,.3]);
    if(o.sign==='in')return go(hang(-1),[44,s-34,18],undefined,[-.3,-1,.5]);
    if(o.sign==='out')return go([15,s+22,-22],[15,s+22,22],[.3,-1,-.5],[.3,-1,.5]);
    if(o.sign==='touch')return go([22,s+6,-26],[24,s+14,-22+q*9],[.1,-1,-.6],[0,-.3,1]);
    if(o.sign==='time')return go([29,s-24,-3],[27,s-7,4],[.1,-1,-.6],[0,.1,1]);
    if(o.sign==='sub')return go([25+q*6,s-20+Math.cos(t*9)*9,6],[25-q*6,s-20-Math.cos(t*9)*9,-6],[-.1,-.7,-1],[-.1,-.7,1]);
    // a referee: the whistle, and what went wrong
    if(o.sign==='blow'){st.atR='specs';return go([7,s-38,-27],[16,s+16,4],undefined,[0,-.9,.8])}
    if(o.sign==='net')return o.side?go([30,s-24,-30],hang(1),[-.2,-1,-.4]):go(hang(-1),[30,s-24,30],undefined,[-.2,-1,.4]);
    if(o.sign==='touchnet')return o.side?go([30,s-24,-30],hang(1),[-.2,-1,-.4]):go(hang(-1),[30,s-24,30],undefined,[-.2,-1,.4]);
    if(o.sign==='under'||o.sign==='foot')return go([6,s-40,-25],[35,s-34,30],[-.4,-1,-.9],[-.1,-.7,.9]);
    if(o.sign==='tv'){const u=(t*.75)%1,a=u<.25?u*4:u<.5?1:u<.75?3-u*4:0,b=u<.25?0:u<.5?u*4-1:u<.75?1:4-u*4;return go([23,s+22-b*26,-6-a*15],[23,s+22-b*26,6+a*15],[-.1,-1,-.7],[-.1,-1,.7])} // a screen, drawn in the air
    if(o.sign==='late')return go([18,s+24,-20],[18,s+24,20],[.2,-1,-.7],[.2,-1,.7]);
    if(o.sign==='three')return go(hang(-1),[22,s+26,15],undefined,[.2,-1,.6]);
    if(o.sign==='warn'){st.fist=true;return go([-7,s-46,-14],[14,s+34,17],[-.1,-.9,-.7],[.1,-.9,.9])}
    // a line judge with the flag in the right hand
    if(o.sign==='flag'){st.fist=true;const a=ease((o.u||0)/.2);return go([-7,s-46,-14],[lerp(12,26,a),lerp(s-46,s-40,a),lerp(24,16,a)],[-1,-.3,-.8],[-1,-.2,.5])}
    if(o.sign==='flagrest'){st.fist=true;return go(hang(-1),[7,s-47,23],undefined,[-1,-.1,.5])}
    if(o.sign==='flagup'){st.fist=true;const w=Math.sin(t*16)*3*(1-ease(((o.u||0)-.7)/.3));return go([-7,s-46,-14],[7,s+47,16+w],[-1,-.3,-.8],[.2,-.5,1])}
    if(o.sign==='flagtop')return go([20,s+19,2],[20,s-3,7],[.1,-.8,-1],[-.2,-1,.7]);
    // a coach
    if(o.sign==='clap'){const q=3+8*Math.abs(Math.sin(t*8.5));return go([28,s-9,-q],[28,s-9,q],[-.2,-1,-.9],[-.2,-1,.9])}
    if(o.sign==='fist'){st.fist=true;const k=Math.abs(Math.sin(t*6.5));return go([12,s-28,-22],[24+k*4,lerp(s-26,s+12,k),15],[-.6,-.8,-.7],[-.2,-1,.6],k*1.5)}
    if(o.sign==='up'){st.fist=true;const k=Math.abs(Math.sin(t*7))*5;return['signup',P([0,h+k,0],[-3,s+k,0],5,0,[6,3+k*.7,-14],[-3,3+k*.7,14],[7,s+45+k,-26],[7,s+45+k,26],[.1,-.4,-1],[.1,-.4,1])]}
    if(o.sign==='head'){st.atL=st.atR='head';return['signhead',P([0,h,1],[3,s-2,0],-2,0,[5,3,-13],[-2,3,13],[5,s+31,-12],[5,s+31,12],[.1,-.1,-1],[.1,-.1,1])]}
    if(o.sign==='why'){const k=Math.sin(t*5)*2.5;return go([22,s-20+k,-37],[22,s-20+k,37],[-.5,-1,-.4],[-.5,-1,.4])}
    if(o.sign==='lean')return['signlean',P([-15,68,0],[10,106+breath*.5,0],4,0,[3,3,-17],[1,3,17],[13,57,-17],[11,57,17],[-.2,.2,-1],[-.2,.2,1])];
    if(o.sign==='show'){const k=Math.sin(t*4.2)*4;return go([10,s-30,-20],[46,s-2+k,12],[-.7,-.8,-.6],[-.2,-1,.5],.6)}
    if(o.sign==='call')return go([16,s+12,-11],[16,s+12,11],[.1,-.9,-1],[.1,-.9,1]);
    if(o.sign==='pray')return go([20,s-4,-2],[20,s-4,2],[-.1,-1,-.9],[-.1,-1,.9]);
    if(o.sign==='end')return go([16,s-15,13],[18,s-12,-13],[-.1,-.8,-1],[-.1,-.8,1]);
    if(o.sign==='talk'){const k=Math.sin(t*2.7),m=Math.sin(t*1.9+1);return go([27,s-29+m*7,-15-m*4],[31,s-24+k*9,14+k*5],[-.5,-.8,-.7],[-.5,-.8,.7],k)}
    const reach=[lerp(6,34,a),s+lerp(0,6,a),lerp(64,-6,a)];return o.side?go([reach[0],reach[1],-reach[2]],hang(1),[0,-1,-.4]):go(hang(-1),reach,undefined,[0,-1,.4])} // go ahead and serve
  if(o.calm){ // standing for the line-up, weight on one leg
    const n=o.calm,side=n%2?2.5:-2.5,h=79,s=h+45+breath*.5,hang=e=>[3,s-50,e*23.5],hipHand=e=>[-5,h+10,e*22+side*.5];
    const L=n===3?hipHand(-1):n===5?[20,s-18,6]:hang(-1),R=n===2||n===3?hipHand(1):n===4?[5,h+4,27]:n===5?[12,s-21,-4]:hang(1);
    if(n===6){st.fist=true;return['crouch',CROUCH(Math.sin(t*2.1)*1.6)]}
    if(n===7){const u=(t%5.2)/5.2,e=ease(u/.08)*(1-ease((u-.62)/.1));if(e>.3)st.atR='specs';const a=hang(1),b=SPECS(s);return['calm7',P([0,h,side],[1,s,-side*.5],1.5,side*.03,[7,3,-13],[-3,3,13],hang(-1),a.map((v,i)=>lerp(v,b[i],e)),[-1,0,-.5],[lerp(-1,.35,e),-e,.55])]}
    st.atL=n===3?'hip':n===5?'fold':'';st.atR=o.wave?'':n===2||n===3?'hip':n===5?'fold':'';
    if(o.wave)return['wave',P([0,h,side],[1,s,-side*.5],2,0,[side>0?7:-3,3,-13],[side>0?-3:8,3,13],hang(-1),[8,s+41,27+Math.sin(t*9)*6],[-1,0,-.5],[.1,-.6,1])];
    return['calm'+n,P([0,h,side],[1,s,-side*.5],1.5,n===5?0:side*.03,[side>0?7:-3,3,-13],[side>0?-3:8,3,13],L,R,n===3?[-.5,.1,-1]:n===5?[-.1,-1,-.55]:[-1,0,-.5],n===2||n===3?[-.5,.1,1]:n===4?[-.6,.1,1]:n===5?[-.1,-1,.55]:[-1,0,.5])]}
  // on the floor, or stretching for a low ball
  if(o.pose==='dive'&&!st.down){st.down=.001;st.full=o.full}
  if(st.down){const K=st.full?DIVE:REACHES,end=K[K.length-1][0];st.down+=(o.dt||.016)*(st.down>.4&&o.v>200?1.8:1);if(st.down<end&&!o.air&&!(st.down>.3&&o.pose!=='dive'&&age<.2&&!st.full))return[st.full?'dive':'reach',along(K,st.down)];st.down=0}
  if(o.air){
    st.airT=clock;if(sw>0)st.hitAir=true;
    if(!st.hitAir&&(o.pose==='guard'||st.blk&&o.task!=='attack')){st.blk=true;return['block',along(BLOCK,rose)]}
    if(sw>0)return['swing',swung(along(ATTACK,.24-sw),o,.24-sw)];
    if(st.hitAir)return['after',swung(AFTER.slice(),o,.24+age*.5)];
    return['load',along(LEAPS,rose)];
  }
  st.hitAir=st.blk=false;
  if(o.toss!=null&&!(sw>0))return['serve',along(TOSS,o.toss)];
  if(sw>0||o.follow>0&&o.served)return['swing0',along(STRIKE,sw>0?(.24-sw<ARC?(.24-sw)/ARC*.5:.5+(.24-sw-ARC)/(.24-ARC)*.35):1)];
  if(o.hold)return['serve',along(TOSS,0)];
  // celebrations and disappointment
  if(o.joy!=null&&!(o.moving&&o.v>170)){const j=o.joy,hop=Math.max(0,Math.sin(t*9));
    if(o.star)switch(o.way===6&&j>1.1?3:o.way){ // everyone has a favourite
      case 1:{const k=ease((j-.1)/.35),f=k*20;return k<.3?['roar',along(ROAR,j)]:['knee',P([f-6,44+hop*2,0],[f-9,88+hop*3,0],9,0,[f-41,9,-13],[f-41,9,13],[f+4,112+hop*10,-46],[f+4,112+hop*10,46],[-.3,-.8,-1],[-.3,-.8,1])]}
      case 2:return['sky',P([0,78,2],[-5,122+breath,0],7,0,[-5,3,-13],[6,3,13],j>1.4?[9,172+hop*3,-13]:[17,104,4],[9,174+hop*3,13],[-.2,-.5,-1],[.1,-.5,1])];
      case 3:{const k=Math.abs(Math.sin(j*5.2));return['punch',P([0,76+k*20,0],[4,120+k*20,0],3,-.3,[-14-k*8,3+k*20,-12],[5-k*4,3+k*12,12],[18,96+k*12,-22],[20,lerp(118,188,k),14],[-.7,-.5,-.6],[.2,-.5,1])]}
      case 4:{const k=Math.sin(j*6)*2;return['flex',P([-6,70,0],[7,112+k,0],-2,.12*Math.sin(j*2.4),[-9,3,-19],[10,3,19],[13,130+k,-34],[13,130+k,34],[0,-.45,-1],[0,-.45,1])]}
      case 5:return['ear',P([-3,76,3],[11,116+breath,5],-3,.35,[-8,3,-15],[11,3,14],j>1.5?[12,139,-17]:[22,88,-30],[10,139,21],[0,-.7,-1],[0,-.6,1])];
      case 6:{const k=Math.abs(Math.sin(j*7));return['low',P([-11,60-k*4,0],[14,97-k*6,0],-5,.1*Math.sin(j*7),[-11,3,-18],[12,3,18],[26,76-k*11,-19],[26,76-k*11,19],[-.9,-.1,-.7],[-.9,-.1,.7])]}
      default:return['roar',along(ROAR,j)]}
    if(o.near){if(o.seed%2<1){const q=Math.abs(Math.sin(t*6.5)),h=78+q*5;return['hug',P([-4,h-6,0],[13,h+35,0],-4,0,[-7,3+q*4,-15],[7,3+q*4,15],[38,119+q*5,-33],[38,121+q*5,33],[0,-.5,-1],[0,-.5,1])]}
      const q=clamp(Math.sin(t*5.2)*1.6,0,1);return['five',P([-3,76+q*3,0],[7,119+q*3,0],-1,.2*q,[-6,3,-14],[9,3,13],[17,92,-17],[lerp(22,40,q),lerp(128,160,q),7],[-.7,-.5,-.6],[-.1,-.6,1])]}
    if(o.way===2){const q=Math.abs(Math.sin(t*7));return['clapup',P([0,77,0],[1,121+breath,0],3,0,[-5,3,-13],[6,3,13],[17,167,-3.4-q*12],[17,167,3.4+q*12],[.1,-.5,-1],[.1,-.5,1])]}
    if(o.way===4||o.way===6){const q=Math.sin(t*6)*3;return['point',P([-3,76,0],[9,119+breath,0],-2,-.25,[-9,3,-13],[11,3,13],[10,92,-22],[52,127+q,9],[-.8,-.4,-.6],[0,-1,.5])]}
    if(o.way===3){const k=Math.abs(Math.sin(t*5.4));return['punch',P([0,76+k*12,0],[4,119+k*12,0],3,-.25,[-12-k*6,3+k*13,-12],[5,3+k*8,12],[18,94+k*8,-20],[20,lerp(118,182,k),14],[-.7,-.5,-.6],[.2,-.5,1])]}
    if(o.seed%3<1){const q=Math.abs(Math.sin(t*6));return['pump',P([-4,70-q*5,0],[7,113-q*6,0],-2,.25,[-14,3,-15],[14,3,15],[14,87-q*4,-14],[27,122+q*13,12],EL,[.1,-1,.6])]}
    return['cheer',P([0,78+hop*11,0],[-2,123+hop*11,0],4,0,[-6-hop*8,3+hop*16,-12],[4-hop*7,3+hop*14,12],[6,168+hop*11,-22],[6,170+hop*11,22],[-.2,0,-1],[-.2,0,1])]}
  if(o.sad&&!o.moving){const n=Math.floor(o.seed*3.1)%4;
    if(n===0&&o.wet>.4)return['knees',P([-12,66,0],[20,96+breath,0],-7,0,[-4,3,-14],[4,3,14],[17,53,-13],[21,53,13],[-.1,.2,-1],[-.1,.2,1])];
    if(n<2)return['head',P([1,79,2],[-3,123+breath*.6,0],4,0,[5,3,-13],[-4,3,13],[-3,155,-9],[-3,155,9],[.1,.5,-1],[.1,.5,1])];
    if(n===2)return['hips',P([0,78,2],[5,121+breath*.6,0],-3,0,[6,3,-14],[-4,3,14],[-5,89,-22],[-5,89,22],[-.5,.1,-1],[-.5,.1,1])];
    const q=Math.abs(Math.sin(t*7));return['clap',P([-3,76,0],[8,118,0],-3,0,[-7,3,-13],[8,3,13],[31,101,-3.4-q*9],[31,101,3.4+q*9],[-.5,-.8,-.7],[-.5,-.8,.7])]}
  const rush=o.task==='attack'&&!(o.pose==='dig'&&up>.3)?clamp((apexT+.46-(o.hitIn??9))/.43,0,1.12):0;
  if(rush>0)return['runup',along(RUNUP,rush)];
  const moving=o.moving;st.low=st.low==null?o.low||0:st.low+((o.low||0)-st.low)*(1-Math.exp(-(o.dt||.016)*6));
  const taking=o.pose==='dig'&&up>.5&&(o.hitIn??9)<.3||o.did==='dig'&&age<.3; // the arms have to be out in time, moving or not
  st.gait=!taking&&o.v>(st.gait?32:58)&&Math.abs(o.vf??1)>.74&&(o.v>235||st.low<.62);
  if(st.gait)return['run',gait(o,st,up)];
  const bob=Math.sin(t*3.4),low=moving?clamp((o.v-60)/200,0,1)*5:0;
  const passed=o.did==='dig'&&age<.5;
  if(up>.5&&o.pose==='dig'||passed){ // the arms wait for the ball, then the legs push it up
    const want=o.mu!=null?[o.mf,o.mu,o.ms]:[57,80,0],g=!st.B||passed?1:1-Math.exp(-(o.dt||.016)*20);st.B=st.B?st.B.map((q,i)=>lerp(q,want[i],g)):want;
    const k=passed?ease(age/.13)*(1-ease((age-.2)/.3)):-.45*ease(1-Math.abs((o.hitIn??9)-.13)/.13);const act=FOLK[o.look]?.act;return['dig',platform(st.B,k,act==='dig'?clamp((96-st.B[1])/16,.35,1):act==='dive'?clamp((84-st.B[1])/20,0,1):clamp((66-st.B[1])/24,0,.9))]}
  st.B=null;
  if(up>.5&&o.pose==='set'||o.did==='set'&&age<.38){const k=age<.38?ease(age/.1)*(1-ease((age-.24)/.14)):0,g=age>.3?clamp(1-(o.hitIn??0)/.5,0,1)*5:0; // sink under the ball, then push through it
    return['set',P([-3,74-g+k*6,0],[3,118-g+k*7,0],3,0,[-9,3+k*2,-12],[12,3,12],[18+k*3,161-g+k*14,-9],[18+k*3,161-g+k*14,9],[.5,-.3,-1],[.5,-.3,1])]}
  if(o.pose==='guard'){const near=o.hitIn??9,a=st.up=(st.up??0)+((near<1.5?1:.25)-(st.up??0))*(1-Math.exp(-(o.dt||.016)*7)),g=ease(1-near/.5)*12,w=Math.sin(t*1.7+(o.seed||0)*3)*2.2*(1-g/12);
    return['guard',P([-3-g*.6,76+breath-g-low,w],[4+g*.4,119.5+breath-g-low,w*.4],0,0,[-3,3,-13],[4,3,13],[28,lerp(97,134,a)-g*1.4,-16],[28,lerp(97,134,a)-g*1.4,16],[-.1,-1,-.6],[-.1,-1,.6])]}
  st.up=0;
  if(o.rest)return['rest',P([-12,67,0],[19,98+breath,0],-6,0,[-3,3,-16],[4,3,16],[18,55,-15],[18,55,15],[-.1,.2,-1],[-.1,.2,1])];
  if(o.task==='attack')return['wait',P([-4,74+bob-low,0],[9,117+bob-low,0],-1,0,[-13,3,-11],[11,3,12],[24,90+bob,-15],[22,88-bob,15],[-.9,-.5,-.5],[-.9,-.5,.5])];
  if(o.pose==='spot')return['spot',P([-3,77,0],[5,121+breath*.6,0],-1,0,[-5,3,-12],[6,3,12],[22,96,-15],[22,94,15])];
  {const q=waiting(o,t,st,breath);q[1]-=sq+low*.5;q[4]-=sq+low*.5;return['ready',q]}
}
/* Feet that stand still on the floor. Each one steps when the body has moved too far away from it, never both at once. */
function plantFeet(o,q,st,dt){
  const c=Math.cos(o.face),s=Math.sin(o.face),vx=o.v?(o.vf*c-o.vs*s)*o.v:0,vz=o.v?(o.vf*s+o.vs*c)*o.v:0,F=st.feet||(st.feet=[{u:1},{u:1}]);
  const want=i=>{const f=q[8+i*3],z=q[10+i*3];return[o.x+f*c-z*s,o.z+f*s+z*c]};
  for(let i=0;i<2;i++){const f=F[i],[wx,wz]=want(i);if(!st.stood||f.x==null){const a=8+i*3;if(st.last&&!st.fresh){const p=st.last;f.x=o.x+p[a]*c-p[a+2]*s;f.z=o.z+p[a]*s+p[a+2]*c;f.y=p[a+1]}else{f.x=wx;f.z=wz;f.y=3}f.face=o.face;f.u=1}
    f.err=Math.hypot(wx+vx*.05-f.x,wz+vz*.05-f.z);f.turn=Math.abs(((o.face-f.face+Math.PI)%TAU+TAU)%TAU-Math.PI);f.wx=wx;f.wz=wz}
  const order=F[0].err>F[1].err?[0,1]:[1,0],thr=7+o.v*.035;
  for(const i of order){const f=F[i],g=F[1-i];if(f.u>=1&&(g.u>=1||g.u>.62&&f.err>30)&&(f.err>thr||f.turn>.5)){f.u=0;f.d=lerp(.24,.13,clamp(o.v/330,0,1));f.fx=f.x;f.fz=f.z;f.ff=f.face;break}}
  for(let i=0;i<2;i++){const f=F[i],a=8+i*3;
    if(f.u<1){f.u=Math.min(1,f.u+dt/f.d);const k=ease(f.u),lead=f.d*(1-f.u)+Math.min(.09,24/(o.v+1)),tx=f.wx+vx*lead,tz=f.wz+vz*lead;f.x=lerp(f.fx,tx,k);f.z=lerp(f.fz,tz,k);f.y=3+Math.sin(f.u*Math.PI)*(4.5+o.v*.028);f.face=f.ff+(((o.face-f.ff+Math.PI)%TAU+TAU)%TAU-Math.PI)*k}
    else f.y+=(Math.max(3,q[a+1])-f.y)*Math.min(1,dt*24);
    const dx=f.x-o.x,dz=f.z-o.z;let l=dx*c+dz*s,z=-dx*s+dz*c;const r=Math.hypot(l,z),m=st.mode==='dig'?80:62;if(r>m){l*=m/r;z*=m/r;f.x=o.x+l*c-z*s;f.z=o.z+l*s+z*c}
    q[a]=l;q[a+1]=f.y;q[a+2]=z;q['yaw'+i]=clamp(((f.face-o.face+Math.PI)%TAU+TAU)%TAU-Math.PI,-.9,.9)}
  const a=F[0].u<1?-1:F[1].u<1?1:0;st.sway+=((a*-2.4)-st.sway)*Math.min(1,dt*13);q[2]+=st.sway;q[1]-=Math.abs(st.sway)*.5; // weight goes onto the standing leg
}
/* One frame of movement for one person: the wanted pose, then momentum, landings, leaning and the feet */
function moveBody(o,t,dt){
  const key=o.id||o.look;let st=motion.get(key);
  if(!st||!st.last||Math.hypot(o.x-st.x,o.z-st.z)>120){st={fresh:true,sway:0,ax:0,az:0,land:9,hy:0,hp:0,lag:V(),vel:V(),at:V(o.x,o.y,o.z),x:o.x,z:o.z};motion.set(key,st)}
  st.atL=st.atR='';st.fist=false;const [mode,want]=pose(o,t,st),n=want.length;if(o.carry){st.atL='';const b=Math.sin((st.ph||0)*TAU*2)*(o.moving?1.6:0);[want[3]+29,want[4]-26+b,-9,0,-1,-.5].forEach((v,i)=>want[(i<3?14:17)+i]=v)} // bringing the ball back to the line in the left hand
 if(mode==='hips'||mode==='head')st.atL=st.atR=mode==='head'?'head':'hip';if(mode==='rest'||mode==='knees')st.atL=st.atR='knee';
  if(st.fresh){st.mode=mode;st.off=want.map(()=>0);st.ov=want.map(()=>0)}
  else if(st.mode!==mode){for(let i=0;i<n;i++){st.off[i]=st.last[i]-want[i];st.ov[i]=clamp(st.speed?st.speed[i]:0,-700,700)}st.mode=mode}
  const w=mode==='swing'||mode==='swing0'?42:mode==='dig'?24:mode==='after'?12:mode==='dive'||mode==='reach'||mode==='load'||mode==='block'?27:mode==='runup'?22:17,e=Math.exp(-w*dt),q=want;
  for(let i=0;i<n;i++){const j=st.ov[i]+w*st.off[i];st.off[i]=(st.off[i]+j*dt)*e;st.ov[i]=(st.ov[i]-w*j*dt)*e;q[i]+=st.off[i]}
  // the hand meets the ball: it is steered there as the arm comes through, and lets go right after
  const el=o.swing>0?.24-o.swing:9;st.snap=el<9?(el<ARC?lerp(-.6,.1,ease((el-.03)/(ARC-.03))):el<.15?lerp(.1,1.05,(el-ARC)/(.15-ARC)):lerp(1.05,.5,(el-.15)/.09)):Math.max(0,(st.snap||0)-dt*3);if(o.shot==='tip'&&el<9)st.snap*=.2;
  if(o.mu!=null&&el<.17&&(mode==='swing'||mode==='swing0')){const k=el<ARC?ease((el-.015)/(ARC-.02)):1-ease((el-ARC)/.06),T=[o.mf-12.3,o.mu-1,o.ms],J=[q[3]+14*Math.sin(q[7]),q[4]+1,q[5]+14*Math.cos(q[7])],v=T.map((p,i)=>p-J[i]),d=Math.hypot(...v),x=Math.max(0,1-53/d)*k; // lean so the arm can get there
    for(let i=0;i<3;i++){const g=clamp(v[i]*x,-20,20);q[3+i]+=g;q[i]+=g*.45;q[17+i]=lerp(q[17+i],T[i],k)}}
  if(mode==='set'&&o.mu!=null){const k=o.did==='set'&&o.bumpT<.1?1-o.bumpT/.1:ease(1-(o.hitIn??9)/.16),c=(v,m)=>clamp(v,-m,m),g=[c(o.mf-20,14),c(o.mu-179,12),c(o.ms,16)];for(let i=0;i<3;i++){q[14+i]+=g[i]*k;q[17+i]+=g[i]*k;q[3+i]+=g[i]*k*.4}}
  if(mode==='block'&&o.mu!=null){const c=(v,m)=>clamp(v,-m,m),g=[c(o.mf-38,16),c(o.mu-188,16),c(o.ms,30)];st.bk=Math.min(1,(st.bk||0)+dt*14);for(let i=0;i<3;i++){q[14+i]+=g[i]*st.bk;q[17+i]+=g[i]*st.bk;q[3+i]+=g[i]*st.bk*.25}}else st.bk=0; // the blocker's hands go to the ball
  if((mode==='dive'||mode==='reach')&&o.mu!=null&&st.down<.6){const k=ease((st.down-.02)/.12)*(o.bumpT<.5?1-ease((o.bumpT-.04)/.2):1),T=[clamp(o.mf-3,40,86),clamp(o.mu-15,7,78),clamp(o.ms,-38,38)]; // a diving player still gets the arms under the ball
    for(const [i,e] of [[14,-1],[17,1]]){q[i]=lerp(q[i],T[0],k);q[i+1]=lerp(q[i+1],T[1],k);q[i+2]=lerp(q[i+2],T[2]+e*3,k)}const up=clamp(T[1]-q[4]+8,0,34)*k;q[4]+=up;q[1]+=up*.35}
  // landing: knees and hips take the weight, arms come out for balance
  if(o.air){st.fell=Math.max(st.fell||0,o.y);st.land=-1}else{if(st.land<0){st.land=0;st.deep=clamp((st.fell||0)/90,0,1);st.fell=0}st.land+=dt}
  if(!o.calm&&mode!=='dive'&&mode!=='reach'){
    const k=swell(st.land,.08,mode==='run'?10:5.5)*(st.deep||0);if(k>.01){const D=25*k;q[0]-=D*.45;q[1]-=D;q[3]+=D*.3;q[4]-=D*1.18;if(mode!=='swing'&&mode!=='dig'){const a=k*.55;q[15]-=D*.8;q[18]-=D*.8;q[16]=lerp(q[16],-36,a);q[19]=lerp(q[19],36,a)}}
    // leaning into starts, stops and turns
    const c=Math.cos(o.face),s=Math.sin(o.face),vx=o.v?(o.vf*c-o.vs*s)*o.v:0,vz=o.v?(o.vf*s+o.vs*c)*o.v:0;if(st.vx==null){st.vx=vx;st.vz=vz}const g=Math.min(1,dt*9);st.ax+=((vx-st.vx)/dt-st.ax)*g;st.az+=((vz-st.vz)/dt-st.az)*g;st.vx=vx;st.vz=vz;
    if(!o.air){const f=clamp((st.ax*c+st.az*s)*.0052,-10,9),z=clamp((st.az*c-st.ax*s)*.0052,-9,9);q[3]+=f;q[5]+=z;q[14]+=f*.6;q[17]+=f*.6;q[16]+=z;q[19]+=z;q[0]-=f*.3;q[2]-=z*.3}
  }
  if(STEPS.test(mode)&&!o.air){plantFeet(o,q,st,dt);st.stood=true}else st.stood=false;
  if(st.last&&!st.fresh){const v=st.speed||(st.speed=new Float32Array(n));for(let i=0;i<n;i++)v[i]+=((q[i]-st.last[i])/dt-v[i])*.7}
  st.last=q;st.x=o.x;st.z=o.z;st.fresh=false;
  // the head turns a moment after the eyes
  const down=mode==='knees'||mode==='hips',hy=down?0:clamp(o.look2||0,-1.25,1.25),hp=down?-.5:mode==='head'?.25:clamp(o.tilt||0,-.5,.85),h=1-Math.exp(-dt*15);st.hy+=(hy-st.hy)*h;st.hp+=(hp-st.hp)*h;st.gy=clamp(hy-st.hy+((o.look2||0)-hy)*.5,-.6,.6);st.gp=clamp(hp-st.hp,-.5,.5);
  return[mode,q,st];
}
