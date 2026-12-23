// Ice arena simulation. The same 60 Hz tick drives touch, keyboard and replay tests.
(function(root){
'use strict';
const dt=1/60, tau=2*Math.PI,R=443, origin={x:0,y:0};
const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const point=(p,a,d)=>({x:p.x+d*Math.cos(a),y:p.y+d*Math.sin(a)});
const angle=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x);
const rng=w=>(w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0)/4294967296;
function limit(p,r=R){
 const n=Math.hypot(p.x,p.y);
 if(n>r){p.x*=r/n;p.y*=r/n;}
 return p;
}
const cats=[
 ['orange','橘子','飞镖多一枚，擅长贴身清怪'],
 ['white','雪团','雪球滚得更快，满球爆炸冻结更久'],
 ['black','煤球','移动更快，小雪球也能引发回旋']
];
const cards=[
 ['blade','飞镖阵','增加一枚环绕飞镖','第三阶解锁反向内圈','bolt'],
 ['snow','大雪球','雪球更大，撞击伤害更高','第三阶发射时分裂成三球','snow'],
 ['spark','闪电链','飞镖命中会电击附近敌人','继续升级增加弹射目标','stars'],
 ['bounce','弹力冰壳','雪球撞墙后多反弹一次','每次反弹都震伤周围敌人','orbit'],
 ['pulse','极光波','周期性向四周释放冰环','继续升级加快冷却并扩大范围','pulse'],
 ['spin','疾风爪','环绕加速，飞镖伤害增加','每阶提升 25% 基础转速','wing'],
 ['milk','热牛奶','回复 2 颗心，最大体力 +1','还能获得 2 秒无敌','heart'],
 ['shards','冰晶弹幕','雪球碎裂时向四面射出冰晶','每阶增加 4 枚冰晶','shards']
].map(([id,name,desc,extra,icon])=>({id,name,desc,extra,icon}));
function create(skin='orange',seed=1){
 const p={x:0,y:0,a:-Math.PI/2,inv:0,running:false,vx:0,vy:0};
 const w={skin,seed:seed>>>0,p,time:0,stage:1,phase:'play',endless:false,score:0,kills:0,level:1,xp:0,
   hp:6,max:6,boss:null,bosses:0,next:30,spawn:.65,serial:0,mobs:[],tumbles:[],balls:[],shots:[],tracks:[],fx:[],events:[],
   skills:Object.fromEntries(cards.map(q=>[q.id,0])),auto:true,options:[],upgradeUntil:0,charge:.38,cool:0,roll:0,rotation:0,sweep:0,
   chain:0,best:0,chainTime:0,fullShots:0,shake:0,flash:0,notice:0,message:'',pulse:1.6,zap:0};
 for(let j=0;j<8;j++)spawn(w,'grey',point(p,j*tau/8,139+22*(j%3)));
 spawn(w,'gold',{x:22,y:-260});
 return w;
}
const need=w=>7+Math.min(57,(w.level-1)*7);
const fused=w=>w.skills.snow>=2&&w.skills.blade>=2;
const reach=w=>18+w.charge*(31+4*w.skills.snow);
const nose=w=>point(w.p,w.p.a,23+reach(w));
const wave=w=>Math.sin(Math.PI*w.sweep/.92);
function blades(w){
 const n=3+Number(w.skin==='orange')+w.skills.blade;
 const r=83+wave(w)*109;
 const result=[];
 for(let i=0;i<n;i++)result.push({...point(w.p,w.rotation+i*tau/n,r),inner:false});
 if(w.skills.blade>=3)for(let i=0;i<3;i++)
   result.push({...point(w.p,-w.rotation*1.4+i*tau/3,48),inner:true});
 return result;
}
function riders(w,b){
 if(!b.full||b.mini)return [];
 const n=fused(w)?5:2;
 return Array.from({length:n},(_,i)=>point(b,w.time*10+tau*i/n,b.r+24));
}
function spawn(w,kind,q){
 const king=kind==='king',lv=w.stage-1;
 const hp=king?65+lv*65:({grey:2,gold:3,armor:9})[kind]+Math.floor(lv*1.7);
 const m={...q,id:++w.serial,kind,hp,max:hp,r:king?34:kind==='armor'?22:15,
  speed:({grey:55,gold:102,armor:42,king:84})[kind]+Math.min(60,lv*9),a:0,
  vx:0,vy:0,freeze:0,hit:0,spin:0,push:0,timer:king?1.35:1.4+rng(w)*2,state:'walk',flash:0};
 w.mobs.push(m);
 return m;
}
function spawnPack(w){
 const a=rng(w)*tau;
 const n=w.boss?2:3+Math.floor(w.stage/2);
 for(let j=0;j<n;j++){
   const t=a+j*.21;
   let q=point(origin,t,R+12);
   if(dist(q,w.p)<160)q=point(origin,t+Math.PI*.58,R+12);
   const dice=rng(w);
   spawn(w,dice<.16?'gold':w.time>7&&dice>.77?'armor':'grey',q);
 }
 w.spawn=Math.max(.52,1.24-w.stage*.115-w.time%30*.012)+(w.boss?.46:0);
}
function fx(w,type,p,color,life=.35,other={}){
 w.fx.push({type,x:p.x,y:p.y,color,life,left:life,...other});
}
function note(w,s){w.message=s;w.notice=2;}
function hit(w,m,dmg,source){
 if(m.hp<=0)return;
 const king=m===w.boss;
 m.hp=Math.max(0,m.hp-dmg*(king?(m.state==="stun"?1.65:source==="ball"?1:.38):1));m.flash=.09;
 if(m.hp>0)return;
 const points=king?20:m.kind==='gold'?3:m.kind==='armor'?2:1;
 w.kills++;w.xp+=points;w.chain++;w.best=Math.max(w.best,w.chain);w.chainTime=1.85;
 w.score+=Math.round(points*10*(1+Math.min(30,w.chain-1)*.07));
 if(source==="blade"&&!w.cool)w.charge=Math.min(1,w.charge+.028);
 fx(w,'burst',m,m.kind==='gold'?'#ffbd22':'#fff',.38);
 if(w.chain%10===0){w.events.push(['tier',10]);fx(w,'word',w.p,'#ffe67d',.76,{text:w.chain+' 连击'});}
 else w.events.push(['catch',king?'gold':m.kind==='armor'?'brown':m.kind]);
 if(king){
   w.boss=null;w.bosses++;w.stage++;w.next=w.time+30;
   w.score+=500*w.bosses;w.hp=Math.min(w.max,w.hp+2);w.p.inv=2;w.shake=10;
   w.events.push(['evolve']);note(w,'击退雪王！回复 2 颗心');
 }
}
// External impulses are independent of walking, so a frozen mouse can still slide.
function massOf(m){
 return m.kind==='king'?3:m.kind==='armor'?.85:.32;
}
function launch(m,a,speed){
 const v=speed*Math.sqrt(.32/massOf(m));
 m.vx+=Math.cos(a)*v;m.vy+=Math.sin(a)*v;
 const scale=580/Math.hypot(m.vx,m.vy);
 if(scale<1){m.vx*=scale;m.vy*=scale;}
}
function impact(w,m,speed){
 if(speed<180||m.hit>0||m.hp<=0)return;
 m.hit=.21;
 fx(w,'cut',m,'#ffdc72',.14);
 if(m!==w.boss){
   m.freeze=Math.max(m.freeze,.14);
   hit(w,m,speed>320?2:1,'impact');
 }
}
// Sweep along X on a separate list to keep combat targeting order deterministic.
function collide(w){
 const bodies=w.mobs.concat(w.tumbles).sort((a,b)=>a.x-b.x);
 for(let i=0;i<bodies.length;i++){
   const a=bodies[i];
   for(let j=i+1;j<bodies.length;j++){
     const b=bodies[j],dx=b.x-a.x;
     if(dx>a.r+34)break;
     const dy=b.y-a.y,r=a.r+b.r,d2=dx*dx+dy*dy;
     if(d2>=r*r||a.hp<=0&&b.hp<=0)continue;
     const d=Math.sqrt(d2),nx=d?dx/d:1,ny=d?dy/d:0;
     const ia=1/massOf(a),ib=1/massOf(b);
     const correction=(r-d)/(ia+ib);
     a.x-=nx*correction*ia;a.y-=ny*correction*ia;
     b.x+=nx*correction*ib;b.y+=ny*correction*ib;
     const closing=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
     if(closing<=0)continue;
     const impulse=1.58*closing/(ia+ib);
     a.vx-=nx*impulse*ia;a.vy-=ny*impulse*ia;
     b.vx+=nx*impulse*ib;b.vy+=ny*impulse*ib;
     impact(w,a,closing);impact(w,b,closing);
   }
 }
}
function burst(w,p,r,damage,freeze,color='#80faff'){
 fx(w,'ring',p,color,.42,{r});
 for(const m of w.mobs){
   if(m.hp<=0||dist(m,p)>r+m.r)continue;
   launch(m,angle(p,m),(235+damage*21)*(1-.48*Math.min(1,dist(m,p)/r)));
   if(m!==w.boss)m.freeze=Math.max(m.freeze,freeze);
   hit(w,m,damage,'ice');
 }
}
// Velocities are in rink units per second. Only the outward normal rebounds.
function wall(body,radius,restitution,grip){
 const d=Math.hypot(body.x,body.y);
 if(d<radius)return 0;
 const nx=body.x/d,ny=body.y/d;
 const vn=body.vx*nx+body.vy*ny;
 limit(body,radius-.01);
 if(vn<=0)return 0;
 body.vx=grip*(body.vx-vn*nx)-restitution*vn*nx;
 body.vy=grip*(body.vy-vn*ny)-restitution*vn*ny;
 return vn;
}
function track(w,x,y,body,width){
 if(Math.hypot(body.x-x,body.y-y)<.5)return;
 w.tracks.push({x,y,tx:body.x,ty:body.y,width,time:w.time});
}
function skate(w,dx,dy,mag){
 const p=w.p;
 p.running=mag>.08;
 if(p.running)p.a=Math.atan2(dy,dx);
 const speed=p.running?(w.skin==='black'?230:194)/Math.max(1,mag):0;
 const response=1-Math.exp(-dt*(p.running?13-3*w.charge:7.8));
 p.vx+=(speed*dx-p.vx)*response;
 p.vy+=(speed*dy-p.vy)*response;
 if(Math.hypot(p.vx,p.vy)<1)p.vx=p.vy=0;
 const x=p.x,y=p.y;
 p.x+=p.vx*dt;p.y+=p.vy*dt;
 const impact=wall(p,R-25,.15,.98);
 track(w,x,y,p,13);
 const slip=Math.hypot(speed*dx-p.vx,speed*dy-p.vy);
 if(impact>90||slip>100&&Math.hypot(p.vx,p.vy)>45&&w.time>=(p.spray||0)){
   fx(w,'spray',p,'#fff',.32,{a:Math.atan2(p.vy-speed*dy,p.vx-speed*dx),power:85});
   p.spray=w.time+.085;
 }
 if(!w.cool){
   const distance=Math.hypot(p.x-x,p.y-y);
   w.roll+=distance/reach(w);
   w.charge=Math.min(1,w.charge+distance/(w.skin==='white'?312:425));
 }
}
function fire(w,a=w.p.a){
 if(w.phase!=='play'||w.cool>0)return false;
 w.p.a=a;
 const full=w.charge>=1;
 const r=reach(w);
 const originBall=nose(w);
 const fork=full&&w.skills.snow>=3;
 for(const offset of fork?[0,-.48,.48]:[0]){
   const mini=offset!==0;
   const radius=mini?r*.54:r;
   const speed=513+(full?82:0);
   const vx=Math.cos(a+offset)*speed+w.p.vx*.18;
   const vy=Math.sin(a+offset)*speed+w.p.vy*.18;
   w.balls.push({...limit({...originBall},R-radius),a:Math.atan2(vy,vx),vx,vy,mass:(radius/25)**3,r:radius,spin:w.roll,life:2.6,
     damage:(3+Math.floor(w.charge*6)+w.skills.snow*2)*(mini?.6:1),full,mini,
     bounce:1+w.skills.bounce,seen:new Set(),rotated:new Set()});
 }
 const recoil=12+44*w.charge;
 w.p.vx-=Math.cos(a)*recoil;w.p.vy-=Math.sin(a)*recoil;
 if(full||w.skin==='black')w.sweep=.92;
 if(full){
   w.fullShots++;w.p.inv=Math.max(w.p.inv,.37);w.shake=4;
   burst(w,w.p,110,3,.5);w.events.push(['skill','white','fire',2]);
 }else w.events.push(['uni','wave']);
 w.charge=0;w.roll=0;w.cool=.55;
 return true;
}
function explode(w,b){
 const r=b.r*(b.full?2.45:1.85);
 burst(w,b,r,b.damage*.6,b.full?(w.skin==='white'?2.5:1.4):.35);
 if(b.full&&!b.mini)w.shake=Math.max(3,w.shake);
 const n=w.skills.shards?4+4*w.skills.shards:0;
 if(!b.mini)for(let i=0;i<n;i++)w.shots.push({x:b.x,y:b.y,a:i*tau/n,life:.6});
}
function balls(w){
 for(const b of w.balls){
   const drag=Math.exp(-dt*.14);
   b.vx*=drag;b.vy*=drag;b.life-=dt;
   const x=b.x,y=b.y;
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   const impact=wall(b,R-b.r,.82,.97);
   track(w,x,y,b,b.r*.95);
   b.spin+=Math.hypot(b.x-x,b.y-y)/b.r;
   if(impact){
     const contact=point(origin,angle(origin,b),R);
     fx(w,'spray',contact,'#fff',.46,{a:angle(contact,origin),power:75+impact*.32});
     if(b.bounce<=0)b.life=0;
     else{
       b.bounce--;b.seen.clear();b.rotated.clear();
       w.events.push(['uni','land']);
       burst(w,b,b.r+42,2+w.skills.bounce,.25,'#fff4bb');
     }
   }
   const orbit=riders(w,b);
   for(const m of w.mobs){
     if(m.hp<=0)continue;
     if(!b.seen.has(m.id)&&dist(m,b)<b.r+m.r){
       b.seen.add(m.id);
       if(m===w.boss&&b.full&&!b.mini&&['aim','charge'].includes(m.state)){
         m.state='stun';m.timer=2;w.shake=8;w.score+=120;note(w,'破招！雪王眩晕，贴近追击');w.events.push(['evolve']);
       }else if(m!==w.boss)m.freeze=Math.max(m.freeze,b.full?1:.35);
       // Exchange momentum along the line of contact. Heavy balls plough through.
       const n=angle(b,m),nx=Math.cos(n),ny=Math.sin(n);
       const mass=massOf(m);
       const closing=Math.max(0,(b.vx-m.vx)*nx+(b.vy-m.vy)*ny);
       const impulse=.78*closing/(1/b.mass+1/mass);
       b.vx-=nx*impulse/b.mass;b.vy-=ny*impulse/b.mass;
       const kick=impulse/mass*(m===w.boss?.29:1);
       m.vx+=nx*kick;m.vy+=ny*kick;
       if(closing>90)fx(w,'spray',point(b,n,b.r),'#eaffff',.36,{a:n,power:closing*.38});
       hit(w,m,b.damage,'ball');
     }
     if(!b.rotated.has(m.id)&&orbit.some(p=>dist(p,m)<m.r+13)){
       if(m.hp>0)launch(m,angle(b,m)+.84,255);
       b.rotated.add(m.id);hit(w,m,fused(w)?6:3,'blade');
     }
   }
   b.a=Math.atan2(b.vy,b.vx);
   if(b.life<=0)explode(w,b);
 }
 w.balls=w.balls.filter(b=>b.life>0);
 for(const s of w.shots){
   s.life-=dt;Object.assign(s,point(s,s.a,395*dt));
   for(const m of w.mobs)if(m.hp>0&&dist(m,s)<m.r+7){
     launch(m,s.a,220);hit(w,m,4,'ice');s.life=0;break;
   }
 }
 w.shots=w.shots.filter(s=>s.life>0);
}
function attack(w){
 const spots=blades(w),front=nose(w),s=w.skills;
 w.zap-=dt;
 for(const m of w.mobs){
   if(m.hp<=0)continue;
   m.spin-=dt;m.push-=dt;m.hit-=dt;m.flash-=dt;m.freeze-=dt;
   const blade=m.spin<=0&&spots.find(p=>dist(p,m)<m.r+(p.inner?12:16));
   if(blade){
     launch(m,angle(w.p,m)+(blade.inner?-1:1)*.97,210+30*s.spin+(w.sweep?125:0));
     m.spin=.19;
     hit(w,m,2+.65*s.spin+(w.sweep>0?2:0),'blade');
     fx(w,'cut',m,'#fff3ab',.15);
     if(s.spark&&w.zap<=0){
       w.zap=.33;let from=m;
       const used=new Set([m]);
       for(let j=0;j<s.spark+1;j++){
         let next=null,d=139;
         for(const q of w.mobs)if(!used.has(q)&&q.hp>0&&dist(from,q)<d){d=dist(from,q);next=q;}
         if(!next)break;
         used.add(next);fx(w,'arc',from,'#66edff',.22,{tx:next.x,ty:next.y});
         launch(next,angle(from,next),135);
         if(next!==w.boss)next.freeze=Math.max(next.freeze,.18);
         hit(w,next,2,'spark');from=next;
       }
     }
   }
   if(!w.cool&&m.push<=0&&dist(front,m)<m.r+reach(w)){
     m.push=.33;
     if(m!==w.boss){
       const n=angle(w.p,m),kick=105+Math.hypot(w.p.vx,w.p.vy)*.55;
       launch(m,n,kick);
       m.freeze=Math.max(m.freeze,.19);
     }
     hit(w,m,1+Math.floor(w.charge*2)+s.snow,'push');
   }
 }
 if(s.pulse&&(w.pulse-=dt)<=0){
   w.pulse=4.6-s.pulse*.7;burst(w,w.p,122+26*s.pulse,2+s.pulse,.8,'#e2aeff');
   w.events.push(['uni','chain']);
 }
}
function hurt(w,m){
 if(w.p.inv>0||m.freeze>0||m.state==='stun')return;
 w.hp=Math.max(0,w.hp-(m===w.boss?2:1));w.p.inv=1.38;
 w.chain=0;w.flash=.32;w.shake=7;w.events.push(['panic']);
 burst(w,w.p,86,2,1,'#ff9283');
}
function slide(w,m){
 if(Math.hypot(m.vx,m.vy)>1){
   m.x+=m.vx*dt;m.y+=m.vy*dt;
   const speed=wall(m,R-m.r,.49,.94);
   if(speed>180)fx(w,'spray',m,'#fff',.28,{a:angle(m,origin),power:speed*.5});
   impact(w,m,speed);
   const drag=Math.exp(-dt*(m.hp<=0?3:m.freeze>0?4.8:7));
   m.vx*=drag;m.vy*=drag;
 }
}
function moveMouse(w,m){
 slide(w,m);
 if(m.hp<=0||m.freeze>0)return;
 const king=m===w.boss;
 m.timer-=dt;
 if(king||m.kind==='gold'){
   if(m.state==='walk'&&m.timer<=0){
     m.state='aim';m.timer=king?1.4:.68;m.a=angle(m,w.p);
     if(king)w.events.push(['taunt']);
   }else if(m.state==='aim'&&m.timer<=0){
     m.state='charge';m.timer=king?1.25:.55;
   }else if(m.state==='stun'&&m.timer<=0){
     m.state='walk';m.timer=king?1.85:2;
   }
 }
 if(m.state==='walk'){
   m.a=angle(m,w.p);
   Object.assign(m,point(m,m.a,m.speed*dt));
 }else if(m.state==='charge'){
   Object.assign(m,point(m,m.a,(king?455:335)*dt));
   if(m.timer<=0||dist(m,origin)>R-m.r){
     limit(m,R-m.r);m.state='stun';m.timer=king?.78:.48;
   }
 }
 if(dist(m,w.p)<m.r+18)hurt(w,m);
}
function draft(w){
 const pool=cards.filter(c=>w.skills[c.id]<3);
 if(!pool.length)return;
 w.options=[];
 // A random utility pick, plus a reliable path to the snow / blade fusion.
 while(w.options.length<3&&pool.length){
   const wanted=['blade','snow'][w.options.length];
   const fixed=pool.findIndex(c=>c.id===wanted&&w.skills[c.id]<2);
   const index=fixed>=0?fixed:Math.floor(rng(w)*pool.length);
   w.options.push(pool.splice(index,1)[0]);
 }
 if(!w.auto)w.events.push(['sparkle']);
}
function choose(w,i){
 if(w.phase!=='play'||!w.options[i])return false;
 const before=fused(w),id=w.options[i].id;
 w.xp-=need(w);w.level++;w.skills[id]++;
 w.upgrade=w.options[i].name+' Lv.'+w.skills[id];w.upgradeUntil=w.time+1.6;
 w.options=[];w.p.inv=Math.max(w.p.inv,.6);
 if(id==='milk'){w.max++;w.hp=Math.min(w.max,w.hp+2);w.p.inv=2;}
 if(!before&&fused(w)){note(w,'融合 · 暴雪轮！满球携带五枚镖');w.charge=1;w.cool=0;}
 w.events.push(['evolve']);

 return true;
}
function step(w,input={}){
 if(w.phase!=='play')return;
 w.time+=dt;w.notice-=dt;w.shake*=.87;w.flash-=dt;
 w.p.inv=Math.max(0,w.p.inv-dt);w.sweep=Math.max(0,w.sweep-dt);
 w.rotation=(w.rotation+dt*(3.6+.9*w.skills.spin+(w.sweep?2:0)))%tau;
 w.cool=Math.max(0,w.cool-dt);
 while(w.tracks.length&&w.time-w.tracks[0].time>.55)w.tracks.shift();
 w.fx=w.fx.filter(f=>(f.left-=dt)>0);
 if((w.chainTime-=dt)<=0)w.chain=0;
 const dx=input.x||0,dy=input.y||0,mag=Math.hypot(dx,dy),p=w.p;
 skate(w,dx,dy,mag);
 if(input.fire)fire(w,input.aim??p.a);
 if(!w.boss&&w.time>=w.next){
   w.boss=spawn(w,'king',point(origin,p.x||p.y?angle(p,origin):-Math.PI/2,R-40));
   note(w,'雪王来了！满球打断红线冲锋');w.events.push(['panic']);
 }
 if((w.spawn-=dt)<=0&&w.mobs.length<78)spawnPack(w);
 attack(w);balls(w);
 w.tumbles=w.tumbles.filter(m=>(m.left-=dt)>0);
 for(const m of w.tumbles)slide(w,m);
 for(const m of w.mobs)moveMouse(w,m);
 collide(w);
 for(const m of w.mobs){
   if(m.hp<=0&&m.kind!=='king'&&Math.hypot(m.vx,m.vy)>55){
     m.left=.26;w.tumbles.push(m);
   }
 }
 w.mobs=w.mobs.filter(m=>m.hp>0);
 if(w.hp<=0){w.phase='lost';w.events.push(['endRun']);}
 else if(w.bosses>=2&&!w.endless)w.phase='won';
 else if(w.xp>=need(w)){
   if(w.level>cards.length*3){w.xp-=need(w);w.level++;w.hp=Math.min(w.max,w.hp+1);w.score+=250;}
   else{
     if(!w.options.length)draft(w);
     if(w.auto){
       const priority=['blade','snow','pulse','spin','spark','milk','bounce','shards'];
       const id=priority.find(k=>w.options.some(c=>c.id===k)&&(!['blade','snow'].includes(k)||w.skills[k]<2));
       choose(w,Math.max(0,w.options.findIndex(c=>c.id===id)));
     }
   }
 }
}
function advance(w){
 if(w.phase!=='won')return;
 w.phase='play';w.endless=true;w.hp=w.max;
}
root.Rink={create,step,choose,advance,fire,spawn,blades,riders,cards,cats,reach,nose,fused,origin,R,need,point,angle,dist};
if(typeof module!=='undefined')module.exports=root.Rink;
})(globalThis);
