(function (root) {
  'use strict';
  const R = root.GardenRules, G = root.GardenWorld;
  const {tau,ink,cream,fill,box,oval,path,label,star,heart,icon,sprite,shadow,cat,house} = root.GardenPaint;
  const {hx,hy} = R;
  const {distance,point,toward,nearest,clamp} = G;
  const margin = 265;
  // Stable background. Neither repainting nor decorative randomness alters a match.
  function backdrop(canvas, art) {
    const w = hx + margin, h = hy + margin;
    canvas.width = 2*w; canvas.height = 2*h;
    const c = canvas.getContext('2d');
    c.translate(w,h); c.lineCap = c.lineJoin = 'round';
    c.fillStyle = '#86c96b'; c.fillRect(-w,-h,w*2,h*2);
    let seed=431;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i=0; i<220; i++) {
      const x=(rnd()*2-1)*w, y=(rnd()*2-1)*h, r=60+rnd()*120;
      oval(c,x,y,r,r*.76,i%2?'#e9f47028':'#26af6825');
    }
    for (let i=0; i<68; i++) {
      const a=i/68*tau;
      const x=Math.cos(a)*(hx+38), y=Math.sin(a)*(hy+33);
      sprite(c,art,'grass',x,y,26);
    }
    for(let i=0; i<7; i++) {
      const a=i*tau/7+.35, len=610+Math.cos(2*a)*92;
      c.save(); c.translate(0,0); c.rotate(a);
      const road = (color,width) => {
        c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(275,75,327,-44,len,8);
        fill(c,null,color,width);
      };
      road('#97c767',74); road('#d7d781',67); road('#e7d787',56);
      for(let j=0; j<93; j++) {
        const s=rnd();
        oval(c,s*len,3*(1-s)*s*((1-s)*75-44*s) + rnd()*50-23,
          1+rnd()*4,1+rnd()*2,j%2?'#f4e6a4':'#dac67c');
      }
      c.restore();
    }
    for (let i=0; i<2350; i++) {
      const x=(rnd()*2-1)*w, y=(rnd()*2-1)*h;
      if (i%12===0) sprite(c,art,'grass',x,y,12+rnd()*10);
      else if(i%5===0) {
        const color = ['#fff5c3','#ffd468','#ffd7ea'][i%3];
        for(let j=0;j<4;j++) oval(c,x+Math.cos(j*1.57)*3,y+Math.sin(j*1.57)*2.6,2.1,1.8,color);
        oval(c,x,y,1.9,1.6,'#fa9447');
      } else {
        path(c,[[x-3,y-3],[x,y],[x+4,y-5]],null,i%3?'#62ac4d75':'#daee8fba',2);
      }
    }
    for(const s of [-1,1]) {
      for(let j=-w;j<w;j+=86) {
        sprite(c,art,rnd()<.32?'tree_fruit':'tree',j,s*(hy+173),128+rnd()*50);
        sprite(c,art,'bush',j+21,s*(hy+99),69+rnd()*25);
        sprite(c,art,'fence',j,s*(hy+28)+13,39);
      }
      for(let j=-hy-100;j<hy+200;j+=80) {
        sprite(c,art,rnd()<.32?'tree_fruit':'tree',s*(hx+164),j,145+rnd()*30);
        sprite(c,art,rnd()<.7?'bush':'flowerbed',s*(hx+69),j,70);
      }
    }
    for(let i=0;i<38;i++) {
      const a=i*2.4, len=275+rnd()*285;
      const p=point({x:0,y:0},a,len);
      sprite(c,art,['grass','flowerbed','stones','grass'][i%4],p.x,p.y,25+rnd()*23);
    }
    oval(c,0,0,135,111,'#fae89b','#d0c674',5);
    oval(c,0,0,118,96,'#edcb7e','#f4dc91',3);
    for(const s of [-1,1]){
      sprite(c,art,'fence',s*72,-56,32);
      sprite(c,art,'flowerbed',s*75,-36,35);
    }
    return canvas;
  }
  function camera(w,width,height) {
    const k = clamp(Math.min(width/570, height/500),.54,1.16);
    const xlim=Math.max(0,hx+margin-width/2/k-2);
    const ylim=Math.max(0,hy+margin-height/2/k-2);
    const x = clamp(w.p.x*.93,-xlim,xlim), y = clamp(w.p.y*.93,-ylim,ylim);
    return {x,y,k,width,height};
  }
  function project(cam,p) {
    return {x:(p.x-cam.x)*cam.k+cam.width/2,y:(p.y-cam.y)*cam.k+cam.height/2};
  }
  function unproject(cam,x,y) {
    return {x:clamp((x-cam.width/2)/cam.k+cam.x,-hx,hx),
      y:clamp((y-cam.height/2)/cam.k+cam.y,-hy,hy)};
  }
  function crown(c,x,y,r) {
    c.save(); c.translate(x,y); c.scale(r/20,r/20);
    path(c,[[-16,7],[-21,-12],[-8,-5],[0,-17],[8,-5],[21,-12],[16,7]],
      '#ffcf43','#7c3226',3);
    box(c,-16,4,32,6,2,'#ffef74','#914528',2);
    oval(c,0,-2,3.5,4,'#f05b45');
    c.restore();
  }
  function mouse(c,art,w,m) {
    const boss=m===w.king, size=boss?85:m.kind==='brown'?43:34;
    const side=Math.abs(Math.cos(m.a))>.5;
    const dir=side?'side':Math.sin(m.a)>0?'front':'back';
    const col=boss?'gold':m.kind;
    const x=m.x, y=m.y+size*.3;
    shadow(c,x,y,size*.48);
    const bob=m.stun>0||boss?0:Math.abs(Math.sin(w.time*15+m.id))*4;
    if(m.flash>0)c.globalAlpha=.65;
    sprite(c,art,'m_'+col+'_'+(boss?'front':dir),x,y-bob,size*(side&&!boss?.81:1),Math.cos(m.a)<0);
    c.globalAlpha=1;
    if (boss) {
      crown(c,x,y-size+1,27);
      if(m.state==='stun') for(let i=0;i<3;i++) {
        const a=w.time*6+i*tau/3;
        star(c,x+40*Math.cos(a),y-size-10+Math.sin(a)*7,10,'#fff68f','#c16e24',5);
      }
    } else if (m.stun>0) {
      oval(c,x,m.y,27,26,'#77dfff66','#d2ffff',2);
    } else if (m.kind==='brown') {
      oval(c,x,y-size-9,11,11,'#af4138','#fff0c0',2);
      icon(c,'house',x,y-size-9,6);
    }
  }
  function effects(c,w,front) {
    for (const f of w.fx) {
      const t=f.left/f.life, u=1-t, {x,y,color}=f;
      c.globalAlpha=Math.min(1,t*2);
      if (front) {
        if(f.type==='burst')for(let i=0;i<6;i++){
          const q=point(f,i*tau/6,8+u*32);
          star(c,q.x,q.y,4+t*6,color);
        }
        if(f.type==='word')label(c,f.text,x,y-58-u*44,23,color,240,ink);
        if(f.type==='shot'){
          const end=[f.tx,f.ty-6];
          path(c,[[x,y-8],end],null,color,5*t+1);
          path(c,[[x,y-8],end],null,'#fff',2*t);
          star(c,...end,6+9*t,'#fff8bd');
        }
      } else {
        if(f.type==='trail')oval(c,x,y,22*t,20*t,color);
        if(f.type==='fire'){
          oval(c,x,y,25,14,'#e94d2266');
          star(c,x,y-8+Math.cos(w.time*14+x)*3,19,'#ffaf39','#f06537');
        }
        if(f.type==='ring')oval(c,x,y,f.r*(1-t*t),f.r*.86*(1-t*t),null,color,2+6*t);
      }
    }
    c.globalAlpha=1;
  }
  function pointer(c,cam,p,target,kind) {
    const q=project(cam,target), a=project(cam,p);
    const left=29, right=cam.width-29;
    const top=Math.min(cam.height*.4,cam.height<490?110:148);
    const bottom=cam.height-Math.min(cam.height*.34,cam.height<490?103:150);
    if(q.x>=left && q.x<=right && q.y>=top && q.y<=bottom)return;
    const dx=q.x-a.x, dy=q.y-a.y;
    const k=clamp(Math.min((dx<0?left-a.x:right-a.x)/(dx||.0001),
      (dy<0?top-a.y:bottom-a.y)/(dy||.0001)),0,1);
    const x=clamp(a.x+dx*k,left,right), y=clamp(a.y+dy*k,top,bottom);
    const color=kind==='house'?'#168d89':kind==='king'?'#b43435':'#e58435';
    c.save(); c.translate(x,y); c.rotate(Math.atan2(dy,dx));
    path(c,[[10,-10],[25,0],[10,10]],color,cream,2.5); c.restore();
    oval(c,x,y,17,17,color,cream,2.5);
    if(kind==='king')crown(c,x,y+1,10);
    else icon(c,kind,x,y,10);
    return {x,y,target};
  }
  function scene(c,art,ui,cam) {
    const w=ui.match, {width,height,k}=cam, p=w.p, t=w.time, boss=w.king;
    const lost=w.kittens.filter(q=>q.status==='lost');
    const target=nearest(p,lost);
    c.fillStyle='#6cac62'; c.fillRect(0,0,width,height);
    c.save(); c.translate(width/2-cam.x*k,height/2-cam.y*k); c.scale(k,k);
    c.drawImage(art.background,-hx-margin,-hy-margin);
    if(w.saved>=2) {
      c.fillStyle=boss?'#29255f66':w.saved>=4?'#c9675342':'#ffb84521';
      c.fillRect(-hx-margin,-hy-margin,2*(hx+margin),2*(hy+margin));
    }
    const markers=[];
    cam.hotspots=[];
    if (w.train.length) {
      markers.push([w.home,'house']);
      c.setLineDash([2,18]); c.lineDashOffset=t*44;
      path(c,[[p.x,p.y],[0,0]],null,'#f7fff9',7);
      c.setLineDash([]);
    }
    if(target && w.train.length<R.capacity) markers.push([target,'paw']);
    if(boss)markers.push([boss,'king']);
    if(boss && ['aim','charge'].includes(boss.state)){
      path(c,[[0,0],[boss.x,boss.y]],null,'#f34543aa',67);
      c.setLineDash([14,11]); c.lineDashOffset=-t*56;
      path(c,[[boss.x,boss.y],[0,0]],null,'#ffc39c',5); c.setLineDash([]);
      oval(c,boss.x,boss.y,63+4*Math.sin(t*10),62,null,'#fff3b2',4);
    }
    if(ui.goal){
      oval(c,ui.goal.x,ui.goal.y,17,13,null,cream,3);
      icon(c,'paw',ui.goal.x,ui.goal.y,8);
    }
    const h=w.home;
    oval(c,0,0,68,65,h.blink>0?'#ff9254ae':'#fcffef37',w.train.length?'#97fff7':'#fff4cd',4);
    if(h.shields)oval(c,0,0,92,88,'#82fff122','#99fffa',4);
    effects(c,w,false);
    const actors = [{ y: 0, draw:()=>house(c,0,0) }];
    for(const q of w.kittens) {
      if(q.status==='lost'){
        const r=38+Math.sin(t*4+q.id)*4;
        oval(c,q.x,q.y,r,r*.76,'#ffdf5973',cream,3);
        const yy=q.y-55+Math.sin(t*4)*4;
        oval(c,q.x,yy,15,15,'#fffdf1','#cb772d',2);
        heart(c,q.x,yy,8,'#fa5c65');
      }
      const jump = q.lastShot && t-q.lastShot < .3 ? 9*Math.sin((t-q.lastShot)*Math.PI/.3) : 0;
      actors.push({ y:q.y, draw:()=>cat(c,art,jump ? {...q,y:q.y-jump} : q,q.skin,q.status==='safe'?30:39,t) });
    }
    for(const m of w.mice) actors.push({y:m.y,draw:()=>mouse(c,art,w,m)});
    actors.sort((a,b)=>a.y-b.y);
    for(const a of actors)a.draw();
    oval(c,p.x,p.y+7,31,16,'#fff49978','#fffcef',3);
    if(p.bubble)oval(c,p.x,p.y-10,44,47,'#97e2ff44','#bdffff',3);
    cat(c,art,p,w.hero.id,64,t);
    const tipY=p.y-60+Math.sin(t*4)*2;
    path(c,[[p.x-8,tipY-6],[p.x+8,tipY-6],[p.x,tipY+3]],'#fa9141',cream,2);
    if(w.perks.yarn)for(const q of G.orbs(w)){
      oval(c,q.x,q.y,14,14,'#f67b73','#a24137',2);
      for(let i=-1;i<=1;i++) path(c,[[q.x-6+i*4,q.y-6],[q.x+4+i*4,q.y+6]],null,'#ffbca2',2);
    }
    effects(c,w,true);
    c.restore();
    if(w.flash>0){
      const g=c.createRadialGradient(width/2,height/2,0,width/2,height/2,Math.hypot(width,height)/2);
      g.addColorStop(.42,'#ed473b00'); g.addColorStop(1,'rgba(238,65,61,'+w.flash*2+')');
      c.fillStyle=g; c.fillRect(0,0,width,height);
    }
    for(const [q,kind] of markers){
      const spot = pointer(c,cam,p,q,kind);
      if (spot) cam.hotspots.push(spot);
    }
  }
  root.GardenArena={scene,camera,backdrop,project,unproject,crown};
})(globalThis);
