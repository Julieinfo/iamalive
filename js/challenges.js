/* Défis déclenchés au contact. Ajoutez une entrée par défi dans les deux tableaux ci-dessous. */
(function(){
 // Fenêtre de défi injectée dans le DOM pour garder index.html réduit au canvas.
 const modal=document.createElement('div');modal.className='challenge-modal';modal.id='challenge-modal';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','challenge-title');
 modal.innerHTML='<section class="challenge-card"><span class="challenge-tag" id="challenge-tag"></span><button class="challenge-close" id="close-challenge" type="button" aria-label="Fermer">×</button><h2 id="challenge-title"></h2><div id="challenge-content"></div><p class="challenge-feedback" id="challenge-feedback" aria-live="polite"></p></section>';document.body.appendChild(modal);
 const byId={
  palette:{prompt:'En 2046, quelle source renouvelable produit de l’électricité sans épuiser de combustible ?',answers:['Le solaire','Le charbon propre','Le pétrole recyclé'],correct:0},
  memory:{prompt:'Pour transmettre la mémoire de l’Humanité jusqu’en 2046, quelle pratique est la plus durable ?',answers:['Un format ouvert avec copies vérifiées','Un seul disque propriétaire','Un fichier sans métadonnées'],correct:0},
  signal:{prompt:'Une alerte climatique précoce annonce une crue. Quelle action collective aide à éviter la catastrophe ?',answers:['Partager l’alerte et évacuer les zones exposées','Attendre de voir l’eau monter','Couper les capteurs'],correct:0},
  echo:{prompt:'À qui appartient la mémoire collective conservée dans ce musée ?',answers:['À une seule institution','À toutes et tous, avec le contexte des archives','À personne, une fois numérisée'],correct:1}
 };
 let active=null,lockUntil=0;
 const $=id=>document.getElementById(id);
 function open(challenge){
   // La boucle de jeu appelle check() à chaque frame : ne jamais remplacer
   // les réponses tant que la fenêtre d’un défi est déjà ouverte.
   if(active)return;
   if(GameState.has(challenge.id)||Date.now()<lockUntil)return;
   active=challenge;const data=byId[challenge.id];$('challenge-tag').textContent='DÉFI · '+String(Level.challenges.indexOf(challenge)+1).padStart(2,'0');$('challenge-title').textContent=challenge.title;$('challenge-feedback').textContent='';$('challenge-feedback').className='challenge-feedback';
   const content=$('challenge-content');content.replaceChildren();const p=document.createElement('p');p.textContent=data.prompt;content.appendChild(p);const list=document.createElement('div');list.className='answer-list';data.answers.forEach((answer,i)=>{const b=document.createElement('button');b.type='button';b.className='answer-button';b.dataset.answerIndex=String(i);b.textContent=answer;list.appendChild(b);});content.appendChild(list);$('challenge-modal').hidden=false;
   // Chaque bouton reçoit son écouteur après son insertion. Le callback garde
   // l’identifiant du défi et l’index de cette réponse, sans dépendre de la cible
   // interne de l’événement ni d’une ancienne référence DOM.
   list.querySelectorAll('.answer-button').forEach((button,index)=>{
     button.addEventListener('click',event=>{
       event.preventDefault();
       if(!active||active.id!==challenge.id)return;
       if(index===data.correct)success(challenge);else wrong();
     });
   });
   list.querySelector('button').focus();
 }
 function wrong(){$('challenge-feedback').textContent='Ce souvenir résiste encore. Réessayez.';$('challenge-feedback').className='challenge-feedback error';}
 function success(challenge){GameState.complete(challenge.id);$('challenge-feedback').textContent='Souvenir récupéré. Le pixel se transforme !';$('challenge-feedback').className='challenge-feedback success';lockUntil=Date.now()+1000;setTimeout(()=>{$('challenge-modal').hidden=true;active=null;window.Player.clearInput();document.getElementById('game-canvas').focus();window.dispatchEvent(new Event('progresschange'));},650);}
 window.Challenges={check(player){if(active)return;for(const c of Level.challenges){if(!GameState.has(c.id)&&player.x<c.x+c.w&&player.x+player.w>c.x&&player.y<c.y+c.h&&player.y+player.h>c.y){open(c);break;}}},close(){if(active){$('challenge-modal').hidden=true;active=null;lockUntil=Date.now()+500;window.Player.clearInput();document.getElementById('game-canvas').focus();}},isOpen(){return !!active;}};
 $('close-challenge').addEventListener('click',event=>{event.preventDefault();Challenges.close();});
 $('challenge-modal').addEventListener('click',event=>{if(event.target.id==='challenge-modal')Challenges.close();});
 $('challenge-modal').addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();Challenges.close();}});
})();
