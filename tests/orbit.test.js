const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../web/src/rink');
const run = require('../tools/orbit-sim');

function empty() {
  const w = R.create();
  w.mobs = [];
  w.spawn = 100;
  return w;
}

test('Only movement charges the ball. A full shot sweeps, bounces and has a cooldown', () => {
  const w = empty();
  const charge = w.charge;
  for (let i=0;i<60;i++) R.step(w);
  assert.equal(w.charge,charge);
  for (let i=0;i<90;i++) R.step(w,{x:1});
  assert.equal(w.charge,1);
  assert.ok(R.fire(w,0));
  assert.equal(R.fire(w,0),false);
  assert.equal(R.riders(w,w.balls[0]).length,2);
  for (let i=0;i<27;i++) R.step(w);
  assert.ok(R.dist(w.p,R.blades(w)[0])>185);
  assert.ok(Math.cos(w.balls[0].a)<0);
  for (let i=0;i<30;i++) R.step(w);
  assert.equal(w.sweep,0);
});

test('Blades hit targets at their physical positions', () => {
  const w = empty();
  const near = R.spawn(w,'grey',{x:83,y:0});
  const gap = R.spawn(w,'grey',{x:59,y:59});
  R.step(w);
  assert.ok(near.hp<=0);
  assert.equal(gap.hp,gap.max);
});

test('A fully charged snowball interrupts a telegraphed rush', () => {
  const w = empty();
  w.boss = R.spawn(w,'king',{x:240,y:0});
  w.boss.state='aim';
  w.boss.timer=1;
  w.charge=1;
  R.fire(w,0);
  for (let i=0;i<15;i++) R.step(w);
  assert.equal(w.boss.state,'stun');
});

test('Upgrades allow guaranteed fusion and five blades on the projectile', () => {
  const w = empty();
  for (const skill of ['blade','blade','snow','snow']) {
    w.xp=R.need(w);
    R.step(w);
    assert.equal(w.phase,'draft');
    assert.ok(R.choose(w,w.options.findIndex(c=>c.id===skill)));
  }
  assert.ok(R.fused(w));
  R.fire(w,0);
  assert.equal(R.riders(w,w.balls[0]).length,5);
});

for (const [skin] of R.cats) test(skin+' can defeat two kings and continue without losing upgrades', () => {
  const w = run(415,skin);
  assert.equal(w.phase,'won');
  const before = {...w.skills};
  R.advance(w);
  assert.ok(w.endless);
  assert.equal(w.phase,'play');
  assert.equal(w.hp,w.max);
  assert.deepEqual(w.skills,before);
});
