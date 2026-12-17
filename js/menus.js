const Menus={
  btns:[],
  btn(c,x,y,w,h,label,color,fn){
    c.fillStyle='rgba(0,0,0,0.25)';c.beginPath();c.roundRect(x+3,y+5,w,h,18);c.fill();
    const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0.35)');
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,18);c.fill();c.fillStyle=g;c.globalAlpha=0.4;c.fill();c.globalAlpha=1;
    c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.roundRect(x,y,w,h,18);c.stroke();
    c.fillStyle='#fff';c.font='bold 28px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(label,x+w/2,y+h/2);
    this.btns.push({x,y,w,h,fn});
  },
  title(c,G,t){
    c.fillStyle='#fff';c.font='bold 96px sans-serif';c.textAlign='center';c.strokeStyle='#ff5d8f';c.lineWidth=12;
    c.strokeText('CRITTER CLASH',G.W/2,190);c.fillText('CRITTER CLASH',G.W/2,190);
    c.font='bold 30px sans-serif';c.fillStyle='#3a2a7a';c.fillText('Les créatures contre les robots !',G.W/2,260);
  },
  draw(c,G){
    this.btns=[];const W=G.W;
    if(G.state==='title'){
      this.title(c,G);
      this.btn(c,W/2-150,330,300,70,'JOUER','#ff5d8f',()=>{G.state='menu'});
      this.btn(c,W/2-150,420,300,70,'PARAMÈTRES','#4cc9f0',()=>{G.prev='title';G.state='settings'});
    }else if(G.state==='menu'){
      c.fillStyle='#3a2a7a';c.font='bold 54px sans-serif';c.textAlign='center';c.fillText('Monde 1 : Prairie',W/2,110);
      LEVELS.forEach((L,i)=>{
        const col=i%5,row=Math.floor(i/5),x=W/2-340+col*140,y=170+row*120;
        const unlocked=i===0||G.progress['l'+(i-1)]!==undefined;
        this.btn(c,x,y,110,90,unlocked?String(i+1):'🔒',unlocked?'#ffb703':'#8d99ae',()=>{if(unlocked)G.startLevel(i)});
        const s=G.progress['l'+i]||0;c.font='20px sans-serif';c.fillStyle='#fff';c.fillText('★'.repeat(s)+'☆'.repeat(3-s),x+55,y+75);
      });
      this.btn(c,30,H_(G)-90,160,60,'← Retour','#7b2cbf',()=>{G.state='title'});
    }else if(G.state==='settings'){
      c.fillStyle='#3a2a7a';c.font='bold 54px sans-serif';c.textAlign='center';c.fillText('Paramètres',W/2,110);
      this.btn(c,W/2-250,170,500,70,'Musique : '+Math.round(Sound.music*100)+'%','#4cc9f0',()=>{Sound.music=(Sound.music+0.25)%1.25});
      this.btn(c,W/2-250,260,500,70,'Effets : '+Math.round(Sound.sfx*100)+'%','#80ed99',()=>{Sound.sfx=(Sound.sfx+0.25)%1.25;Sound.click()});
      this.btn(c,W/2-250,350,500,70,'Qualité : '+(G.settings.quality==='high'?'Haute':'Basse'),'#ffb703',()=>{G.settings.quality=G.settings.quality==='high'?'low':'high'});
      this.btn(c,W/2-250,440,500,70,'Plein écran','#ff5d8f',()=>{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()});
      this.btn(c,W/2-250,530,500,70,'Effacer la sauvegarde','#e63946',()=>{G.progress={};localStorage.removeItem('cc_progress')});
      this.btn(c,30,H_(G)-90,160,60,'← Retour','#7b2cbf',()=>{G.state=G.prev==='pause'?'play':'title'});
    }else if(G.state==='play'){
      this.btn(c,W-110,20,90,50,'II','#7b2cbf',()=>{G.state='pause'});
      c.fillStyle='#3a2a7a';c.font='bold 28px sans-serif';c.textAlign='left';c.fillText('Score : '+G.score+'   Critters : '+Math.max(0,G.critters+(G.critter&&!G.critter.launched?1:0)),30,40);
    }else if(G.state==='pause'){
      c.fillStyle='rgba(0,0,0,0.5)';c.fillRect(0,0,W,G.H);
      c.fillStyle='#fff';c.font='bold 60px sans-serif';c.textAlign='center';c.fillText('Pause',W/2,200);
      this.btn(c,W/2-150,260,300,70,'Reprendre','#80ed99',()=>{G.state='play'});
      this.btn(c,W/2-150,350,300,70,'Recommencer','#ffb703',()=>{G.startLevel(G.levelIdx)});
      this.btn(c,W/2-150,440,300,70,'Menu','#ff5d8f',()=>{G.state='menu'});
    }else if(G.state==='win'||G.state==='lose'){
      c.fillStyle='rgba(0,0,0,0.55)';c.fillRect(0,0,W,G.H);
      c.fillStyle='#fff';c.font='bold 70px sans-serif';c.textAlign='center';
      c.fillText(G.state==='win'?'Victoire !':'Raté...',W/2,190);
      c.font='60px sans-serif';c.fillText('★'.repeat(G.stars)+'☆'.repeat(3-G.stars),W/2,270);
      c.font='bold 30px sans-serif';c.fillText('Score : '+G.score,W/2,330);
      this.btn(c,W/2-150,370,300,70,'Recommencer','#ffb703',()=>{G.startLevel(G.levelIdx)});
      if(G.state==='win'&&G.levelIdx<LEVELS.length-1)this.btn(c,W/2-150,455,300,70,'Suivant →','#80ed99',()=>{G.startLevel(G.levelIdx+1)});
      this.btn(c,W/2-150,540,300,70,'Menu','#ff5d8f',()=>{G.state='menu'});
    }
  },
  click(x,y,G){
    for(const b of this.btns){if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){Sound.click();if(G.state==='play'&&b.fn.toString().includes('pause'))G.prev='pause';b.fn();return}}
  }
};
function H_(G){return G.H}
