(() => {
  const canvas=document.getElementById('studio-fx');
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  const room=canvas.parentElement, hero=room.parentElement;
  const stickers=document.getElementById('laptop-stickers');
  const toggle=document.getElementById('studio-motion');
  const route=stickers.querySelector('[stroke-dasharray]'),length=route.getTotalLength();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI}=Math;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>(x=clamp(x),x*x*(3-2*x));
  const mix=(x,y,t)=>x+(y-x)*t;
  let day=false,visible=false,frame=0,previous=0,time=0;
  let preference=null;
  try { preference=localStorage.getItem('portfolio.motion'); } catch {}
  let paused=preference===null?reduce.matches:preference==='off';

  // Follow the same cover crop and horizontal alignment as the corresponding desktop and mobile backgrounds.
  function resize(){
    const rect=room.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const width=day?1919:1918;
    const scale=Math.max(rect.width/width,rect.height/820);
    const position=parseFloat(getComputedStyle(room).backgroundPositionX)/100;
    const offset=(rect.width-width*scale)*position;
    stickers.style.transform='translateX('+offset+'px) scale('+scale+')';
    stickers.hidden=false;
    const density=Math.min(2,devicePixelRatio,2240/rect.width);
    // Assigning even the same dimensions resets the canvas and its backing store.
    const w=Math.round(rect.width*density),h=Math.round(rect.height*density);
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    const dx=canvas.width/rect.width,dy=canvas.height/rect.height;
    ctx.setTransform(scale*dx,0,0,scale*dy,offset*dx,0);
    render();
  }

  function glow(x,y,r,rgb,a){
    if(a<.01)return;
    const light=ctx.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,'rgba('+rgb+','+clamp(a)+')');
    light.addColorStop(1,'rgba('+rgb+',0)');
    ctx.fillStyle=light;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  const spark=new Path2D('M0 -1.3 Q.09 -.1 1 0 Q.09 .1 0 1.3 Q-.09 .1 -1 0 Q-.09 -.1 0 -1.3');
  function twinkle(x,y,r,a,angle=0){
    if(a<.02)return;
    glow(x,y,r*2.35,'255,178,64',a*.46);
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r);
    ctx.fillStyle='#fff9d9';ctx.globalAlpha=a;ctx.fill(spark);ctx.restore();
  }

  // Coordinates of the two eyes on the portrait, before the small evening offset.
  const eyes=[
    {mask:new Path2D('M1265 243 Q1276 235 1289 236 Q1307 236 1317 248 Q1316 254 1307 257 Q1289 265 1279 264 L1274 262 L1268 255 L1264 248Z'),
     open:[1270,249,1278,234,1301,236,1315,248],
     shut:[1270,251,1280,264,1301,258,1314,251],
     wing:[1263,248],glint:[1294,246],start:236,end:265,
     day:['#f6a093','#fdbaa8','#f5a293'],evening:['#ed776d','#f98d82','#ed776f']},
    {mask:new Path2D('M1354 232 C1359 212 1384 211 1411 214 L1424 215 L1418 221 Q1404 243 1371 243 L1355 241Z'),
     open:[1356,231,1364,215,1387,215,1414,218],
     shut:[1357,235,1374,244,1403,235,1415,222],
     wing:[1423,216],glint:[1382,225],start:214,end:244,
     day:['#ef9f92','#fdbaa7','#f9ad9b'],evening:['#ed786f','#f78d81','#ef7975']}
  ];
  function lid(eye,k){
    ctx.save();
    if(!day)ctx.translate(-1.8,-.35);
    const [gx,gy]=eye.glint;
    glow(gx,gy,5,'255,246,225',(.36+.23*cos(time*2))*(1-k));
    if(k<.01){ctx.restore();return;}
    const target=eye.shut;
    const [x,y,a,b,d,e,m,n]=eye.open.map((v,i)=>mix(v,target[i],k));
    const [wx,wy]=eye.wing;
    const left=eye===eyes[0];
    ctx.globalAlpha=ease(k*4);
    ctx.save();ctx.clip(eye.mask);
    const skin=ctx.createLinearGradient(0,eye.start,0,eye.end);
    (day?eye.day:eye.evening).forEach((color,i)=>skin.addColorStop(i/2,color));
    ctx.fillStyle=skin;
    ctx.beginPath();ctx.moveTo(x-12,eye.start-10);ctx.lineTo(x-12,y+6);
    ctx.lineTo(x,y+1);ctx.bezierCurveTo(a,b,d,e,m,n);
    ctx.lineTo(m+13,n+2);ctx.lineTo(m+13,eye.start-10);ctx.fill();
    ctx.globalAlpha=ease((k-.44)/.49);ctx.fill(eye.mask);
    ctx.restore();
    ctx.fillStyle=day?'#4a1c2a':'#39121e';
    const tipX=mix(wx,left?x-4:m+5,k),tipY=mix(wy,(left?y:n)-2,k);
    ctx.beginPath();
    if(left){ctx.moveTo(tipX,tipY);ctx.lineTo(x,y-2);}
    else ctx.moveTo(x,y);
    ctx.bezierCurveTo(a,b-2.6,d,e-2.8,m,n-1.6);
    if(!left)ctx.lineTo(tipX,tipY);
    ctx.lineTo(m,n+(left ? .35 : 1.7));
    ctx.bezierCurveTo(d,e+2.1,a,b+2.5,x,y+(left?2:.6));
    ctx.closePath();ctx.fill();
    ctx.restore();
  }

  const panes=new Path2D('M1590 0H1655V56L1590 74Z M1671 0H1850L1671 51Z M1590 94L1655 77V365H1590V265L1605 272L1612 299L1620 269L1642 260L1620 251L1612 220L1605 251L1590 256V189Q1647 166 1641 142Q1634 114 1608 129Q1604 110 1590 109Z M1671 73L1891 13V427Q1868 426 1860 452L1842 465H1809Q1801 369 1671 366Z');
  // Stable positions keep the snow in place when switching themes.
  const scatter=i=>{const n=sin(i*78.233+4.17)*43758.5453;return n-Math.floor(n);};
  const flakes=Array.from({length:120},(_,i)=>({
    x:1580+scatter(i*3)*395, phase:scatter(i*3+1), depth:scatter(i*3+2)
  }));
  function windowLight(t){
    ctx.save();ctx.clip(panes);
    for(let i=0;i<23;i++){
      const x=1587+scatter(i+5)*309, y=264+scatter(i+52)*181;
      const alpha=day ? .36 : .52+.14*sin(t*.9+i);
      glow(x,y,12+i%5*4,i%3?'255,209,142':'255,158,192',alpha);
      ctx.fillStyle='rgba(255,230,191,'+alpha*.65+')';
      ctx.beginPath();ctx.arc(x,y,3+i%6,0,2*PI);ctx.fill();
    }
    for(const {x:start,phase,depth} of flakes){
      const y=((phase+t*(.042+.058*depth))%1)*498-12;
      const x=start-y*.14+9*sin(t*.75+phase*16+y*.014);
      const r=1+depth*2.6;
      if(depth>.76)glow(x,y,9,'255,247,255',.48);
      ctx.fillStyle='rgba(255,252,255,'+(.55+.44*depth)+')';
      ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();
    }
    ctx.restore();
    glow(928,79,48,'255,180,79',.27+.13*sin(t*1.3));
    [[939,130],[895,171],[958,221],[878,263],[926,345],[986,414],[884,472]].forEach(([x,y],i)=>{
      const alpha=(.5+.5*sin(t*1.7+i*2.3))**3;
      glow(x,y,17,'255,181,60',.64*alpha);
      twinkle(x,y,6,.76*alpha);
    });
  }

  function details(t){
    const progress=(t%6)/2.3;
    if(progress<1){
      const point=route.getPointAtLength(progress*length);
      twinkle(724+point.x,548+point.y,5,Math.sin(progress*PI)*.95);
    }
    const ping=(t%6)-2.1;
    if(ping>0&&ping<1.2)twinkle(1037,568,10,Math.sin(PI*ping/1.2)*.9);
    const sheen=(t+1.5)%6;
    if(sheen<1.5)twinkle(787+sheen*41,689-sheen*5,7,.78*Math.sin(PI*sheen/1.5));
    ctx.save();ctx.globalCompositeOperation='lighter';
    [[1127,182],[1612,258],[960,691]].forEach(([x,y],i)=>{
      const v=(.5+.5*sin(2.54*t+2.1*i))**3;
      glow(x,y,54,'255,164,49',.08+.26*v);
      twinkle(x,y,(i===2?15:25)*(.32+.68*v),.23+.73*v,.12*cos(t));
    });
    const pulse=(.5+.5*cos(t*2.6))**3;
    glow(1606,145,68,'255,44,61',.17+.3*pulse);
    glow(1129,341,32,'255,67,110',.1+.49*pulse);
    const sweep=(t%4.8)/1.75;
    if(sweep<1){
      ctx.save();ctx.beginPath();ctx.moveTo(681,532);ctx.lineTo(1062,528);
      ctx.lineTo(1129,804);ctx.lineTo(750,789);ctx.clip();
      const x=688+sweep*533;
      const glint=ctx.createLinearGradient(x-65,626,x+10,659);
      glint.addColorStop(0,'#ffb5e000');glint.addColorStop(.56,'#ffe1f125');glint.addColorStop(1,'#ffe1f100');
      ctx.fillStyle=glint;ctx.fillRect(682,529,448,276);ctx.restore();
    }
    for(const [i,[x,y]] of [[833,651],[870,647],[907,645]].entries()){
      glow(x,y,42,'255,61,119',.1+.47*(.5+.5*sin(2.15*t-i*.91))**4);
    }
    ctx.restore();
    for(let i=0;i<26;i++){
      const q=(i*.637+t*(.052+i%4*.014))%1;
      const x=820+(i*229)%1060+25*sin(q*5+i),y=787-760*q;
      if((x>1200&&x<1550&&y<510)||(x>1600&&y<390))continue;
      const v=sin(PI*q)**2*(.52+.48*sin(t*1.8+i));
      if(i%4===0)twinkle(x,y,5+v*6,v);
      else glow(x,y,3+i%6,day?'255,249,241':'255,194,112',v*.85);
    }
  }

  function render(){
    ctx.clearRect(-1,-1,1922,821);
    if(paused){windowLight(0);return;}
    const phase=time%19.3;
    const blink=v=>ease(v/.105)*(1-ease((v-.145)/.14));
    const both=Math.max(...[1.7,5.82,6.21,10.77,15.22].map(at=>blink(phase-at)));
    windowLight(time);details(time);
    lid(eyes[0],both);
    lid(eyes[1],both);
  }
  function tick(now){
    if(now-previous>=30){
      if(previous)time+=Math.min(.075,(now-previous)/1000);
      previous=now;render();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);previous=0;
    const label=paused?'Включить анимацию':'Приостановить анимацию';
    toggle.title=label;toggle.setAttribute('aria-label',label);
    toggle.classList.toggle('paused',paused);
    stickers.classList.toggle('flying',visible&&!paused&&!document.hidden);
    if(paused)time=0;
    render();
    if(visible&&!paused&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  toggle.onclick=()=>{
    paused=!paused;preference=paused?'off':'on';
    try{localStorage.setItem('portfolio.motion',preference);}catch{}
    sync();
  };
  reduce.addEventListener('change',()=>{if(preference===null){paused=reduce.matches;sync();}});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(room);
  function updateTheme(){
    day=document.documentElement.classList.contains('light');
    resize();
  }
  new MutationObserver(updateTheme).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  new ResizeObserver(resize).observe(room);
  new ResizeObserver(resize).observe(hero);
  day=document.documentElement.classList.contains('light');
  resize();toggle.hidden=false;sync();
})();
