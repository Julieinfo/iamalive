(function(){
 const TileMap={canvas:null,platforms:[],width:0,height:0};
 // Tiled écrit les chemins relativement à js/, mais le navigateur les résout depuis index.html
 const url=p=>new URL('assets/'+p,document.baseURI).href;
 const loadImg=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);
   i.onerror=()=>{console.warn('Image introuvable :',src);res(null);};i.src=url(src);});

 function drawTile(ctx,t,raw,x,y){
   const h=raw&0x80000000,v=raw&0x40000000,d=raw&0x20000000;
   if(!h&&!v&&!d){ctx.drawImage(t.img,t.sx,t.sy,t.w,t.h,x,y,t.w,t.h);return;}
   ctx.save();ctx.translate(x+t.w/2,y+t.h/2);
   ctx.scale(h?-1:1,v?-1:1);if(d)ctx.transform(0,1,1,0,0,0);
   ctx.drawImage(t.img,t.sx,t.sy,t.w,t.h,-t.w/2,-t.h/2,t.w,t.h);ctx.restore();
 }

 TileMap.load=async function(name){
   const map=window.TileMaps&&TileMaps[name];
   if(!map)throw new Error('Carte introuvable : '+name);
   const tiles={}; // gid -> {img,sx,sy,w,h}
   for(const ts of map.tilesets){
     if(ts.source){console.error('Jeu de tuiles externe non embarqué :',ts.source);continue;}
     if(ts.image){
       const img=await loadImg(ts.image);if(!img)continue;
       const m=ts.margin||0,s=ts.spacing||0;
       for(let i=0;i<ts.tilecount;i++)tiles[ts.firstgid+i]={img,
         sx:m+(i%ts.columns)*(ts.tilewidth+s),sy:m+Math.floor(i/ts.columns)*(ts.tileheight+s),w:ts.tilewidth,h:ts.tileheight};
     }else{
       for(const t of ts.tiles||[]){const img=await loadImg(t.image);
         if(img)tiles[ts.firstgid+t.id]={img,sx:0,sy:0,w:t.imagewidth,h:t.imageheight};}
     }
   }
   TileMap.width=map.width*map.tilewidth;TileMap.height=map.height*map.tileheight;
   const c=document.createElement('canvas');c.width=TileMap.width;c.height=TileMap.height;
   const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
   for(const layer of map.layers){
     if(!layer.visible)continue;
     if(layer.type==='tilelayer'){
       layer.data.forEach((raw,i)=>{
         const t=tiles[raw&0x1FFFFFFF];if(!t)return;
         const x=(i%layer.width)*map.tilewidth,y=(Math.floor(i/layer.width)+1)*map.tileheight-t.h;
         drawTile(ctx,t,raw,x,y);
       });
     }else if(layer.type==='objectgroup'&&layer.name==='collisions'){
       TileMap.platforms=layer.objects.map(o=>({x:o.x,y:o.y,w:o.width,h:o.height}));
     }
   }
     // Toute tuile non vide = solide
   const W=map.width,H=map.height,tw=map.tilewidth,th=map.tileheight,filled=new Array(W*H).fill(false);
   for(const layer of map.layers)if(layer.type==='tilelayer'&&layer.visible)layer.data.forEach((g,i)=>{if(g&0x1FFFFFFF)filled[i]=true;});
   const rects=[];
   for(let r=0;r<H;r++){let c0=-1;
     for(let col=0;col<=W;col++){const f=col<W&&filled[r*W+col];
       if(f&&c0<0)c0=col;
       if(!f&&c0>=0){rects.push({x:c0*tw,y:r*th,w:(col-c0)*tw,h:th});c0=-1;}}}
   const merged=[];
   for(const rc of rects){const up=merged.find(m=>m.x===rc.x&&m.w===rc.w&&m.y+m.h===rc.y);
     if(up)up.h+=rc.h;else merged.push(rc);}
   TileMap.solids=merged;
   TileMap.canvas=c;
   return TileMap;
 };
 window.TileMap=TileMap;
})();