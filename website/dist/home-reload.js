(() => {
 'use strict';
 const navigation=performance.getEntriesByType?.('navigation')[0];
 const reload=navigation?navigation.type==='reload':performance.navigation?.type===1;
 if(!reload||!matchMedia('(max-width:1023px), (hover:none) and (pointer:coarse)').matches)return;
 const previous=history.scrollRestoration;
 const inputEvents=['pointerdown','touchstart','wheel','keydown'];
 const scrollKeys=new Set(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Spacebar']);
 let interrupted=false,frame=null;
 function onInput(event){
  if(event.type!=='keydown'||scrollKeys.has(event.key))interrupted=true;
 }
 function finish(){
  if(frame!==null)cancelAnimationFrame(frame);frame=null;
  if(previous!==undefined)history.scrollRestoration=previous;
  inputEvents.forEach(type=>window.removeEventListener(type,onInput,true));
  window.removeEventListener('pageshow',onShow);
  window.removeEventListener('pagehide',finish);
 }
 function top(){if(!interrupted)window.scrollTo({top:0,left:0,behavior:'instant'});}
 function onShow(){
  top();
  frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{top();finish();});});
 }
 try{
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
 }catch{}
 inputEvents.forEach(type=>window.addEventListener(type,onInput,{capture:true,passive:true}));
 window.addEventListener('pageshow',onShow,{once:true});
 window.addEventListener('pagehide',finish,{once:true});
 top();
})();
