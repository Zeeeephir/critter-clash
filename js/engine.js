const {Engine,World,Bodies,Body,Events,Composite}=Matter;
const MATS={
  wood:{color:'#c98a4b',dark:'#8a5a2b',hp:60,density:0.002},
  stone:{color:'#9aa3b5',dark:'#5d6475',hp:140,density:0.004},
  glass:{color:'rgba(150,230,255,0.65)',dark:'#5cc7e6',hp:25,density:0.001}
};
const Game={
  canvas:null,ctx:null,W:1280,H:720,
  state:'title',engine:null,levelIdx:0,
  bodies:[],robots:[],critter:null,critters:0,particles:[],shake:0,
  sling:{x:200,y:520},drag:null,score:0,settings:{quality:'high',lang:'fr'},
  progress:JSON.parse(localStorage.getItem('cc_progress')||'{}'),
  init(){
    this.canvas=document.getElementById('game');this.ctx=this.canvas.getContext('2d');
    this.resize();window.addEventListener('resize',()=>this.resize());
    const p=e=>{const r=this.canvas.getBoundingClientRect();const t=e.touches?e.touches[0]||e.changedTouches[0]:e;return{x:(t.clientX-r.left)*this.W/r.width,y:(t.clientY-r.top)*this.H/r.height}};
    const down=e=>{Sound.init();const q=p(e);Menus.click(q.x,q.y,this);if(this.state==='play'&&this.critter&&!this.critter.launched){if(Math.hypot(q.x-this.sling.x,q.y-this.sling.y)<80)this.drag=q}};
    const move=e=>{if(this.drag){const q=p(e);let dx=q.x-this.sling.x,dy=q.y-this.sling.y;const d=Math.min(110,Math.hypot(dx,dy));const a=Math.atan2(dy,dx);this.drag={x:this.sling.x+Math.cos(a)*d,y:this.sling.y+Math.sin(a)*d};Body.setPosition(this.critter.body,this.drag)}};
    const up=()=>{if(this.drag){const dx=this.sling.x-this.drag.x,dy=this.sling.y-this.drag.y;this.critter.launched=true;Body.setStatic(this.critter.body,false);Body.setVelocity(this.critter.body,{x:dx*0.22,y:dy*0.22});this.drag=null;Sound.launch();this.critters--;setTimeout(()=>this.nextCritter(),4500)}};
    this.canvas.addEventListener('mousedown',down);this.canvas.addEventListener('mousemove',move);window.addEventListener('mouseup',up);
    this.canvas.addEventListener('touchstart',e=>{e.preventDefault();down(e)});this.canvas.addEventListener('touchmove',e=>{e.preventDefault();move(e)});this.canvas.addEventListener('touchend',up);
    requestAnimationFrame(t=>this.loop(t));
  },
  resize(){this.canvas.width=this.W;this.canvas.height=this.H},
  startLevel(i){
    this.levelIdx=i;const L=LEVELS[i];
    this.engine=Engine.create();this.engine.gravity.y=1.1;
    this.bodies=[];this.robots=[];this.particles=[];this.score=0;this.critters=L.critters;
    const ground=Bodies.rectangle(this.W/2,this.H-20,this.W*3,80,{isStatic:true});World.add(this.engine.world,ground);
    L.blocks.forEach(b=>{const m=MATS[b.mat];const body=Bodies.rectangle(b.x,b.y,b.w,b.h,{density:m.density,friction:0.6,restitution:0.1});World.add(this.engine.world,body);this.bodies.push({body,w:b.w,h:b.h,mat:b.mat,hp:m.hp,max:m.hp})});
    L.robots.forEach(r=>{const body=Bodies.circle(r.x,r.y,r.r,{density:0.0015,friction:0.5,restitution:0.2});World.add(this.engine.world,body);this.robots.push({body,r:r.r,hp:20,dead:false})});
    Events.on(this.engine,'collisionStart',ev=>ev.pairs.forEach(p=>this.collide(p)));
    this.state='play';this.nextCritter();
  },
  nextCritter(){
    if(this.state!=='play')return;
    if(this.robots.every(r=>r.dead)){this.finish(true);return}
    if(this.critters<=0){setTimeout(()=>{if(this.state==='play')this.finish(this.robots.every(r=>r.dead))},1500);return}
    if(this.critter&&this.critter.body)World.remove(this.engine.world,this.critter.body);
    const body=Bodies.circle(this.sling.x,this.sling.y,18,{density:0.004,restitution:0.4,friction:0.5,isStatic:true});
    World.add(this.engine.world,body);this.critter={body,launched:false,color:['#ff5d8f','#ffb703','#4cc9f0','#80ed99'][this.critters%4]};
  },
  collide(p){
    const v=Math.hypot(p.bodyA.velocity.x-p.bodyB.velocity.x,p.bodyA.velocity.y-p.bodyB.velocity.y);
    if(v<2.5)return;Sound.hit();
    [p.bodyA,p.bodyB].forEach(b=>{
      const o=this.bodies.find(x=>x.body===b);if(o){o.hp-=v*6;this.score+=Math.floor(v*5);if(o.hp<=0&&!o.dead){o.dead=true;World.remove(this.engine.world,b);this.burst(b.position.x,b.position.y,MATS[o.mat].dark,14);this.shake=8;Sound.break();this.score+=200}}
      const r=this.robots.find(x=>x.body===b);if(r&&!r.dead){r.hp-=v*5;if(r.hp<=0){r.dead=true;World.remove(this.engine.world,b);this.burst(b.position.x,b.position.y,'#7d8597',22);this.shake=12;Sound.break();this.score+=1000}}
    });
    this.bodies=this.bodies.filter(x=>!x.dead);
  },
  burst(x,y,c,n){if(this.settings.quality==='low')n=Math.floor(n/3);for(let i=0;i<n;i++)this.particles.push({x,y,vx:(Math.random()-0.5)*8,vy:(Math.random()-0.9)*8,life:1,c,s:3+Math.random()*5})},
  finish(win){
    if(this.state!=='play')return;
    this.state=win?'win':'lose';win?Sound.win():Sound.lose();
    const stars=win?(this.critters>=2?3:this.critters>=1?2:1):0;this.stars=stars;
    if(win){const k='l'+this.levelIdx;this.progress[k]=Math.max(this.progress[k]||0,stars);this.progress.best=this.progress.best||{};localStorage.setItem('cc_progress',JSON.stringify(this.progress))}
  },
  loop(t){
    const dt=Math.min(32,t-(this.last||t));this.last=t;
    if(this.state==='play'&&this.engine){Engine.update(this.engine,dt);this.robots.forEach(r=>{if(!r.dead&&r.body.position.y>this.H+100){r.dead=true}})}
    this.particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=0.3;p.life-=0.025});this.particles=this.particles.filter(p=>p.life>0);
    this.shake*=0.9;this.draw();requestAnimationFrame(t=>this.loop(t));
  },
  draw(){
    const c=this.ctx,W=this.W,H=this.H;
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5ec8ff');g.addColorStop(0.7,'#c9f1ff');g.addColorStop(1,'#fff3c4');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,255,255,0.8)';[[200,120],[600,80],[1000,150]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,30,0,7);c.arc(x+30,y+8,26,0,7);c.arc(x-30,y+8,24,0,7);c.fill()});
    c.fillStyle='#8be28b';c.beginPath();c.moveTo(0,560);for(let x=0;x<=W;x+=40)c.lineTo(x,540+Math.sin(x*0.01)*25);c.lineTo(W,H);c.lineTo(0,H);c.fill();
    if(this.state==='title'||this.state==='menu'||this.state==='settings'){Menus.draw(c,this);return}
    c.save();c.translate((Math.random()-0.5)*this.shake,(Math.random()-0.5)*this.shake);
    c.fillStyle='#5fbf5f';c.fillRect(0,H-60,W,60);
    c.fillStyle='#6b4423';c.fillRect(this.sling.x-6,this.sling.y,12,80);
    this.bodies.forEach(o=>this.drawBlock(c,o));
    this.robots.forEach(r=>{if(!r.dead)this.drawRobot(c,r)});
    if(this.critter)this.drawCritter(c);
    this.particles.forEach(p=>{c.globalAlpha=p.life;c.fillStyle=p.c;c.fillRect(p.x,p.y,p.s,p.s)});c.globalAlpha=1;
    c.restore();Menus.draw(c,this);
  },
  drawBlock(c,o){
    const m=MATS[o.mat],b=o.body;c.save();c.translate(b.position.x,b.position.y);c.rotate(b.angle);
    const grd=c.createLinearGradient(0,-o.h/2,0,o.h/2);grd.addColorStop(0,m.color);grd.addColorStop(1,m.dark);
    c.fillStyle=grd;c.strokeStyle=m.dark;c.lineWidth=3;
    c.beginPath();c.roundRect(-o.w/2,-o.h/2,o.w,o.h,6);c.fill();c.stroke();
    c.strokeStyle='rgba(255,255,255,0.35)';c.lineWidth=2;c.beginPath();c.moveTo(-o.w/2+5,-o.h/2+4);c.lineTo(o.w/2-5,-o.h/2+4);c.stroke();
    if(o.hp<o.max*0.6){c.strokeStyle='rgba(0,0,0,0.5)';c.beginPath();c.moveTo(-o.w/4,-o.h/2);c.lineTo(0,0);c.lineTo(o.w/4,o.h/2);c.stroke()}
    c.restore();
  },
  drawRobot(c,r){
    const b=r.body;c.save();c.translate(b.position.x,b.position.y);c.rotate(b.angle);
    c.fillStyle='#aab4c8';c.strokeStyle='#4a5468';c.lineWidth=3;c.beginPath();c.roundRect(-r.r,-r.r,r.r*2,r.r*2,8);c.fill();c.stroke();
    c.fillStyle='#ff3b3b';c.beginPath();c.arc(-8,-4,5,0,7);c.arc(8,-4,5,0,7);c.fill();
    c.fillStyle='#4a5468';c.fillRect(-9,8,18,4);c.fillRect(-2,-r.r-10,4,10);c.fillStyle='#ffd23f';c.beginPath();c.arc(0,-r.r-12,4,0,7);c.fill();c.restore();
  },
  drawCritter(c){
    const b=this.critter.body;
    if(this.drag){c.strokeStyle='#4a2c12';c.lineWidth=6;c.beginPath();c.moveTo(this.sling.x-8,this.sling.y);c.lineTo(b.position.x,b.position.y);c.lineTo(this.sling.x+8,this.sling.y);c.stroke();
      let vx=(this.sling.x-b.position.x)*0.22,vy=(this.sling.y-b.position.y)*0.22,px=b.position.x,py=b.position.y;c.fillStyle='rgba(255,255,255,0.8)';for(let i=0;i<18;i++){vy+=1.1*0.06*16;px+=vx*3;py+=vy*3;if(i%2==0){c.beginPath();c.arc(px,py,3,0,7);c.fill()}}}
    c.save();c.translate(b.position.x,b.position.y);c.rotate(b.angle);
    c.fillStyle=this.critter.color;c.strokeStyle='rgba(0,0,0,0.35)';c.lineWidth=3;c.beginPath();c.arc(0,0,18,0,7);c.fill();c.stroke();
    c.fillStyle='#fff';c.beginPath();c.arc(-6,-4,6,0,7);c.arc(6,-4,6,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(-5,-4,3,0,7);c.arc(7,-4,3,0,7);c.fill();
    c.fillStyle='#ff8c00';c.beginPath();c.moveTo(-3,3);c.lineTo(5,5);c.lineTo(-3,9);c.fill();c.restore();
  }
};
