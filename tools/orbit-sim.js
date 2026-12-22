'use strict';
const R=require('../web/src/rink');
function run(seed,skin='orange',mode='roll',inspect=()=>{}){
 const w=R.create(skin,seed);
 let t=0;
 for(let j=0;j<120*60;j++){
   inspect(w);
   if(w.phase==='draft'){
     const priority=['blade','snow','pulse','spin','spark','milk','bounce','shards'];
     const id=priority.find(k=>w.options.some(c=>k===c.id)&&(!['blade','snow'].includes(k)||w.skills[k]<2));
     R.choose(w,Math.max(0,w.options.findIndex(c=>c.id===id)));continue;
   }
   if(w.phase!=='play')break;
   const a=w.time*.95;
   const target=R.point(R.origin,a,167),d=R.angle(w.p,target);
   const closest=w.boss||w.mobs.slice().sort((p,q)=>R.dist(w.p,p)-R.dist(w.p,q))[0];
   const fire=w.charge>=1&&closest&&mode==='roll'&&(!w.boss||w.boss.state==='aim'||w.time>t+3.8);
   if(fire)t=w.time;
   R.step(w,mode==='idle'?{}:{x:Math.cos(d),y:Math.sin(d),fire,aim:closest?R.angle(w.p,closest):d});
   w.events=[];
 }
 return w;
}
if(require.main===module)for(const mode of ['idle','move','roll'])for(const [skin] of R.cats){
 const games=Array.from({length:8},(_,i)=>run(i*415,skin,mode));
 console.log(mode,skin,games.filter(w=>w.phase==='won').length,'wins',games.map(w=>[w.time.toFixed(0),w.hp,w.level,w.kills].join('/')).join(' '));
}
module.exports=run;
