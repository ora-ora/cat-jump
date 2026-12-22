'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const H=require('../web/src/hunt');
const simulate=require('../tools/hunt-sim');
function ticks(w,n){while(n-->0)H.step(w);}
function strike(w,to,full=false){
 if(full){H.begin(w);ticks(w,30)}
 assert.equal(H.launch(w,to),true);
 ticks(w,16);
}
test('站着不动不会攻击，饱食耗尽后停止计时',()=>{
 const w=H.create();
 ticks(w,1900);assert.equal(w.kills,0);assert.equal(w.phase,'over');
 const t=w.time;ticks(w,20);assert.equal(w.time,t);
});
test('轻点能一扑多抓，沿途每只只计一次，扑空断连',()=>{
 const w=H.create();
 w.prey=w.prey.slice(0,3);
 strike(w,{x:75,y:-180});
 assert.equal(w.chain,3);assert.equal(w.xp,3);
 w.prey=[];strike(w,{x:300,y:-180});assert.equal(w.chain,0);
 assert.equal(H.launch(w,{x:100,y:0}),false);
});
test('蓄力减慢猎物并增加射程，蓄满破甲',()=>{
 const w=H.create(),u=H.create(),m=w.prey[0],a={...m};
 H.begin(w);ticks(w,30);ticks(u,30);
 assert.ok(H.dist(m,a)<H.dist(u.prey[0],a));
 assert.ok(H.aim(w,{x:500,y:0}).x>H.aim(u,{x:500,y:0}).x);
 Object.assign(m,{x:270,y:0,hp:3,kind:'armor'});
 w.prey=[m];strike(w,{x:270,y:0});assert.equal(w.xp,2);assert.equal(m.hp,0);
});
test('奖励弹窗冻结战斗，累积进化不丢失，同时激活两组融合',()=>{
 const w=H.create();
 w.xp=150;strike(w,{x:100,y:0});
 for(const i of [0,1,2,0,1]){
   const t=w.time;ticks(w,60);assert.equal(w.time,t);
   assert.equal(new Set(w.options.map(o=>o.gift)).size,3);H.choose(w,i);
 }
 assert.deepEqual(w.options[2].unlocked.map(q=>q[2]),['残光','双响']);
 H.choose(w,2);assert.deepEqual(w.levels,[2,2,2]);assert.ok(w.boss);
});
test('鼠王瞄准时蓄满反扑造成双倍伤害',()=>{
 const w=H.create();w.xp=33;w.prey=[];
 strike(w,{x:32,y:0});
 for(let i=0;i<3;i++)H.choose(w,1);
 const b=w.boss;assert.ok(b);
 w.prey=[b];w.levels=[0,0,0];w.fever=0;
 strike(w,b,true);assert.equal(b.state,'stunned');assert.equal(b.hp,6);
});
test('十连触发狂热，暂停输入不能重复扑击',()=>{
 const w=H.create();w.streak=9;w.chain=9;w.chainTime=2;
 assert.ok(H.launch(w,w.prey[0]));assert.ok(!H.launch(w,w.prey[1]));ticks(w,14);
 assert.ok(w.fever>4);assert.ok(w.chain>=10);
});
test('同种子和输入可复现，三系可跨越多个首领继续进化',()=>{
 for(const build of [[0],[1],[2],[0,1,2]]){
   const x=simulate(3,build,1,100);
   assert.deepEqual(x,simulate(3,build,1,100));assert.ok(x.kings>=2);assert.ok(x.level>8);
 }
});
