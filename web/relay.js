// 追铃赛。规则只使用游戏内时钟，暂停、后台停留和低帧率不会跳过判定。
(function (root) {
  "use strict";
  var DURATION = 60, DOUBLE_AT = 45, WINDOW = 4, TAU = 2 * Math.PI;

  function create() {
    return {
      points: 0, gold: 0, violet: 0, streak: 0, longest: 0, bursts: 0,
      targets: [], nextAt: 0, hit: false, pop: null
    };
  }

  // 用 8 个键盘方向找落点。先选合适的距离，地形狭窄时逐步收短。
  function place(r, now, cat, scale, clear, random) {
    var dirs = [0, 1, 2, 3, 4, 5, 6, 7];
    for (var i = dirs.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1)), tmp = dirs[i]; dirs[i] = dirs[j]; dirs[j] = tmp;
    }
    var first = r.gold + r.violet === 0;
    var life = now < 20 ? 1.6 : now < DOUBLE_AT ? 1.2 : 0.95;
    for (var dist = 124; dist >= 64; dist -= 20) {
      for (i = 0; i < dirs.length; i++) {
        var a = dirs[i] * TAU / 8;
        var x = cat.x + Math.cos(a) * scale * dist, y = cat.y + Math.sin(a) * scale * dist;
        var gold = r.targets[0];
        if (gold && Math.hypot(x - gold.x, y - gold.y) < 90 * scale) continue;
        if (!clear(x, y)) continue;
        r.targets.push({ x: x, y: y, value: gold ? 3 : 1, radius: (gold ? 22 : 29) * scale,
          born: now, until: now + (gold ? life : WINDOW) });
        if (first || gold) return;
      }
    }
    if (!r.targets.length) r.nextAt = now + 0.25;
  }

  function tick(r, now, cat, scale, dashing, clear, random) {
    if (now >= DURATION) return;
    if (r.pop && now - r.pop.at > 0.65) r.pop = null;
    if (r.targets.length === 2 && now >= r.targets[1].until) r.targets.pop();
    var gold = r.targets[0];
    if (gold && (now >= gold.until || Math.hypot(gold.x - cat.x, gold.y - cat.y) > 230 * scale)) {
      r.streak = 0;
      r.targets.length = 0;
    }
    if (!dashing && !r.targets.length && now >= r.nextAt) place(r, now, cat, scale, clear, random);
  }

  // 检测完整位移线段，即使一帧跨过铃铛也能命中。每次冲刺只计一枚。
  function sweep(r, now, x0, y0, x1, y1) {
    if (r.hit || now >= DURATION) return null;
    var dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy;
    if (!len2) return null;
    var target = null, nearest = Infinity;
    for (var i = 0; i < r.targets.length; i++) {
      var b = r.targets[i];
      if (now >= b.until) continue;
      var t = Math.min(1, Math.max(0, ((b.x - x0) * dx + (b.y - y0) * dy) / len2));
      if (t < nearest && Math.hypot(b.x - x0 - dx * t, b.y - y0 - dy * t) <= b.radius) {
        target = b; nearest = t;
      }
    }
    if (!target) return null;
    var violet = target.value === 3;
    if (violet) r.violet++; else r.gold++;
    r.hit = true;
    r.streak++;
    r.longest = Math.max(r.longest, r.streak);
    var burst = r.streak % 3 === 0;
    if (burst) r.bursts++;
    var gain = (target.value + (burst ? 5 : 0)) * (now >= DOUBLE_AT ? 2 : 1);
    r.points += gain;
    r.targets.length = 0;
    r.nextAt = now + 0.22;
    r.pop = { x: target.x, y: target.y, at: now, gain: gain, burst: burst, violet: violet };
    return r.pop;
  }

  function miss(r, now) {
    r.streak = 0;
    r.targets.length = 0;
    r.nextAt = now + 0.1;
  }

  // 金色圆铃与紫色星铃同时用轮廓和分值区分。外圈显示剩余时间。
  function drawBell(g, b, t, x, y, size, still) {
    var bright = b.value === 3, ink = bright ? "#462765" : "#77351a";
    var fill = bright ? "#c396ff" : "#ffc63a", light = bright ? "#f6daff" : "#fff8a6";
    var left = (b.until - t) / (b.until - b.born);
    g.save(); g.translate(x, y); g.scale(size, size);
    g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.arc(0, 0, 25, 0, TAU);
    g.fillStyle = bright ? "rgba(72,36,113,.82)" : "rgba(118,62,10,.78)"; g.fill();
    g.lineWidth = 2; g.strokeStyle = "#ffffee"; g.stroke();
    g.beginPath(); g.arc(0, 0, 22, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, left));
    g.strokeStyle = fill; g.lineWidth = 3; g.stroke();
    g.save();
    if (!still) { g.translate(0, Math.sin(t * 5) * 1.2); g.rotate(Math.sin(t * 6) * 0.12); }
    g.strokeStyle = ink; g.lineWidth = 2;
    g.beginPath(); g.arc(0, -12, 4, 0, TAU); g.fillStyle = light; g.fill(); g.stroke();
    g.beginPath(); g.arc(0, 11, 4, 0, TAU); g.fillStyle = fill; g.fill(); g.stroke();
    var color = g.createLinearGradient(-10, -10, 10, 10);
    color.addColorStop(0, "#fff"); color.addColorStop(0.42, light); color.addColorStop(0.7, fill);
    color.addColorStop(1, bright ? "#8252e1" : "#f58c2d");
    g.fillStyle = color;
    g.beginPath(); g.moveTo(-13, 8); g.quadraticCurveTo(-10, 6, -10, 0);
    g.bezierCurveTo(-10, -15, 10, -15, 10, 0); g.quadraticCurveTo(10, 6, 13, 8);
    g.quadraticCurveTo(14, 12, 0, 11); g.quadraticCurveTo(-14, 12, -13, 8);
    g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-11, 7); g.lineTo(11, 7); g.stroke();
    if (bright) {
      g.fillStyle = "#7444b6"; g.beginPath();
      for (var j = 0; j < 8; j++) {
        var a = j * TAU / 8, rad = j % 2 ? 2.2 : 6;
        g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad - 1);
      }
      g.closePath(); g.fill();
    }
    g.restore();
    g.fillStyle = ink; g.strokeStyle = "#fff9e6"; g.lineWidth = 1.6;
    g.beginPath(); g.arc(18, 16, 12, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = "#fff"; g.textBaseline = "middle"; g.textAlign = "center";
    g.font = "900 14px system-ui,sans-serif";
    g.fillText("+" + b.value * (t >= DOUBLE_AT ? 2 : 1), 18, 16);
    g.restore();
  }

  function draw(g, r, t, sx, sy, unit, still) {
    var size = Math.max(0.85, Math.min(1.32, unit * 0.8));
    r.targets.forEach(function (b) { drawBell(g, b, t, sx(b.x), sy(b.y), size, still); });
    if (!r.pop) return;
    var p = r.pop, k = Math.min(1, (t - p.at) / 0.65);
    g.save(); g.translate(sx(p.x), sy(p.y)); g.globalAlpha = 1 - k * k;
    if (!still) {
      g.beginPath(); g.arc(0, 0, unit * (p.burst ? 156 : 46) * (1 - (1 - k) * (1 - k)) + 1, 0, TAU);
      g.strokeStyle = p.violet ? "#edd6ff" : "#fff5a8"; g.lineWidth = (1 - k) * 6 + 1; g.stroke();
    }
    g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    g.font = "900 " + Math.round(size * (p.burst ? 24 : 20)) + "px system-ui,sans-serif";
    var label = (p.burst ? "三连！" : "") + "+" + p.gain;
    var y = -size * (40 + (still ? 0 : 22 * k));
    g.strokeStyle = p.violet ? "#4c2b75" : "#723914"; g.lineWidth = 5; g.strokeText(label, 0, y);
    g.fillStyle = "#fff5b0"; g.fillText(label, 0, y); g.restore();
  }

  var api = { duration: DURATION, doubleAt: DOUBLE_AT, create: create, tick: tick, sweep: sweep, miss: miss, draw: draw };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BellRelay = api;
})(typeof window === "undefined" ? null : window);
