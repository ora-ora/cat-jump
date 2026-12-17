"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const Relay = require("../web/relay.js");
const center = { x: 0, y: 0 };

function show(r, now, clear = () => true, dashing = false) {
  Relay.tick(r, now, center, 1, dashing, clear, () => 0.75);
}

function take(r, now, index = 0) {
  r.hit = false;
  const b = r.targets[index];
  // 一步跨过铃铛，起点和终点都在判定圈外。
  return Relay.sweep(r, now, 0, 0, b.x * 1.5, b.y * 1.5);
}

test("第一枚只有金铃，移动不计分，一次冲刺只记一次", () => {
  const r = Relay.create();
  show(r, 0);
  assert.deepEqual(r.targets.map(b => b.value), [1]);
  assert.equal(Relay.sweep(r, 0, 0, 0, 0, 0), null);
  assert.equal(take(r, 0.1).gain, 1);
  show(r, 0.2);
  assert.equal(r.targets.length, 0);
  show(r, 0.4, () => true, true);
  assert.equal(r.targets.length, 0);
  show(r, 0.5);
  assert.equal(r.targets.length, 2);
  const b = r.targets[0];
  assert.equal(Relay.sweep(r, 0.6, 0, 0, b.x, b.y), null);
  assert.equal(r.points, 1);
});

test("紫铃过期只留金铃，金铃过期刷新并断连", () => {
  const r = Relay.create();
  show(r, 0); take(r, 0.1); show(r, 1);
  const [gold, violet] = r.targets;
  assert.equal(take(r, violet.until, 1), null);
  show(r, violet.until);
  assert.equal(r.streak, 1);
  assert.deepEqual(r.targets, [gold]);
  show(r, gold.until);
  assert.equal(r.streak, 0);
  assert.equal(r.longest, 1);
  assert.notEqual(r.targets[0], gold);
});

test("三连 +5，最后十五秒基础分和三连奖励一起翻倍", () => {
  const r = Relay.create();
  let n = 0;
  for (const t of [40, 41, 42, 43, 44, 45]) {
    show(r, t);
    const pop = take(r, t, n++ ? 1 : 0);
    assert.equal(pop.gain, [1, 3, 8, 3, 3, 16][n - 1]);
    assert.equal(pop.burst, n % 3 === 0);
  }
  assert.equal(r.points, 34); assert.equal(r.bursts, 2);
  assert.equal(r.gold, 1); assert.equal(r.violet, 5);
  Relay.miss(r, 46);
  assert.equal(r.streak, 0); assert.equal(r.longest, 6);
  show(r, 59.8);
  assert.equal(take(r, 60), null);
  assert.equal(r.points, 34);
});

test("无可用落点时短暂等待，窄路上缩短距离，离开目标后刷新", () => {
  const r = Relay.create();
  show(r, 0, () => false);
  show(r, 0.1); assert.equal(r.targets.length, 0);
  show(r, 0.3, (x, y) => x > 0 && x < 70 && Math.abs(y) < 0.1);
  assert.equal(r.targets[0].x, 64);
  const prev = r.targets[0];
  Relay.tick(r, 1, { x: -400, y: 0 }, 1, false, () => true, () => 0.75);
  assert.notEqual(r.targets[0], prev);
  assert.ok(r.targets[0].x < -200);
});

test("不同屏幕倍率下所有铃铛均可一次冲到，两个目标不重叠", () => {
  for (const scale of [1, 1.3, 1.65]) {
    for (let i = 0; i < 100; i++) {
      const r = Relay.create();
      r.gold = 1;
      Relay.tick(r, 0, center, scale, false, () => true, () => i / 100);
      const [a, b] = r.targets;
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 90 * scale);
      for (const bell of r.targets) assert.ok(Math.hypot(bell.x, bell.y) < 720 * 0.22 * scale);
    }
  }
});
