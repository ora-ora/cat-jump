(function(root){
'use strict';
const R=root.Rink,P=root.GardenPaint;
const {tau,box,oval,label,fill,palette,star,path,icon,heart,sprite,cat}=P;
const ink='#19345c',blue='#275e98',pink='#e64465',gold='#ffcf4d',ice='#8bffff',white='#fffefd';
function flake(c,x,y,r,color){
 c.save();c.translate(x,y);c.scale(r/12,r/12);
 for(let j=0;j<6;j++){
   c.rotate(tau/6);path(c,[[0,0],[0,12]],null,color,2);
   path(c,[[-3,8],[0,5],[3,8]],null,color,1.6);
 }
 c.restore();
}
function blade(c,x,y,r,a,hot=false){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r/18,r/18);
 for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);
   c.beginPath();c.moveTo(-6,1);c.quadraticCurveTo(-11,-11,6,-19);
   c.quadraticCurveTo(1,-10,8,-4);c.lineTo(0,4);c.closePath();
   fill(c,hot?'#ff8932':'#ec4871',ink,1.8);
   path(c,[[-5,-5],[-4,-10],[2,-15]],null,'#fff6fa',2);
 }
 oval(c,0,0,6,6,gold,ink,1.5);oval(c,0,0,2.5,2.5,ink);c.restore();
}
function ball(c,x,y,r,t,full,direction){
 c.save();c.translate(x,y);
 oval(c,0,r*.74,r*.96,r*.35,'#36548637');
 if(full){
   oval(c,0,0,r+5,r+5,'#ffec7560','#fff29b',3);
   for(let i=0;i<5;i++){
     const a=t+i*tau/5;star(c,Math.cos(a)*(r+6),Math.sin(a)*(r+6),5,'#fff');
   }
 }
 const g=c.createRadialGradient(-r*.35,-r*.48,1,0,0,r);
 g.addColorStop(0,'#fff');g.addColorStop(.66,'#e4fbff');g.addColorStop(1,'#70caff');
 oval(c,0,0,r,r,g,'#346daa',2.5);
 if(direction!==undefined){
   // Orthographic projection of two snowflakes on opposite sides of the sphere.
   c.rotate(direction);
   const depth=Math.cos(t);
   c.save();c.translate(r*.77*Math.sin(t)*Math.sign(depth),0);
   c.scale(Math.max(.02,Math.abs(depth)),1);
   flake(c,0,0,r*.47,'#6bc0ea');c.restore();
   for(let j=0;j<12;j++){
     const a=t+j*2.4,z=Math.cos(a),y=.81*Math.sin(j*1.7);
     if(z>0)oval(c,r*Math.sqrt(.92-y*y)*Math.sin(a),r*y,r*.058*z,r*.054,'#699dcc66');
   }
   c.restore();return;
 }
 c.rotate(t);flake(c,0,0,r*.57,'#6bc0ea');
 for(let j=0;j<7;j++)oval(c,r*.78*Math.cos(j*2.7),r*.74*Math.sin(j*2.7),r*.075,r*.06,'#ffffffde');
 c.restore();
}
function pine(c,x,y,h){
 c.save();c.translate(x,y);c.scale(h/100,h/100);
 box(c,-5,-24,10,24,3,'#804855');
 for(let i=0;i<3;i++){
   const r=33-i*6,z=-12-21*i;
   path(c,[[-r,z],[0,z-45],[r,z]],'#35778a','#286584',1.5);
   path(c,[[-r,z-9],[0,z-49],[r,z-9],[r*.5,z-12],[3,z-6],[-14,z-12]],'#fffafd','#b5d8ed',1.5);
 }
 c.restore();
}
function backdrop(canvas){
 const D=1600;
 canvas.width=canvas.height=D;
 const c=canvas.getContext('2d');c.translate(D/2,D/2);c.lineJoin=c.lineCap='round';
 c.fillStyle='#d1ecfc';c.fillRect(-800,-800,D,D);
 for(let y=-780;y<810;y+=67)for(let x=-780;x<817;x+=79){
   const n=Math.cos(x*4+y*3);
   if(Math.hypot(x,y)>540)pine(c,x+22*n,y,85+24*n);
 }
 const r=R.R;
 oval(c,0,0,r+27,r+27,'#78a9cf','#376694',3);
 for(let j=0;j<64;j++){
   c.beginPath();c.arc(0,0,r+17,tau*j/64,tau*(j+.95)/64);
   fill(c,null,j%4<2?'#ff7873':'#fff8ea',13);
 }
 oval(c,0,0,r+6,r+6,'#f2fcff','#558aba',3);
 oval(c,0,0,r,r,palette(c,-r,r*2,'#91ceec','#bbe8f8'),'#638ecc',2);
 c.save();c.clip();
 for(let i=0;i<89;i++){
   const x=Math.sin(i*3.2)*r,y=Math.cos(i*7.1)*r;
   path(c,[[x,y],[x+105+i%4*22,y-59-i%4*12]],null,'#ffffff23',i%7+1);
 }
 for(let i=0;i<370;i++){
   const x=i*1537%897-r,y=i*i*173%891-r;
   oval(c,x,y,1+i%4,1.4,'#ffffff84');
 }
 for(const s of [-1,1]){
   path(c,[[-450,176*s],[450,176*s]],null,'#427fca38',7);
   for(const f of [-1,1]){
     oval(c,170*s,260*f,66,66,null,'#be5a8244',4);
     flake(c,170*s,260*f,25,'#ffffff6b');
   }
 }
 path(c,[[-450,0],[450,0]],null,'#e9728c55',6);
 oval(c,0,0,122,122,'#b5dff2','#4d86ba6b',5);
 oval(c,0,0,108,108,null,'#fff9',3);
 icon(c,'paw',0,0,65,'#fff6');
 c.restore();return canvas;
}
function drawMouse(c,art,w,m){
 const king=m.kind==='king',armor=m.kind==='armor',golden=m.kind==='gold';
 const h=king?84:armor?47:36;
 const fade=m.hp<=0?Math.min(1,m.left/.12):1;
 const air=m.z;
 const fast=m.vx*m.vx+m.vy*m.vy>190*190;
 const run=m.state==='walk'&&m.hp>0&&m.freeze<=0&&m.stagger<=0;
 const cy=m.y-air-(king?10:3)-(run?Math.abs(Math.sin(w.time*14+m.id))*2.5:0);
 c.save();
 c.globalAlpha=fade;
 const shadow=h*.5/(1+air*.016);
 oval(c,m.x,m.y+h*.35,shadow,shadow*.34,'#18396946');
 if(fast){
   const dx=m.x-m.x0,dy=m.y-m.y0;
   for(const side of [-1,1]){
     const x=m.x-side*dy*.84,y=cy+side*dx*.84;
     path(c,[[x-dx*5,y-dy*5],[x,y]],null,'#ffffffc2',2.7);
   }
 }
 c.translate(m.x,cy);
 if(m.squash>.02){
   const v=m.squash*.22;
   c.rotate(m.axis);c.scale(1-v,1+v*.8);c.rotate(-m.axis);
 }
 c.rotate(m.tilt);
 if(m.flash>.04)c.globalAlpha*=.69;
 sprite(c,art,king?'m_brown_front':'m_'+(armor?'brown':golden?'gold':'grey')+'_side',
   0,h*.5,h,Math.cos(m.a)<0);
 c.globalAlpha=fade;
 if(king){
   path(c,[[-21,-35],[-27,-58],[-9,-47],[0,-65],[9,-47],[27,-58],[21,-35]],gold,ink,3);
   star(c,0,-44,6,pink);
   if(m.state==='stun')for(let i=0;i<3;i++)star(c,Math.cos(w.time*6+i*2.1)*51,-31+Math.sin(w.time*6+i*2.1)*14,10,gold,ink,5);
 }else if(armor){
   icon(c,'shield',0,-19,11,ink);icon(c,'shield',0,-19,8,'#9aaffb');
 }else if(golden)star(c,0,-22,7,gold,ink);
 if(m.freeze>0){
   c.scale(h/40,h/40);
   path(c,[[-24,-11],[-10,-22],[14,-22],[24,-8],[22,13],[9,22],[-15,20],[-24,9]],'#5edfff77','#2366aa',2);
   path(c,[[-22,-10],[-10,-20],[13,-20],[21,-8],[19,12]],null,'#efffff',3);
   path(c,[[-23,6],[-2,-20],[9,-20],[-17,14]],'#ffffff5e');
   path(c,[[-20,12],[8,13],[19,5],[19,12],[9,20],[-14,18]],'#157ac990');
   flake(c,13,9,9,white);
 }
 c.restore();
}
function strike(c,f,u){
 const age=1-u,blade=f.kind==='blade';
 const size=.62+f.power*.73;
 c.save();c.translate(f.x,f.y);c.rotate(f.a);c.scale(size,size);
 if(blade){
   c.beginPath();c.moveTo(-24,17);c.quadraticCurveTo(-1,-23,39,-12);
   c.quadraticCurveTo(-1,-12,-24,17);fill(c,'#fff4be','#e77b23',1.5);
 }
 for(let i=-2;i<=2;i++){
   const a=i*.59,d=(i%2===0?42:57)*age;
   const x=Math.cos(a),y=Math.sin(a),r=3.3*u;
   const p=20*u;
   path(c,[[x*d-y*r,y*d+x*r],[x*(d+p),y*(d+p)],[x*d+y*r,y*d-x*r]],
     '#fffefa',blade?'#e47922':'#45b7dc',1.4);
 }
 if(u>.35){
   star(c,0,0,22*u,white,blade?'#f28f23':'#34aee8',4);
 }
 c.restore();
}
function shards(c,f,u){
 for(let j=0;j<7;j++){
   const a=j*tau/7+f.a;
   const q=R.point(f,a,(1-u)*(44+j%3*9));
   const h=32*u*(1-u)*3;
   c.save();c.translate(q.x,q.y-h);c.rotate(a+u*4);
   path(c,[[-6*u,-4*u],[3*u,-8*u],[9*u,6*u],[-5*u,4*u]],'#cbf7ff','#408dc7',1.6);
   path(c,[[-5*u,-3*u],[2*u,-7*u],[7*u,4*u]],null,white,2);
   c.restore();
 }
}
function arena(c,art,ui,W,V){
 const w=ui.w,p=w.p,t=w.time;
 const k=Math.min(W/546,V/540,1.22);
 const cx=Math.max(0,Math.min(1,(760-W/k*.5)/420))*p.x;
 const cy=Math.max(0,Math.min(1,(760-V/k*.56)/420))*p.y;
 const ox=W/2-cx*k,oy=V*.51-cy*k;
 ui.camera={ox,oy,k};
 c.fillStyle='#c7ecff';c.fillRect(0,0,W,V);
 const kick=-w.shake*Math.cos((t-w.kickTime)*54);
 c.save();c.translate(ox+kick*Math.cos(w.kickDir),oy+kick*Math.sin(w.kickDir));c.scale(k,k);
 c.drawImage(art.rink,-800,-800);
 c.save();c.lineCap='round';
 for(const h of w.tracks){
   c.globalAlpha=.18*(1-(t-h.time)/.55);
   path(c,[[h.x,h.y],[h.tx,h.ty]],null,h.width===13?'#518ebe':'#ffffff',h.width);
 }
 c.restore();
 for(const m of w.mobs){
   if(m.state!=='aim')continue;
   const q=R.point(m,m.a,m===w.boss?570:182);
   path(c,[[m.x,m.y],[q.x,q.y]],null,'#f03d616d',m===w.boss?69:35);
   c.setLineDash([10,9]);path(c,[[m.x,m.y],[q.x,q.y]],null,'#fffbdb',4);c.setLineDash([]);
 }
 for(const m of w.mobs)drawMouse(c,art,w,m);
 const heavy=w.charge===1;
 c.save();c.lineCap='round';
 for(const trail of w.trails){
   const heat=w.sweep>0;
   if(trail.length<2)continue;
   c.beginPath();
   for(const q of trail)c.lineTo(q.x,q.y);
   fill(c,null,heat?'#ff9f4477':'#2471ba55',10);
   fill(c,null,heat?'#fff2ac':'#ffffffde',4);
 }
 c.restore();
 if(!w.cool){
   const {q,a,range,edge,reflected}=R.guide(w);
   const bank=range<R.reach(w)+55;
   const arrow=bank?reflected:a;
   const tip=R.point(bank?edge:q,arrow,R.reach(w)+45);
   const line=[[q.x,q.y]];
   if(bank)line.push([edge.x,edge.y]);
   line.push([tip.x,tip.y]);
   path(c,line,null,'#235190a0',8);
   path(c,line,null,heavy?gold:white,4);
   if(heavy){
     for(let d=R.reach(w)+68;d<=195;d+=19){
       const pos=d<range?R.point(q,a,d):R.point(edge,reflected,d-range);
       oval(c,pos.x,pos.y,3.3,3.3,gold,ink,1.3);
     }
   }
   c.save();c.translate(tip.x,tip.y);c.rotate(arrow);path(c,[[-8,-10],[5,0],[-8,10]],null,ink,6);
   path(c,[[-8,-10],[5,0],[-8,10]],null,heavy?gold:white,3);c.restore();
   ball(c,q.x,q.y,R.reach(w),w.roll,heavy,w.heading??p.a);
 }
 for(const b of w.balls){
   c.beginPath();
   for(const q of b.trail)c.lineTo(q.x,q.y);
   fill(c,null,'#fff9',b.r*.79);
   ball(c,b.x,b.y,b.r,b.spin,b.full,b.a);
   for(const f of R.riders(w,b))blade(c,f.x,f.y,13,b.spin,true);
 }
 for(const f of w.shots)flake(c,f.x,f.y,9,blue);
 if(p.inv)oval(c,p.x,p.y-7,41,42,'#faffff44',white,3);
 c.save();c.translate(p.x,p.y+7);c.rotate(p.vx*.00045);
 c.translate(-p.x,-p.y);cat(c,art,p,w.skin,64,t);c.restore();
 for(const m of w.tumbles)drawMouse(c,art,w,m);
 for(const b of R.blades(w)){
   blade(c,b.x,b.y,b.inner?13:18,(b.inner?-1:1)*t*11,w.sweep>0);
 }
 for(const f of w.fx){
   const u=f.left/f.life; c.globalAlpha=Math.min(1,u*2);
   if(f.type==='spray'){
     const age=f.life-f.left;
     for(let j=0;j<9;j++){
       const v=f.power*(.52+.45*Math.sin(j*2.4));
       const q=R.point(f,f.a+(j-4)*.31,v*age);
       const height=age*(f.life-age)*(310+48*j);
       oval(c,q.x,q.y,3*u,1.6*u,'#477aab66');
       oval(c,q.x,q.y-height,2.2+1.6*u,2+u,f.color,'#84ceee',.7);
     }
   }
   if(f.type==='ring')oval(c,f.x,f.y,f.r*(1-u*u),f.r*(1-u*u),'#fff3',f.color,6*u);
   if(f.type==='arc')path(c,[[f.x,f.y],[(f.x+f.tx)*.5+15,(f.y+f.ty)*.5-12],[f.tx,f.ty]],null,blue,5);
   if(f.type==='strike')strike(c,f,u);
   if(f.type==='crystal')shards(c,f,u);
   if(f.type==='dust')oval(c,f.x,f.y+6,27*(1-u),10*(1-u),null,white,3*u);
   if(f.type==='word')label(c,f.text,f.x,f.y-62-32*(1-u),22,gold,184,ink);
   if(f.type==='burst')for(let j=0;j<6;j++){
     const q=R.point(f,j*tau/6,12+32*(1-u));star(c,q.x,q.y,8*u,f.color);
   }
 }
 c.globalAlpha=1;c.restore();
 if(w.flash>0){c.strokeStyle='rgba(255,70,80,'+w.flash*2+')';c.lineWidth=25;c.strokeRect(0,0,W,V)}
 if(w.boss){
   const dx=w.boss.x*k+ox-W/2,dy=w.boss.y*k+oy-V/2;
   const scale=Math.min((W/2-23)/(Math.abs(dx)||1),(V/2-Math.min(V*.31,143))/(Math.abs(dy)||1));
   if(scale<1){
     const x=W/2+scale*dx,y=V/2+scale*dy;
     oval(c,x,y,18,18,pink,white,3);label(c,'王',x,y,17,white);
   }
 }
 if(ui.stick&&ui.stick.moved){
   const s=ui.stick;
   oval(c,s.x,s.y,40,40,'#18345644','#fff9',2);oval(c,s.x+s.dx*29,s.y+s.dy*29,20,20,'#fff9',white,2);
 }
}
function sky(c,W,V,t){
 c.fillStyle=palette(c,0,V,'#5297dd','#d9f7ff');c.fillRect(0,0,W,V);
 const x=W*.78,y=V*.22,r=Math.min(87,W*.15);
 oval(c,x,y,r*1.23,r*1.23,'#fff5b746');oval(c,x,y,r,r,'#ffedaf');
 for(let i=0;i<2;i++)for(let j=0;j<7;j++){
   const x=W*(j/5-.13)+i*73,y=V*(.4+i*.13)+Math.cos(j*7)*64,r=Math.max(137,W/5);
   path(c,[[x-r,y+r],[x,y-r*.54],[x+r,y+r]],i?'#75aed8':'#a7d6ef');
   path(c,[[x-r*.45,y+r*.15],[x,y-r*.54],[x+r*.53,y+r*.28],[x+r*.14,y],[x,y+r*.08],[x-r*.1,y-.06*r]],'#f3fdff');
 }
 oval(c,W/2,V*1.13,W*1.12,V*.58,'#ecfaff');
 for(let j=0;j<=12;j++){
   const h=98+Math.cos(j*3)*55;
   pine(c,W*j/12,V*.61+Math.sin(j)*33,h);
 }
 for(let j=0;j<76;j++){
   const x=(j*.618%1)*W,y=(V*(j*37%71)/71+t*(10+j%18))%(V+32)-14;
   if(j%6)oval(c,x,y,2,2,'#fff9');else flake(c,x,y,8,'#fff9');
 }
}
function title(c,art,ui){
 const t=ui.t;
 box(c,-87,-142,174,32,16,ink,white,2);label(c,'猫  咪  旋  风',0,-126,17,white);
 for(const s of [-1,1])icon(c,'paw',s*68,-126,8,gold);
 for(let i=0;i<5;i++){
   c.save();c.translate(60*(i-2),-68+2*(i-2)**2);c.rotate(.065*(i-2));
   const ch='雪球大乱斗'[i];
   label(c,ch,0,4,59,blue,64,white,900);
   label(c,ch,0,1,57,blue,64,ink,900);
   label(c,ch,0,-3,57,i<2?white:gold,64,ink,900);c.restore();
 }
 oval(c,0,119,153,32,'#6ca9d688');
 oval(c,0,112,157,30,'#eafcff',white,4);
 oval(c,0,91,149,36,null,'#fff',4);
 for(let i=0;i<5;i++){
   const a=t*1.5+i*tau/5;
   if(Math.sin(a)<0)blade(c,149*Math.cos(a),91+36*Math.sin(a),19,t*4);
 }
 sprite(c,art,ui.skin+'_front',-20,117+Math.sin(t*3)*2,141);
 ball(c,66,81,46,t*.8,true);
 for(let i=0;i<5;i++){
   const a=t*1.5+i*tau/5;
   if(Math.sin(a)>=0)blade(c,149*Math.cos(a),91+36*Math.sin(a),19,t*4);
 }
}
function draw(c,art,ui,W,V){
 const w=ui.w,buttons=[];
 c.save();let x,y,k;
 function frame(xx,yy,scale){
   c.restore();c.save();x=xx;y=yy;k=scale;c.translate(x,y);c.scale(k,k);c.lineJoin=c.lineCap='round';
 }
 function hit(id,desc,l,t,width,h){buttons.push({id,desc,x:x+l*k,y:y+t*k,w:width*k,h:h*k});}
 function button(id,txt,cx,cy,width,h,hot=false){
   const l=cx-width/2,t=cy-h/2;
   box(c,l,t+4,width,h,16,hot?'#b75021':'#aac9e5',ink,2);
   box(c,l,t,width,h,16,palette(c,t,h,hot?'#ffe989':white,hot?'#ffad2a':'#cff0fc'),ink,2);
   label(c,txt,cx,cy,hot?22:16,hot?'#733713':ink,width-15);
   hit(id,txt,l,t,width,h+4);
 }
 function badge(id,desc,cx,cy,type){
   oval(c,cx,cy+3,20,20,blue);oval(c,cx,cy,20,20,white,ink,2);
   icon(c,type,cx,cy,11,ink);hit(id,desc,cx-23,cy-23,46,46);
 }
 function panel(h){
   frame(W/2,V/2,Math.min((W-22)/356,(V-30)/h,1.22));
   box(c,-178,-h/2+6,356,h,26,blue,ink,3);
   box(c,-178,-h/2,356,h,26,'#f2fcff',ink,3);
 }
 frame(0,0,1);
 if(ui.scene==='menu'||ui.scene==='help'||ui.scene==='other'){
   sky(c,W,V,ui.t);
   const wide=W>V*1.18&&W>=575;
   const s=wide?Math.min((V-46)/360,(W-48)/766,1.4):Math.min((W-24)/354,(V-99)/682,1.14);
   frame(W/2-(wide?189*s:0),V/2-(wide?0:185*s),s);
   title(c,art,ui);
   frame(W/2+(wide?193*s:0),V/2+(wide?0:143*s),s);
   box(c,-176,-161,352,333,28,blue,ink,3);
   box(c,-176,-167,352,333,28,'#f3fcff',ink,3);
   label(c,'选择出战猫咪',0,-140,18,ink);
   for(let i=0;i<3;i++){
     const [id,name]=R.cats[i],active=ui.skin===id,cx=(i-1)*103;
     box(c,cx-46,-117,92,88,14,active?'#ffe899':'#deeffc',active?'#db782d':'#a6c8e7',active?3:1.5);
     sprite(c,art,id+'_front',cx,-56,56);label(c,name,cx,-43,14,ink);
     if(active)star(c,cx+31,-103,8,'#ff8b39',white,5);
     hit('skin'+i,name,cx-46,-117,92,88);
   }
   label(c,R.cats.find(q=>q[0]===ui.skin)[2],0,-7,15,blue,305);
   label(c,'拖动推雪球   ·   松手发射   ·   满球回旋',0,28,16,ink,308);
   button('start','开局迎战雪王',0,80,306,56,true);
   button('help','玩法与融合',-78,136,148,37);
   button('other',ui.offline?'无尽挑战':'其他玩法',78,136,148,37);
   frame(0,0,1);
   badge('sound','开关声音',W-32,32,ui.sound?'sound':'mute');
   box(c,12,15,124,32,16,ink);label(c,'最高 '+ui.best+' 分',74,31,14,white,108);
 }else{
   arena(c,art,ui,W,V);
   const s=Math.min(W/382,V/470,1.12),ww=W/s,hh=V/s;
   frame(0,0,s);
   box(c,10,10,ww-69,63,17,'#153860ed',white,2);
   for(let i=0;i<w.max;i++)heart(c,29+i*18,30,7,i<w.hp?'#ff657d':'#809aba',white);
   label(c,w.score+' 分',ww-76,30,16,white,103,null,800,'right');
   label(c,'Lv.'+w.level,44,54,15,gold);
   const upgraded=w.time<w.upgradeUntil;
   const bar=ww-268;
   label(c,upgraded?'↑ '+w.upgrade:(w.auto?'自动升级':'手选升级'),ww-133,54,15,upgraded?gold:ice,107);
   box(c,74,48,bar,11,6,'#48729c');
   const exp=Math.min(1,w.xp/R.need(w));
   if(exp)box(c,74,48,bar*exp,11,6,ice);
   badge('pause','暂停',ww-31,35,'pause');
   if(w.boss){
     box(c,ww/2-129,84,258,23,11,ink,white,1.5);
     box(c,ww/2-127,86,254*w.boss.hp/w.boss.max,19,10,pink);
     label(c,w.boss.state==='stun'?'雪王眩晕 · 贴近追击':'第 '+w.stage+' 代雪王  '+Math.ceil(w.boss.hp)+' / '+w.boss.max,ww/2,95,14,white,228,ink);
   }else{
     const seconds=Math.ceil(w.next-w.time);
     box(c,ww/2-100,82,200,28,14,'#224574dd');
     label(c,(w.endless?'无尽':('第 '+w.stage+' / 2 轮'))+'   ·   雪王 '+seconds+' 秒',ww/2,96,15,white);
   }
   if(w.options.length){
     const width=Math.min(119,(ww-18)/w.options.length);
     for(const [i,q] of w.options.entries()){
       const cx=ww/2+(i-(w.options.length-1)/2)*width;
       box(c,cx-width/2+2,114,width-4,46,12,'#163761ee',gold,1.6);
       label(c,(i+1)+' '+q.name+' '+(w.skills[q.id]+1),cx,128,15,gold,width-10);
       label(c,q.desc,cx,147,12,white,width-12);
       hit('pick'+i,q.name+' '+q.desc,cx-width/2+2,114,width-4,46);
     }
   }else if(w.chain>2)label(c,w.chain+' 连击',ww/2,132,21,gold,146,ink);
   const tip=w.notice>0?w.message:w.boss&&w.boss.state==='aim'?'迎着红线发射满球！':
     w.charge===1?(R.fused(w)?'暴雪轮就绪，松手出击':'松手发射！飞镖向外扫一圈'):
     w.time<8?'按住拖动推球，松手发射':'移动滚大雪球，满球能打断雪王';
   label(c,tip,ww/2,hh-106,16,white,ww-29,ink);
   const len=Math.min(ww-119,320),xx=(ww-len-80)/2;
   box(c,xx,hh-81,len,62,17,'#153860eb',white,2);
   const value=Math.floor(w.charge*100);
   label(c,w.cool?'正在搓雪':(R.fused(w)?'暴雪轮 ':'雪球 ')+value+'%',xx+61,hh-61,15,white,108);
   label(c,'镖 '+(3+Number(w.skin==='orange')+w.skills.blade)+'  ·  击败 '+w.kills,xx+len-70,hh-61,14,gold,117);
   box(c,xx+14,hh-42,len-28,12,6,'#46709c');
   if(value)box(c,xx+14,hh-42,(len-28)*value/100,12,6,value===100?gold:ice);
   const ax=xx+len+48;
   oval(c,ax,hh-49,34,34,ink);oval(c,ax,hh-52,32,32,w.cool?'#91aed2':w.charge===1?gold:white,ink,2);
   icon(c,'bolt',ax,hh-61,11,ink);label(c,'发射',ax,hh-39,14,ink);
   hit('fire','发射雪球',ax-35,hh-86,70,70);
 }
 const phase=ui.scene==='game'?w.phase:ui.scene;
 if(phase!=='menu'&&phase!=='play'){
   buttons.length=0;frame(0,0,1);c.fillStyle='#112544a8';c.fillRect(0,0,W,V);
   if(phase==='help'){
     panel(457);
     label(c,'雪球训练场',0,-190,25,ink);
     const tips=[
       ['走位就是攻击','贴着鼠群绕圈，让环绕飞镖切过它们。'],
       ['推球再松手','按住拖动控制方向，跑得越远雪球越大。'],
       ['用满球破招','看到红线，迎着雪王发射满球可撞晕它。'],
       ['融合成暴雪轮','飞镖阵和大雪球各升两次，满球带五枚镖。'],
       ['升级不停战','默认自动强化，可在暂停菜单切换手选。']
     ];
     for(let j=0;j<tips.length;j++){
       label(c,tips[j][0],0,-138+j*61,17,blue);
       label(c,tips[j][1],0,-112+j*61,14,ink,314);
     }
     button('start','开始练习',0,178,302,51,true);
   }else if(phase==='other'){
     panel(350);label(c,'更多玩法',0,-134,24,ink);
     for(const [i,txt] of ['猫咪无限进化','花园救援队','黎明守卫与追铃赛','返回雪场'].entries())
       button(['hunt','rescue','guard','menu'][i],txt,0,-73+64*i,304,46,i===0);
   }else if(phase==='pause'){
     panel(384);label(c,'暂停',0,-150,24,ink);
     label(c,'拖动走位，松手或按空格发射',0,-108,16,ink);
     button('upgrade',w.auto?'自动升级中 · 切换手选':'手选升级中 · 切换自动',0,-72,308,38);
     const build=R.cards.filter(q=>w.skills[q.id]).map(q=>q.name+w.skills[q.id]);
     label(c,build.slice(0,4).join('   ')||'暂未强化',0,-35,14,ink,310);
     label(c,build.slice(4).join('   '),0,-11,14,ink,310);
     button('resume','继续游戏',0,49,308,52,true);
     button('sound',ui.sound?'关闭声音':'打开声音',-80,125,145,45);
     button('menu','回到首页',80,125,145,45);
   }else{
     const won=phase==='won';
     panel(385);label(c,won?'雪场冠军！':'本轮结束',0,-150,27,ink);
     label(c,w.score+' 分',0,-93,32,pink);
     label(c,'击败 '+w.kills+' 只   ·   雪王 '+w.bosses+' 只   ·   '+Math.floor(w.time)+' 秒',0,-44,16,ink,310);
     label(c,'最高 '+w.best+' 连击   ·   满球发射 '+w.fullShots+' 次',0,-10,15,blue);
     label(c,won?'进入无尽模式后恢复所有体力':'留好满球，红线出现时正面反击',0,25,15,blue);
     button(won?'more':'start',won?'继续无尽挑战':'再来一局',0,78,306,51,true);
     button('menu','更换猫咪',0,145,306,41);
   }
 }
 c.restore();
 return buttons;
}
root.Snow={draw,backdrop};
})(globalThis);
