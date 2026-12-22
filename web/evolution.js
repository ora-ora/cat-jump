(function(){
'use strict';
const H=window.Hunt,A=window.CatAudio;
const get=id=>document.getElementById(id);
const canvas=get('game'),c=canvas.getContext('2d'),controls=get('controls'),art={};
const stats={best:0,level:0,kings:0,chain:0,fusions:[],skin:'orange'};
try{Object.assign(stats,JSON.parse(localStorage.getItem('hunt.v1'))||{});}catch{}
const unlocked=()=>[true,stats.chain>=10,stats.kings>0,stats.fusions.length>0,stats.level>=8,stats.fusions.length===3];
const ui={stats,skin:stats.skin,selected:Math.max(0,H.skins.findIndex(a=>a[0]===stats.skin)),open:unlocked(),
 t:0,w:null,scene:'menu',sound:A.settings.master,target:null,daily:false};
let w,W,V,last,acc=0,pointer=null,keys=new Set(),signature='',lock=0,dirty=true,queue=null;
const playing=()=>ui.scene==='game'&&w.phase==='play';
function persist(){
 try{localStorage.setItem('hunt.v1',JSON.stringify(stats));}catch{}
}
function record(){
 const old=ui.open;
 stats.best=Math.max(stats.best,w.score);stats.level=Math.max(stats.level,w.level);
 stats.chain=Math.max(stats.chain,w.record);stats.kings=Math.max(stats.kings,w.kings);
 ui.open=unlocked();
 const cats=H.skins.filter((a,i)=>ui.open[i]&&!old[i]);
 if(cats.length)ui.unlock='解锁猎手 · '+cats.map(a=>a[1]).join('、');
 persist();
}
function reset(){
 keys.clear();pointer=null;acc=0;queue=ui.target=null;
 if(w){w.holding=false;w.charge=0;}
 dirty=true;
}
function resize(){
 const rect=canvas.getBoundingClientRect();
 W=rect.width;V=rect.height;
 const k=Math.min(2,window.devicePixelRatio||1,Math.sqrt(3200000/(W*V)));
 canvas.width=Math.round(W*k);canvas.height=Math.round(V*k);
 c.setTransform(k,0,0,k,0,0);signature='';reset();
}
function act(id){
 if(performance.now()<lock&&id!=='pause')return;
 dirty=true;
 if(id!=='pause')A.unlock();
 A.sfx.click();
 if(id==='sound'){ui.sound=!ui.sound;A.set('master',ui.sound);return;}
 if(id.startsWith('skin')){
   ui.selected=Number(id.slice(4));
   if(ui.open[ui.selected]){ui.skin=stats.skin=H.skins[ui.selected][0];persist();}
   return;
 }
 if(id==='start'||id==='daily'||id==='again'){
   if(id!=='again')ui.daily=id==='daily';
   const day=Math.floor((Date.now()+28800000)/86400000);
   w=ui.w=H.create(ui.daily?Math.imul(day,36991):Math.floor(Math.random()*2**32),ui.skin);
   ui.scene='game';ui.unlock='';A.setNight(true);A.setIntensity(1);
 }else if(id==='book')ui.scene='book';
 else if(id==='menu'){
   if(ui.w)record();
   ui.scene='menu';ui.w=w=null;ui.selected=H.skins.findIndex(q=>q[0]===ui.skin);
   A.setIntensity(0);
 }else if(id==='pause'&&playing())ui.scene='pause';
 else if(id==='resume')ui.scene='game';
 else if(id.startsWith('pick')&&w?.phase==='draft'){
   const i=Number(id.slice(4)),q=w.options[i];
   for(const mix of q.unlocked)if(!stats.fusions.includes(mix[2]))stats.fusions.push(mix[2]);
   H.choose(w,i);record();lock=performance.now()+160;
   get('announce').textContent=w.message;
 }
 reset();A.setMuffle(!playing());
}
function syncButtons(buttons){
 const next=buttons.map(b=>b.id+b.desc).join('|');
 if(next===signature)return;
 signature=next;controls.textContent='';
 for(const b of buttons){
   const el=document.createElement('button');
   el.type='button';el.dataset.control=b.id;el.setAttribute('aria-label',b.desc);
   Object.assign(el.style,{left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px'});
   el.addEventListener('click',()=>{if(el.parentNode===controls)act(b.id);});
   controls.appendChild(el);
 }
}
function target(e){
 const rect=canvas.getBoundingClientRect(),{k,ox,oy}=ui.camera;
 return {x:w.cat.x+(e.clientX-rect.left-ox)/k,y:w.cat.y+(e.clientY-rect.top-oy)/k};
}
function release(){
 if(!ui.target)return;
 if(w.leap||w.cool>0)queue={...ui.target,until:w.time+.2};
 else H.launch(w,ui.target);
 ui.target=null;
}
canvas.addEventListener('pointerdown',e=>{
 if(!playing()||pointer!==null||e.button!==0||!ui.camera)return;
 e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);
 queue=null;H.begin(w);ui.target=target(e);
});
canvas.addEventListener('pointermove',e=>{
 if(e.pointerId===pointer&&playing())ui.target=target(e);
});
canvas.addEventListener('pointerup',e=>{
 if(e.pointerId!==pointer||!playing())return;
 ui.target=target(e);pointer=null;release();
});
for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{
 if(e.pointerId===pointer)reset();
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function keyboardAim(){
 const has=(a,b)=>Number(keys.has(a)||keys.has(b));
 const x=has('KeyD','ArrowRight')-has('KeyA','ArrowLeft');
 const y=has('KeyS','ArrowDown')-has('KeyW','ArrowUp');
 if(x||y)ui.target=H.pos(w.cat,Math.atan2(y,x),395);
 else ui.target=w.prey.filter(m=>m.hp>0).sort((a,b)=>H.dist(a,w.cat)-H.dist(b,w.cat))[0]||H.pos(w.cat,w.cat.a,200);
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Escape'&&!e.repeat){
   if(playing())act('pause');else if(ui.scene==='pause')act('resume');else if(ui.scene==='book')act('menu');
 }
 if(ui.scene==='game'&&w.phase==='draft'&&/^Digit[123]$/.test(e.code)&&!e.repeat)act('pick'+(Number(e.code.slice(-1))-1));
 if(!playing()||pointer!==null)return;
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD'].includes(e.code)){
   e.preventDefault();keys.add(e.code);
   if(e.code==='Space'&&!e.repeat)H.begin(w);
   if(keys.has('Space'))keyboardAim();
 }
});
window.addEventListener('keyup',e=>{
 keys.delete(e.code);
 if(playing()&&pointer===null&&e.code==='Space')release();
});
function pause(){if(playing())act('pause');last=undefined;}
window.addEventListener('resize',resize);window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
function frame(now){
 const d=last===undefined?0:Math.min(.1,(now-last)/1000);last=now;ui.t+=d;
 if(playing()){
   acc+=d;dirty=true;
   while(acc>=1/60&&playing()){
     if(!w.leap&&w.cool<=0){
       if(queue){if(queue.until>=w.time)H.launch(w,queue);queue=null;}
       else if((pointer!==null||keys.has('Space'))&&!w.holding)H.begin(w);
     }
     H.step(w);acc-=1/60;
   }
   for(const [name,...args] of w.events)A.sfx[name](...args);
   w.events.length=0;A.setIntensity(w.fever>0||w.boss?3:w.level?2:1);
   if(!playing()){
     lock=now+210;reset();record();A.setMuffle(true);
     get('announce').textContent=w.phase==='draft'?'选择进化':'本局得分 '+w.score;
   }
 }
 if(dirty||ui.scene==='menu'){
   syncButtons(window.Night.draw(c,art,ui,W,V));dirty=false;
 }
 requestAnimationFrame(frame);
}
function imageFile(id){
 return new Promise((resolve,reject)=>{
   const image=new Image();
   image.onload=()=>{art[id]=image;resolve();};
   image.onerror=()=>reject(new Error(id));
   image.src=window.CAT_SPRITES?.[id]||'img/'+id+'.webp?v='+(window.CAT_BUILD?.sha||'dev');
 });
}
const ids=['m_grey_side','m_gold_side','m_brown_side','m_brown_front'];
for(const [id] of H.skins)for(const suffix of ['front','run_side','run_front','run_back'])ids.push(id+'_'+suffix);
Promise.all(ids.map(imageFile)).then(()=>{
 art.tile=window.Night.tile(document.createElement('canvas'));resize();get('loading').remove();
 requestAnimationFrame(frame);
}).catch(e=>{get('loading').textContent='素材打开失败，请重新加载';console.error(e);});
})();
