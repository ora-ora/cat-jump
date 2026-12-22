(function(root){
'use strict';
const H=root.Hunt,P=root.GardenPaint;
const {tau,palette,fill,box,oval,path,label,star,icon,sprite,cat}=P;
const paper='#fff5d6',gold='#ffcb62',ice='#74f6ed',navy='#10162e',dark='#101730ed',dim='#bdc9ea';
const {colors}=H;
function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 oval(c,x,y,r,r,g);
}
function lantern(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 glow(c,0,0,68,'#ff713f54');
 path(c,[[0,-94],[0,40]],null,'#ed9852',2);
 box(c,-8,-24,16,50,4,'#703952',gold,1.5);
 oval(c,0,0,16,21,'#fa5b46','#ffb350',2);
 oval(c,0,0,9,20,'#ff913e','#ffce69',1);
 icon(c,'paw',0,1,8,paper);c.restore();
}
function skyline(c,w,h,t){
 c.fillStyle=palette(c,0,h,'#121739','#71468d');c.fillRect(0,0,w,h);
 for(let i=0;i<120;i++){
   const x=(i*.618%1)*w,y=(i*31%103)/103*h*.71;
   star(c,x,y,(1.6+Math.sin(t*2+i))*1.3,'#ffebc1bf');
 }
 for(let i=0;i<3;i++){
   const step=64+i*32;
   for(let j=-1;j<=w/step;j++){
     const x=j*step+15*i,y=h*(.55+i*.15)+Math.sin(j*9+i*2)*52;
     const col=['#403c75','#2c2e5b','#181e40'][i];
     box(c,x,y,step+2,h,1,col);
     for(let k=0;k<4;k++)for(let m=0;m<4;m++)if((j*7+k+m*3+i)%5<=1)
       box(c,x+9+k*step*.22,y+19+m*33,step*.1,17,2,i===1?'#ffb96699':'#fd8e8850');
     path(c,[[x-10,y+6],[x+step*.5,y-35],[x+step+8,y+6]],col);
   }
 }
 for(const sign of [-1,1]){
   const x=sign===1?w:0;
   path(c,[[x,0],[x-sign*85,17],[x-sign*158,-6]],null,'#0e1538',4);
   lantern(c,x-sign*28,88+Math.sin(t+sign)*4,1.05);
   lantern(c,x-sign*84,56,.62);
 }
}
function crown(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/20,r/20);
 path(c,[[-18,6],[-23,-15],[-9,-5],[0,-22],[10,-5],[23,-15],[17,6]],gold,'#9d4527',2.5);
 box(c,-18,3,36,7,2,'#fff690','#983d33',2);star(c,0,-3,6,'#ff6655');c.restore();
}
function evolved(c,art,p,skin,h,time,levels,rank,fever){
 const [e,g,s]=levels,x=p.x,y=p.y;
 if(fever)glow(c,x,y,h*1.5,'#ffe16aac');
 if(s){
   for(let i=0;i<Math.min(s,3)*2;i++){
     const a=-Math.PI*(i+1)/(Math.min(s,3)*2+1)+.09*Math.sin(time*4+i);
     c.save();c.translate(x,y);c.rotate(a);
     oval(c,h*.49,0,h*.42,h*.081,'#bd76f293','#f8d6ff',1.3);c.restore();
   }
 }
 if(g){
   for(let i=0;i<12;i++){
     const a=i*tau/12+time*.6;
     const q=H.pos(p,a,h*.51);
     star(c,q.x,q.y-h*.16,h*(.075+.017*Math.min(4,g)),gold);
   }
 }
 if(p.crouch){
   c.save();c.translate(x,y);c.rotate(Math.sin(time*23)*p.crouch*.055);
   c.scale(1+.16*p.crouch,1-.24*p.crouch);c.translate(-x,-y);
   cat(c,art,p,skin,h,time);c.restore();
 }else cat(c,art,p,skin,h,time);
 if(e)for(const z of [-1,1]){
   c.save();c.translate(x,y-h*.16);c.scale(h*z/64,h/64);
   path(c,[[20,-5],[46,-18],[38,-7],[52,-8],[24,7],[31,-3]],colors[0],'#d4ffff',1.3);c.restore();
 }
 if(rank>=6)crown(c,x,y-h*.78,h*.26);
}
function logo(c,art,ui){
 glow(c,0,0,195,'#ffda9c66');
 oval(c,0,0,119,119,palette(c,-120,239,'#fff9d5','#ffab68'),'#fff5bd',3);
 for(const [x,y,r] of [[-70,-50,21],[72,20,30],[48,63,12],[-90,21,15]])oval(c,x,y,r,r,'#ffa76242');
 for(const z of [-1,1]){
   for(let i=0;i<3;i++)box(c,z*114-46+i*8,27+i*8,87-i*7,4,2,'#ffd5b0af');
 }
 const t=ui.t;
 evolved(c,art,{x:0,y:41+Math.sin(t*2)*3,a:0},ui.skin,138,t,[1,0,2],7,false);
 for(let i=-3;i<=3;i++)box(c,i*48-24,82,48,22,9,'#363865','#11142d',3);
 box(c,-169,92,338,19,9,'#222544','#10122c',2);
 for(const z of [-1,1])sprite(c,art,z===1?'m_gold_side':'m_grey_side',z*109,83,34,z===1);
 c.save();c.rotate(-.045);
 label(c,'猫咪无限进化',0,132,48,'#b35c43',336,navy,900);
 label(c,'猫咪无限进化',0,126,48,paper,336,navy,900);
 c.restore();
 label(c,'月  夜  猎  手',0,184,18,gold,300,navy);
}
function tile(canvas){
 canvas.width=480;canvas.height=420;
 const c=canvas.getContext('2d');
 for(let j=-1;j<10;j++)for(let i=-1;i<8;i++){
   const x=60*i+(j%2)*30,y=j*42;
   box(c,x,y,60,48,9,palette(c,y,46,'#223953','#38536b'),navy,2);
   path(c,[[x+8,y+38],[x+51,y+38]],null,'#7f9eac4a',2);
 }
 for(let j=0;j<2;j++)box(c,0,j*210,480,9,1,'#213249','#435b71',1);
 for(let j=0;j<31;j++){
   const x=j*287%480,y=j*j*89%420;
   oval(c,x,y,3,1.8,j%2?'#b6ffda61':'#ffcbaa88');
 }
 return canvas;
}
function prey(c,art,m,t){
 const king=m.kind==='king',tough=m.kind==='armor',rare=m.kind==='gold',x=m.x,y=m.y;
 const h=king?79:tough?44:34;
 const color=rare?'#ffdc54':king?'#ff7177':tough?'#ff9376':'#d0f5ff';
 if(king||rare)glow(c,x,y,h*1.4,rare?'#ffb03879':'#ff52687f');
 oval(c,x,y+h*.25,h*.57,h*.18,'#07102980');
 if(m.flash>0)c.globalAlpha=.62;
 const bob=3*Math.abs(Math.sin(t*10+m.id));
 sprite(c,art,'m_'+(tough||king?'brown':rare?'gold':'grey')+(king?'_front':'_side'),x,y+h*.34-bob,h,Math.cos(m.a)<0);
 c.globalAlpha=1;
 if(king){
   crown(c,x,y-h*.78-bob,25);
   if(m.state==='stunned')for(let j=0;j<3;j++)star(c,x+Math.cos(t*7+j*2.1)*48,y-59,10,gold);
 }else if(rare)star(c,x,y-34-bob,8,'#fff693','#eb8b37');
 else if(tough){
   icon(c,'shield',x,y-26,11,'#ff876b');
   label(c,m.hp,x,y-26,12,navy);
 }
 if(king||tough)oval(c,x,y+4,h*.69,h*.48,null,color,1.6);
}
function trail(c,w,f){
 const {x,y,color,to}=f,t=f.left/f.life,u=1-t;
 c.globalAlpha=Math.min(1,t*2);
 if(f.type==='trail')oval(c,x,y,18*t,15*t,color+'77');
 if(f.type==='bolt'){
   const pts=[[x,y],[(x+to.x)*.5+12,(y+to.y)*.5-10],[(x+to.x)*.5-6,(y+to.y)*.5+7],[to.x,to.y]];
   path(c,pts,null,color,9*t);path(c,pts,null,'#fff',3*t);
 }
 if(f.type==='ring')oval(c,x,y,f.r*(1-t*t),f.r*(1-t*t),'#ffb23422',color,6*t);
 if(f.type==='burst')for(let j=0;j<6;j++){
   const q=H.pos(f,j*tau/6,8+u*45);
   star(c,q.x,q.y,t*10,color);
 }
 if(f.type==='ghost'){
   path(c,[[x,y],[to.x,to.y]],null,'#df9eff52',17*t);
   icon(c,'paw',x*t+to.x*u,y*t+to.y*u,22,color);
 }
 if(f.type==='text'&&!f.big&&H.dist(f,w.cat)<H.size(w)*.72)c.globalAlpha*=.15;
 if(f.type==='text')label(c,f.text,x,y-(f.big?H.size(w)+39:38)-u*47,f.big?27:20,color,200,navy);
 c.globalAlpha=1;
}
function arena(c,art,ui,W,V){
 const w=ui.w,p=w.cat,t=w.time,k=Math.min(W/536,V/510,1.25);
 const ox=W/2,oy=V*.53;
 ui.camera={k,ox,oy};
 c.fillStyle=navy;c.fillRect(0,0,W,V);
 c.save();c.translate(ox+Math.sin(t*111)*w.shake,oy+Math.cos(t*132)*w.shake*.6);c.scale(k,k);
 for(let x=-p.x%480-480*(1+Math.ceil(W/(k*960)));x<W/2/k;x+=480)
 for(let y=-p.y%420-420*(1+Math.ceil(V/(k*840)));y<V/2/k;y+=420)c.drawImage(art.tile,x,y);
 c.fillStyle=['#0e1b364a','#9d45694c','#37166566'][w.zone];c.fillRect(-W/k,-V/k,W/k*2,V/k*2);
 glow(c,0,0,325,w.fever?'#ffaf4c55':'#8bffee22');
 c.translate(-p.x,-p.y);
 const b=w.boss;
 if(b&&['warn','rush'].includes(b.state)){
   const route=[[b.x,b.y],[b.target.x,b.target.y]];
   path(c,route,null,'#ff465989',74);
   c.setLineDash([12,9]);path(c,route,null,'#ffd8ae',4);c.setLineDash([]);
 }
 let dest;
 if(w.holding&&ui.target){
   dest=H.aim(w,ui.target);
   path(c,[[p.x,p.y],[dest.x,dest.y]],null,w.charge===1?'#ffd57377':'#57efe95a',2*H.radius(w));
   c.setLineDash([6,10]);path(c,[[p.x,p.y],[dest.x,dest.y]],null,paper,3);c.setLineDash([]);
   oval(c,dest.x,dest.y,H.radius(w)+8,H.radius(w)+8,null,w.charge===1?gold:ice,3);
 }
 for(const m of w.prey)if(m.hp>0)prey(c,art,m,t);
 for(const f of w.fx)if(f.type!=='text')trail(c,w,f);
 if(w.ward||w.shield>0)oval(c,p.x,p.y,H.size(w)*.77,H.size(w)*.77,'#70ffff22',ice,2);
 const lift=w.leap?Math.sin(w.leap.elapsed/w.leap.duration*Math.PI)*25:0;
 const h=H.size(w);
 evolved(c,art,{...p,crouch:w.charge,dash:!!w.leap,y:p.y-lift+(w.holding?6:0)},w.skin,h*(1-w.charge*.12),t,w.levels,w.level,w.fever>0);
 if(w.holding){
   c.beginPath();c.arc(p.x,p.y,h*.78,-Math.PI/2,tau*w.charge-Math.PI/2);fill(c,null,w.charge===1?gold:ice,5);
   if(w.charge===1)label(c,'满蓄',p.x,p.y+h*.92,18,gold,90,navy);
 }
 for(const f of w.fx)if(f.type==='text')trail(c,w,f);
 c.restore();
 const vig=c.createRadialGradient(ox,oy,0,ox,oy,Math.hypot(W,V)*.56);
 vig.addColorStop(.45,'#100c2600');vig.addColorStop(1,w.hunger<7?'#c1345088':'#090d2ecc');
 c.fillStyle=vig;c.fillRect(0,0,W,V);
 if(b){
   const dx=(b.x-p.x)*k,dy=(b.y-p.y)*k;
   const limit=Math.min((W*.5-24)/(Math.abs(dx)||1),(V*.36-25)/(Math.abs(dy)||1));
   if(limit<1){
     const x=ox+dx*limit,y=oy+dy*limit;
     oval(c,x,y,18,18,'#a73e55',gold,2);crown(c,x,y+2,11);
   }
 }
}
function draw(c,art,ui,W,V){
 c.save();c.lineJoin=c.lineCap='round';
 const w=ui.w,t=ui.t,stats=ui.stats;
 const buttons=[];
 let x=0,y=0,s=1;
 function frame(cx,cy,k){
   c.restore();c.save();c.lineJoin=c.lineCap='round';
   x=cx;y=cy;s=k;c.translate(x,y);c.scale(k,k);
 }
 function hit(id,desc,l,top,width,height){
   buttons.push({id,desc,x:x+l*s,y:y+top*s,w:width*s,h:height*s});
 }
 function button(id,txt,xx,yy,width,h,accent){
   const l=xx-width/2;
   box(c,l,yy-h/2+4,width,h,16,accent?'#d47441':'#080e24');
   box(c,l,yy-h/2,width,h,16,accent?palette(c,yy-h/2,h,'#ffe992',gold):'#283551',accent?'#fff0be':'#536286',1.7);
   label(c,txt,xx,yy,accent?22:16,accent?navy:paper,width-14);
   hit(id,txt,l,yy-h/2,width,h+4);
 }
 function panel(h){
   frame(W/2,V/2,Math.min((W-20)/364,(V-28)/h,1.2));
   box(c,-182,-h/2,364,h,29,'#131c36fa','#747daf',2);
 }
 function badge(id,name,xx,yy,type){
   oval(c,xx,yy,19,19,dark,'#7283ac',1.5);icon(c,type,xx,yy,10,paper);
   hit(id,name,xx-22,yy-22,44,44);
 }
 const menu=ui.scene==='menu'||ui.scene==='book';
 if(menu){
   skyline(c,W,V,t);
   const wide=W>V*1.17&&W>590;
   const k=wide?Math.min((W*.49-24)/360,(V-40)/354,1.48):Math.min((W-24)/358,(V-48)/697,1.22);
   const mid=W/2;
   frame(wide?mid-197*k:mid,wide?V/2-23*k:V/2-192*k,k);
   logo(c,art,ui);
   frame(wide?mid+189*k:mid,wide?V/2:V/2+167*k,k);
   box(c,-175,-154,350,329,25,'#111931f7','#58608d',2);
   label(c,'选择猎手',0,-129,16,paper);
   for(let i=0;i<6;i++){
     const [id,name]=H.skins[i],cx=-130+52*i,active=id===ui.skin,open=ui.open[i];
     box(c,cx-23,-105,46,63,12,active?'#604332':'#283352',active?gold:'#455475',active?2:1);
     c.globalAlpha=open?1:.4;sprite(c,art,id+'_front',cx,-65,35);c.globalAlpha=1;
     label(c,open?name:'未解锁',cx,-53,12,active?gold:dim,43);
     hit('skin'+i,name,cx-24,-107,48,68);
   }
   const skin=H.skins[ui.selected];
   label(c,ui.open[ui.selected]?skin[1]+' · '+skin[2]:skin[1]+'  ·  '+skin[3]+' 解锁',0,-19,15,ice,315);
   label(c,'点按飞扑   ·   按住蓄力   ·   一扑多抓',0,14,16,paper,312);
   button('start','开始狩猎',0,65,306,58,true);
   button('book','进化图鉴  '+stats.fusions.length+'/3',-78,128,148,42);
   button('daily','每日同图',79,128,148,42);
   frame(0,0,1);
   badge('sound','开关声音',W-34,33,ui.sound?'sound':'mute');
   box(c,14,15,133,35,18,dark,'#536286',1);
   label(c,'最高分  '+stats.best,80,32,15,gold,118);
   if(ui.scene==='book'){
     buttons.length=0;
     c.fillStyle='#070921bb';c.fillRect(0,0,W,V);
     panel(531);label(c,'进化图鉴',0,-225,25,paper);
     label(c,'同一条路线连续升级，第三阶变身',0,-188,15,dim);
     for(let i=0;i<3;i++){
       const yy=-148+i*42;
       icon(c,['bolt','paw','wing'][i],-139,yy,12,colors[i]);
       label(c,H.trees[i].slice(0,3).map(a=>a[0]).join('   ·   '),10,yy,17,colors[i]);
     }
     label(c,'两条路线各升到二阶，自动融合',0,-15,16,paper);
     for(const [j,[a,b,name,desc]] of H.mixes.entries()){
       const yy=28+j*48,yes=stats.fusions.includes(name);
       label(c,(yes?'已点亮  ':'')+name+'   /   '+H.trees[a][0][0]+' + '+H.trees[b][0][0],0,yy,16,yes?gold:dim);
       label(c,desc,0,yy+21,14,dim);
     }
     label(c,'最佳连猎 '+stats.chain+'    单局最高 '+stats.level+' 阶    讨伐 '+stats.kings+' 王',0,181,14,ice,314);
     button('menu','返回',0,222,302,44);
   }
 }else{
   arena(c,art,ui,W,V);
   const k=Math.min(W/386,V/418,1.17),ww=W/k;
   frame(0,0,k);
   box(c,12,12,ww-75,66,18,dark,'#526687',1.5);
   label(c,'Lv.'+w.level+'  '+H.stage(w),26,32,16,paper,120,null,800,'left');
   label(c,w.xp+' / '+H.need(w),ww-82,32,15,ice,100,null,800,'right');
   const len=ww-110;
   box(c,27,51,len,11,6,'#3d4a6b');
   if(w.xp)box(c,27,51,len*Math.min(1,w.xp/H.need(w)),11,6,ice);
   badge('pause','暂停',ww-33,38,'pause');
   box(c,13,87,131,33,15,dark);
   label(c,'饱食  '+Math.ceil(w.hunger)+' 秒',78,103,16,w.hunger<7?'#ff9084':gold);
   box(c,ww-138,87,124,33,15,dark);
   label(c,w.score+' 分',ww-76,103,16,paper,108);
   if(w.boss){
     box(c,ww/2-119,130,238,23,11,navy,paper,1.4);
     if(w.boss.hp)box(c,ww/2-118,131,236*w.boss.hp/w.boss.max,21,10,'#df5261');
     label(c,(w.boss.state==='stunned'?'眩晕 · 伤害翻倍':'第 '+(w.kings+1)+' 代鼠王')+'  '+w.boss.hp+' / '+w.boss.max,ww/2,141,14,paper,228,navy);
   }
   if(w.chain>1)label(c,w.chain+' 连猎',ww/2,103,19,gold,96,navy);
   const hh=V/k;
   const tip=w.notice>0?w.message:w.boss?'红线出现时蓄满，扑向鼠王':w.kills===0?'点老鼠飞扑，按住瞄准再松手':w.level===0?'扑金鼠多加经验，捕猎能补饱食':w.level<3?'抓满 10 连进狂热，扑空会断连':H.biomes[w.zone][1];
   box(c,ww/2-169,hh-88,338,70,19,dark,'#4d607f',1.3);
   label(c,tip,ww/2,hh-66,15,paper,316);
   const status=w.cool>0?'收爪中':w.fever>0?'狂热 '+w.fever.toFixed(1)+'s':w.charge>=1?'满蓄破甲':'狂热 '+w.streak+'/10';
   label(c,status,ww/2-103,hh-37,14,gold,105);
   for(let i=0;i<3;i++){
     const xx=ww/2-19+i*41;
     icon(c,['bolt','paw','wing'][i],xx,hh-37,8,colors[i]);
     label(c,w.levels[i],xx+15,hh-37,13,colors[i],19);
   }
   label(c,H.biomes[w.zone][0],ww/2+124,hh-37,13,dim);
   if(w.phase!=='play'||ui.scene==='pause'){
     buttons.length=0;frame(0,0,1);c.fillStyle='#07091fb0';c.fillRect(0,0,W,V);
     if(ui.scene==='pause'){
       panel(370);label(c,'暂停狩猎',0,-145,25,paper);
       label(c,'点按扑击  ·  按住蓄力  ·  松手出击',0,-100,16,ice);
       label(c,'捕猎补充饱食，连续抓到 10 只进入狂热',0,-64,15,dim,317);
       label(c,'蓄满破甲，红线出现时扑向鼠王能打断它',0,-33,15,dim,318);
       button('resume','继续狩猎',0,28,308,55,true);
       button('sound',ui.sound?'关闭声音':'打开声音',-80,105,144,45);
       button('menu','放弃本局',80,105,144,45);
     }else if(w.phase==='draft'){
       panel(476);label(c,'选择进化',0,-199,25,paper);
       label(c,'第 '+(w.level+1)+' 阶   ·   两系各升到 2 阶可融合',0,-161,15,dim);
       for(const q of w.options){
         const yy=-133+q.i*111,col=colors[q.i];
         box(c,-161,yy,322,99,15,'#222f4c',col,1.7);
         icon(c,['bolt','paw','wing'][q.i],-135,yy+23,11,col);
         label(c,q.name+'  Lv.'+q.rank,-113,yy+23,18,col,160,null,800,'left');
         label(c,H.gifts[q.gift],145,yy+23,13,gold,110,null,700,'right');
         label(c,q.desc,-144,yy+51,15,paper,290,null,700,'left');
         const info=q.unlocked.length>1?'同时融合 · '+q.unlocked.map(f=>f[2]).join(' + '):q.mix?'融合 · '+q.mix[2]+'  '+q.mix[3]:q.rank<3?'下一阶 · '+H.trees[q.i][q.rank][0]:'继续进化可永久强化本局招式';
         label(c,info,-144,yy+76,13,q.mix?gold:dim,292,null,600,'left');
         hit('pick'+q.i,q.name+' '+q.desc,-161,yy,322,99);
       }
       label(c,'点击选择，或按 1 / 2 / 3',0,208,14,dim);
     }else{
       panel(423);
       label(c,'肚子饿啦，收爪！',0,-167,24,paper);
       label(c,w.score+' 分',0,-112,33,gold);
       label(c,'进化 '+w.level+' 阶    ·    最长 '+w.record+' 连    ·    击败 '+w.kings+' 王',0,-63,16,ice,310);
       label(c,'捕猎 '+w.kills+' 只    ·    生存 '+Math.floor(w.time)+' 秒',0,-26,16,dim);
       label(c,ui.unlock||('本机最高分 '+stats.best),0,17,16,gold,318);
       button('again',ui.daily?'再战每日同图':'再猎一局',0,80,305,55,true);
       button('menu','更换猎手',0,155,305,43);
     }
   }
 }
 c.restore();return buttons;
}
root.Night={draw,tile};
})(globalThis);
