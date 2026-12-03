/* État partagé : progression persistée pour permettre de reprendre sa partie. */
(function(){
  const KEY='pixel-eveille-v1';
  let saved={completed:[]};
  try{saved=JSON.parse(localStorage.getItem(KEY))||saved;}catch(_){/* stockage indisponible : la partie reste jouable */}
  window.GameState={
    completed:new Set(Array.isArray(saved.completed)?saved.completed:[]),
    save(){try{localStorage.setItem(KEY,JSON.stringify({completed:[...this.completed]}));}catch(_){/* mode privé ou quota */}},
    has(id){return this.completed.has(id);},
    complete(id){this.completed.add(id);this.save();},
    count(){return this.completed.size;},
    allDone(){return window.Level&&window.Level.challenges.every(c=>this.has(c.id));},
    reset(){this.completed.clear();this.save();},
    goToExit(){if(this.allDone())window.location.href='https://www.google.com';}
  };
})();
