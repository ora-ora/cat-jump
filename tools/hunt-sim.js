'use strict';
const H=require('../web/src/hunt.js');
function run(seed,build,delay=1,limit=120,draw=()=>{}){
 const w=H.create(seed),levels=[];
 let next=.5;
 for(let i=0;i<limit*60&&w.phase!=='over';i++){
   draw(w);
   if(w.phase==='draft'){levels.push(Math.round(w.time));H.choose(w,build[w.level%build.length]);continue}
   if(w.time>=next&&!w.leap&&w.cool<=0){
     const sorted=w.prey.slice().sort((a,b)=>H.dist(a,w.cat)-H.dist(b,w.cat));
     const m=w.boss&&H.dist(w.boss,w.cat)<330?w.boss:sorted.find(q=>q.kind==='gold'&&H.dist(q,w.cat)<195)||sorted[0];
     if((m.hp>1||H.dist(m,w.cat)>219)&&w.charge<1)H.begin(w);
     else{H.launch(w,m);next=w.time+delay;}
   }
   H.step(w);w.events=[];
 }
 return {level:w.level,kings:w.kings,kills:w.kills,end:Math.round(w.time),levels:levels.slice(0,6)};
}
if(require.main===module)for(const delay of [1,1.65])for(const build of [[0],[1],[2],[0,1,2]])console.log(delay,build,run(3,build,delay));
module.exports=run;
