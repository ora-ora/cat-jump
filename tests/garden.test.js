'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const R = require('../web/src/rules.js');
const G = require('../web/src/world.js');
const play = require('../tools/simulate.js');

function frames(w, n, input = {}) {
  for (let i = 0; i < n; i++) G.step(w, input);
}
function pickup(w) {
  const k = w.kittens.find(a => a.status === 'lost' && a.wait === 0);
  w.p.x = k.x; w.p.y = k.y;
  G.step(w);
  return k;
}
function deliver(w,n) {
  for (let i = 0; i < n; i++) pickup(w);
  w.p.x = w.p.y = 0;
  G.step(w);
}
function danger(w, kind, pos) {
  const m = { ...pos, hp: 6, kind, speed: 40, lastDash: -1, burn: 0, stun: 0, flash: 0, yarn: 0 };
  w.mice.push(m);
  return m;
}
function boss() {
  const w = G.create();
  for (let i=0;i<3;i++) {
    deliver(w,2);
    G.choose(w,0);
  }
  w.mice = [w.king];
  w.home.shields = 0;
  return w;
}

test('同一随机种子可重放，出生点在边界内，第一只靠近猫窝', () => {
  const a = G.create('orange',123), b = G.create('orange',123);
  frames(a,350,{x:1,dash:true}); frames(b,350,{x:1,dash:true});
  assert.deepEqual(a,b);
  assert.equal(a.p.x,R.hx);
  for(let i=0;i<120;i++) {
    const w = G.create('white',i*37001);
    assert.ok(G.distance(w.p,w.kittens[0]) < 270);
    assert.ok(w.kittens.every(k=>Math.abs(k.x)<R.hx && Math.abs(k.y)<R.hy));
    assert.equal(new Set(w.kittens.map(k=>k.skin)).size, R.goal);
  }
});

test('队伍上限三只，回家按同行数换护盾，分开交付得分较少', () => {
  const w=G.create();
  for(let i=0;i<4;i++)pickup(w);
  assert.equal(w.train.length,3);
  w.p.x=w.p.y=0; G.step(w);
  assert.equal(w.saved,3); assert.equal(w.home.shields,2);
  assert.equal(w.train.length,0);
  const single=G.create(); deliver(single,1);
  assert.equal(single.home.shields,0);
  assert.ok(w.score > single.score*3);
  assert.equal(w.kittens.filter(k=>k.status==='safe').length,3);
});

test('连续跨过两个奖励门槛不会丢选卡，抽取时世界冻结，鼠王只出现一次', () => {
  const w=G.create();
  deliver(w,1);
  deliver(w,3);
  assert.equal(w.phase,'draft');
  const before=JSON.stringify(w);
  frames(w,500,{dash:true}); assert.equal(JSON.stringify(w),before);
  assert.equal(G.choose(w,4),false);
  G.choose(w,0); assert.equal(w.phase,'draft');
  assert.ok(w.draft.every(c=>!w.perks[c.id]));
  G.choose(w,1); assert.equal(w.phase,'play'); assert.equal(w.king,null);
  deliver(w,2); assert.equal(w.king,null);
  G.choose(w,2); assert.ok(w.king);
  assert.equal(new Set(w.build.map(c=>c.id)).size,3);
  assert.equal(G.choose(w,2),false);
  assert.equal(w.mice.filter(m=>m.kind==='king').length,1);
});

test('掉队可接回，无敌时间内不会连续受伤', () => {
  const w=G.create(), k=pickup(w);
  w.p.inv=0; w.p.fire=1;
  danger(w,'grey',w.p); G.step(w);
  assert.equal(w.p.hp,5); assert.equal(w.drops,1);
  assert.equal(k.status,'lost'); assert.ok(k.wait>0);
  danger(w,'grey',w.p); G.step(w); assert.equal(w.p.hp,5);
  frames(w,44); assert.equal(k.status,'following');
  assert.equal(w.train.length,1);
});

test('棕鼠偷家先破盾，泡泡保护队长及其队伍，三花回家修复', () => {
  const w=G.create('calico');
  w.p.x=450; w.home.shields=1;
  danger(w,'brown',w.home); G.step(w);
  assert.equal(w.home.shields,0); assert.equal(w.home.hp,R.baseHP);
  danger(w,'brown',w.home); G.step(w); assert.equal(w.home.hp,R.baseHP-2);
  pickup(w); w.p.inv=0; w.p.fire=1; w.p.bubble=true; w.perks.cloak=true;
  danger(w,'grey',w.p); G.step(w);
  assert.equal(w.train.length,1); assert.equal(w.p.hp,w.p.maxHp); assert.equal(w.p.bubble,false);
  w.p.x=w.p.y=0; G.step(w);
  assert.equal(w.home.hp,R.baseHP);
});

test('煤球有两次冲刺，充能逐次恢复，雪团能冻结，蓝灰有额外体力', () => {
  const w=G.create('black');
  frames(w,24,{x:1,dash:true});
  assert.equal(w.p.charges,0);
  assert.equal(w.p.x,288);
  frames(w,145); assert.equal(w.p.charges,1);
  frames(w,160); assert.equal(w.p.charges,2);
  const ice=G.create('white'),m=danger(ice,'grey',{x:-120,y:54});
  G.step(ice,{x:1,dash:true});assert.ok(m.stun>3);
  assert.equal(G.create('blue').p.hp,8);
});

test('迎着预警冲刺只计一次反击，未拦下冲锋会伤害猫窝', () => {
  const w=boss();
  w.p.x=0; w.p.y=-105;
  frames(w,12,{y:-1,dash:true});
  assert.equal(w.king.state,'stun'); assert.equal(w.parries,1);
  assert.ok(w.king.hp<=w.king.maxHp-18);
  const fail=boss();
  fail.p.x=500; fail.king.timer=.02;
  frames(fail,60);
  assert.equal(fail.home.hp,R.baseHP-3);
});

test('六位队长都可由移动和冲刺通关，无敌或跳关开关均不参与', () => {
  for (const c of R.cats) {
    const w=play(c.id,'normal',34493,3,true);
    assert.equal(w.phase,'won',c.id);
    assert.equal(w.saved,6); assert.equal(w.stars,3);
    const value=[w.score,w.time];
    frames(w,300);
    assert.deepEqual([w.score,w.time],value);
  }
});

test('猫窝失守和队长体力耗尽均结束，重开不继承局内状态', () => {
  const w=G.create(); w.home.hp=1; w.p.x=500;
  danger(w,'brown',w.home); G.step(w); assert.equal(w.phase,'lost');
  assert.equal(w.home.hp,0);
  const other=G.create();
  assert.equal(other.home.hp,R.baseHP);assert.equal(other.score,0);
  other.p.hp=1;danger(other,'gold',other.p);G.step(other);
  assert.equal(other.phase,'lost');assert.equal(other.stars,0);
});
