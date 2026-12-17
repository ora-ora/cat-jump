(function (root) {
  'use strict';
  const R = root.GardenRules, G = root.GardenWorld, A = root.GardenArena;
  const {tau,ink,cream,palette,fill,box,oval,path,label,star,heart,icon,sprite,shadow,house} = root.GardenPaint;
  const mint='#208876', dark='#294d42', red='#ba4930';
  const hero = id => R.cats.find(cat=>cat.id===id);
  const clock = t => Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
  function button(c,x,y,w,h,text,variant='light',size=17){
    const colors={
      light:['#fffef1','#ffedbf','#dbb478',ink], green:['#46bf98','#219b77','#10684d',cream],
      gold:['#ffe277','#ffad31','#cc682b','#673317'], red:['#ff9c71','#ff775e','#c04d35',cream]
    }[variant];
    const r=Math.min(18,h*.39);
    box(c,x,y+4,w,h,r,colors[2],ink,2);
    box(c,x,y,w,h,r,palette(c,y,h,colors[0],colors[1]),ink,2);
    box(c,x+3,y+3,w-6,h-6,r-3,null,'#ffffff73',2);
    if(text)label(c,text,x+w/2,y+h/2,size,colors[3],w-15);
  }
  function panel(c,x,y,w,h) {
    box(c,x,y+9,w,h,29,'#59322646');
    box(c,x,y+4,w,h,28,'#d7964d',ink,3);
    box(c,x,y,w,h,28,palette(c,y,h,'#fffef3','#fff0cb'),ink,3);
    box(c,x+6,y+6,w-12,h-12,22,null,'#ecc37c',1.7);
  }
  function area(c,view,x,y,k) {
    c.save(); c.translate(x,y); c.scale(k,k);
    return (id,desc,dx,dy,w,h,pressed) => {
      view.buttons.push({id,desc,x:x+dx*k,y:y+dy*k,w:w*k,h:h*k,pressed});
    };
  }
  function landscape(c,art,w,h,t,ground){
    c.fillStyle=palette(c,0,ground,'#71d4ee','#fff2bf'); c.fillRect(0,0,w,h);
    const sun=Math.min(80,w*.105);
    oval(c,w*.83,ground*.34,sun*1.32,sun*1.32,'#fffacc5e');
    oval(c,w*.83,ground*.34,sun,sun,'#ffec97');
    for(let i=0;i<9;i++){
      const x=((i*321+t*6)%(w+260))-130, y=ground*(.18+.56*((i*3)%7)/7);
      const r=20+12*Math.cos(i*1.2);
      for(const [dx,dy,rad] of [[-1,0,.86],[0,-.39,1.24],[1.2,0,.74]])
        oval(c,x+dx*r,y+dy*r,r*rad,r*rad*.82,'#fffef2cc');
    }
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      oval(c,w*(i/4-.08)+Math.sin(i)*54,ground+65,w*.29,110+Math.cos(i*2+j)*31-j*22,
        j?'#94d781':'#9ddab0');
    }
    c.fillStyle=palette(c,ground,h-ground,'#bce969','#68be73');
    c.fillRect(0,ground,w,h-ground);
    const f=Math.min(68,ground*.16);
    for(let i=-f;i<w+f*2;i+=f*2.2)sprite(c,art,'fence',i,ground+f*.48,f);
    for(const side of [0,1]){
      const x=side*w, dir=side?-1:1;
      const z=Math.min(ground*.76,w*.39);
      sprite(c,art,side?'tree':'tree_fruit',x+dir*z*.1,ground+14,z);
      sprite(c,art,'bush',x+dir*z*.13,ground+f*1.2,z*.39);
      sprite(c,art,'flowerbed',x+dir*z*.41,ground+f*1.4,z*.24);
    }
    for(let i=0;i<80;i++){
      const x=(i*.618%1)*w, y=ground+((i*37%73)/73)*(h-ground);
      if(i%4===1)sprite(c,art,'grass',x,y,12+(i%7)*3);
      else {
        const col=['#ffffd6','#fcd4af','#ffefe6'][i%3];
        for(let j=0;j<5;j++)oval(c,x+4*Math.cos(j*tau/5),y+3*Math.sin(j*tau/5),2.3,2,col);
        oval(c,x,y,2.6,2.2,'#ffbd29');
      }
    }
  }
  function title(c,art,ui,x,y,k) {
    c.save(); c.translate(x,y); c.scale(k,k);
    const t=ui.t;
    c.rotate(-.035);
    box(c,-87,-15,174,30,15,'#398f72',cream,3);
    label(c,'猫 猫 守 卫 战',0,0,17,cream);
    for(const s of [-1,1])icon(c,'paw',s*69,0,8,'#ffe79a');
    const text='花园救援队';
    for(let i=0;i<5;i++){
      c.save(); c.translate((i-2)*61,60+Math.pow(i-2,2)*2.1);
      c.rotate((i-2)*.05); c.scale(1,1.08);
      const col=i<2?'#fff8cb':'#ffcf4d';
      for(const [dy,stroke,color] of [[4,17,cream],[5,11,ink],[0,10,ink]]){
        c.font='900 61px "PingFang SC","Microsoft YaHei","Noto Sans CJK JP",sans-serif';
        c.strokeStyle=color; c.lineWidth=stroke; c.strokeText(text[i],0,dy);
      }
      label(c,text[i],0,-1,61,col,null,null,900);
      c.restore();
    }
    c.rotate(.035);
    const names=R.cats.filter(a=>a.id!==ui.cat);
    oval(c,0,240,141,21,'#68964045');
    for(const s of [-1,1]){
      const h=s===1?86:73;
      shadow(c,s*90,238,35);
      sprite(c,art,names[s===1?1:0].id+'_front',s*90,238+Math.sin(t*3+s)*3,h);
    }
    shadow(c,0,249,57);
    sprite(c,art,ui.cat+'_front',0,248+Math.sin(t*2.8)*2,137);
    const yb=125+Math.sin(t*4)*5;
    heart(c,75,yb,12,'#ff7069','#fff8d9');
    star(c,-68,yb+3,10,'#fff295','#fff');
    star(c,-88,yb+18,5,'#fff');
    star(c,144,187+Math.cos(t*4)*4,9,'#fffbad','#fff');
    c.restore();
  }
  function menu(c,art,ui,view,w,h) {
    const wide=w>h*1.13 && w>=575;
    const k=wide?Math.min((h-24)/439,(w*.49-20)/354,1.28):Math.min((w-24)/354,(h-28)/733,1.16);
    const s=wide?Math.min((w*.48-20)/340,h/397,1.68):k;
    const cx=wide?Math.max(w*.265,w/2-254*k):w/2;
    const start=wide?(h-300*s)/2:(h-726*k)/2+24*k;
    const ground=start+180*s;
    landscape(c,art,w,h,ui.t,ground);
    if(wide && h>490)house(c,cx,ground+136*s,.72*s);
    title(c,art,ui,cx,start,s);
    const left=wide?Math.min(w-354*k-18,w*.5+20*k):w/2-177*k;
    const top=wide?h/2-219*k:start+259*k;
    const add=area(c,view,left,top,k);
    panel(c,0,0,354,432);
    const chosen=hero(ui.cat);
    label(c,'选一位救援队长',177,30,19);
    for(const s of [-1,1])path(c,[[177+s*84,30],[177+s*125,30]],null,'#ebce99',2.3);
    for(let i=0;i<R.cats.length;i++){
      const q=R.cats[i],active=q.id===ui.cat,x=22+(i%3)*106,y=51+Math.floor(i/3)*83;
      box(c,x,y+3,98,74,14,active?'#ba7133':'#e4c798');
      box(c,x,y,98,74,14,active?'#ffe189':'#fff9e7',active?'#bd631d':'#ebcc96',active?2.8:1.6);
      sprite(c,art,q.id+'_front',x+49,y+48,43);
      label(c,q.name,x+49,y+60,14,active?'#962f19':ink);
      add('cat-'+q.id,q.name+'，'+q.desc,x,y,98,74,active);
      if(active) {
        oval(c,x+83,y+13,9,9,mint);
        path(c,[[x+79,y+13],[x+82,y+16],[x+87,y+10]],null,cream,2);
      }
    }
    box(c,21,219,312,37,12,'#f2e5be');
    label(c,chosen.skill,62,237,15,red,73);
    label(c,chosen.desc,210,237,14,'#644936',218,null,600);
    for(const [i,key] of ['normal','hard'].entries()){
      const x=23+i*157, active=ui.mode===key;
      const col=i?'#cb6043':mint;
      box(c,x,266,151,38,12,active?col:cream,active?col:'#d4b180',1.5);
      label(c,i?'暴风挑战':'晴日花园',x+75,285,16,active?cream:'#896a4d');
      add('mode-'+key,R.level[key].name,x,266,151,38,active);
    }
    const best=ui.bests[ui.mode];
    label(c,best?'最高 '+best.score+' 分    ·    最佳 '+best.stars+' 星':'救回 6 只小猫，合力击退鼠王',177,324,14,'#806147',311);
    button(c,23,345,308,62,null,'gold');
    icon(c,'paw',99,375,14,'#97461f');
    label(c,'出发救援',184,375,26,'#6c321b');
    icon(c,'arrow',266,375,9,'#97461f');
    add('start','出发救援',23,345,308,66);
    c.restore();
    const size=G.clamp(w/11,38,47);
    const info=area(c,view,0,0,1);
    button(c,12,12,size,size,'?','light',24);
    info('help','玩法说明',12,12,size,size+3);
    button(c,w-size-12,12,size,size,null);
    icon(c,ui.sound?'sound':'mute',w-size/2-12,12+size/2,11,ink);
    info('sound','开关声音',w-size-12,12,size,size+3,ui.sound);
    if(!ui.offline){
      const x=wide?cx:w/2, y=wide?h-32:Math.min(h-20,top+462*k);
      box(c,x-100,y-15,200,32,16,'#23553ddd');
      label(c,'黎明守卫   /   追铃赛   ›',x,y,14,cream);
      info('guard','切换到黎明守卫与追铃赛',x-101,y-16,202,34);
    }
    c.restore();
  }
  function minimap(c,w,x,y,width,height){
    const at = p=>[x+width/2+(width-12)*p.x/(R.hx*2),y+height/2+(height-12)*p.y/(R.hy*2)];
    box(c,x,y,width,height,13,'#284d3ee6','#fff4c3',2.5);
    c.setLineDash([2,4]);
    path(c,[[x+6,y+height/2],[x+width-6,y+height/2]],null,'#ffffff55',1);
    path(c,[[x+width/2,y+5],[x+width/2,y+height-5]],null,'#ffffff55',1);
    c.setLineDash([]);
    for(const m of w.mice)if(m.kind==='brown')oval(c,...at(m),2,2,'#ff8360');
    for(const k of w.kittens)if(k.status==='lost')heart(c,...at(k),4.4,'#ff8585','#fffde3');
    icon(c,'house',...at(w.home),7,'#8dfbed');
    if(w.king)A.crown(c,...at(w.king),6);
    oval(c,...at(w.p),4,4,'#ffbd34',cream,1.8);
  }
  function hud(c,ui,view,width,height){
    const w=ui.match, {p,home:h,king:b}=w;
    const small=height<495, k=Math.min(width/383,small?.85:1.09);
    const a=area(c,view,0,0,k), right=width/k;
    box(c,10,10,160,67,16,'#fff8e6f5',ink,2.5);
    const step=125/p.maxHp;
    for(let i=0;i<p.maxHp;i++)heart(c,25+step*(i+.35),29,Math.min(8,step*.43),
      i<p.hp?'#f96458':'#cfbfa3',i<p.hp?'#b64335':'#b59c7c');
    icon(c,'house',28,56,10,'#aa5037');
    box(c,44,48,110,15,8,'#dbc39b');
    if(h.hp)box(c,44,48,110*h.hp/R.baseHP,15,8,h.hp>4?'#49bea0':'#ef6651');
    label(c,h.hp+' / '+R.baseHP,99,55,12,'#fffef1',100,'#356150');
    if(h.shields){
      box(c,11,81,96,24,12,'#13596ac9');
      icon(c,'shield',27,93,8,'#90feff');
      label(c,'护盾 ×'+h.shields,67,93,13,'#ccfffe');
    }
    box(c,right-197,10,135,67,16,'#fff8e6f5',ink,2.5);
    icon(c,'paw',right-174,29,10,red);
    label(c,'到家 '+w.saved+' / '+R.goal,right-122,29,16);
    label(c,b?'反击 '+w.parries+' 次':'跟随 '+w.train.length+' / 3',right-129,55,15,mint);
    button(c,right-52,11,42,43,'');
    icon(c,'pause',right-31,32,10,ink);
    a('pause','暂停',right-52,11,42,47);
    c.restore();
    const size=Math.min(16,width/24), y=(small?102:104)*k+(b && h.shields && width<570?26:0), cx=width/2;
    const hint=(text,y,col='#284637d9')=>{
      const len=Math.min(width-24,text.length*size+35);
      box(c,cx-len/2,y-16,len,32,16,col);
      label(c,text,cx,y,size,cream,len-17);
    };
    if(b){
      const len=Math.min(width*.60,360);
      box(c,cx-len/2,y-11,len,22,11,'#4e2935',cream,2);
      box(c,cx-len/2,y-10,Math.max(.05,len*b.hp/b.maxHp),20,10,'#e64c47');
      label(c,b.hp>b.maxHp/2?'鼠王':'狂暴鼠王',cx,y,14,cream,len,'#752d32');
      hint(b.state==='stun'?'鼠王晕啦！靠近输出':b.state==='retreat'?'追上鼠王，留好冲刺':'迎着红线冲刺，撞晕鼠王！',y+33,b.state==='stun'?'#206359ed':'#972f2edc');
    } else {
      const count=w.train.length;
      const tutorial=count?'沿白线回家，或再接一只':'点地面或拖动，靠近爱心小猫';
      let str=w.notice>0?w.note:w.time<7?tutorial:count===3?'满队了，沿白线回家':
        count?'沿白线回家  ·  两只同行有护盾':'找爱心小猫  ·  小地图可点选';
      if(w.notice<=0 && w.time>=7 && w.mice.some(m=>m.kind==='brown' && Math.hypot(m.x,m.y)<162))
        str='棕鼠快到猫窝了，回家支援！';
      hint(str,h.shields && width<570?y+22:y);
    }
    const mw=small?94:Math.min(137,width*.28), mh=mw*.78;
    const pad=small?12:19, my=height-pad-mh;
    minimap(c,w,pad,my,mw,mh);
    view.map={x:pad,y:my,w:mw,h:mh};
    if(ui.stick && ui.stick.moved){
      const {x,y,dx,dy}=ui.stick;
      oval(c,x,y,40,40,'#2f3f3655','#ffffffae',2);
      oval(c,x+dx*29,y+dy*29,21,21,'#fff5ccce',cream,2);
    }
    const r=small?34:Math.min(width*.101,47),dx=width-pad-r-3,dy=height-pad-r-7;
    const ready=p.charges>0;
    oval(c,dx,dy+4,r+2,r+2,ready?'#a14d17':'#46554d',ink,2);
    oval(c,dx,dy,r,r,ready?palette(c,dy-r,r*2,'#ffe582','#ff9328'):'#668079',cream,3);
    if(p.charges<p.max){
      c.beginPath(); c.arc(dx,dy,r-4,-Math.PI/2,tau*(1-p.cd/R.dashCD)-Math.PI/2);
      fill(c,null,'#fff6b8',4);
    }
    icon(c,'bolt',dx,dy-r*.24,r*.4,ready?'#9c3e16':cream);
    label(c,ready?(p.max===2?'冲刺 ×'+p.charges:'冲刺'):p.cd.toFixed(1)+'s',dx,dy+r*.42,r*.39,ready?'#743821':cream,r*1.6);
    view.buttons.push({id:'dash',desc:'冲刺',x:dx-r-4,y:dy-r-4,w:r*2+8,h:r*2+8});
    const gap=dx-r-(pad+mw)-10, tx=(dx-r+pad+mw)/2;
    if(gap>102){
      box(c,tx-Math.min(gap,190)/2,height-pad-44,Math.min(gap,190),40,16,'#254737c7');
      label(c,w.score+' 分  ·  '+clock(w.time),tx,height-pad-24,15,cream,Math.min(gap,190)-16);
    }
    if(width>760 && height>500)
      label(c,'点击前往   /   WASD 移动   /   空格冲刺',tx,height-pad-65,15,cream,350,dark);
  }
  function modal(c,ui,view,width,height,kind){
    c.fillStyle='#17363199'; c.fillRect(0,0,width,height);
    const w=ui.match, win=kind==='won', help=kind==='help', draft=kind==='draft', pause=kind==='pause';
    const ph=help?474:draft?419:pause?354:411;
    const k=Math.min((width-22)/356,(height-24)/ph,1.25);
    const add=area(c,view,(width-356*k)/2,(height-ph*k)/2,k);
    panel(c,0,0,356,ph);
    const action=(id,str,x,y,width,style='light',size=17)=>{
      button(c,x,y,width,45,str,style,size); add(id,str,x,y,width,49);
    };
    const title=help?'救援手册':draft?'挑一份回家礼物':pause?'休息一下':w.result;
    label(c,title,178,40,26,ink,305);
    if(help){
      const tips=[
        ['paw','出门找小猫','点击地面或小地图前往，也可以拖动走位。','电脑用方向键或 WASD 移动，空格冲刺。'],
        ['house','沿白线回家','靠近爱心接猫，带两只或三只一起回家','能得护盾。受伤掉队的小猫可以接回来。'],
        ['bolt','保护猫窝','队长自动攻击，棕鼠会偷家。每救回','两只选一份礼物，小猫也会帮忙守家。'],
        ['stars','冲刺反击','救回六只后，沿红线冲向鼠王把它撞晕。','想拿三星？一次带回三只，反击两次再赢。']
      ];
      for(let i=0;i<tips.length;i++){
        const [type,name,a,b]=tips[i],y=86+82*i;
        oval(c,38,y,15,15,i%2?mint:'#ed8943'); icon(c,type,38,y,9);
        label(c,name,63,y,17,ink,234,null,800,'left');
        for(const [j,str] of [a,b].entries())label(c,str,25,y+26+20*j,14,'#775541',305,null,600,'left');
      }
      action('back','明白了',24,402,308,'gold');
    }else if(draft){
      label(c,'已到家 '+w.saved+' 只   ·   三选一   ·   第 '+(w.build.length+1)+' / 3 次',178,76,15,mint);
      for(const [i,q] of w.draft.entries()){
        const y=102+i*98;
        box(c,20,y+4,316,84,17,'#e2bf80');
        box(c,20,y,316,84,17,'#fffdf2','#d8b77d',2);
        oval(c,55,y+41,23,23,q.color);
        icon(c,q.icon,55,y+41,14);
        label(c,q.name,90,y+26,18,ink,195,null,800,'left');
        label(c,q.desc,90,y+56,14,'#806047',230,null,600,'left');
        label(c,String(i+1),310,y+25,15,q.color);
        add('pick-'+i,q.name+'，'+q.desc,19,y,318,90);
      }
      label(c,'点击礼物或按 1 / 2 / 3 选择',178,393,13,'#93714d');
    }else if(pause){
      label(c,w.hero.name+'  ·  '+w.hero.skill+'  ·  '+R.level[w.mode].name,178,81,18,mint);
      label(c,w.hero.desc,178,111,15,ink,306);
      label(c,w.build.length?w.build.map(a=>a.name).join('  /  '):'每救回两只小猫就能选一份礼物',178,147,15,red,305);
      label(c,'一次送回三只  +  成功反击两次  +  通关',178,180,14,'#8c6441',306);
      action('resume','继续救援',22,211,312,'green');
      action('sound',ui.sound?'关闭声音':'打开声音',22,277,148);
      action('menu','回到首页',186,277,148);
    }else{
      for(let i=0;i<3;i++)star(c,178+57*(i-1),99-(i===1?7:0),i===1?30:24,
        i<w.stars?'#ffce3e':'#dfd1b4',i<w.stars?'#bf6827':'#b9a682',5);
      label(c,w.score+' 分',178,151,30,red);
      label(c,'到家 '+w.saved+' / 6    ·    击退 '+w.kills+'    ·    '+clock(w.time),178,191,16,ink,300);
      box(c,21,215,314,61,15,'#f6e7c3');
      label(c,'最多同行 '+w.longest+' / 3    ·    反击 '+w.parries+' 次',178,232,15,mint);
      const msg=win?w.stars===3?'三星救援，太漂亮了！':w.longest<3?'试试一次送回三只小猫':'冲刺撞晕鼠王两次可以再得一星':
        w.home.hp<=0?'带两只小猫回家能获得护盾':w.king?'等红线出现，冲刺撞向鼠王':'被包围时，冲刺可以穿过鼠群';
      label(c,msg,178,258,14,'#785336',295);
      label(c,w.build.map(q=>q.name).join('   ·   ')||'下一趟，先找最近的小猫',178,304,14,'#866344',300);
      action('menu','换队长',21,335,120);
      action('start','再来一局',153,335,182,'gold');
    }
    c.restore();
  }
  function draw(c,art,ui,width,height){
    const view={buttons:[],cam:null,map:null};
    c.save(); c.lineJoin=c.lineCap='round';
    if(ui.scene==='menu'||ui.scene==='help'){
      menu(c,art,ui,view,width,height);
      if(ui.scene==='help'){view.buttons=[];modal(c,ui,view,width,height,'help');}
    }else{
      const w=ui.match, phase=ui.scene==='pause'?'pause':w.phase;
      view.cam=A.camera(w,width,height);
      A.scene(c,art,ui,view.cam);
      if(phase==='play')hud(c,ui,view,width,height);
      else modal(c,ui,view,width,height,phase);
    }
    c.restore();
    return view;
  }
  root.GardenView={draw};
})(globalThis);
