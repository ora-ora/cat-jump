// The drawing helpers use CSS pixels in menus and world coordinates in the garden.
(function (root) {
  'use strict';
  const tau = Math.PI * 2;
  const ink = '#513226', cream = '#fff9e4';
  function palette(c, y, h, top, bottom) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    return g;
  }
  function fill(c, color, line, size) {
    if (color) { c.fillStyle = color; c.fill(); }
    if (line) { c.strokeStyle = line; c.lineWidth = size || 1; c.stroke(); }
  }
  function box(c, x, y, w, h, r, color, line, size) {
    r = Math.min(w / 2, h / 2, r);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    fill(c, color, line, size);
  }
  function oval(c, x, y, r, s, color, line, width) {
    c.beginPath();
    c.ellipse(x, y, r, s, 0, 0, tau);
    fill(c, color, line, width);
  }
  function path(c, points, color, line, width) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    if (color) c.closePath();
    fill(c, color, line, width);
  }
  function label(c, str, x, y, size, color = ink, width, border, weight = 800, align = 'center') {
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = weight + ' ' + size + 'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Noto Sans CJK JP",sans-serif';
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = Math.max(2.5, size * .18);
      c.strokeText(str, x, y, width || 2048);
    }
    c.fillStyle = color;
    c.fillText(str, x, y, width || 2048);
  }
  function star(c, x, y, r, color, line, count = 4) {
    const pts = [];
    for (let i=0; i<count*2; i++) {
      const a = i * Math.PI / count - Math.PI/2;
      const rad = i % 2 ? r * (count === 5 ? .52 : .35) : r;
      pts.push([x+Math.cos(a)*rad, y+Math.sin(a)*rad]);
    }
    path(c, pts, color, line, r*.11);
  }
  function heart(c, x, y, r, color, line) {
    c.beginPath();
    c.moveTo(x,y+r*.93);
    c.bezierCurveTo(x-r*.22,y+r*.65,x-r,y+r*.15,x-r,y-r*.36);
    c.bezierCurveTo(x-r,y-r*.98,x-r*.34,y-r*1.12,x,y-r*.5);
    c.bezierCurveTo(x+r*.34,y-r*1.12,x+r,y-r*.98,x+r,y-r*.36);
    c.bezierCurveTo(x+r,y+r*.15,x+r*.22,y+r*.65,x,y+r*.93);
    c.closePath();
    fill(c,color,line,r*.13);
  }
  function icon(c, name, x, y, r, color = cream) {
    c.save(); c.translate(x,y); c.scale(r/10,r/10);
    const dot = (x,y,r) => oval(c,x,y,r,r,color);
    switch (name) {
      case 'paw':
        oval(c,0,3.2,6.9,5,color);
        for (const s of [-1,1]) { dot(s*3.3,-6,2.8); dot(s*8.2,-1.6,2.3); }
        break;
      case 'bolt':
        path(c,[[1,-10],[-8,1],[-1,1],[-4,11],[9,-3],[2,-3],[6,-10]],color); break;
      case 'house':
        path(c,[[-11,-1],[0,-10],[11,-1],[8,-1],[8,8],[2,8],[2,1],[-2,1],[-2,8],[-8,8],[-8,-1]],color); break;
      case 'shield':
        path(c,[[0,-10],[9,-6],[8,2],[5,7],[0,10],[-5,7],[-8,2],[-9,-6]],color); break;
      case 'orbit':
        oval(c,0,0,7.4,7.4,null,color,2); dot(6,-5,3.8); dot(-6,5,3.8); break;
      case 'bell':
        dot(0,-3,6.5); path(c,[[-6,-3],[6,-3],[9,5],[-9,5]],color); dot(0,7,2.5); break;
      case 'wing':
        path(c,[[-8,8],[-4,-5],[11,-10],[7,-3],[2,-2],[7,-2],[3,3],[-2,4],[1,5],[-5,8]],color); break;
      case 'stars':
        star(c,-2,1,9,color); star(c,6,-6,4,color); star(c,6,7,3,color); break;
      case 'heart': heart(c,0,0,9,color); break;
      case 'pause':
        for (const xx of [-7,2]) box(c,xx,-8,5,16,2,color); break;
      case 'sound':
      case 'mute':
        path(c,[[-10,-3],[-6,-3],[-1,-8],[-1,8],[-6,3],[-10,3]],color);
        if (name === 'mute') {
          for (const f of [-1,1]) path(c,[[3,3*f],[9,-3*f]],null,color,2);
        } else for (const a of [5,9]) {
          c.beginPath(); c.arc(0,0,a,-.75,.75); fill(c,null,color,2.1);
        }
        break;
      case 'arrow': path(c,[[-5,-8],[5,0],[-5,8]],null,color,3.5); break;
    }
    c.restore();
  }
  function sprite(c, art, key, x, y, h, flip, frame = 0, frames = 1) {
    const img = art[key];
    if (!img || !img.width) return;
    const sw = img.width / frames, sh = img.height, w = h * sw / sh;
    c.save();
    c.translate(x,y);
    if (flip) c.scale(-1,1);
    c.drawImage(img,frame*sw,0,sw,sh,-w/2,-h,w,h);
    c.restore();
  }
  function shadow(c,x,y,r) { oval(c,x,y,r,r*.32,'rgba(67,61,27,.2)'); }
  function cat(c, art, p, skin, h, t) {
    const running = p.running || p.dash;
    const side = Math.abs(Math.cos(p.a)) > .51;
    const dir = side ? 'side' : Math.sin(p.a) > 0 ? 'front' : 'back';
    const frame = p.dash && side ? 8 : Math.floor(t*14)%8;
    const bounce = running ? Math.abs(Math.sin(t*15)) * h*.09 : Math.sin(t*3+p.x)*h*.018;
    const y = p.y + h*.28;
    shadow(c,p.x,y,h*.4);
    if (p.inv > 0 && !p.dash && Math.sin(t*32) < -.25) c.globalAlpha = .6;
    sprite(c,art,skin + (running ? '_run_' + dir : '_front'),p.x,y-bounce,
      h*(running && side ? .84 : 1),side && Math.cos(p.a)<0 && running,running ? frame : 0,running ? (side ? 9 : 8) : 1);
    c.globalAlpha = 1;
  }
  function house(c,x,y,scale=1) {
    c.save(); c.translate(x,y); c.scale(scale,scale);
    shadow(c,0,14,63);
    box(c,-43,-44,86,62,11,palette(c,-45,63,'#ffdb8c','#ffb164'),'#723323',3);
    for (const s of [-1,1]) {
      box(c,30*s-6,-14,12,17,5,'#865040','#fff0c1',2);
      box(c,30*s-4,-12,8,11,4,'#ffec80');
      path(c,[[s*8,-56],[s*34,-78],[s*41,-40]],'#ed7051','#783527',4);
      path(c,[[s*19,-53],[s*32,-68],[s*35,-47]],'#ffb186');
    }
    box(c,-19,-19,38,44,18,'#7c3f2b','#a95930',3);
    box(c,-14,-13,28,33,14,'#482939');
    box(c,-23,12,46,9,4,'#ffdc98','#9c5527',2);
    c.beginPath(); c.moveTo(-54,-27); c.quadraticCurveTo(-50,-47,0,-71);
    c.quadraticCurveTo(49,-47,54,-27);
    c.quadraticCurveTo(48,-13,33,-24);
    c.quadraticCurveTo(19,-15,0,-23);
    c.quadraticCurveTo(-18,-15,-33,-24);
    c.quadraticCurveTo(-48,-13,-54,-27);
    fill(c,palette(c,-71,50,'#ff9d59','#e45548'),'#76372d',4);
    path(c,[[-41,-37],[0,-62],[36,-40]],null,'#ffb67a',4);
    oval(c,0,-39,16,16,'#ffdd67','#963f2c',3);
    icon(c,'paw',0,-39,10,'#a44d2a');
    c.restore();
  }
  root.GardenPaint = { tau, ink, cream, palette, fill, box, oval, path, label, star, heart, icon,
    sprite, shadow, cat, house };
})(globalThis);
