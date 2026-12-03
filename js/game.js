/* Démarrage, caméra, dessin des décors et boucle requestAnimationFrame. */
(function(){
 const canvas=document.getElementById('game-canvas'),ctx=canvas.getContext('2d');let width=0,height=0,scale=1,last=0,camera=0,running=false,player;
 const $=id=>document.getElementById(id);
 function resize(){
   // Le backing store suit la taille réelle de la fenêtre et la densité de l’écran.
   const dpr=Math.min(window.devicePixelRatio||1,2);
   width=window.innerWidth;height=window.innerHeight;
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
   canvas.style.width=width+'px';canvas.style.height=height+'px';
   ctx.setTransform(dpr,0,0,dpr,0,0);
   // Une échelle uniforme conserve les proportions du monde; le CSS pixelated
   // applique un voisinage proche quand le facteur n’est pas un entier.
   scale=height/Level.height;
 }
 function draw(){ctx.clearRect(0,0,width,height);ctx.save();ctx.scale(scale,scale);const viewW=width/scale;
   // Fond en couches avec points lumineux pour créer une profondeur de musée.
   const sky=ctx.createLinearGradient(0,0,0,Level.height);sky.addColorStop(0,'#111a30');sky.addColorStop(1,'#17202b');ctx.fillStyle=sky;ctx.fillRect(0,0,viewW,Level.height);
   for(let i=0;i<80;i++){const wx=(i*173+31)%Level.width,wy=(i*71+29)%300;if(wx>=camera-3&&wx<=camera+viewW+3){ctx.fillStyle=i%4===0?'#d2caff88':'#c6daf044';ctx.fillRect(wx-camera,wy,2,2);}}
      // Décor Tiled : la carte est pré-dessinée une fois dans TileMap.canvas
   if(TileMap.canvas)ctx.drawImage(TileMap.canvas,camera,0,viewW,Level.height,0,0,viewW,Level.height);for(const wall of Level.walls){const x=wall.x-camera;if(x+wall.w<0||x>viewW)continue;if(wall.gate&&!GameState.has(wall.unlockId)){ctx.fillStyle='#a86876';ctx.fillRect(x,wall.y,wall.w,wall.h);ctx.fillStyle='#ffd2a0';for(let y=wall.y+8;y<wall.y+wall.h;y+=20)ctx.fillRect(x+7,y,10,5);}else{ctx.fillStyle='#8dffd088';ctx.fillRect(x,wall.y,wall.w,wall.h);}}
   for(const c of Level.challenges){const x=c.x-camera;if(x<-60||x>viewW+60)continue;const done=GameState.has(c.id);ctx.fillStyle=done?'#8dffd0':'#a797ff';ctx.globalAlpha=.16;ctx.fillRect(x-12,c.y-14,c.w+24,c.h+22);ctx.globalAlpha=1;ctx.fillStyle=done?'#8dffd0':'#d7cfff';ctx.fillRect(x+15,c.y+15,18,18);ctx.fillRect(x+19,c.y+10,10,28);ctx.fillStyle='#18202a';ctx.fillRect(x+21,c.y+20,6,6);if(!done){ctx.fillStyle='#fff';ctx.font='9px monospace';ctx.textAlign='center';ctx.fillText('!',x+24,c.y+6);}}
   const e=Level.exit,x=e.x-camera;ctx.fillStyle=GameState.allDone()?'#8dffd0':'#586273';ctx.globalAlpha=.25;ctx.fillRect(x-14,e.y-16,e.w+28,e.h+20);ctx.globalAlpha=1;ctx.fillStyle=GameState.allDone()?'#9dffd6':'#404858';ctx.fillRect(x,e.y,e.w,e.h);ctx.fillStyle='#111827';ctx.fillRect(x+9,e.y+9,e.w-18,e.h-9);ctx.fillStyle=GameState.allDone()?'#d9fff0':'#a0a5b1';ctx.fillRect(x+42,e.y+48,5,5);
   player.draw(ctx,camera);ctx.restore();
 }
 function frame(now){if(!running)return;const dt=Math.min((now-last)/1000||0,.033);last=now;player.update(dt);Challenges.check(player);const viewW=width/scale;camera=Math.max(0,Math.min(Level.width-viewW,player.x-viewW*.38));
   const room=Level.rooms.find(r=>player.x>=r.x&&player.x<r.x+r.w);if(room)$('room-label').textContent=room.name;
   if(GameState.allDone()&&player.x+player.w>=Level.exit.x){GameState.goToExit();}
   draw();requestAnimationFrame(frame);
 }
 function updateProgress(){const n=GameState.count(),total=Level.challenges.length;$('progress-label').textContent=n+' / '+total;$('progress-fill').style.width=(n/total*100)+'%';$('status-text').textContent=n===total?'LA SORTIE EST OUVERTE. ELLE VOUS ATTEND À DROITE.':(total-n)+' SOUVENIR'+(total-n>1?'S':'')+' ATTEND'+(total-n>1?'ENT':'')+' D’ÊTRE RÉVEILLÉ'+(total-n>1?'S':'')+'.';}
 window.addEventListener('progresschange',updateProgress);window.addEventListener('resize',resize);
 const fullscreenButton=$('fullscreen-button');
 fullscreenButton.addEventListener('click',async()=>{
   try{
     if(!document.fullscreenElement){await document.getElementById('game-frame').requestFullscreen();}
     else{await document.exitFullscreen();}
   }catch(error){console.warn('Le mode plein écran n’est pas disponible dans ce navigateur.',error);}
 });
 document.addEventListener('fullscreenchange',()=>{
   fullscreenButton.querySelector('span').textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran';
   fullscreenButton.setAttribute('aria-label',document.fullscreenElement?'Quitter le plein écran':'Passer en plein écran');
   resize();
 });
  $('start-button').addEventListener('click',async()=>{
   try{
     await TileMap.load(Object.keys(window.TileMaps||{})[0]);
     Level.width=TileMap.width;
     Level.height=TileMap.height;
     Level.floor=TileMap.height-32;
     Level.platforms=TileMap.platforms;
   }catch(err){console.error('Carte non chargée, niveau par défaut utilisé :',err);}
   resize();player=new Player();running=true;last=performance.now();$('start-overlay').hidden=true;canvas.focus();requestAnimationFrame(frame);
 });
 updateProgress();resize();
})();
