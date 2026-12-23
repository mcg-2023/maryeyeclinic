/* Reserve the actual bar height when larger phone text wraps onto extra lines. */
(function(){
 'use strict';
 const bar=document.querySelector('.quick');
 if(!bar)return;
 const root=document.documentElement,mobile=window.matchMedia('(max-width:700px)');
 let height=0,observer;
 const update=()=>{
  if(!mobile.matches){
   height=0;
   root.style.removeProperty('--mobile-quickbar-height');
   return;
  }
  const next=Math.ceil(bar.getBoundingClientRect().height);
  if(next!==height){height=next;root.style.setProperty('--mobile-quickbar-height',next+'px');}
 };
 const watch=()=>{
  if(observer)observer.disconnect();
  if(mobile.matches&&observer)observer.observe(bar);
  update();
 };
 if('ResizeObserver' in window)observer=new ResizeObserver(update);
 else window.addEventListener('resize',update,{passive:true});
 if(mobile.addEventListener)mobile.addEventListener('change',watch);
 else mobile.addListener(watch);
 watch();
})();
