// Browser adapter. Gameplay, canvas painting and input stay independent of the hosting page.
(function () {
  'use strict';
  const R = window.GardenRules, G = window.GardenWorld, A = window.GardenArena;
  const audio = window.CatAudio;
  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d', { alpha: false });
  const controls = document.getElementById('controls'), status = document.getElementById('announce');
  const loading = document.getElementById('loading');
  const build = window.CAT_BUILD || {};
  const art = {}, keys = new Set();
  function read(key) {
    try { return JSON.parse(localStorage.getItem('garden.v1.' + key)); } catch (_) { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem('garden.v1.' + key, JSON.stringify(value)); } catch (_) { /* optional */ }
  }
  const preferred = read('cat');
  const ui = {
    scene: 'menu', cat: R.cats.some(c => c.id === preferred) ? preferred : 'orange',
    mode: read('mode') === 'hard' ? 'hard' : 'normal', match: null, t: 0, stick: null, goal: null,
    sound: audio.settings.master, offline: !!build.offline,
    bests: { normal: read('normal'), hard: read('hard') }
  };
  let width, height, ratio, view, lastControls = '', lastTime, accumulator = 0;
  let dash = false, dirty = true, unlocked = false, selectAfter = 0;
  const playing = () => ui.scene === 'game' && ui.match.phase === 'play';
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1,rect.width);
    height = Math.max(1,rect.height);
    ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3400000 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    dirty = true;
    lastControls = '';
    clearInput();
  }
  function clearInput() {
    keys.clear();
    ui.goal = ui.stick = null;
    dash = false;
    accumulator = 0;
  }
  function unlock() {
    if (!unlocked || audio.debug().state === 'suspended') audio.unlock();
    unlocked = true;
  }
  function record() {
    const w = ui.match;
    const past = ui.bests[w.mode];
    if (!past || w.score > past.score || w.stars > past.stars) {
      const best = { score: Math.max(w.score, past?.score || 0), stars: Math.max(w.stars,past?.stars || 0) };
      ui.bests[w.mode] = best;
      write(w.mode, best);
    }
  }
  function scene(next) {
    clearInput();
    ui.scene = next;
    audio.setMuffle(next === 'pause');
    if (next === 'menu') {
      ui.match = null;
      audio.setNight(false);
      audio.setIntensity(0);
    }
    dirty = true;
  }
  function action(id) {
    if (id === 'dash') {
      if (playing()) { unlock(); dash = true; }
      return;
    }
    if (id === 'pause' && playing()) { scene('pause'); return; }
    if (performance.now() < selectAfter && (id.startsWith('pick-') || id === 'start' || id === 'menu')) return;
    unlock();
    dirty = true;
    audio.sfx.click();
    if (id === 'sound') {
      ui.sound = !ui.sound;
      audio.set('master', ui.sound);
    } else if (id === 'guard' && !ui.offline) {
      window.location.href = 'guard.html';
    } else if (id === 'help') scene('help');
    else if (id === 'back' || id === 'menu') scene('menu');
    else if (id === 'resume') scene('game');
    else if (id === 'start') {
      scene('game');
      ui.match = G.create(ui.cat, Math.floor(Math.random() * 4294967296), ui.mode);
      audio.setNight(false);
      audio.setIntensity(1);
      status.textContent = '出发！找到六只小猫，护送回家。';
    } else if (id.startsWith('cat-')) {
      ui.cat = id.slice(4);
      write('cat',ui.cat);
    } else if (id.startsWith('mode-')) {
      ui.mode = id.slice(5);
      write('mode',ui.mode);
    } else if (id.startsWith('pick-') && ui.match) {
      if (G.choose(ui.match,Number(id.slice(5)))) {
        clearInput();
        selectAfter = performance.now() + 180;
        audio.setMuffle(ui.match.phase === 'draft');
        flush();
      }
    }
  }
  function syncButtons(buttons) {
    const signature = buttons.map(b => b.id + b.desc + b.pressed).join('|');
    if (lastControls === signature) return;
    lastControls = signature;
    const focused = document.activeElement?.dataset?.control;
    controls.textContent = '';
    for (const b of buttons) {
      const el = document.createElement('button');
      el.type = 'button';
      el.dataset.control = b.id;
      el.setAttribute('aria-label',b.desc);
      if (b.pressed !== undefined) el.setAttribute('aria-pressed',b.pressed);
      Object.assign(el.style, {left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px'});
      if (b.id === 'dash') {
        el.addEventListener('pointerdown', e => { e.preventDefault(); action(b.id); });
        el.addEventListener('click', e => { if (!e.detail) action(b.id); });
      } else el.addEventListener('click', () => {
        // Ignore clicks queued on a control that has already left the screen.
        if (el.parentNode === controls) action(b.id);
      });
      controls.appendChild(el);
      if (b.id === focused) el.focus({preventScroll:true});
    }
  }
  function canvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function mapGoal(x,y,map) {
    const w=ui.match;
    const dest={
      x:G.clamp((x-map.x-map.w/2)*2*R.hx/(map.w-12),-R.hx,R.hx),
      y:G.clamp((y-map.y-map.h/2)*2*R.hy/(map.h-12),-R.hy,R.hy)
    };
    const options=[w.home,...w.kittens.filter(k=>k.status==='lost')];
    if(w.king)options.push(w.king);
    return G.nearest(dest,options,145) || dest;
  }
  function floorGoal(x,y) {
    const w=ui.match, pos=A.unproject(view.cam,x,y);
    const marker=G.nearest({x,y},view.cam.hotspots || [],28);
    if (marker) return marker.target;
    const targets=[w.home,...w.kittens.filter(k=>k.status==='lost')];
    if(w.king)targets.push(w.king);
    // A tap on the floating heart should select the kitten as well as the sprite.
    for (const k of targets) if (Math.abs(k.x-pos.x)<40 && pos.y>k.y-78 && pos.y<k.y+32) return k;
    return pos;
  }
  canvas.addEventListener('pointerdown',e=>{
    if (!playing() || ui.stick || !view?.map || e.button !== 0) return;
    e.preventDefault(); unlock();
    const {x,y}=canvasPoint(e), m=view.map;
    if (x>=m.x && x<=m.x+m.w && y>=m.y && y<=m.y+m.h) {
      ui.goal=mapGoal(x,y,m);
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    ui.goal=null;
    ui.stick={id:e.pointerId,x,y,dx:0,dy:0,moved:false,focus:floorGoal(x,y)};
  });
  canvas.addEventListener('pointermove',e=>{
    const s=ui.stick;
    if(!s || s.id!==e.pointerId)return;
    const q=canvasPoint(e), x=q.x-s.x,y=q.y-s.y,len=Math.hypot(x,y);
    if(len<7 && !s.moved)return;
    s.moved=true;
    s.dx=x/Math.max(31,len);
    s.dy=y/Math.max(31,len);
  });
  function release(e) {
    const s=ui.stick;
    if(!s || s.id!==e.pointerId)return;
    if(!s.moved && e.type==='pointerup' && playing())ui.goal=s.focus;
    ui.stick=null;
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release);
  window.addEventListener('contextmenu',e=>e.preventDefault());
  const moveCodes=['KeyW','KeyS','KeyA','KeyD','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'];
  window.addEventListener('keydown',e=>{
    const code=e.code;
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(code==='Escape'||code==='KeyP'){
      if(e.repeat)return;
      if(ui.scene==='pause')action('resume');
      else if(ui.scene==='help')action('back');
      else if(playing())action('pause');
    }else if(playing()){
      if(moveCodes.includes(code)) {
        e.preventDefault(); keys.add(code); ui.goal=null;
      }else if(['Space','ShiftLeft','ShiftRight'].includes(code)){
        e.preventDefault(); if(!e.repeat)action('dash');
      }
    }else if(ui.scene==='game' && ui.match.phase==='draft' && /^Digit[123]$/.test(code)){
      if(!e.repeat)action('pick-'+(Number(code.slice(-1))-1));
    }else if(ui.scene==='menu'&&code==='Enter'&&document.activeElement?.tagName!=='BUTTON'&&!e.repeat)action('start');
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('resize',resize);
  function interrupt() {
    if(playing())action('pause');
    clearInput();
    lastTime=undefined;
  }
  window.addEventListener('blur',interrupt);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();});
  function input() {
    const on=(a,b)=>Number(keys.has(a)||keys.has(b));
    let x=on('KeyD','ArrowRight')-on('KeyA','ArrowLeft');
    let y=on('KeyS','ArrowDown')-on('KeyW','ArrowUp');
    const w=ui.match, p=w.p, s=ui.stick;
    if (s?.moved) {x=s.dx; y=s.dy;}
    else if(!x && !y && ui.goal){
      const dest=ui.goal;
      if(G.distance(p,dest)<5 || (dest.status && dest.status!=='lost') || (dest===w.home && G.distance(p,dest)<45)){
        ui.goal=null;
      }else {x=dest.x-p.x;y=dest.y-p.y;}
    }
    if(!x && !y && dash && w.king && ['aim','charge'].includes(w.king.state)){
      x=w.king.x-p.x; y=w.king.y-p.y;
    }
    const result={x,y,dash};
    dash=false;
    return result;
  }
  function flush() {
    const w=ui.match;
    for(const [name,...args] of w.events)audio.sfx[name](...args);
    w.events.length=0;
    audio.setNight(!!w.king);
    audio.setIntensity(w.king?3:w.saved>=2?2:1);
  }
  function frame(now) {
    const delta=lastTime===undefined?0:Math.min(.1,(now-lastTime)/1000);
    lastTime=now;
    ui.t+=delta;
    if(playing()) {
      accumulator+=delta;
      const w=ui.match;
      while(accumulator>=R.dt && playing()){
        G.step(w,input());
        accumulator-=R.dt;
      }
      flush();
      if(!playing()){
        clearInput();
        selectAfter=performance.now()+230;
        audio.setMuffle(true);
        if(w.phase==='draft') status.textContent='挑选一份礼物。';
        else {record(); status.textContent=w.result+'，得分 '+w.score;}
      }
      dirty=true;
    }
    if(dirty || ui.scene==='menu'){
      view=window.GardenView.draw(ctx,art,ui,width,height);
      syncButtons(view.buttons);
      dirty=false;
    }
    requestAnimationFrame(frame);
  }
  function load(id) {
    return new Promise((resolve,reject)=>{
      const image=new Image();
      image.onload=()=>{art[id]=image;resolve();};
      image.onerror=()=>reject(new Error(id));
      image.src=window.CAT_SPRITES?.[id] || 'img/'+id+'.webp?v='+(build.sha||'dev');
    });
  }
  const files=['grass','tree','tree_fruit','bush','fence','flowerbed','stones'];
  for(const {id} of R.cats)for(const name of ['front','run_front','run_side','run_back'])files.push(id+'_'+name);
  for(const id of ['grey','brown','gold'])for(const name of ['front','side','back'])files.push('m_'+id+'_'+name);
  Promise.all(files.map(load)).then(()=>{
    art.background=A.backdrop(document.createElement('canvas'),art);
    resize();
    loading.remove();
    requestAnimationFrame(frame);
  }).catch(err=>{
    loading.textContent='花园素材加载失败，请重新打开游戏。';
    console.error(err);
  });
})();
