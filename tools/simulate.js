// Reproducible playtest with no renderer. Usage: node tools/simulate.js [number of seeds]
'use strict';
const R = require('../web/src/rules.js');
const G = require('../web/src/world.js');

function play(cat, mode, seed, limit, useDash) {
  const w = G.create(cat, seed, mode);
  for (let i = 0; i < 150 / R.dt; i++) {
    if (w.phase === 'draft') {
      const index = w.draft.findIndex(c => ['claws', 'yarn', 'fort', 'rocket'].includes(c.id));
      G.choose(w, Math.max(0, index));
      continue;
    }
    if (w.phase !== 'play') break;
    const { p, king } = w;
    const lost = w.kittens.filter(k => k.status === 'lost');
    const goal = king || (lost.length && w.train.length < limit ? G.nearest(p, lost) : w.home);
    const angle = G.toward(p, goal), distance = G.distance(p, goal);
    const dash = king ? king.state === 'aim' && distance < 198 : distance > 168;
    const stop = king ? distance < (king.state === 'aim' ? 55 : 94) : distance < 8;
    G.step(w, { x: stop ? 0 : Math.cos(angle), y: stop ? 0 : Math.sin(angle), dash: dash && useDash });
    w.events.length = 0;
  }
  return w;
}
module.exports = play;
if (require.main === module) {
  const n = Number(process.argv[2] || 10);
  const rows = [];
  for (const level of ['normal', 'hard']) for (const dash of [true, false]) for (const limit of [1,2,3]) {
    const runs = R.cats.flatMap(c => Array.from({ length: n }, (_,i) => play(c.id,level,i*34493,limit,dash)));
    const win = runs.filter(w => w.phase === 'won');
    const mean = (list, key) => list.length ? (list.reduce((a,w) => a+w[key],0)/list.length).toFixed(1) : '—';
    rows.push({ level, dash, limit, count: runs.length, won: win.length, winSeconds: mean(win,'time'),
      drops: mean(runs,'drops'), parries: mean(runs,'parries'), timedOut: runs.filter(w => w.phase === 'play').length });
  }
  console.table(rows);
}
