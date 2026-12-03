/* Physique simple à collisions AABB. Le joueur reste dans les limites du monde. */
(function(){
 const sprites={
   idle:{image:new Image(),frames:4,fps:5},
   run:{image:new Image(),frames:6,fps:12},
   jump:{image:new Image(),frames:4,fps:8}
 };
 sprites.idle.image.src='assets/Punk_idle.png';
 sprites.run.image.src='assets/Punk_run.png';
 sprites.jump.image.src='assets/Punk_jump.png';
 const keys={};
 window.addEventListener('keydown',e=>{if(window.Challenges&&window.Challenges.isOpen())return;if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key))e.preventDefault();keys[e.key.toLowerCase()]=true;});
 window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
 window.addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
 const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 class Player{
   constructor(){this.w=25;this.h=28;this.spriteW=70;this.spriteH=70;this.x=70;this.y=Level.floor-this.h;this.vx=0;this.vy=0;this.speed=230;this.jump=-510;this.grounded=false;this.facing=1;this.animTime=0;}
   update(dt){const left=keys.arrowleft||keys.a,right=keys.arrowright||keys.d,jump=keys[' ']||keys.arrowup||keys.w;
     this.vx=(right?1:0)-(left?1:0);if(this.vx)this.facing=Math.sign(this.vx);this.x+=this.vx*this.speed*dt;
     this.x=Math.max(0,Math.min(Level.width-this.w,this.x));
     if(jump&&this.grounded){this.vy=this.jump;this.grounded=false;}
     this.vy=Math.min(this.vy+1450*dt,850);this.y+=this.vy*dt;this.grounded=false;
     for(const p of Level.platforms){if(intersects(this,p)&&this.vy>=0&&this.y+this.h-this.vy*dt<=p.y+5){this.y=p.y-this.h;this.vy=0;this.grounded=true;}}
     for(const wall of Level.walls){if(wall.gate&&!GameState.has(wall.unlockId)&&intersects(this,wall)){if(this.vx>0)this.x=wall.x-this.w;else if(this.vx<0)this.x=wall.x+wall.w;}}
     if(this.y>Level.height+100){this.x=Math.max(30,this.x-100);this.y=Level.floor-this.h;this.vy=0;}
   }
   draw(ctx,camera){const moving=Math.abs(this.vx)>0,airborne=!this.grounded;const animation=airborne?sprites.jump:moving?sprites.run:sprites.idle;
     const x=Math.round(this.x-camera+(this.w-this.spriteW)/2),y=Math.round(this.y+this.h-this.spriteH);
     this.animTime+=1/60;
     const frame=Math.floor(this.animTime*animation.fps)%animation.frames;
     if(!animation.image.complete||!animation.image.naturalWidth)return;
     ctx.save();
     if(this.facing<0){ctx.translate(x+this.spriteW,y);ctx.scale(-1,1);}
     else ctx.translate(x,y);
     ctx.drawImage(animation.image,frame*48,0,48,48,0,0,this.spriteW,this.spriteH);
     ctx.restore();
   }
 }
 window.Player=Player;
 window.Player.clearInput=()=>Object.keys(keys).forEach(k=>keys[k]=false);
})();
