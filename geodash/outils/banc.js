// banc d'essai : charge le jeu sans navigateur
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2],'utf8');
let src=html.slice(html.lastIndexOf('<script>')+8, html.lastIndexOf('</script>'));
const i=src.lastIndexOf('})();');
src=src.slice(0,i)+`globalThis.G={runAiAnalysis,serializeLevel,deserializeLevel,buildBaseLevel,defiNiveau,defiEssai,creeLire,defiInactif,defiRecette,defiTenable,BASE_LEVELS,physicsStep,get movCols(){return movCols},moverShape,moverShapes,isMover,computeBotSeq,simFrame,freshSimPlayer,cloneSimPlayer,hitboxShapeAt,buildBotHazards,shapePolyDist,computeStateAtX,allCheckpoints,resetPlayer,startWatch,botSeek,update,
 set(l){level=l;cellCacheMap=null;buildCellCache();},get player(){return player},set player(p){player=p},get haz(){return botHaz},get mode(){return mode},get sub(){return botSub},analyzeLevel,searchStateKey,get MINF(){return MIN_FRAMES_BETWEEN_PRESSES}};`+src.slice(i);
globalThis.setInterval=()=>0;
const any=()=>{ const t=function(){}; const o={}; return new Proxy(t,{get(_,k){ if(k===Symbol.toPrimitive) return ()=>'0'; if(k===Symbol.iterator) return function*(){}; if(k==='length')return 0; if(k in o) return o[k]; if(k==='value'||k==='textContent')return ''; if(k==='parentElement')return null; if(k==='width')return 960; if(k==='height')return 400; if(k==='forEach')return ()=>{}; return o[k]=any();}, set(_,k,v){o[k]=v;return true}, apply(){return any()}, construct(){return any()}}); };
const els={}; const doc=any(); doc.getElementById=id=>els[id]||(els[id]=any()); doc.createElement=()=>any(); doc.addEventListener=()=>{}; doc.fullscreenElement=null; doc.querySelectorAll=()=>[];
Object.assign(globalThis,{document:doc,window:{addEventListener(){},innerWidth:960,innerHeight:400},localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},location:{search:'?muet'},alert:console.log,confirm:()=>true,Path2D:class{}});
vm.runInThisContext(src);
module.exports=G;
