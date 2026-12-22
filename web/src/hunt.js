// One tick per 1/60 second. The only damaging action the player initiates is a pounce.
(function(root){
'use strict';
const dt=1/60, tau=2*Math.PI;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pos=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const rnd=w=>(w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0)/4294967296;
const colors=['#63ecff','#ffb951','#e6a1ff'];
const trees=[
 [['电须','命中后，闪电跳向附近 2 个目标'],['雷网','闪电再跳 2 次，能跨越更远距离'],['雷兽','蓄满时再放一次连锁闪电'],['聚雷','每级多跳 1 次，每三阶提升电伤']],
 [['重爪','落地震出一圈冲击波'],['吞山','蓄满后扩大震波，伤害翻倍'],['狮王','起跳时也能震击身边的猎物'],['撼地','震波伤害 +1，范围逐渐扩大']],
 [['影尾','沿途留下一道反向追击的猫影'],['分身','两只猫影平行夹击，扫过更宽的路'],['九尾','扑击时再向两侧放出斜向猫影'],['幻身','猫影伤害 +1，扑空恢复更快']]
];
const mixes=[
 [0,1,'雷暴','震波每击中一只，再电击附近目标'],
 [0,2,'残光','猫影能引发第二条闪电链'],
 [1,2,'双响','猫影在起跳点引爆额外震波']
];
const biomes=[['月瓦街','灰鼠受惊会逃，蓄力潜行接近'],['金铃巷','金鼠成群，隔一会儿就会换方向'],['铁甲城','甲鼠成群，蓄满再扑能破甲']];
function card(w,i){
 const rank=w.levels[i], [name,desc]=trees[i][Math.min(rank,3)];
 const unlocked=mixes.filter(([a,b])=>(i===a||i===b)&&rank===1&&w.levels[a+b-i]>=2);
 return {i,name,rank:rank+1,desc,unlocked,mix:unlocked[0]};
}
const skins=[
 ['orange','橘子','开局多 5 秒饱食','初始伙伴'],
 ['black','煤球','扑空后可以立即再扑','达成 10 连猎'],
 ['white','雪团','蓄力时猎物近乎静止','击败 1 位鼠王'],
 ['calico','三花','金鼠提供双倍经验','发现 1 种融合'],
 ['blue','蓝灰','受伤损失减半','单局进化 8 次'],
 ['siamese','暹罗','狂热多持续 2 秒','集齐 3 种融合']
];
const gifts=['饱食 +5 秒','立即狂热','召来金鼠群','抵挡一次伤害'];
const stage=w=>['小奶猫','猎手','灵猫','兽王','猫神'][Math.min(4,Math.floor(w.level/2))];
const need=w=>w.level===0?5:Math.min(42,7+4*w.level)+Math.floor(w.level/3);
const size=w=>57+Math.min(53,6*w.level)+Math.min(16,w.levels[1]*4);
const reach=(w,c)=>225+Math.min(1,c)*143+(w.fever>0?70:0);
const radius=w=>size(w)*.39+(w.fever>0?14:0);
function fx(w,type,p,color,info={},life=.38){
 w.fx.push({type,x:p.x,y:p.y,color,life,left:life,...info});
}
function say(w,text){w.message=text;w.notice=2.3}
function spawn(w,kind,p){
 const hp=kind==='king'?12+w.kings*7:kind==='armor'?3:1;
 const m={...p,kind,hp,max:hp,a:rnd(w)*tau,t:0,wait:1+rnd(w)*2,flash:0,state:'roam',id:w.serial++};
 w.prey.push(m);
 return m;
}
function populate(w){
 w.prey=w.prey.filter(m=>m.hp>0&&(m===w.boss||dist(m,w.cat)<600));
 while(w.prey.length<24){
   const a=rnd(w)*tau, base=pos(w.cat,a,161+rnd(w)*168);
   const r=rnd(w);
   const kind=r<(w.zone===1?.43:.14)?'gold':r>(w.zone===2?.51:.81)?'armor':'grey';
   const n=2+Math.floor(rnd(w)*3);
   for(let j=0;j<n;j++)spawn(w,j===0||kind==='grey'?kind:'grey',pos(base,a+.65,j*38));
 }
}
function ensureReachable(w){
 if(w.prey.some(m=>m.hp&&dist(m,w.cat)<198))return;
 if(w.prey.length>32){
   const keep=w.prey.filter(m=>m!==w.boss).sort((a,b)=>dist(a,w.cat)-dist(b,w.cat)).slice(0,25);
   w.prey=w.boss?[w.boss,...keep]:keep;
 }
 const a=rnd(w)*tau;
 for(let j=0;j<3;j++)spawn(w,j===1?'gold':'grey',pos(w.cat,a+.21*j,155+j*22));
}
function create(seed=1,skin='orange'){
 const w={seed:seed>>>0,skin,cat:{x:0,y:0,a:-1.57},time:0,phase:'play',level:0,levels:[0,0,0],zone:0,
  xp:0,hunger:skin==='orange'?30:25,ward:false,score:0,kills:0,kings:0,boss:null,prey:[],serial:0,leap:null,charge:0,cool:0,holding:false,
  chain:0,chainTime:0,record:0,fever:0,streak:0,fx:[],events:[],notice:0,message:'',shake:0,slow:0,shield:0};
 for(let i=0;i<3;i++)spawn(w,'grey',{x:45+i*15,y:-83-i*47});
 spawn(w,'gold',{x:-119,y:53});
 populate(w);
 return w;
}
function begin(w){
 if(w.phase!=='play'||w.leap||w.cool>0)return false;
 w.holding=true;
 return true;
}
function aim(w,to){
 const a=angle(w.cat,to),c=Math.min(w.charge,1);
 return pos(w.cat,a,Math.min(reach(w,c),Math.max(32,dist(w.cat,to))));
}
function launch(w,to){
 if(w.phase!=='play'||w.leap||w.cool>0||!Number.isFinite(to.x+to.y))return false;
 const start={x:w.cat.x,y:w.cat.y}, end=aim(w,to);
 w.cat.a=angle(start,end);
 w.leap={start,end,full:w.charge>=1,elapsed:0,duration:.105+dist(start,end)*.00029,touched:new Set(),caught:0,first:null};
 w.holding=false;w.charge=0;
 w.events.push(['uni','pounce']);
 if(w.levels[1]>=3)pulse(w,start,85,2);
 return true;
}
function damage(w,m,power,color){
 if(m.hp<=0)return;
 const l=w.leap;
 if(m.kind==='king'&&m.state==='stunned')power*=2;
 m.hp=Math.max(0,m.hp-power);m.flash=.14;
 if(!l.first)l.first=m;
 fx(w,'burst',m,color,{},.27);
 if(m.hp){
   fx(w,'text',m,color,{text:'−'+power},.5);
   return;
 }
 const boss=m===w.boss;
 const n=boss?8:m.kind==='gold'?3:m.kind==='armor'?2:1;
 l.caught++;w.kills++;w.xp+=n*(w.skin==='calico'&&m.kind==='gold'?2:1);
 w.chain++;w.record=Math.max(w.record,w.chain);w.chainTime=2.15;
 w.score+=Math.round(n*10*(1+Math.min(30,w.chain-1)*.1))*(w.fever>0?2:1);
 w.hunger=Math.min(30,w.hunger+(boss?10:m.kind==='gold'?4:.95)/(1+.12*w.kings));
 fx(w,'text',m,m.kind==='gold'?'#ffe968':'#fff7cf',{text:'+'+(n*(w.skin==='calico'&&m.kind==='gold'?2:1))},.59);
 if(w.fever<=0&&++w.streak>=10){
   w.fever=w.skin==='siamese'?7:5; w.streak=0; say(w,'猫薄荷狂热！双倍得分');w.events.push(['evolve']);
 }
 if(boss){
   w.boss=null;w.kings++;w.zone=w.kings%3;w.score+=1000*w.kings;
   w.prey=w.prey.filter(q=>q===m||dist(q,w.cat)<225);
   w.shield=2;w.shake=10;
   say(w,'击败鼠王！进入'+biomes[w.zone][0]);w.events.push(['tier',20]);
 }
}
function arc(w,from,count,power){
 const seen=new Set([from]);
 for(let i=0;i<count;i++){
   let candidate=null,d=w.levels[0]>=2?146:118;
   for(const m of w.prey)if(m.hp>0&&!seen.has(m)&&dist(m,from)<d){candidate=m;d=dist(m,from)}
   if(!candidate)break;
   fx(w,'bolt',from,colors[0],{to:{x:candidate.x,y:candidate.y}},.32);
   damage(w,candidate,power,colors[0]);seen.add(candidate);from=candidate;
 }
}
function pulse(w,p,r,power){
 fx(w,'ring',p,colors[1],{r});
 for(const m of w.prey)if(m.hp>0&&dist(m,p)<r+(m===w.boss?24:0)){
   damage(w,m,power,colors[1]);
   if(w.levels[0]>=2&&w.levels[1]>=2)arc(w,m,1,1);
 }
}
function segment(m,a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 const k=Math.max(0,Math.min(1,((m.x-a.x)*dx+(m.y-a.y)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(m.x-a.x-k*dx,m.y-a.y-k*dy);
}
function shadows(w,l,n){
 let first=null;
 for(const offset of n===1?[0]:n===2?[-42,42]:[-42,42,-82,82]){
   const side=w.cat.a+Math.PI/2;
   const start=pos(l.start,side,offset), end=pos(l.end,side,Math.abs(offset)>70?offset*2:offset);
   fx(w,'ghost',end,colors[2],{to:start},.33);
   for(const m of w.prey)if(m.hp>0&&segment(m,start,end)<48+(m===w.boss?20:0)){
     first=first||m;damage(w,m,Math.max(1,n-2)+(l.full?1:0),colors[2]);
   }
 }
 if(first&&n>=2&&w.levels[0]>=2)arc(w,first,3,2);
 if(n>=2&&w.levels[1]>=2)pulse(w,l.start,112,3);
}
function offer(w){
 const bag=[0,1,2,3];
 w.phase='draft';
 w.options=[0,1,2].map(i=>({...card(w,i),gift:bag.splice(Math.floor(rnd(w)*bag.length),1)[0]}));
 w.events.push(['sparkle']);
}
function choose(w,i){
 if(w.phase!=='draft'||!w.options[i])return;
 const pick=w.options[i];
 w.xp-=need(w);w.level++;w.levels[i]++;w.phase='play';w.cool=0;
 if(pick.gift===0)w.hunger=Math.min(30,w.hunger+5);
 if(pick.gift===1)w.fever=w.skin==='siamese'?7:5;
 if(pick.gift===2)for(let n=0;n<4;n++)spawn(w,'gold',pos(w.cat,n*.45-2,146));
 if(pick.gift===3)w.ward=true;
 w.events.push(['evolve']);w.hunger=Math.min(30,w.hunger+2);
 say(w,pick.mix?'融合觉醒 · '+pick.unlocked.map(q=>q[2]).join(' + '):stage(w)+' · '+pick.name);
 if(w.level>=(w.kings+1)*3&&!w.boss){
   w.boss=spawn(w,'king',pos(w.cat,-1.2,201));
   w.boss.wait=1.55;w.boss.state='warn';w.boss.target={x:w.cat.x,y:w.cat.y};
   say(w,'鼠王锁定！蓄满扑向它，打断冲锋');
 }
 if(w.xp>=need(w))offer(w);
}
function land(w){
 const l=w.leap,[e,g,s]=w.levels;
 if(g)pulse(w,l.end,83+Math.min(g,12)*6+(g>=2&&l.full?54:0),(1+Math.max(0,g-3))*(g>=2&&l.full?2:1));
 if(s)shadows(w,l,s);
 if(e&&l.first){
   const power=1+Math.floor(e/3);
   arc(w,l.first,e===1?2:4+Math.max(0,e-3),power);
   if(e>=3&&l.full)arc(w,l.first,3,power);
 }
 if(l.caught){
   w.shake=Math.min(9,2+l.caught);
   w.events.push(['relay',w.chain,l.caught>=3]);
   if(l.caught>=2)fx(w,'text',w.cat,'#ffdf78',{text:'一扑 ×'+l.caught,big:true},.8);
 }else if(!l.first){
   w.chain=w.streak=0;w.cool=w.skin==='black'?0:Math.max(.12,.38-s*.035);
   fx(w,'text',w.cat,'#ffb2a4',{text:'扑空'},.45);
 }
 w.leap=null;
 populate(w);
 ensureReachable(w);
 if(w.xp>=need(w))offer(w);
}
function leap(w){
 const l=w.leap, prev={...w.cat};
 l.elapsed+=dt;
 const t=Math.min(1,l.elapsed/l.duration);
 for(const k of ['x','y'])w.cat[k]=l.start[k]+(l.end[k]-l.start[k])*t;
 fx(w,'trail',prev,l.full?'#ffe287':'#a1f8f4',{},.17);
 for(const m of w.prey){
   if(!m.hp||l.touched.has(m)||segment(m,prev,w.cat)>radius(w)+(m===w.boss?34:17))continue;
   l.touched.add(m);
   let strength=(l.full?3:1)+Math.floor(w.level/5)+(w.fever>0?2:0);
   if(m===w.boss&&l.full&&['warn','rush'].includes(m.state)){
     m.state='stunned';m.wait=1.5;w.score+=100;
     say(w,'反扑成功！趁眩晕连击');w.events.push(['uni','wave']);
   }
   damage(w,m,strength,'#fff29a');
 }
 if(t===1)land(w);
}
function hurt(w,m){
 if(w.shield>0||w.leap)return;
 w.shield=1.3;
 if(w.ward){w.ward=false;say(w,'护盾挡住了攻击');return}
 const loss=(m===w.boss?7:3)*(w.skin==='blue'?.5:1);
 w.hunger-=loss;w.chain=w.streak=0;w.shake=9;
 w.events.push(['panic']);fx(w,'text',w.cat,'#ff8a7c',{text:'−'+loss+' 秒',big:true},.75);
}
function bossMove(w,m,d){
 if(m.state==='stunned'&&m.wait<=0)m.state='roam';
 if(m.state==='roam'){
   const p=pos(w.cat,m.t*.9,175),a=angle(m,p);
   Object.assign(m,pos(m,a,Math.min(dist(m,p),215*d)));
   if(m.wait<-.95||dist(m,w.cat)>425){
     m.state='warn';m.wait=Math.max(.65,1.45-.08*w.kings);m.target=pos(w.cat,angle(m,w.cat),65);
   }
 }else if(m.state==='warn'&&m.wait<=0){
   m.state='rush';m.a=angle(m,m.target);m.wait=.8;
 }else if(m.state==='rush'){
   Object.assign(m,pos(m,m.a,Math.min(dist(m,m.target),520*d)));
   if(dist(m,w.cat)<54)hurt(w,m);
   if(m.wait<=0||dist(m,m.target)<4){m.state='roam';m.wait=.25}
 }
}
function step(w){
 if(w.phase!=='play')return;
 w.time+=dt;w.cool-=dt;w.notice-=dt;w.shield-=dt;w.shake*=.86;w.fever=Math.max(0,w.fever-dt);
 w.fx=w.fx.filter(f=>(f.left-=dt)>0);
 if(w.holding)w.charge=Math.min(1,w.charge+dt/.46);
 const d=w.holding?(w.skin==='white'?.045:.23)*dt:dt;
 w.hunger-=dt*(1+.16*w.kings+.025*w.level);
 if((w.chainTime-=dt)<=0)w.streak=w.chain=0;
 for(const m of w.prey){
   if(!m.hp)continue;
   m.t+=d;m.wait-=d;m.flash-=dt;
   if(m===w.boss){bossMove(w,m,d);continue}
   const gap=dist(w.cat,m);
   let speed=20;
   if(m.kind==='armor'){
     m.a=angle(m,w.cat);speed=gap<240?50+Math.min(65,w.kings*6):22;
     if(gap<32)hurt(w,m);
   }else if(!w.leap&&!w.holding&&gap<101&&w.time>1.4){
     m.a=angle(w.cat,m);speed=m.kind==='gold'?149:87;
   }else if(m.wait<=0){
     m.wait=.7+rnd(w)*1.7;m.a=rnd(w)*tau;
   }
   if(m.kind==='gold'&&gap>102)speed=w.zone===1?115:62;
   Object.assign(m,pos(m,m.a,speed*d));
 }
 if(w.leap)leap(w);
 else if(w.prey.some(m=>m!==w.boss&&dist(w.cat,m)>600))populate(w);
 if(!w.leap&&Math.floor((w.time-dt)*2)!==Math.floor(w.time*2))ensureReachable(w);
 if(w.hunger<=0){w.phase='over';w.hunger=0;w.events.push(['endRun'])}
}
root.Hunt={skins,gifts,create,step,begin,aim,launch,choose,need,reach,radius,dist,angle,pos,stage,size,trees,colors,mixes,biomes};
if(typeof module!=='undefined')module.exports=root.Hunt;
})(globalThis);
