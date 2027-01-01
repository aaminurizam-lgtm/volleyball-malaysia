'use strict';
/* The squad page shows each player the way a model sheet does: the face close up, the stance, the signature move, then the back.
   The move is played by the same movement code as in a match. */
const ACTS={spike:'Jump spike',serve:'Jump serve',block:'Two-hand block',set:'Overhead set',dig:'Lunge dig',dive:'Diving save'};
const actOf=i=>FOLK[SLOTS[0][i]].act||['spike','spike','block','block','spike','set','dive','spike','block','spike','set'][i];
const Card={id:'',t:0,m:0,k:0,ball:null,PARTS:{face:0,move:3.6,turn:7.2},LEN:10.8,
  to(part){this.t=this.PARTS[part];this.m=0},
  /* One moment of a move, m seconds in: what the body is asked to do, how far forward it is, and where the ball is from the feet (forward, up, right) */
  act(a,m){
    const at={f:0,y:0,slow:1,p:{},ball:null,end:2};
    if(a==='spike'||a==='serve'){const go=.55,tt=m-go,hit=go+apexT-.01,T0=2*JUMP/PG,B=[44,184,8],up=Math.max(0,tt<T0?JUMP*tt-PG*tt*tt/2:0)*.5,yHit=LEAP*.5;
      at.f=lerp(-95,0,ease(Math.min(1,m/(go+.1))*.9+.05));at.y=up;at.slow=m>go+.04&&m<hit+.1?.34:1;
      if(m<go)at.p={task:'attack',hitIn:apexT+.46-.43*m/go,moving:true,v:260,vf:1,vs:0};
      else if(tt<T0){const sw=m-(hit-ARC);at.p={task:'attack',air:true,vy:JUMP-PG*tt,swing:sw>0?Math.max(0,.24-sw):0,hitIn:Math.max(0,hit-m),bumpT:m>hit?m-hit:9,mf:B[0],mu:B[1]+yHit-up,ms:B[2]}}else at.p={bumpT:m-hit,low:.2};
      const d=m-hit;at.ball=d<0?[lerp(B[0],a==='serve'?10:70,Math.min(1,-d/.9)),B[1]+yHit+Math.sin(Math.min(1,-d/.9)*Math.PI*.55)*58-d*30,lerp(B[2],a==='serve'?20:-60,Math.min(1,-d/.9))]:d<.32?[B[0]+d*1050,B[1]+yHit-d*520,B[2]-d*120]:null;at.end=1.9}
    else if(a==='block'){const go=.6,tt=m-go,T0=2*JUMP/PG,hit=go+apexT,up=Math.max(0,tt<T0&&tt>0?JUMP*tt-PG*tt*tt/2:0)*.5,B=[38,190,0];at.y=up;at.slow=tt>.1&&m<hit+.16?.38:1;const d=m-hit;
      at.p=tt<0?{pose:'guard',task:'block',hitIn:Math.max(0,-tt)}:tt<T0?{pose:'guard',task:'block',air:true,vy:JUMP-PG*tt,hitIn:0,mf:B[0],mu:B[1]+LEAP*.5-up,ms:0}:{pose:'guard',task:'block',hitIn:1.2};
      at.ball=d<0?[B[0]-d*620,B[1]+LEAP*.5+14-d*40,-d*-90]:d<.45?[B[0]+12+d*560,B[1]+LEAP*.5+14-d*420,d*80]:null}
    else if(a==='set'){const hit=.9,d=m-hit,B=[18,182,0];at.slow=Math.abs(d)<.22?.45:1;at.p={pose:'set',ready:1,low:.3,hitIn:Math.max(0,-d),did:d>0?'set':'',bumpT:d>0?d:9,mf:B[0],mu:B[1],ms:0};if(d>.4)at.p={bumpT:d,low:.1};at.ball=d<0?[B[0]-d*150,B[1]-d*(330+d*200),d*-30]:d<.8?[B[0]+d*130,B[1]+d*420-d*d*300,-d*60]:null}
    else if(a==='dig'){const hit=.95,d=m-hit,B=[58,70,10];at.slow=Math.abs(d)<.3?.45:1;at.p={pose:'dig',ready:m>.35?1:0,low:1,hitIn:Math.max(0,-d),did:d>0?'dig':'',bumpT:d>0?d:9,mf:B[0],mu:B[1],ms:B[2]};if(d>.55)at.p={bumpT:d,low:.9};at.ball=d<0?[B[0]-d*640,B[1]-d*330,B[2]-d*60]:d<.8?[B[0]-d*40,B[1]+d*620-d*d*350,B[2]]:null;at.end=2.1}
    else{const go=.5,hit=go+.25,d=m-hit;at.f=lerp(-55,35,ease((m-go+.1)/.4));at.slow=m>go+.06&&m<hit+.12?.4:1;const B=[72,24,0];at.p=m<go?{low:1,pose:'',hitIn:9}:{pose:m<go+.4?'dive':'',full:true,low:1,hitIn:Math.max(0,-d),mf:B[0],mu:B[1],ms:0,bumpT:d>0?d:9};at.ball=d<0?[35+B[0]-at.f-d*260,B[1]-d*420,d*70]:d<.9?[35+B[0]-at.f-d*50,B[1]+d*560-d*d*310,0]:null;at.end=2.3}
    return at},
  draw(dt){
    const l=SLOTS[0][editing],still0=calm.matches,own=screen==='squad',id=l+KIT.key+own;if(this.id!==id){this.id=id;this.t=this.m=0;this.k=0}this.ball=null;
    if(!still0)this.t+=dt;const t=this.t,P=this.PARTS,base={x:-400,y:0,z:0,look:l,size:sizeOf(l),...wear(editing===6?LIB:KIT),shoes:'#f1f1f0',id:'one'+l,dt,t:clock,seed:1},stance=FOLK[l].stance||3;
    if(!own){drawPerson({...base,face:-.12+(still0?0:TAU*(q=>q*q*(3-2*q))(clamp((performance.now()/1000%10-6)/4,0,1))),calm:stance});return}
    const far=t>P.move-.7&&t<this.LEN-.5;this.k+=((far?1:0)-this.k)*(1-Math.exp(-dt*5)); // how far the camera has stepped back
    if(t>=P.move&&t<P.turn){const a=this.act(actOf(editing),this.m),step=Math.min(.034,dt)*a.slow;this.m+=step;if(t>=P.move+.05&&this.m<a.end)this.t=P.move+.1;else if(this.m>=a.end&&t<P.turn-.5)this.t=P.turn-.5; // the clock waits for the move
      const f=-1.05,c=Math.cos(f),s=Math.sin(f),done=this.m>=a.end;drawPerson({...base,x:-400+a.f*c,y:a.y,z:a.f*s,face:f,dt:step,v:0,low:0,...(done?{calm:stance}:a.p)});
      if(a.ball&&!done)this.ball=[-400+(a.f+a.ball[0])*c-a.ball[2]*s,a.ball[1],(a.f+a.ball[0])*s+a.ball[2]*c]}
    else{this.m=0;const u=clamp((t-P.turn)/2.9,0,1),f=t<P.turn?-.12-.2*clamp((t-2.6)/1,0,1):lerp(-.32,TAU-.12,u*u*(3-2*u));drawPerson({...base,face:f,calm:stance,show:still0?t<1:t>1&&t<P.move-.3});if(t>this.LEN)this.t=0;
      if(stance===4)this.ball=[-400+Math.cos(f)*4-Math.sin(f)*27,82*sizeOf(l),Math.sin(f)*4+Math.cos(f)*27]}
    if(this.ball)ballMesh.position.set(...this.ball);ballMesh.visible=!!this.ball}
};
