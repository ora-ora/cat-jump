(function(){
'use strict';
const R=window.Rink,A=window.CatAudio,S=window.Snow;
const get=id=>document.getElementById(id);
const canvas=get('game'),c=canvas.getContext('2d'),controls=get('controls'),art={};
function read(key,fallback){try{return localStorage.getItem('snow.v1.'+key)||fallback}catch{return fallback}}
function save(key,val){try{localStorage.setItem('snow.v1.'+key,String(val))}catch{}}
const ui={scene:'menu',w:null,stick:null,skin:read('cat','orange'),t:0,
 best:Number(read('best',0)),sound:A.settings.master,offline:!!window.CAT_BUILD?.offline};
if(!R.cats.some(q=>q[0]===ui.skin))ui.skin='orange';
const keys=new Set();
let W,V,acc=0,previous,lock=0,signature='',dirty=true,shot=null;
const playing=()=>ui.scene==='game'&&ui.w?.phase==='play';
function reset(){keys.clear();shot=ui.stick=null;acc=0;dirty=true;}
function resize(){
 const q=canvas.getBoundingClientRect();W=q.width;V=q.height;
 const ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(3200000/(W*V)));
 canvas.width=Math.round(W*ratio);canvas.height=Math.round(V*ratio);
 c.setTransform(ratio,0,0,ratio,0,0);signature='';reset();
}
function record(){
 if(ui.w&&ui.w.score>ui.best){ui.best=ui.w.score;save('best',ui.best);}
}
function shoot(a,target){
 if(!playing()||ui.w.cool>0)return;
 shot={a,target};
}
function act(id){
 if(id==='fire'){shoot();return}
 if(performance.now()<lock&&id!=='pause')return;
 dirty=true;
 if(id!=='pause')A.unlock();
 A.sfx.click();
 if(id==='sound'){ui.sound=!ui.sound;A.set('master',ui.sound);return;}
 if(id.startsWith('skin')){
   ui.skin=R.cats[Number(id[4])][0];save('cat',ui.skin);return;
 }
 if(id==='start'||(id==='other'&&ui.offline)){
   ui.w=R.create(ui.skin,Math.floor(Math.random()*4294967296));
   ui.w.auto=read('upgrade','auto')==='auto';
   ui.w.endless=id==='other';ui.scene='game';A.setNight(false);A.setIntensity(1);
 }else if(['other','help'].includes(id))ui.scene=id;
 else if(['hunt','rescue','guard'].includes(id)&&!ui.offline){
   window.location.href={hunt:'evolution.html',rescue:'rescue.html',guard:'guard.html'}[id];return;
 }else if(id==='menu'){record();ui.w=null;ui.scene='menu';A.setIntensity(0);}
 else if(id==='pause'&&playing())ui.scene='pause';
 else if(id==='resume')ui.scene='game';
 else if(id==='more')R.advance(ui.w);
 else if(id==='upgrade'&&ui.scene==='pause'){
   ui.w.auto=!ui.w.auto;save('upgrade',ui.w.auto?'auto':'manual');return;
 }else if(id.startsWith('pick')){
   if(playing()&&R.choose(ui.w,Number(id[4])))lock=performance.now()+150;
   return;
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
   if(b.id==='fire')el.addEventListener('pointerdown',e=>{e.preventDefault();shoot();});
   el.addEventListener('click',e=>{if(el.parentNode===controls&&(b.id!=='fire'||!e.detail))act(b.id);});
   controls.appendChild(el);
 }
}
function xy(e){
 const r=canvas.getBoundingClientRect();
 return {x:e.clientX-r.left,y:e.clientY-r.top};
}
canvas.addEventListener('pointerdown',e=>{
 if(!playing()||ui.stick||e.button!==0||!ui.camera)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);
 ui.stick={...xy(e),id:e.pointerId,dx:0,dy:0,moved:false};
});
function steer(e){
 const s=ui.stick;
 if(!s||s.id!==e.pointerId)return;
 const q=xy(e),dx=q.x-s.x,dy=q.y-s.y,d=Math.hypot(dx,dy);
 if(!s.moved&&d<6)return;
 s.moved=true;s.dx=dx/Math.max(d,28);s.dy=dy/Math.max(d,28);
 if(d>65){s.x=q.x-dx*65/d;s.y=q.y-dy*65/d;}
}
canvas.addEventListener('pointermove',steer);
canvas.addEventListener('pointerup',e=>{
 if(!playing()||ui.stick?.id!==e.pointerId)return;
 steer(e);
 const s=ui.stick,p=ui.w.p,{ox,oy,k}=ui.camera;
 if(s.moved)shoot(Math.hypot(s.dx,s.dy)>.08?Math.atan2(s.dy,s.dx):p.a);
 else{
   const target={x:(s.x-ox)/k,y:(s.y-oy)/k};
   shoot(R.angle(p,target),target);
 }
 ui.stick=null;
});
for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{
 if(ui.stick?.id===e.pointerId)ui.stick=null;
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Escape'&&!e.repeat){
   if(playing())act('pause');else if(ui.scene==='pause')act('resume');else if(['other','help'].includes(ui.scene))act('menu');
   return;
 }
 if(playing()&&ui.w.options.length&&/^Digit[123]$/.test(e.code)&&!e.repeat){
   act('pick'+(Number(e.code.slice(-1))-1));return;
 }
 if(!playing())return;
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD'].includes(e.code)){
   e.preventDefault();keys.add(e.code);
   if(e.code==='Space'&&!e.repeat)shoot();
 }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function suspend(){if(playing())act('pause');previous=undefined;}
window.addEventListener('resize',resize);window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
function tick(){
 const down=(a,b)=>Number(keys.has(a)||keys.has(b));
 const stick=ui.stick;
 const x=stick?.moved?stick.dx:down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
 const y=stick?.moved?stick.dy:down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
 const w=ui.w;
 R.step(w,{x,y,fire:!!shot,aim:shot?.a,target:shot?.target});
 shot=null;
}
function frame(now){
 const delta=previous===undefined?0:Math.min(.1,(now-previous)/1000);previous=now;ui.t+=delta;
 if(playing()){
   acc+=delta;dirty=true;
   while(acc>=1/60&&playing()){tick();acc-=1/60}
   const w=ui.w;
   for(const [name,...args] of w.events)A.sfx[name](...args);
   w.events.length=0;A.setIntensity(w.boss?3:w.chain>5?2:1);
   if(!playing()){
     lock=performance.now()+180;
     reset();A.setMuffle(true);record();
     get('announce').textContent='得分 '+w.score;
   }
 }
 if(dirty||ui.scene==='menu'){syncButtons(S.draw(c,art,ui,W,V));dirty=false;}
 requestAnimationFrame(frame);
}
function load(id){
 return new Promise((resolve,reject)=>{
   const image=new Image();
   image.onload=()=>{art[id]=image;resolve();};
   image.onerror=()=>reject(new Error(id));
   image.src=window.CAT_SPRITES?.[id]||'img/'+id+'.webp?v='+(window.CAT_BUILD?.sha||'dev');
 });
}
const files=['m_grey_side','m_gold_side','m_brown_side','m_brown_front'];
for(const [id] of R.cats)for(const name of ['front','run_side','run_front','run_back'])files.push(id+'_'+name);
Promise.all(files.map(load)).then(()=>{
 art.rink=S.backdrop(document.createElement('canvas'));resize();get('loading').remove();
 requestAnimationFrame(frame);
}).catch(e=>{get('loading').textContent='素材加载失败，请刷新重试';console.error(e)});
})();
