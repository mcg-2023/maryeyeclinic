(() => {
 'use strict';
 const root=document.querySelector('[data-space-slideshow]');if(!root)return;
 let entries;try{entries=JSON.parse(root.querySelector('[data-space-slides]').textContent);}catch{return;}
 if(!Array.isArray(entries)||!entries.length)return;
 const stage=root.querySelector('.space-slideshow-stage'),track=root.querySelector('.space-slideshow-track');
 const slots=[...root.querySelectorAll('[data-space-slot]')],tabs=[...root.querySelectorAll('[data-space-room]')];
 const title=root.querySelector('[data-space-title]'),description=root.querySelector('[data-space-description]');
 const current=root.querySelector('[data-space-current]'),counter=root.querySelector('.space-slideshow-count');
 const announcement=root.querySelector('[data-space-announcement]'),feedback=root.querySelector('.space-slideshow-feedback'),play=root.querySelector('[data-space-play]');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const controller=new AbortController(),options={signal:controller.signal},cache=new Map(),unavailable=new Set();
 let index=0,desired=0,direction=1,moving=false,drag=null,dragOffset=0,version=0,animation=null,timer=null,visible=false,hovered=false,focused=false,paused=reduced.matches,disposed=false;
 const wrap=value=>(value%entries.length+entries.length)%entries.length;
 const listen=(target,event,callback,extra={})=>target.addEventListener(event,callback,{...options,...extra});
 function load(position){
  const item=entries[wrap(position)];
  if(cache.has(item.src))return cache.get(item.src);
  const image=new Image();image.alt=item.alt;image.decoding='async';image.draggable=false;
  const ready=new Promise((resolve,reject)=>{
   image.onload=()=>{image.decode().catch(()=>{}).then(()=>resolve(image));};
   image.onerror=()=>{cache.delete(item.src);reject(Error('space photo'));};
   image.src=item.src;
  });
  cache.set(item.src,ready);return ready;
 }
 function paint(slot,position,image){
  const item=entries[wrap(position)],copy=image.cloneNode();copy.alt=item.alt;copy.loading='eager';copy.draggable=false;
  slot.replaceChildren(copy);slot.style.setProperty('--space-photo','url("'+item.src.replace(/["\\]/g,'')+'")');
  slot.dataset.spaceIndex=String(wrap(position));
 }
 function stop(){clearTimeout(timer);timer=null;}
 function schedule(){
  stop();
  if(!disposed&&visible&&!document.hidden&&!paused&&!reduced.matches&&!focused&&!hovered&&!moving&&!drag&&entries.length>1)timer=setTimeout(()=>choose(wrap(index+1),1,false),7500);
 }
 function paintPlay(){play.setAttribute('aria-pressed',String(!paused));play.setAttribute('aria-label',paused?'사진 자동 넘김 재생':'사진 자동 넘김 일시정지');play.firstElementChild.textContent=paused?'▶':'Ⅱ';play.hidden=reduced.matches||entries.length<2;}
 function update(manual){
  const item=entries[index];title.textContent=item.title;description.textContent=item.description;
  current.textContent=String(index+1).padStart(2,'0');counter.setAttribute('aria-label','전체 '+entries.length+'장 중 '+(index+1)+'번째 사진');
  tabs.forEach(tab=>{const selected=Number(tab.dataset.spaceRoom)===item.room;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});
  stage.setAttribute('aria-labelledby','space-room-'+item.room);
  const selected=tabs.find(tab=>Number(tab.dataset.spaceRoom)===item.room),strip=root.querySelector('.space-slideshow-tabs');
  if(selected&&strip){const left=selected.offsetLeft-strip.offsetLeft,right=left+selected.offsetWidth;if(left<strip.scrollLeft||right>strip.scrollLeft+strip.clientWidth)strip.scrollTo({left:Math.max(0,left-(strip.clientWidth-selected.offsetWidth)/2),behavior:reduced.matches?'instant':'smooth'});}
  if(manual)announcement.textContent=item.title+' 사진 '+(item.photo+1)+' / '+item.total;
 }
 function neighbors(){
  const token=version;
  for(const [slot,offset]of [[slots[0],-1],[slots[2],1]]){
   const position=wrap(index+offset);
   load(position).then(image=>{if(!disposed&&version===token&&!moving&&!drag)paint(slot,position,image);}).catch(()=>{});
  }
 }
 function center(image){
  version++;
  // Immediate duplicates keep the track filled until neighboring photos decode.
  slots.forEach(slot=>paint(slot,index,image));
  track.style.transform='';dragOffset=0;
 }
 async function transition(image,target,step){
  const width=stage.clientWidth,from=-width+dragOffset,to=step>0?-width*2:0;
  paint(step>0?slots[2]:slots[0],target,image);
  if(!reduced.matches&&typeof track.animate==='function'){
   animation=track.animate([{transform:'translate3d('+from+'px,0,0)'},{transform:'translate3d('+to+'px,0,0)'}],{duration:500,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
   try{await animation.finished;}catch{}
  }
  if(disposed)return;
  index=target;center(image);animation?.cancel();animation=null;
 }
 async function drain(manual){
  if(moving||disposed)return;moving=true;stop();
  while(desired!==index&&!disposed){
   let target=desired,step=direction,image=null;
   for(let count=0;count<entries.length&&!image;count++){
    if(unavailable.has(entries[target].src)){target=wrap(target+step);continue;}
    try{image=await load(target);}catch{unavailable.add(entries[target].src);target=wrap(target+step);}
   }
   if(disposed)break;
   if(!image){feedback.textContent='사진을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';feedback.hidden=false;desired=index;track.style.transform='';dragOffset=0;break;}
   if(desired!==target&&!unavailable.has(entries[desired].src))continue;
   desired=target;feedback.hidden=true;
   await transition(image,target,step);update(manual);
  }
  moving=false;neighbors();schedule();
 }
 function choose(position,step,manual=true){
  desired=wrap(position);direction=step||(desired>=index?1:-1);stop();
  if(desired===index){snapBack();return;}
  drain(manual);
 }
 function snapBack(){
  if(!dragOffset){track.style.transform='';schedule();return;}
  const width=stage.clientWidth,from=-width+dragOffset;dragOffset=0;moving=true;
  animation=track.animate?.([{transform:'translate3d('+from+'px,0,0)'},{transform:'translate3d('+(-width)+'px,0,0)'}],{duration:reduced.matches?0:250,easing:'ease-out'});
  Promise.resolve(animation?.finished).catch(()=>{}).then(()=>{if(disposed)return;animation=null;track.style.transform='';moving=false;neighbors();schedule();});
 }
 listen(root.querySelector('[data-space-prev]'),'click',()=>choose(desired-1,-1));
 listen(root.querySelector('[data-space-next]'),'click',()=>choose(desired+1,1));
 tabs.forEach((tab,tabIndex)=>{
  listen(tab,'click',()=>{const room=Number(tab.dataset.spaceRoom),target=entries.findIndex(item=>item.room===room);choose(target,target>=index?1:-1);});
  listen(tab,'keydown',event=>{
   let target=tabIndex;
   if(event.key==='ArrowRight')target=(target+1)%tabs.length;
   else if(event.key==='ArrowLeft')target=(target+tabs.length-1)%tabs.length;
   else if(event.key==='Home')target=0;
   else if(event.key==='End')target=tabs.length-1;
   else return;
   event.preventDefault();tabs[target].focus();tabs[target].click();
  });
 });
 listen(stage,'keydown',event=>{
  if(event.key==='ArrowLeft'){event.preventDefault();choose(desired-1,-1);}
  else if(event.key==='ArrowRight'){event.preventDefault();choose(desired+1,1);}
  else if(event.key==='Home'){event.preventDefault();choose(0,-1);}
  else if(event.key==='End'){event.preventDefault();choose(entries.length-1,1);}
 });
 listen(stage,'pointerdown',event=>{
  if(moving||event.button!==0)return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,active:false};stop();
 });
 listen(stage,'pointermove',event=>{
  if(!drag||drag.id!==event.pointerId||moving)return;
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!drag.active){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.15)return;drag.active=true;stage.setPointerCapture(event.pointerId);stage.classList.add('is-dragging');}
  event.preventDefault();dragOffset=Math.max(-stage.clientWidth*.94,Math.min(stage.clientWidth*.94,dx));
  track.style.transform='translate3d('+(-stage.clientWidth+dragOffset)+'px,0,0)';
 },{passive:false});
 function endDrag(event){
  if(!drag||drag.id!==event.pointerId)return;
  const moved=drag.active;drag=null;stage.classList.remove('is-dragging');
  if(stage.hasPointerCapture(event.pointerId))stage.releasePointerCapture(event.pointerId);
  if(!moved){schedule();return;}
  if(event.type==='pointercancel'){snapBack();return;}
  if(Math.abs(dragOffset)>Math.min(70,stage.clientWidth*.17))choose(index+(dragOffset<0?1:-1),dragOffset<0?1:-1);else snapBack();
 }
 listen(stage,'pointerup',endDrag);listen(stage,'pointercancel',endDrag);listen(stage,'lostpointercapture',event=>{if(drag&&drag.id===event.pointerId)endDrag(event);});
 listen(play,'click',()=>{paused=!paused;paintPlay();schedule();});
 listen(root,'pointerenter',()=>{if(fine.matches){hovered=true;stop();}});
 listen(root,'pointerleave',()=>{hovered=false;schedule();});
 listen(root,'focusin',()=>{focused=true;stop();});
 listen(root,'focusout',event=>{if(!root.contains(event.relatedTarget)){focused=false;schedule();}});
 listen(document,'visibilitychange',()=>{if(document.hidden){stop();animation?.finish();}else schedule();});
 listen(window,'resize',()=>{if(drag){drag=null;stage.classList.remove('is-dragging');}animation?.finish();track.style.transform='';dragOffset=0;});
 listen(reduced,'change',()=>{if(reduced.matches){paused=true;animation?.finish();}paintPlay();schedule();});
 let observer=null;
 if(typeof IntersectionObserver==='function'){
  observer=new IntersectionObserver(records=>{visible=records[0].isIntersecting;if(visible){const position=index;load(position).then(image=>{if(disposed||moving||drag||index!==position)return;center(image);neighbors();}).catch(()=>{});schedule();}else{stop();animation?.finish();}},{rootMargin:'120px 0px'});
  observer.observe(root);
 }else{visible=true;load(index).then(image=>{if(!disposed){center(image);neighbors();schedule();}}).catch(()=>{});}
 root.querySelectorAll('[data-space-controls]').forEach(control=>control.hidden=false);paintPlay();update(false);root.dataset.spaceReady='true';
 listen(window,'pagehide',event=>{if(event.persisted)return;disposed=true;stop();observer?.disconnect();animation?.cancel();controller.abort();});
})();
