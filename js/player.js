/* Physique simple à collisions AABB. Le joueur reste dans les limites du monde. */
(function(){
 const keys={};
 window.addEventListener('keydown',e=>{if(window.Challenges&&window.Challenges.isOpen())return;if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key))e.preventDefault();keys[e.key.toLowerCase()]=true;});
 window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
 window.addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
 const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 class Player{
   constructor(){this.w=25;this.h=28;this.x=70;this.y=Level.floor-this.h;this.vx=0;this.vy=0;this.speed=230;this.jump=-510;this.grounded=false;this.facing=1;}
   update(dt){const left=keys.arrowleft||keys.a,right=keys.arrowright||keys.d,jump=keys[' ']||keys.arrowup||keys.w;
     this.vx=(right?1:0)-(left?1:0);if(this.vx)this.facing=Math.sign(this.vx);this.x+=this.vx*this.speed*dt;
     this.x=Math.max(0,Math.min(Level.width-this.w,this.x));
     if(jump&&this.grounded){this.vy=this.jump;this.grounded=false;}
     this.vy=Math.min(this.vy+1450*dt,850);this.y+=this.vy*dt;this.grounded=false;
     for(const p of Level.platforms){if(intersects(this,p)&&this.vy>=0&&this.y+this.h-this.vy*dt<=p.y+5){this.y=p.y-this.h;this.vy=0;this.grounded=true;}}
     for(const wall of Level.walls){if(wall.gate&&!GameState.has(wall.unlockId)&&intersects(this,wall)){if(this.vx>0)this.x=wall.x-this.w;else if(this.vx<0)this.x=wall.x+wall.w;}}
     if(this.y>Level.height+100){this.x=Math.max(30,this.x-100);this.y=Level.floor-this.h;this.vy=0;}
   }
   draw(ctx,camera){const x=Math.round(this.x-camera),y=Math.round(this.y),n=GameState.count();
     // Silhouette pixelisée dont la lueur et les yeux évoluent à chaque souvenir.
     ctx.save();ctx.shadowColor=n?'#8dffd0':'#a797ff';ctx.shadowBlur=8+n*4;
     ctx.fillStyle=n>=4?'#d8fff1':n>=2?'#a6ffe0':n?'#bcb2ff':'#8c91ff';
     ctx.fillRect(x+5,y,x+20-(x+5),7);ctx.fillRect(x,y+7,25,15);ctx.fillRect(x+4,y+22,6,6);ctx.fillRect(x+16,y+22,6,6);
     ctx.shadowBlur=0;ctx.fillStyle='#19202e';const eye=this.facing>0?15:5;ctx.fillRect(x+eye,y+10,4,4);ctx.fillStyle='#fff';ctx.fillRect(x+eye+1,y+10,2,2);
     if(n>0){ctx.strokeStyle='#c9ffe8';ctx.globalAlpha=.6;ctx.strokeRect(x-3,y-3,31,34);}ctx.restore();
   }
 }
 window.Player=Player;
 window.Player.clearInput=()=>Object.keys(keys).forEach(k=>keys[k]=false);
})();
