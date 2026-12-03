/* Défis déclenchés au contact. Ajoutez une entrée par défi dans les deux tableaux ci-dessous. */
(function(){
 const byId={
  palette:{prompt:'Dans le spectre RVB, quelle couleur obtient-on en mélangeant rouge et bleu ?',answers:['Vert','Violet','Jaune'],correct:1},
  memory:{prompt:'Complétez la suite des archives : 2, 4, 8, 16, …',answers:['24','30','32'],correct:2},
  signal:{prompt:'Je parle sans bouche et réponds sans oreilles. Qui suis-je ?',answers:['Une ombre','Un écho','Un pixel'],correct:1},
  echo:{prompt:'Combien de défis faut-il résoudre pour ouvrir la sortie ?',answers:['Deux','Quatre','Six'],correct:1}
 };
 let active=null,lockUntil=0;
 const $=id=>document.getElementById(id);
 function open(challenge){if(GameState.has(challenge.id)||Date.now()<lockUntil)return;active=challenge;const data=byId[challenge.id];$('challenge-tag').textContent='DÉFI · '+String(Level.challenges.indexOf(challenge)+1).padStart(2,'0');$('challenge-title').textContent=challenge.title;$('challenge-feedback').textContent='';$('challenge-feedback').className='challenge-feedback';
   const content=$('challenge-content');content.innerHTML='';const p=document.createElement('p');p.textContent=data.prompt;content.appendChild(p);const list=document.createElement('div');list.className='answer-list';data.answers.forEach((answer,i)=>{const b=document.createElement('button');b.className='answer-button';b.textContent=answer;b.onclick=()=>answer===data.correct?success(challenge):wrong();list.appendChild(b);});content.appendChild(list);$('challenge-modal').hidden=false;
 }
 function wrong(){$('challenge-feedback').textContent='Ce souvenir résiste encore. Réessayez.';$('challenge-feedback').className='challenge-feedback error';}
 function success(challenge){GameState.complete(challenge.id);$('challenge-feedback').textContent='Souvenir récupéré. Le pixel se transforme !';$('challenge-feedback').className='challenge-feedback success';lockUntil=Date.now()+1000;setTimeout(()=>{$('challenge-modal').hidden=true;active=null;window.dispatchEvent(new Event('progresschange'));},650);}
 window.Challenges={check(player){for(const c of Level.challenges){if(!GameState.has(c.id)&&player.x<c.x+c.w&&player.x+player.w>c.x&&player.y<c.y+c.h&&player.y+player.h>c.y){open(c);break;}}},close(){if(active){$('challenge-modal').hidden=true;active=null;}}};
 $('close-challenge').addEventListener('click',()=>Challenges.close());$('challenge-modal').addEventListener('click',e=>{if(e.target.id==='challenge-modal')Challenges.close();});
})();
