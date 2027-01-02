'use strict';
/* Player of the match. When the match is over they get the whole screen to themselves: their best move against their school's colours,
   then a close look at them celebrating, with their name and numbers. After that come their own best plays, and then the result. */
const Best={on:false,t:0,LEN:6.4,CUT:3.1,done:null,
  can(){return M.mode==='play'&&cfg.game!=='lives'&&!!M.mvp},
  begin(again){if(!this.can()||!again&&this.done===M.mvp)return false;this.done=M.mvp;this.again=!!again;this.on=true;this.t=0;this.began=performance.now();this.fresh=10;this.shot=-1;Cut.stop();drop();const m=this.m=M.mvp,t=this.kit=m.side?FOE:KIT,b=m.b;
    this.act=[['spike',b.kill],['block',b.blk*1.2],['serve',b.ace*1.3],['dig',b.dig*.38],['set',b.ast*.3]].sort((a,b)=>b[1]-a[1])[0][0];[,this.from,this.to]=Cut.SCENE[this.act]||['',.6,.95];this.move=Math.max(0,this.from-.34);
    const k=FOLK[m.look],own=m.side?me2:me,mine=!!own&&looks(own)===m.look;$('myou').textContent=split()?`Player ${m.side+1}!`:m.side?'Your friend!':"That's you!";$('mname').textContent=k.name;$('mnum').textContent=k.num;$('mteam').textContent=t.name;$('myou').hidden=!mine;
    $('mstats').innerHTML=this.numbers().map(([v,n])=>`<div><dd>${v}</dd><dt>${n}</dt></div>`).join('');
    const s=$('mvp');s.style.setProperty('--c',panelOf(t));s.className=m.side?'foe':'';$('hud').hidden=true;s.hidden=false;void s.offsetWidth;s.classList.add('go2');this.paint();Replay.info={won:m.side};Replay.wipe();
    snd.kompang(1);snd.cheer(1);if(!again)Voice.ended();return true},
  numbers(){const b=this.m.b;return[[b.kill,'Kills'],[b.blk,'Blocks'],[b.ace,'Aces'],[b.dig,'Digs'],[b.ast,'Assists']].filter(q=>q[0]).sort((a,b)=>b[0]-a[0]).slice(0,3)},
  paint(){const t=this.kit,bright=[t.trim,t.third,t.kit,'#ffe35c'].filter(Boolean).find(v=>!pale(v)&&v!==panelOf(t)&&lum(v)>.28)||'#ffe35c';Brush.paint($('mbrush'),FOLK[this.m.look].name.toUpperCase(),bright,lum(bright)>.5?'#b0262f':'#fffdf5',this.m.side)},
  /* On to their best plays, or straight to the result */
  next(all){if(!this.on||performance.now()-this.began<350)return;this.on=false;$('mvp').hidden=true;$('mvp').className='';motion.delete('mvp1');snap=true;if(all||!Replay.show(this.m,this.again))this.end()},
  end(){const a=this.again;this.again=false;show('end',a)},
  stop(){this.on=false;this.again=false;$('mvp').hidden=true},
  frame(real){
    this.t+=real;if(this.t>this.LEN)return this.next();if(!Cut.cam)Cut.build();Cut.crestFor(this.kit.key);
    const m=this.m,e=m.side?-1:1,X=6000,face=m.side?Math.PI:0,still0=calm.matches,shot=!still0&&this.t>this.CUT?1:0,kit=m.look==='ivy'?LIB:m.look==='c'?LIBF:this.kit,A=W/H,tall=A<1,head=this.head||(this.head=V()),q=this.t-this.CUT;
    if(shot!==this.shot){if(this.shot===0){Replay.wipe();snd.cheer(.7)}this.shot=shot;this.fresh=10;motion.delete('mvp1')}
    const pose=dt=>{const base={x:X,y:0,z:0,face,look:m.look,size:sizeOf(m.look),...wear(kit),shoes:'#f1f1f0',id:'mvp1',dt,t:clock+this.t,seed:1,low:0,wet:.6,headAt:head};
      if(shot){drawPerson({...base,way:wayOf(m.look),calm:0,joy:q,star:true,cheer:true});this.up=0;return}
      if(still0)this.move=this.to-.03;const a=Card.act(this.act,this.move);this.move=Math.min(this.to,this.move+dt*(this.move<this.from?.42:.085));drawPerson({...base,x:X+a.f*Math.cos(face),y:a.y,show:true,...a.p});this.up=a.y};
    HU.force=1;if(this.fresh){const k=this.move;for(let i=0;i<this.fresh;i++){this.move=k;beginPeople();pose(.016)}this.move=k;this.fresh=0}beginPeople();pose(still0?.0001:Math.min(.034,real));endPeople();HU.force=null;
    const f=Cut.cam,span=(shot?(tall?104:92):this.act==='block'||this.act==='spike'||this.act==='serve'?(tall?196:172):tall?170:150)*(1-.05*Math.min(1,(shot?q:this.t)/3)),yaw=e>0?(shot?.3:.62):Math.PI-(shot?.3:.62);f.fov=22;f.aspect=A;const d=span/2/Math.tan(f.fov*Math.PI/360)*(tall?1.55:1);
    if(shot){this.hy=this.hy||head.y;this.hy+=(head.y-this.hy)*Math.min(1,real*6)}else this.hy=head.y;const y=shot?this.hy-14:this.hy-span*.27;
    f.position.set(head.x+Math.cos(yaw)*d,y+(shot?4:-span*.10),head.z+Math.sin(yaw)*d);f.lookAt(head.x,y,head.z);f.setViewOffset(W,H,tall?0:e*W*.20,tall?H*.15:0,W,H);f.updateProjectionMatrix();f.updateMatrixWorld();
    const u=Cut.wall.material.uniforms;u.uA.value.copy(col3(panelOf(this.kit)));u.uB.value.copy(col3(pale(this.kit.trim)?'#ffe35c':this.kit.trim));u.uT.value=still0?0:this.t;u.uD.value=e;u.uM.value=Cut.crestOn?2:1;u.uA2.value=A;u.uE.value=Cut.pic;
    eyeAt.value.copy(f.position);ballMesh.visible=false;renderer.clear();renderer.render(scene,f);eyeAt.value.copy(camera.position);
  }
};
