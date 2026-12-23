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
   hp:6,max:6,boss:null,bosses:0,next:30,spawn:.65,serial:0,mobs:[],tumbles:[],balls:[],shots:[],tracks:[],trails:[],fx:[],events:[],
   skills:Object.fromEntries(cards.map(q=>[q.id,0])),auto:true,options:[],upgradeUntil:0,charge:.38,cool:0,roll:0,rotation:0,sweep:0,
   chain:0,best:0,chainTime:0,fullShots:0,shake:0,kickTime:0,kickDir:0,flashes:0,soundPower:0,flash:0,notice:0,message:'',pulse:1.6,zap:0};
 for(let j=0;j<8;j++)spawn(w,'grey',point(p,j*tau/8,139+22*(j%3)));
 spawn(w,'gold',{x:22,y:-260});
 return w;
}
const need=w=>7+Math.min(57,(w.level-1)*7);
const fused=w=>w.skills.snow>=2&&w.skills.blade>=2;
const reach=w=>18+w.charge*(31+4*w.skills.snow);
// The ball rolls around the cat instead of changing sides instantly.
// Constrain the handle to the part of its circle that lies inside the rink.
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
function handle(w,desired){
 const p=w.p,r=reach(w),arm=23+r,d=Math.hypot(p.x,p.y);
 if(d+arm<=R-r)return desired;
 const outward=Math.atan2(p.y,p.x);
 const half=Math.acos(clamp(((R-r)**2-d*d-arm*arm)/(2*d*arm),-1,1));
 const a=turn(desired-outward);
 if(Math.abs(a)>=half)return desired;
 const side=w.heading==null?a:turn(w.heading-outward);
 return outward+(side<0?-half:half);
}
function nose(w){
 return point(w.p,handle(w,w.heading??w.p.a),23+reach(w));
}
function steerBall(w){
 const p=w.p;
 if(w.cool>0){w.heading=null;return;}
 const a=w.heading??p.a;
 const step=(21-5*w.charge)*dt;
 const next=a+clamp(turn(p.a-a),-step,step);
 const old=point(p,a,23+reach(w));
 w.heading=turn(handle(w,next));
 const q=nose(w);
 w.roll+=Math.hypot(q.x-old.x,q.y-old.y)/reach(w);
}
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
  vx:0,vy:0,z:0,vz:0,omega:0,tilt:0,axis:0,squash:0,stagger:0,freeze:0,hit:0,spin:0,push:0,timer:king?1.35:1.4+rng(w)*2,state:'walk',flash:0};
 w.mobs.push(m);
 return m;
}
function spawnPack(w){
 const a=rng(w)*tau;
 const n=w.boss?2:3+Math.floor(w.stage/2);
 for(let j=0;j<n;j++){
   const t=a+j*.21;
   let q=point(origin,t,R-23);
   if(dist(q,w.p)<160)q=point(origin,t+Math.PI*.58,R-23);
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
 if(king)fx(w,'burst',m,'#ffbd22',.38);
 if(w.chain%10===0){w.events.push(['tier',10]);fx(w,'word',w.p,'#ffe67d',.76,{text:w.chain+' 连击'});}
 else if(king)w.events.push(['catch','gold']);
 if(king){
   w.boss=null;w.bosses++;w.stage++;w.next=w.time+30;
   w.score+=500*w.bosses;w.hp=Math.min(w.max,w.hp+2);w.p.inv=2;recoil(w,angle(w.p,m),6);
   w.events.push(['evolve']);note(w,'击退雪王！回复 2 颗心');
 }
}
// Linear velocity is shared by steering, impacts, ice drift and charges.
// A struck mouse must regain traction before it can chase again.
const massOf=m=>m.kind==='king'?10:m.kind==='armor'?2.6:m.kind==='gold'?1.15:1;
function recoil(w,a,power){
 if(power<=w.shake)return;
 w.shake=power;w.kickDir=a;w.kickTime=w.time;
}
function contact(w,x,y,a,speed,kind){
 if(speed<96)return;
 const power=Math.min(1,speed/570);
 if(w.flashes++<6)fx(w,'strike',{x,y},kind==='blade'?'#ffbd38':'#89edff',.18,{a,power,kind});
 if(power>w.soundPower){w.soundPower=power;w.soundKind=kind;}
 if(speed>400&&kind!=='blade')recoil(w,a,Math.min(3,power*3));
}
function stagger(m,dvx,dvy,lift=0){
 const force=Math.hypot(dvx,dvy);
 m.vx+=dvx;m.vy+=dvy;
 if(force<70)return;
 const king=m.kind==='king';
 if(!king)m.stagger=Math.max(m.stagger,Math.min(.35,force*.00079));
 m.squash=Math.min(1,force/380);
 m.axis=Math.atan2(dvy,dvx);
 if(king)return;
 // A low skid transmits momentum; an upward blow has a short ballistic arc.
 if(lift>0&&m.z<2)m.vz=Math.max(m.vz,Math.min(315,force*lift));
 const sign=Math.abs(dvx)>20?Math.sign(dvx):Math.sign(dvy);
 m.omega=clamp(m.omega+sign*force*.019,-13,13);
}
function launch(m,a,speed,lift=0){
 const v=speed/Math.sqrt(massOf(m));
 stagger(m,Math.cos(a)*v,Math.sin(a)*v,lift);
}
function impact(w,m,speed){
 if(speed<180||m.hit>0||m.hp<=0||m===w.boss)return;
 m.hit=.21;
 const frozen=m.freeze>0;
 if(frozen){
   m.freeze=0;
   fx(w,'crystal',m,'#cdf6ff',.32,{a:m.axis});
 }
 hit(w,m,(speed>320?2:1)+(frozen?2:0),'impact');
}
function drive(w,m){
 m.flash-=dt;m.freeze-=dt;m.hit-=dt;m.stagger-=dt;
 m.squash*=.71;
 const king=m===w.boss;
 if(m.hp<=0||m.freeze>0||m.stagger>0||m.z>1){
   const drag=Math.exp(-dt*(m.z>1?.42:m.freeze>0?1.24:m.hp<=0?2.7:3.0));
   m.vx*=drag;m.vy*=drag;
   return;
 }
 m.timer-=dt;
 if(king||m.kind==='gold'){
   if(m.state==='walk'&&m.timer<=0){
     m.state='aim';m.timer=king?1.4:.68;m.a=angle(m,w.p);
     if(king)w.events.push(['taunt']);
   }else if(m.state==='aim'&&m.timer<=0){
     m.state='charge';m.timer=king?1.25:.55;
   }else if(m.state==='stun'&&m.timer<=0){
     m.state='walk';m.timer=king?1.85:2;
   }else if(m.state==='charge'&&m.timer<=0){
     m.state='stun';m.timer=king?.78:.48;
   }
 }
 if(m.state==='walk')m.a=angle(m,w.p);
 const speed=m.state==='walk'?m.speed:m.state==='charge'?(king?455:335):0;
 const response=m.state==='charge'?.65:.13;
 m.vx+=(speed*Math.cos(m.a)-m.vx)*response;
 m.vy+=(speed*Math.sin(m.a)-m.vy)*response;
}
function tumble(w,m){
 if(m.z>0||m.vz>0){
   m.z+=m.vz*dt-820*dt*dt;
   m.vz-=1640*dt;
   if(m.z<=0){
     m.z=0;
     if(m.vz< -145){
       m.vz*=-.27;m.squash=.7;m.axis=Math.PI/2;
       fx(w,'dust',m,'#fff',.21);
     }else m.vz=0;
   }
 }
 m.tilt+=m.omega*dt;
 m.omega*=m.z>0?.988:.86;
 if(m.hp>0){
   m.tilt=clamp(m.tilt,-.84,.84);
   if(!m.z)m.tilt*=.79;
 }
}
function rail(w,m){
 if(m.x*m.x+m.y*m.y<(R-m.r)**2)return;
 const speed=wall(m,R-m.r,m.freeze>0?.76:.54,.96);
 if(speed<=0)return;
 if(m.state==='charge'){
   m.state='stun';m.timer=m===w.boss?.78:.48;
 }
 if(speed<110)return;
 const a=angle(origin,m);
 m.stagger=Math.max(m.stagger,.16);m.axis=a;m.squash=.94;
 contact(w,m.x+m.r*Math.cos(a),m.y+m.r*Math.sin(a),a+Math.PI,speed,'wall');
 impact(w,m,speed);
}
function separate(a,b,nx,ny,amount,ia,ib){
 const d=amount/(ia+ib);
 a.x-=nx*d*ia;a.y-=ny*d*ia;
 b.x+=nx*d*ib;b.y+=ny*d*ib;
}
// Sweep on X and solve only nearby pairs. Resolve velocity only when approaching.
function pairs(w,bodies){
 bodies.sort((a,b)=>a.x-b.x);
 for(let i=0;i<bodies.length;i++){
   const a=bodies[i];
   for(let j=i+1;j<bodies.length;j++){
     const b=bodies[j],dx=b.x-a.x;
     if(dx>a.r+34)break;
     const dy=b.y-a.y,r=a.r+b.r,d2=dx*dx+dy*dy;
     if(d2>=r*r||a.hp<=0&&b.hp<=0||Math.abs(a.z-b.z)>r*.72)continue;
     const d=Math.sqrt(d2),nx=d?dx/d:1,ny=d?dy/d:0;
     const ia=1/massOf(a),ib=1/massOf(b);
     separate(a,b,nx,ny,r-d,ia,ib);
     const closing=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
     if(closing<=0)continue;
     const bounce=closing<85?0:a.freeze>0||b.freeze>0?.81:.61;
     const impulse=(1+bounce)*closing/(ia+ib);
     stagger(a,-nx*impulse*ia,-ny*impulse*ia);
     stagger(b,nx*impulse*ib,ny*impulse*ib);
     if(closing<180)continue;
     contact(w,a.x+a.r*nx,a.y+a.r*ny,Math.atan2(ny,nx),closing,'body');
     impact(w,a,closing);impact(w,b,closing);
   }
 }
}
function burst(w,p,r,damage,freeze,color='#80faff',lane=null){
 fx(w,'ring',p,color,.42,{r});
 for(const m of w.mobs){
   if(m.hp<=0||dist(m,p)>r+m.r)continue;
   const a=angle(p,m);
   if(lane!=null&&Math.cos(a-lane)>.55)continue;
   launch(m,a,(385+damage*22)*(1-.39*Math.min(1,dist(m,p)/r)),.26);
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
 const speed=p.running?(w.skin==='black'?236:203)/Math.max(1,mag):0;
 const response=1-Math.exp(-dt*(p.running?21-3*w.charge:10));
 p.vx+=(speed*dx-p.vx)*response;
 p.vy+=(speed*dy-p.vy)*response;
 if(p.vx*p.vx+p.vy*p.vy<1)p.vx=p.vy=0;
 const x=p.x,y=p.y;
 p.x+=p.vx*dt;p.y+=p.vy*dt;
 let impact=wall(p,R-25,.08,.99);
 // A wall blocks the ball first. Preserve sideways motion so it can roll along the rail.
 if(!w.cool&&w.heading!=null){
   const q=point(p,w.heading,23+reach(w)),qx=q.x,qy=q.y;
   q.vx=p.vx;q.vy=p.vy;
   impact=Math.max(impact,wall(q,R-reach(w),0,.99));
   p.x+=q.x-qx;p.y+=q.y-qy;p.vx=q.vx;p.vy=q.vy;
   limit(p,R-25);
 }
 const distance=Math.hypot(p.x-x,p.y-y);
 track(w,x,y,p,11);
 const slip=Math.hypot(speed*dx-p.vx,speed*dy-p.vy);
 if(impact>90||slip>95&&Math.hypot(p.vx,p.vy)>45&&w.time>=(p.spray||0)){
   fx(w,'spray',p,'#fff',.29,{a:Math.atan2(p.vy-speed*dy,p.vx-speed*dx),power:85});
   p.spray=w.time+.085;
 }
 if(!w.cool){
   w.roll+=distance/reach(w);
   w.charge=Math.min(1,w.charge+distance/(w.skin==='white'?312:425));
 }
 steerBall(w);
}
// Share the velocity and restitution model with the aiming guide.
function shotVelocity(w,q,a,offset=0,target=null){
 const speed=w.charge>=1?595:513;
 let line=angle(q,point(w.p,a,315));
 // A tap specifies a world point. Compensate for the cat's sideways momentum.
 if(target&&dist(q,target)>1){
   line=angle(q,target);
   const lateral=w.p.vy*Math.cos(line)-w.p.vx*Math.sin(line);
   line-=Math.asin(clamp(lateral*.18/speed,-1,1));
 }
 line+=offset;
 return {vx:Math.cos(line)*speed+w.p.vx*.18,vy:Math.sin(line)*speed+w.p.vy*.18};
}
function guide(w){
 const q=nose(w),v=shotVelocity(w,q,w.p.a);
 const a=Math.atan2(v.vy,v.vx),r=R-reach(w);
 const dot=q.x*Math.cos(a)+q.y*Math.sin(a);
 const range=Math.sqrt(Math.max(0,dot*dot+r*r-q.x*q.x-q.y*q.y))-dot;
 const edge=point(q,a,range);
 const bounce={...point(q,a,range+.001),...v};
 wall(bounce,r,.82,.97);
 return {q,a,edge,range,reflected:Math.atan2(bounce.vy,bounce.vx)};
}
function fire(w,a=w.p.a,target=null){
 if(w.phase!=='play'||w.cool>0)return false;
 w.p.a=a;
 const full=w.charge>=1;
 const r=reach(w);
 const originBall=nose(w);
 const fork=full&&w.skills.snow>=3;
 for(const offset of fork?[0,-.48,.48]:[0]){
   const mini=offset!==0;
   const radius=mini?r*.54:r;
   const {vx,vy}=shotVelocity(w,originBall,a,offset,target);
   w.balls.push({...limit({...originBall},R-radius),a:Math.atan2(vy,vx),vx,vy,mass:1.35+(radius/23)**3,r:radius,spin:w.roll,life:2.6,trail:[originBall],
     damage:(3+Math.floor(w.charge*6)+w.skills.snow*2)*(mini?.6:1),full,mini,
     bounce:1+w.skills.bounce,seen:new Set(),rotated:new Set()});
 }
 const kick=12+44*w.charge;
 w.p.vx-=Math.cos(a)*kick;w.p.vy-=Math.sin(a)*kick;
 if(full||w.skin==='black')w.sweep=.92;
 if(full){
   w.fullShots++;w.p.inv=Math.max(w.p.inv,.37);recoil(w,a,2);
   burst(w,w.p,110,3,.5,'#80faff',a);w.events.push(['skill','white','fire',2]);
 }else w.events.push(['uni','wave']);
 w.charge=0;w.roll=0;w.cool=.55;
 return true;
}
function explode(w,b){
 const r=b.r*(b.full?2.45:1.85);
 burst(w,b,r,b.damage*.6,b.full?(w.skin==='white'?2.5:1.4):.35);

 const n=w.skills.shards?4+4*w.skills.shards:0;
 if(!b.mini)for(let i=0;i<n;i++)w.shots.push({x:b.x,y:b.y,a:i*tau/n,life:.6});
}
function ballContact(w,b,m){
 const dx=m.x-b.x,dy=m.y-b.y,r=b.r+m.r,d2=dx*dx+dy*dy;
 if(d2>=r*r||m.z>2*b.r||(m.hp<=0&&m.left<.27))return;
 const d=Math.sqrt(d2),nx=d?dx/d:Math.cos(b.a),ny=d?dy/d:Math.sin(b.a);
 const ia=1/b.mass,ib=1/massOf(m);
 separate(b,m,nx,ny,r-d,ia,ib);
 const speed=(b.vx-m.vx)*nx+(b.vy-m.vy)*ny;
 if(speed>0){
   const impulse=(1.28*speed)/(ia+ib);
   b.vx-=nx*impulse*ia;b.vy-=ny*impulse*ia;
   stagger(m,nx*impulse*ib,ny*impulse*ib,.16);
 }
 if(b.seen.has(m.id)||m.hp<=0)return;
 b.seen.add(m.id);
 if(m===w.boss&&b.full&&!b.mini&&['aim','charge'].includes(m.state)){
   m.state='stun';m.timer=2;recoil(w,b.a,5);w.score+=120;
   note(w,'破招！雪王眩晕，贴近追击');w.events.push(['evolve']);
 }else if(m!==w.boss)m.freeze=Math.max(m.freeze,b.full?1:.35);
 contact(w,b.x+nx*b.r,b.y+ny*b.r,Math.atan2(ny,nx),speed,'ball');
 hit(w,m,b.damage,'ball');
}
function bounceBall(w,b){
 const speed=wall(b,R-b.r,.82,.97);
 if(!speed)return;
 const q=point(origin,angle(origin,b),R);
 fx(w,'spray',q,'#fff',.34,{a:angle(q,origin),power:75+speed*.32});
 contact(w,q.x,q.y,angle(q,origin),speed,'wall');
 if(b.bounce<=0){b.life=0;return;}
 b.bounce--;b.seen.clear();b.rotated.clear();
 burst(w,b,b.r+42,2+w.skills.bounce,.25,'#fff4bb');
}
function bladesOnBall(w,b){
 const orbit=riders(w,b);
 if(!orbit.length)return;
 for(const m of w.mobs){
   if(m.hp<=0||b.rotated.has(m.id)||b.seen.has(m.id))continue;
   const dx=m.x-b.x,dy=m.y-b.y;
   // Leave targets in the rolling path to the ball. Riders cut on the flanks.
   if(dx*b.vx+dy*b.vy>0&&Math.abs(dx*b.vy-dy*b.vx)<(b.r+m.r)*Math.hypot(b.vx,b.vy))continue;
   const blade=orbit.find(p=>dist(p,m)<m.r+13);
   if(!blade)continue;
   const vx=b.vx-10*(blade.y-b.y),vy=b.vy+10*(blade.x-b.x);
   const a=Math.atan2(vy,vx);
   launch(m,a,360,.67);
   contact(w,blade.x,blade.y,a,350,'blade');
   b.rotated.add(m.id);hit(w,m,fused(w)?6:3,'blade');
 }
}
function projectiles(w){
 for(const s of w.shots){
   s.life-=dt;Object.assign(s,point(s,s.a,395*dt));
   for(const m of w.mobs)if(m.hp>0&&dist(m,s)<m.r+7){
     launch(m,s.a,263,.31);
     contact(w,s.x,s.y,s.a,265,'ice');
     hit(w,m,4,'ice');s.life=0;break;
   }
 }
 w.shots=w.shots.filter(s=>s.life>0);
}
function push(w,m,q){
 const r=reach(w),d=dist(q,m);
 if(d>=m.r+r||m.hp<=0||m.z>2*r)return;
 const a=d>.001?angle(q,m):w.p.a;
 const nx=Math.cos(a),ny=Math.sin(a);
 const penetration=m.r+r-d;
 // The heavy boss can stop a push. Ordinary mice slide around the ball.
 const blocked=(m.x+nx*penetration)**2+(m.y+ny*penetration)**2>(R-m.r)**2;
 const share=blocked?1:m===w.boss?.48:m.kind==='armor'?.12:0;
 m.x+=nx*penetration*(1-share);m.y+=ny*penetration*(1-share);
 if(share){
   w.p.x-=nx*penetration*share;w.p.y-=ny*penetration*share;
   limit(w.p,R-25);
 }
 if(m.push>0)return;
 const speed=Math.max(0,(w.p.vx-m.vx)*nx+(w.p.vy-m.vy)*ny);
 m.push=.29;
 launch(m,a,104+speed*1.03+58*w.charge);
 contact(w,q.x+nx*r,q.y+ny*r,a,speed+110,'body');
 hit(w,m,1+Math.floor(w.charge*2)+w.skills.snow,'push');
}
function integrate(w){
 w.tumbles=w.tumbles.filter(m=>(m.left-=dt)>0);
 const bodies=w.mobs.concat(w.tumbles.filter(m=>m.left>.16));
 for(const m of w.tumbles)if(m.left<=.16){
   drive(w,m);tumble(w,m);
   m.x0=m.x;m.y0=m.y;m.x+=m.vx*dt;m.y+=m.vy*dt;rail(w,m);
 }
 for(const m of bodies){
   m.x0=m.x;m.y0=m.y;
   drive(w,m);tumble(w,m);
 }
 for(const b of w.balls){
   b.life-=dt;b.x0=b.x;b.y0=b.y;
   const drag=Math.exp(-dt*.14);
   b.vx*=drag;b.vy*=drag;
 }
 // Two 120 Hz substeps, so fast projectiles cannot skip a small target.
 const h=dt/2;
 for(let j=0;j<2;j++){
   for(const m of bodies){
     m.x+=m.vx*h;m.y+=m.vy*h;
   }
   if(!w.cool){
     let q=nose(w);
     for(const m of w.mobs){
       const x=w.p.x,y=w.p.y;
       push(w,m,q);
       if(w.p.x!==x||w.p.y!==y)q=nose(w);
     }
   }
   for(const b of w.balls){
     if(b.life<=0)continue;
     b.x+=b.vx*h;b.y+=b.vy*h;
     for(const m of bodies)ballContact(w,b,m);
     bounceBall(w,b);
   }
   pairs(w,bodies);
   for(const m of bodies)rail(w,m);
   // A row wedged between ball and rail needs more than a single pass.
   // Only spend extra iterations while the projectile is actually compressed.
   for(let pass=0;pass<5;pass++){
     let blocked=false;
     for(const b of w.balls){
       if(b.life<=0)continue;
       for(const m of bodies){
         if((b.x-m.x)**2+(b.y-m.y)**2>=(b.r+m.r-.55)**2)continue;
         if((m.hp<=0&&m.left<.27)||m.z>2*b.r)continue;
         blocked=true;ballContact(w,b,m);
       }
       bounceBall(w,b);
     }
     if(!blocked)break;
     pairs(w,bodies);
     for(const m of bodies)rail(w,m);
   }
 }
 for(const b of w.balls){
   b.a=Math.atan2(b.vy,b.vx);
   b.trail.push({x:b.x,y:b.y});
   if(b.trail.length>7)b.trail.shift();
   b.spin+=Math.hypot(b.x-b.x0,b.y-b.y0)/b.r;
   track(w,b.x0,b.y0,b,b.r*.86);
   if(b.life<=0||b.vx*b.vx+b.vy*b.vy<70*70){b.life=0;explode(w,b);}
   else bladesOnBall(w,b);
 }
 w.balls=w.balls.filter(b=>b.life>0);
 for(const m of w.mobs){
   if(m.hp>0&&m.stagger<=0&&dist(m,w.p)<m.r+18)hurt(w,m);
 }
 for(const m of w.mobs){
   if(m.hp<=0&&m.kind!=='king'&&Math.hypot(m.vx,m.vy)>55){
     m.left=.46;w.tumbles.push(m);
   }
 }
 w.mobs=w.mobs.filter(m=>m.hp>0);
}
function attack(w){
 const spots=blades(w),s=w.skills;
 w.zap-=dt;
 for(const m of w.mobs){
   if(m.hp<=0)continue;
   m.spin-=dt;m.push-=dt;
   const blade=m.spin<=0&&spots.find(p=>dist(p,m)<m.r+(p.inner?12:16));
   if(blade){
     const a=angle(w.p,blade),nx=Math.cos(a),ny=Math.sin(a);
     const rate=(3.6+.9*s.spin+(w.sweep?2:0))*(blade.inner?-1.4:1);
     const radial=!blade.inner&&w.sweep?-109*Math.PI/.92*Math.cos(Math.PI*w.sweep/.92):0;
     const vx=w.p.vx-rate*(blade.y-w.p.y)+nx*(radial+155);
     const vy=w.p.vy+rate*(blade.x-w.p.x)+ny*(radial+155);
     const dir=Math.atan2(vy,vx),speed=clamp(Math.hypot(vx,vy),282,535);
     launch(m,dir,speed,.7);
     contact(w,blade.x,blade.y,dir,speed,'blade');
     m.spin=.19;
     hit(w,m,2+.65*s.spin+(w.sweep>0?2:0),'blade');

     if(s.spark&&w.zap<=0){
       w.zap=.33;let from=m;
       const used=new Set([m]);
       for(let j=0;j<s.spark+1;j++){
         let next=null,d=139;
         for(const q of w.mobs)if(!used.has(q)&&q.hp>0&&dist(from,q)<d){d=dist(from,q);next=q;}
         if(!next)break;
         used.add(next);fx(w,'arc',from,'#66edff',.22,{tx:next.x,ty:next.y});
         launch(next,angle(from,next),195);
         if(next!==w.boss)next.stagger=Math.max(next.stagger,.24);
         hit(w,next,2,'spark');from=next;
       }
     }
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
 w.chain=0;w.flash=.32;recoil(w,angle(m,w.p),4);w.events.push(['panic']);
 burst(w,w.p,86,2,1,'#ff9283');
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
 w.time+=dt;w.notice-=dt;w.shake*=.75;w.flash-=dt;
 w.flashes=0;w.soundPower=0;
 w.p.inv=Math.max(0,w.p.inv-dt);w.sweep=Math.max(0,w.sweep-dt);
 w.rotation=(w.rotation+dt*(3.6+.9*w.skills.spin+(w.sweep?2:0)))%(5*tau);
 w.cool=Math.max(0,w.cool-dt);
 while(w.tracks.length&&w.time-w.tracks[0].time>.55)w.tracks.shift();
 w.fx=w.fx.filter(f=>(f.left-=dt)>0);
 if((w.chainTime-=dt)<=0)w.chain=0;
 const dx=input.x||0,dy=input.y||0,mag=Math.hypot(dx,dy),p=w.p;
 skate(w,dx,dy,mag);
 if(input.fire)fire(w,input.aim??p.a,input.target);
 if(!w.boss&&w.time>=w.next){
   w.boss=spawn(w,'king',point(origin,p.x||p.y?angle(p,origin):-Math.PI/2,R-40));
   note(w,'雪王来了！满球打断红线冲锋');w.events.push(['panic']);
 }
 if((w.spawn-=dt)<=0&&w.mobs.length<78)spawnPack(w);
 attack(w);projectiles(w);integrate(w);
 const edges=blades(w);
 if(w.trails.length!==edges.length)w.trails=edges.map(()=>[]);
 for(let i=0;i<edges.length;i++){
   const trail=w.trails[i];
   trail.push(edges[i]);
   if(trail.length>8)trail.shift();
 }
 if(w.soundPower>0)w.events.push(['impact',w.soundKind,w.soundPower]);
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
root.Rink={create,step,choose,advance,fire,spawn,blades,riders,cards,cats,reach,nose,guide,fused,origin,R,need,point,angle,dist};
if(typeof module!=='undefined')module.exports=root.Rink;
})(globalThis);
