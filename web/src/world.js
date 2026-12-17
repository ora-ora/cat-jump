// The whole match is deterministic given (seed, inputs). No DOM, wall clock or audio dependency.
(function (root) {
  'use strict';
  const R = root.GardenRules || require('./rules.js');
  const { hx, hy, dt, capacity, goal, baseHP } = R;
  const tau = Math.PI * 2;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const toward = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const point = (p, a, d) => ({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d });
  const rnd = w => (w.seed = (Math.imul(w.seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function inside(p) {
    p.x = clamp(p.x, -hx, hx);
    p.y = clamp(p.y, -hy, hy);
    return p;
  }
  function move(p, a, d) {
    p.a = a;
    p.x += Math.cos(a) * d;
    p.y += Math.sin(a) * d;
    inside(p);
  }
  function nearest(from, list, radius = Infinity, excluded = []) {
    let best = null;
    for (const item of list) {
      if (item.hp <= 0 || excluded.includes(item)) continue;
      const d = distance(from, item);
      if (d < radius) { best = item; radius = d; }
    }
    return best;
  }
  function fx(w, type, p, color, life, extra = {}) {
    w.fx.push({ type, x: p.x, y: p.y, color, life, left: life, ...extra });
  }
  function pop(w, p, text, color = '#fff29a') { fx(w, 'word', p, color, 0.95, { text }); }
  function ring(w, p, r, color) { fx(w, 'ring', p, color, .45, { r }); }
  function sound(w, name, ...args) { w.events.push([name, ...args]); }
  function note(w, text, time = 2.1) { w.note = text; w.notice = time; }
  function create(cat = 'orange', seed = 1, mode = 'normal') {
    const hero = R.cats.find(c => c.id === cat) || R.cats[0];
    const hp = hero.id === 'blue' ? 8 : 6;
    const max = hero.id === 'black' ? 2 : 1;
    const w = {
      seed: seed >>> 0, mode, level: R.level[mode], hero, time: 0, phase: 'play', saved: 0,
      p: { x: 0, y: 54, a: -1.57, hp, maxHp: hp, running: false, inv: 0, fire: .15,
        dash: 0, cd: 0, charges: max, max, serial: 0, bubble: false, regen: 0 },
      home: { x: 0, y: 0, hp: baseHP, shields: 0, fire: 0, blink: 0, nextHelper: 0 },
      kittens: [], train: [], mice: [], fx: [], events: [], build: [], draft: [], perks: {},
      wave: 1.9, nextId: 1, kills: 0, parries: 0, longest: 0, trips: 0, score: 0,
      drops: 0, notice: 0, note: '', king: null, stars: 0, flash: 0, result: ''
    };
    // Three neighbourhoods. The first kitten is always visible from the door.
    const a = (rnd(w) - .5) * .7 - 1;
    const sign = rnd(w) < .5 ? -1 : 1;
    const spots = [[a, 182], [a + .65, 352], [a + 1.98, 474], [a + 2.82, 532],
      [a + 4.1, 590], [a + 4.85, 478]];
    const offset = Math.floor(rnd(w) * 6);
    for (let i = 0; i < goal; i++) {
      const [angle, len] = spots[i];
      const pos = point(w.home, angle + (rnd(w) - .5) * .24, len + rnd(w) * 28);
      pos.x *= sign;
      pos.y = clamp(pos.y, -hy + 64, hy - 64);
      w.kittens.push({ ...pos, id: i, skin: R.cats[(offset + i) % 6].id,
        a: 1.57, status: 'lost', wait: 0 });
    }
    return w;
  }
  function spawn(w, kind, pos) {
    const king = kind === 'king';
    const hp = king ? w.level.king : Math.ceil(({ grey: 2, brown: 4, gold: 3 })[kind] * w.level.hp);
    const m = { ...inside(pos), id: w.nextId++, kind, hp, maxHp: hp, a: 0,
      speed: ({ grey: 79, brown: 59, gold: 127, king: 91 })[kind] * w.level.speed,
      stun: 0, flash: 0, lastDash: -1, yarn: 0, burn: 0, state: 'walk', timer: 0 };
    w.mice.push(m);
    return m;
  }
  function spawnWave(w) {
    const pressure = Math.min(4, Math.floor(w.time / 23) + Math.floor(w.saved / 2));
    w.wave = (w.king ? 2.85 : 2.45 - pressure * .29) / w.level.rate;
    if (w.mice.length > 38) return;
    const a = rnd(w) * tau;
    const count = w.king ? 2 : 2 + Math.floor((pressure + rnd(w) * 2) / 2);
    for (let i = 0; i < count; i++) {
      const thief = !w.king && i === 0 && w.time > 6;
      const target = thief ? w.home : w.p;
      let dir = a + i * .34;
      let pos = point(target, dir, thief ? 480 : 356);
      if (distance(inside(pos), target) < 200) {
        dir = toward(target, w.home) + (rnd(w) - .5) * 1.25;
        pos = point(target, dir, 345);
      }
      spawn(w, thief ? 'brown' : pressure >= 1 && rnd(w) < .30 ? 'gold' : 'grey', pos);
    }
  }
  function hit(w, m, damage, push, origin) {
    if (m.hp <= 0) return;
    if (m.kind === 'king' && m.state !== 'stun') damage *= .55;
    m.hp -= damage;
    m.flash = .1;
    if (push && m.kind !== 'king') move(m, toward(origin, m), push);
    if (m.hp > 0) return;
    w.kills++;
    w.score += m.kind === 'king' ? 600 : m.kind === 'grey' ? 10 : 20;
    fx(w, 'burst', m, m.kind === 'gold' ? '#ffe865' : '#fffde9', .38);
    sound(w, 'catch', m.kind === 'king' ? 'gold' : m.kind);
  }
  function pulse(w, p, r, damage, push, color, freeze = 0) {
    ring(w, p, r, color);
    for (const m of w.mice) {
      if (distance(m, p) > r) continue;
      if (freeze && m.kind !== 'king') m.stun = freeze;
      hit(w, m, damage, push, p);
    }
  }
  function shoot(w, from, target, power, color) {
    fx(w, 'shot', from, color, .18, { tx: target.x, ty: target.y });
    hit(w, target, power, 0, from);
  }
  function attacks(w) {
    const { p, home, mice, perks } = w;
    p.fire -= dt;
    home.fire -= dt;
    if (p.fire <= 0) {
      let target = nearest(p, mice, 188);
      if (target) {
        p.fire = perks.claws ? .29 : .46;
        shoot(w, p, target, 2, '#fff094');
        if (w.hero.id === 'siamese') {
          const extra = nearest(p, mice, 226, [target]) || target;
          if (extra.hp > 0) shoot(w, p, extra, 1.5, '#70ffff');
        }
        if (perks.split) {
          const struck = [target];
          for (let n = 0; n < 2; n++) {
            const next = nearest(target, mice, 145, struck);
            if (!next) break;
            shoot(w, target, next, 2, '#fac2ff');
            struck.push(next);
            target = next;
          }
        }
      }
    }
    if (w.saved && home.fire <= 0) {
      const threats = mice.filter(m => m.kind === 'brown');
      const r = perks.fort ? 285 : 167;
      const target = nearest(home, threats, r) || nearest(home, mice, r);
      if (target) {
        home.fire = (1.55 - w.saved * .138) * (perks.fort ? .5 : 1);
        const helpers = w.kittens.filter(k => k.status === 'safe');
        const helper = helpers[home.nextHelper++ % helpers.length];
        helper.lastShot = w.time;
        shoot(w, helper, target, 2, '#88fff2');
      }
    }
    if (perks.yarn) {
      for (const orb of orbs(w)) for (const m of mice) {
        if (m.yarn <= 0 && distance(orb, m) < (m === w.king ? 49 : 28)) {
          m.yarn = .38;
          hit(w, m, 2.5, 24, p);
        }
      }
    }
    if (perks.rocket) for (const fire of w.fx) {
      if (fire.type !== 'fire') continue;
      for (const m of mice) if (m.burn <= 0 && distance(fire, m) < 38) {
        m.burn = .38;
        hit(w, m, 2, 0, fire);
      }
    }
  }
  function orbs(w) { return [0, Math.PI].map(a => point(w.p, a + w.time * 4, 66)); }
  function hurtHome(w, damage) {
    const h = w.home;
    h.blink = .38;
    if (h.shields) {
      h.shields--;
      pop(w, h, '护盾挡住了！', '#adffff');
      ring(w, h, 98, '#97fcff');
      return;
    }
    h.hp = Math.max(0, h.hp - damage);
    w.flash = .24;
    pop(w, h, '猫窝 −' + damage, '#ffada0');
    sound(w, 'panic');
  }
  function hurtCat(w, m) {
    const p = w.p;
    if (p.inv > 0 || p.dash > 0) return;
    p.inv = 1.45;
    if (p.bubble) {
      p.bubble = false;
      p.regen = 9;
      ring(w, p, 76, '#aee9ff');
      return;
    }
    p.hp = Math.max(0, p.hp - 1);
    w.flash = .24;
    sound(w, 'panic');
    pulse(w, p, 89, 1, 65, '#ffb595');
    const last = w.train.pop();
    if (last) {
      last.status = 'lost';
      last.wait = .65;
      w.drops++;
      note(w, '小猫掉队啦，靠近就能接回', 1.6);
    } else pop(w, p, '−1', '#ff9774');
    if (m !== w.king) m.stun = .42;
  }
  function choose(w, index) {
    const card = w.draft[index];
    if (w.phase !== 'draft' || !card) return false;
    w.perks[card.id] = true;
    w.build.push(card);
    w.draft = [];
    w.phase = 'play';
    if (card.id === 'cloak') w.p.bubble = true;
    if (card.id === 'repair') {
      w.p.hp = w.p.maxHp;
      w.home.hp = Math.min(baseHP, w.home.hp + 5);
      w.home.shields = Math.min(3, w.home.shields + 1);
    }
    sound(w, 'evolve');
    if (w.build.length < Math.floor(w.saved / 2)) { offer(w); return true; }
    if (w.saved === goal) {
      w.king = spawn(w, 'king', { x: 0, y: -265 });
      w.king.state = 'aim';
      w.king.timer = 3.2;
      note(w, '鼠王来了！冲刺碰到鼠王可反击', 3);
    }
    return true;
  }
  function deliver(w) {
    const { p, home, train } = w;
    const n = train.length;
    w.trips++;
    w.longest = Math.max(w.longest, n);
    for (const k of train) {
      k.status = 'safe';
      const pos = point(home, w.saved * tau / goal + .5, 74);
      k.x = pos.x;
      k.y = pos.y;
      w.saved++;
    }
    w.score += 150 * n + 75 * n * (n - 1);
    const gained = Math.min(3 - home.shields, n - 1);
    home.shields += gained;
    home.hp = Math.min(baseHP, home.hp + (w.hero.id === 'calico' ? 2 : 0));
    p.hp = Math.min(p.maxHp, p.hp + 1);
    p.charges = p.max;
    p.cd = 0;
    p.inv = 1;
    train.length = 0;
    pulse(w, home, 140 + 68 * n, 3 * n, 86, '#fff793');
    note(w, n === 1 ? '到家了！小猫会帮你守窝' : n + ' 只一起回家！' + (gained ? '护盾 +' + gained : '护盾已满'));
    sound(w, 'tier', n * 5);
    // A full trio can pass two thresholds. Queue any extra draft instead of skipping a reward.
    if (Math.floor(w.saved / 2) > w.build.length) offer(w);
  }
  function offer(w) {
    const pool = R.cards.filter(c => !w.perks[c.id]);
    w.draft = [];
    for (let i = 0; i < 3; i++) w.draft.push(pool.splice(Math.floor(rnd(w) * pool.length), 1)[0]);
    w.phase = 'draft';
  }
  function rescue(w) {
    let leader = w.p;
    for (const k of w.train) {
      const d = distance(k, leader);
      k.running = d > 38;
      if (k.running) move(k, toward(k, leader), Math.min(d - 38, dt * 340));
      leader = k;
    }
    for (const k of w.kittens) {
      if (k.status !== 'lost') continue;
      k.wait = Math.max(0, k.wait - dt);
      if (k.wait > 0 || w.train.length >= capacity || distance(w.p, k) > 43) continue;
      k.status = 'following';
      w.train.push(k);
      w.p.inv = Math.max(w.p.inv, .65);
      if (w.perks.bell) {
        w.p.charges = w.p.max;
        w.p.cd = 0;
        pulse(w, w.p, 145, 3, 62, '#ffeb87');
      }
      ring(w, k, 76, '#ffef9d');
      sound(w, 'relay', w.train.length, w.train.length === 3);
      note(w, ['跟上啦！再接一只可得护盾', '现在回家可得 1 层护盾', '满队啦！快回猫窝'][w.train.length - 1], 1.8);
      const angle = toward(k, w.home);
      for (let j = 0; j < 2 + w.train.length; j++) {
        spawn(w, j === 0 && w.saved ? 'gold' : 'grey', point(k, angle - 1.5 + j * .8, 212 + rnd(w) * 46));
      }
    }
    if (w.train.length && distance(w.p, w.home) <= 67) deliver(w);
  }
  function parry(w, m) {
    m.state = 'stun';
    m.timer = 2.15;
    w.parries++;
    w.score += 120;
    hit(w, m, 18, 0, w.p);
    ring(w, m, 175, '#fff286');
    pop(w, m, '完美反击！', '#fff586');
    sound(w, 'evolve');
  }
  function runHero(w, input) {
    const p = w.p;
    p.inv = Math.max(0, p.inv - dt);
    if (p.charges < p.max && (p.cd -= dt) <= 0) {
      p.charges++;
      p.cd = p.charges < p.max ? R.dashCD : 0;
    }
    if (w.perks.cloak && !p.bubble && (p.regen -= dt) <= 0) p.bubble = true;
    const magnitude = Math.hypot(input.x || 0, input.y || 0);
    p.running = magnitude > .08;
    if (!p.dash && p.running) p.a = Math.atan2(input.y || 0, input.x || 0);
    if (input.dash && !p.dash && p.charges) {
      if (p.charges === p.max) p.cd = R.dashCD;
      p.charges--;
      p.dash = 12;
      p.serial++;
      p.inv = Math.max(.4, p.inv);
      if (w.hero.id === 'white') pulse(w, p, 202, 1, 0, '#a4f1ff', 3.1);
      sound(w, 'skill', w.hero.id, 'fire', 1);
    }
    if (p.dash) {
      if (w.perks.rocket && p.dash % 2 === 0) fx(w, 'fire', p, '#ff7e36', 3);
      fx(w, 'trail', p, w.hero.color, .2);
      move(p, p.a, 12);
      for (const m of w.mice) {
        if (m.hp <= 0 || m.lastDash === p.serial || distance(p, m) > (m === w.king ? 71 : 47)) continue;
        m.lastDash = p.serial;
        if (m === w.king && (m.state === 'aim' || m.state === 'charge')) parry(w, m);
        else hit(w, m, w.perks.claws ? 10 : 5, 15, p);
      }
      if (!--p.dash) {
        if (w.hero.id === 'orange') pulse(w, p, 116, 4, 38, '#ffb543');
        if (w.hero.id === 'blue') pulse(w, p, 175, 2, 144, '#b3ceff');
      }
    } else if (p.running) {
      const speed = w.perks.wind ? 223 : 186 - w.train.length * 14;
      move(p, p.a, speed * dt * Math.min(magnitude, 1));
    }
  }
  function bossStep(w, m) {
    m.timer -= dt;
    const angry = m.hp <= m.maxHp * .5;
    if (m.state === 'aim' && m.timer <= 0) m.state = 'charge';
    if (m.state === 'charge') {
      move(m, toward(m, w.home), (angry ? 415 : 323) * dt);
      if (distance(m, w.p) < 48) hurtCat(w, m);
      if (distance(m, w.home) <= 40) {
        hurtHome(w, 3);
        m.state = 'stun';
        m.timer = 1.4;
      }
    } else if (m.state === 'stun' && m.timer <= 0) {
      m.state = 'retreat';
      const a = w.time * 2.41;
      m.target = point(w.home, a, 250);
      if (angry) for (let j = -1; j <= 1; j++) spawn(w, 'gold', point(w.home, a + j, 365));
    } else if (m.state === 'retreat') {
      move(m, toward(m, m.target), dt * 234);
      if (distance(m, m.target) < 5) {
        m.state = 'aim';
        m.timer = angry ? 1.45 : 2.15;
        sound(w, 'taunt');
      }
    }
  }
  function enemies(w) {
    for (const m of w.mice) {
      m.flash -= dt;
      m.yarn -= dt;
      m.burn -= dt;
      if (m.hp <= 0 || (m.stun -= dt) > 0) continue;
      if (m === w.king) { bossStep(w, m); continue; }
      const thief = m.kind === 'brown';
      const target = thief ? w.home : w.p;
      move(m, toward(m, target), m.speed * dt);
      if (thief && distance(m, w.home) < 41) {
        hurtHome(w, 2);
        m.hp = 0;
      } else if (distance(m, w.p) < 30) hurtCat(w, m);
    }
  }
  function finish(w, win) {
    w.phase = win ? 'won' : 'lost';
    w.result = win ? '全员平安回家！' : w.home.hp <= 0 ? '猫窝被攻破了' : '队长累趴了';
    if (win) {
      w.stars = 1 + Number(w.longest === 3) + Number(w.parries >= 2);
      w.score += Math.max(0, 1500 - Math.floor(w.time * 10)) + w.home.hp * 25;
    }
    sound(w, win ? 'evolve' : 'endRun');
  }
  function step(w, input = {}) {
    if (w.phase !== 'play') return;
    w.time += dt;
    w.notice -= dt;
    w.home.blink -= dt;
    w.flash -= dt;
    w.fx = w.fx.filter(f => (f.left -= dt) > 0);
    runHero(w, input);
    if ((w.wave -= dt) <= 0) spawnWave(w);
    attacks(w);
    enemies(w);
    w.mice = w.mice.filter(m => m.hp > 0);
    if (w.home.hp <= 0 || w.p.hp <= 0) return finish(w, false);
    if (w.king && w.king.hp <= 0) return finish(w, true);
    rescue(w);
  }
  root.GardenWorld = { create, step, choose, nearest, distance, toward, point, orbs, clamp };
  if (typeof module !== 'undefined') module.exports = root.GardenWorld;
})(globalThis);
