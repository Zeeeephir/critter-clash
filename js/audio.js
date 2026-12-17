const Sound={
  ctx:null,music:0.5,sfx:0.7,
  init(){if(!this.ctx){try{this.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}},
  beep(freq,dur,type,vol){
    if(!this.ctx)return;
    const o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type||'sine';o.frequency.value=freq;
    g.gain.value=(vol||0.2)*this.sfx;
    g.gain.exponentialRampToValueAtTime(0.001,this.ctx.currentTime+dur);
    o.connect(g);g.connect(this.ctx.destination);
    o.start();o.stop(this.ctx.currentTime+dur);
  },
  launch(){this.beep(300,0.25,'triangle',0.3);this.beep(600,0.15,'sine',0.2)},
  hit(){this.beep(120,0.15,'square',0.25)},
  break(){this.beep(80,0.3,'sawtooth',0.3);this.beep(200,0.1,'square',0.2)},
  win(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>this.beep(f,0.25,'triangle',0.3),i*130))},
  lose(){[400,300,200].forEach((f,i)=>setTimeout(()=>this.beep(f,0.3,'sawtooth',0.25),i*160))},
  click(){this.beep(700,0.06,'square',0.15)}
};
