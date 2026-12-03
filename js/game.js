/* Démarrage, caméra, dessin des décors et boucle requestAnimationFrame. */
(function(){
 const canvas=document.getElementById('game-canvas'),ctx=canvas.getContext('2d');let width=0,height=0,scale=1,last=0,camera=0,running=false,player;
 const $=id=>document.getElementById(id);
 // Les seules interfaces HTML du jeu sont créées ici : index.html reste minimal.
 const hud=document.createElement('div');hud.className='game-hud';hud.setAttribute('aria-live','polite');
 hud.innerHTML='<strong>MUSÉE DES ROUILLES · 2046</strong><span class="room-name" id="room-label">SEUIL · 2026</span><span class="game-progress" id="progress-label">0 / 4 SOUVENIRS</span>';
 document.body.appendChild(hud);
 const help=document.createElement('div');help.className='game-help';help.textContent='← → / A D : BOUGER   ·   ESPACE / ↑ : SAUTER';document.body.appendChild(help);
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
   for(const room of Level.rooms){const x=room.x-camera;ctx.fillStyle=room.color+'66';ctx.fillRect(x,80,room.w,Level.floor-80);ctx.strokeStyle='#ffffff12';ctx.lineWidth=2;ctx.strokeRect(x+45,125,room.w-90,180);ctx.fillStyle='#ffffff18';ctx.fillRect(x+room.w/2-2,130,4,170);ctx.fillStyle='#ffffff22';ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText(room.name,x+room.w/2,115);}
   // Parquet et plateformes : motifs réguliers faciles à recolorer.
   for(const p of Level.platforms){const x=p.x-camera;if(x+p.w<0||x>viewW)continue;ctx.fillStyle=p.y===Level.floor?'#303a47':'#42445b';ctx.fillRect(x,p.y,p.w,p.h);ctx.fillStyle='#98ffd077';ctx.fillRect(x,p.y,p.w,3);ctx.fillStyle='#ffffff0d';for(let t=10;t<p.w;t+=28)ctx.fillRect(x+t,p.y+5,2,p.h-5);}
   for(const wall of Level.walls){const x=wall.x-camera;if(x+wall.w<0||x>viewW)continue;if(wall.gate&&!GameState.has(wall.unlockId)){ctx.fillStyle='#a86876';ctx.fillRect(x,wall.y,wall.w,wall.h);ctx.fillStyle='#ffd2a0';for(let y=wall.y+8;y<wall.y+wall.h;y+=20)ctx.fillRect(x+7,y,10,5);}else{ctx.fillStyle='#8dffd088';ctx.fillRect(x,wall.y,wall.w,wall.h);}}
   for(const c of Level.challenges){const x=c.x-camera;if(x<-60||x>viewW+60)continue;const done=GameState.has(c.id);ctx.fillStyle=done?'#8dffd0':'#a797ff';ctx.globalAlpha=.16;ctx.fillRect(x-12,c.y-14,c.w+24,c.h+22);ctx.globalAlpha=1;ctx.fillStyle=done?'#8dffd0':'#d7cfff';ctx.fillRect(x+15,c.y+15,18,18);ctx.fillRect(x+19,c.y+10,10,28);ctx.fillStyle='#18202a';ctx.fillRect(x+21,c.y+20,6,6);if(!done){ctx.fillStyle='#fff';ctx.font='9px monospace';ctx.textAlign='center';ctx.fillText('!',x+24,c.y+6);}}
   const e=Level.exit,x=e.x-camera;ctx.fillStyle=GameState.allDone()?'#8dffd0':'#586273';ctx.globalAlpha=.25;ctx.fillRect(x-14,e.y-16,e.w+28,e.h+20);ctx.globalAlpha=1;ctx.fillStyle=GameState.allDone()?'#9dffd6':'#404858';ctx.fillRect(x,e.y,e.w,e.h);ctx.fillStyle='#111827';ctx.fillRect(x+9,e.y+9,e.w-18,e.h-9);ctx.fillStyle=GameState.allDone()?'#d9fff0':'#a0a5b1';ctx.fillRect(x+42,e.y+48,5,5);
   player.draw(ctx,camera);ctx.restore();
 }
 function frame(now){if(!running)return;const dt=Math.min((now-last)/1000||0,.033);last=now;if(!Challenges.isOpen())player.update(dt);Challenges.check(player);const viewW=width/scale;camera=Math.max(0,Math.min(Level.width-viewW,player.x-viewW*.38));
   const room=Level.rooms.find(r=>player.x>=r.x&&player.x<r.x+r.w);if(room)$('room-label').textContent=room.name;
   if(GameState.allDone()&&player.x+player.w>=Level.exit.x){GameState.goToExit();}
   draw();requestAnimationFrame(frame);
 }
 function updateProgress(){const n=GameState.count(),total=Level.challenges.length;$('progress-label').textContent=n+' / '+total+' SOUVENIRS';help.textContent=n===total?'SORTIE OUVERTE · CONTINUEZ VERS LA DROITE':'← → / A D : BOUGER   ·   ESPACE / ↑ : SAUTER';}
 window.addEventListener('progresschange',updateProgress);window.addEventListener('resize',resize);
 const fullscreenButton=$('fullscreen-button');
 fullscreenButton.addEventListener('click',async()=>{
   try{
     if(!document.fullscreenElement){await document.documentElement.requestFullscreen();}
     else{await document.exitFullscreen();}
   }catch(error){console.warn('Le mode plein écran n’est pas disponible dans ce navigateur.',error);}
 });
 document.addEventListener('fullscreenchange',()=>{
   fullscreenButton.querySelector('span').textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran';
   fullscreenButton.setAttribute('aria-label',document.fullscreenElement?'Quitter le plein écran':'Passer en plein écran');
   resize();
 });
 // Démarrage automatique : aucun écran d’accueil ni clic préalable.
 updateProgress();resize();player=new Player();running=true;last=performance.now();canvas.focus();requestAnimationFrame(frame);
 // Le navigateur exige une action explicite pour masquer son interface : on
 // propose le plein écran dès l’arrivée, sans bloquer le démarrage du jeu.
 if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){document.documentElement.requestFullscreen().catch(()=>{});}
})();
