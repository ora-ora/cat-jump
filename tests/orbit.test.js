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
  const angle=w.roll;
  assert.ok(angle>0);
  assert.ok(R.fire(w,0));
  assert.equal(w.balls[0].spin,angle);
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
  w.auto=false;
  for (const skill of ['blade','blade','snow','snow']) {
    w.xp=R.need(w);
    R.step(w);
    assert.equal(w.phase,'play');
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

test('Braking coasts a short distance and reversing does not instantly flip velocity', () => {
  const w=empty();
  for(let i=0;i<45;i++) R.step(w,{x:1});
  const start=w.p.x;
  R.step(w,{x:-1});
  assert.ok(w.p.vx>0);
  for(let i=0;i<60;i++) R.step(w);
  assert.ok(w.p.x>start+5 && w.p.x<start+30);
  assert.equal(w.p.vx,0);
  assert.equal(w.tracks.length,0);
});

test('Glancing rebound preserves more tangential than normal speed', () => {
  const w=empty();
  R.fire(w,0);
  const b=w.balls[0];
  Object.assign(b,{x:R.R-b.r-2,y:0,vx:380,vy:240});
  R.step(w);
  assert.ok(b.vx<0 && b.vy>0);
  assert.ok(-b.vx/380 < b.vy/240 && b.vy<240);
  assert.ok(R.dist(R.origin,b)+b.r<=R.R);
  assert.equal(b.bounce,0);
  assert.ok(w.fx.some(f=>f.type==='spray'));
});

test('Armor slides on impact and heavy snowballs retain more speed', () => {
  function impact(charge){
    const w=empty();
    w.charge=charge;
    R.fire(w,0);
    const b=w.balls[0],v=b.vx;
    const m=R.spawn(w,'armor',{x:b.x+b.r+23,y:0});
    m.hp=100;
    const x=m.x;
    R.step(w);
    assert.ok(m.freeze>0 && m.x>x);
    return b.vx/v;
  }
  assert.ok(impact(1)>impact(0));
});

test('Automatic upgrades keep movement and firing active through fusion', () => {
  const w=empty();
  w.xp=70;
  for(let i=0;i<4;i++){
    const x=w.p.x;
    R.step(w,{x:1});
    assert.ok(w.p.x>x);
    assert.equal(w.phase,'play');
    assert.equal(w.options.length,0);
  }
  assert.ok(R.fused(w));
  R.step(w,{fire:true});
  assert.equal(w.fullShots,1);
});

test('Manual picks stay stable while moving and banking XP, then auto can take over', () => {
  const w=empty();
  w.auto=false;
  w.xp=21;
  R.step(w);
  const options=w.options;
  for(let i=0;i<20;i++)R.step(w,{x:1,fire:i===1});
  assert.ok(w.p.x>0 && w.balls.length);
  assert.equal(w.options,options);
  assert.ok(R.choose(w,1));
  assert.equal(R.choose(w,1),false);
  assert.equal(w.xp,14);
  R.step(w);
  assert.ok(w.options.length);
  w.auto=true;
  R.step(w);
  assert.equal(w.level,3);
  assert.equal(w.xp,0);
});

test('Outer and inner blades throw in opposite directions', () => {
  const w=empty();
  w.skills.blade=3;
  const inner=R.spawn(w,'grey',{x:48,y:0});
  const outer=R.spawn(w,'grey',{x:83,y:0});
  R.step(w);
  assert.ok(inner.vy<0 && outer.vy>0);
  assert.equal(w.tumbles.length,2);
  for(let i=0;i<6;i++) R.step(w);
  assert.ok(outer.z>10 && inner.z>10);
  for(let i=0;i<26;i++) R.step(w);
  assert.equal(outer.z,0);
  assert.equal(w.tumbles.length,0);
  assert.equal(w.kills,2);
});

test('Ice ring pushes frozen mice radially, with less acceleration for armor', () => {
  const w=empty();
  w.skills.pulse=1;w.pulse=0;
  const light=R.spawn(w,'grey',{x:130,y:0});
  const heavy=R.spawn(w,'armor',{x:-130,y:0});
  light.hp=20;
  R.step(w);
  assert.ok(light.x>130 && heavy.x< -130 && light.freeze>0);
  assert.ok(light.vx>Math.abs(heavy.vx));
});

test('A defeated mouse transfers momentum to a second mouse without scoring twice', () => {
  const w=empty();
  const first=R.spawn(w,'grey',{x:180,y:0});
  const second=R.spawn(w,'armor',{x:224,y:0});
  w.shots.push({x:170,y:0,a:0,life:.5});
  R.step(w);
  assert.equal(first.hp,0);
  assert.equal(w.tumbles.length,1);
  R.step(w);
  R.step(w);
  assert.ok(second.vx>0);
  assert.equal(second.hp,second.max-1);
  assert.equal(w.kills,1);
});

test('A hard wall hit rebounds and a second contact during cooldown does no damage', () => {
  const w=empty();
  const m=R.spawn(w,'armor',{x:R.R-23,y:0});
  m.vx=380;
  R.step(w);
  assert.ok(m.vx<0);
  assert.equal(m.hp,m.max-2);
  m.vx=380;
  R.step(w);
  assert.equal(m.hp,m.max-2);
});

test('Overlapping stationary mice separate without impact damage', () => {
  const w=empty();
  const pair=[0,1].map(()=>R.spawn(w,'grey',{x:160,y:0}));
  R.step(w);
  assert.ok(R.dist(...pair)>=30);
  assert.ok(pair.every(m=>m.hp===m.max));
});

test('Pushing at the rail keeps the entire ball inside and reversing rolls around the cat', () => {
  const w=empty();
  for(let i=0;i<200;i++){
    R.step(w,{x:1});
    assert.ok(R.dist(R.nose(w),R.origin)+R.reach(w)<=R.R+.001);
  }
  assert.ok(Math.abs(R.nose(w).x+R.reach(w)-R.R)<.1);
  for(let i=0;i<18;i++){
    const q=R.nose(w);
    R.step(w,{x:-1});
    assert.ok(R.dist(q,R.nose(w))<24);
  }
  assert.ok(R.nose(w).x<w.p.x);
});

test('Direct hits keep bodies separate, mirror-image glancing hits deflect in opposite directions', () => {
  for(const y of [0,-36,36]){
    const w=empty();
    w.charge=1;
    const target=R.spawn(w,'armor',{x:250,y});
    target.hp=100;
    R.fire(w,0);
    const b=w.balls[0];
    for(let i=0;i<16;i++){
      R.step(w);
      assert.ok(R.dist(b,target)>=target.r+b.r-.01);
    }
    assert.ok(target.vx>0);
    if(y)assert.ok(Math.sign(target.vy)===Math.sign(y) && b.vy*y<0);
  }
});

test('A line of heavy targets wedged against the rail cannot swallow a full ball', () => {
  const w=empty();
  w.charge=1;
  for(let i=0;i<5;i++) R.spawn(w,'armor',{x:205+47*i,y:0}).hp=100;
  R.fire(w,0);
  for(let i=0;i<100;i++){
    R.step(w);
    for(const m of w.mobs){
      assert.ok(Math.hypot(m.x,m.y)+m.r<=R.R+.001);
      for(const b of w.balls)assert.ok(R.dist(b,m)>=b.r+m.r-1);
    }
  }
});

test('A frozen target shatters on a hard bank and takes one ice bonus', () => {
  const w=empty();
  const m=R.spawn(w,'armor',{x:R.R-23,y:0});
  m.freeze=1;m.vx=380;
  R.step(w);
  assert.equal(m.hp,m.max-4);
  assert.equal(m.freeze,0);
  assert.equal(w.fx.filter(f=>f.type==='crystal').length,1);
  assert.ok(m.vx<0 && m.stagger>0);
});

test('Aiming guide accounts for inherited lateral drift and reflected angle', () => {
  const w=empty();
  w.p.x=293;w.p.a=.31;w.p.vy=176;w.charge=1;
  const guide=R.guide(w);
  R.fire(w);
  const b=w.balls[0];
  assert.equal(b.a,guide.a);
  for(let i=0;i<16 && b.bounce>0;i++)R.step(w);
  assert.equal(b.bounce,0);
  assert.ok(Math.abs(b.a-guide.reflected)<.035);
});

test('Inner orbit is continuous at a full revolution', () => {
  const w=empty();
  w.rotation=Math.PI*2-.01;w.skills.blade=3;
  const before=R.blades(w).at(-1);
  R.step(w);
  assert.ok(R.dist(before,R.blades(w).at(-1))<6);
});

test('Tap aim starts at the actual ball and compensates for sideways momentum', () => {
  const w=empty();
  for(let i=0;i<20;i++)R.step(w,{x:1});
  const q=R.nose(w),target={x:w.p.x,y:-143};
  assert.ok(w.p.vx>160);
  R.fire(w,R.angle(w.p,target),target);
  const b=w.balls[0];
  assert.ok(R.dist(q,b)<.001);
  assert.ok(Math.abs(R.angle(b,target)-b.a)<.001);
});
