(() => {
 'use strict';
 const root=document.querySelector('[data-space-slideshow]');if(!root)return;
 let entries;try{entries=JSON.parse(root.querySelector('[data-space-slides]').textContent);}catch{return;}
 if(!Array.isArray(entries)||!entries.length)return;
 const stage=root.querySelector('.space-slideshow-stage');
 let pool=[...root.querySelectorAll('[data-space-slot]')];if(pool.length!==5)return;
 const tabs=[...root.querySelectorAll('[data-space-room]')],title=root.querySelector('[data-space-title]'),description=root.querySelector('[data-space-description]');
 const current=root.querySelector('[data-space-current]'),counter=root.querySelector('.space-slideshow-count'),announcement=root.querySelector('[data-space-announcement]');
 const feedback=root.querySelector('.space-slideshow-feedback'),play=root.querySelector('[data-space-play]'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const controller=new AbortController(),options={signal:controller.signal},cache=new Map(),unavailable=new Set();
 const DURATION=650,INTERVAL=4000;
 let index=0,desired=0,direction=1,moving=false,drag=null,dragOffset=0,timer=null,visible=false,focused=false,paused=reduced.matches,disposed=false,initialized=false,initializing=null,finishAnimation=null,suppressClick=false,lastWidth=stage.clientWidth;
 const wrap=value=>(value%entries.length+entries.length)%entries.length;
 const listen=(target,event,callback,extra={})=>target.addEventListener(event,callback,{...options,...extra});
 function load(position){
  const item=entries[wrap(position)];if(cache.has(item.src))return cache.get(item.src);
  const image=new Image();image.alt=item.alt;image.decoding='async';image.draggable=false;
  const ready=new Promise((resolve,reject)=>{image.onload=()=>image.decode().catch(()=>{}).then(()=>resolve(image));image.onerror=()=>{cache.delete(item.src);reject(Error('space photo'));};image.src=item.src;});
  cache.set(item.src,ready);return ready;
 }
 function paint(slot,position,image){
  const at=wrap(position),item=entries[at];
  if(Number(slot.dataset.spaceIndex)===at&&slot.firstElementChild?.getAttribute('src')===item.src)return;
  const copy=image.cloneNode();copy.alt=item.alt;copy.loading='eager';copy.draggable=false;
  slot.replaceChildren(copy);slot.style.setProperty('--space-photo','url("'+item.src.replace(/["\\]/g,'')+'")');slot.dataset.spaceIndex=String(at);
 }
 function position(slot,offset){slot.dataset.spacePosition=String(offset);slot.setAttribute('aria-hidden',String(offset!==0));}
 function stop(){clearTimeout(timer);timer=null;}
 function schedule(){stop();if(!disposed&&initialized&&visible&&!document.hidden&&!paused&&!reduced.matches&&!focused&&!moving&&!drag&&entries.length>1)timer=setTimeout(()=>choose(index+1,1,false),INTERVAL);}
 function paintPlay(){play.setAttribute('aria-pressed',String(!paused));play.setAttribute('aria-label',paused?'사진 자동 넘김 재생':'사진 자동 넘김 일시정지');play.firstElementChild.textContent=paused?'▶':'Ⅱ';play.hidden=reduced.matches||entries.length<2;}
 function update(manual){
  const item=entries[index];title.textContent=item.title;description.textContent=item.description;current.textContent=String(index+1).padStart(2,'0');
  counter.setAttribute('aria-label','전체 '+entries.length+'장 중 '+(index+1)+'번째 사진');root.dataset.spaceIndex=String(index);
  tabs.forEach(tab=>{const selected=Number(tab.dataset.spaceRoom)===item.room;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});
  stage.setAttribute('aria-labelledby','space-room-'+item.room);
  const selected=tabs.find(tab=>Number(tab.dataset.spaceRoom)===item.room),strip=root.querySelector('.space-slideshow-tabs');
  if(selected&&strip){const left=selected.offsetLeft-strip.offsetLeft,right=left+selected.offsetWidth;if(left<strip.scrollLeft||right>strip.scrollLeft+strip.clientWidth)strip.scrollTo({left:Math.max(0,left-(strip.clientWidth-selected.offsetWidth)/2),behavior:reduced.matches?'instant':'smooth'});}
  if(manual)announcement.textContent=item.title+' 사진 '+(item.photo+1)+' / '+item.total;
 }
 async function prepare(at){
  const center=await load(at),images=new Map([[wrap(at),center]]);
  await Promise.all([-2,-1,1,2].map(async offset=>{const key=wrap(at+offset);try{images.set(key,await load(key));}catch{images.set(key,center);}}));return images;
 }
 function populate(images){pool.forEach((slot,n)=>{const at=wrap(index+n-2);paint(slot,at,images.get(at)||images.get(index));position(slot,n-2);});}
 function prune(){const keep=new Set(Array.from({length:7},(_,n)=>entries[wrap(index+n-3)].src));for(const src of cache.keys())if(!keep.has(src))cache.delete(src);}
 function waitAnimation(duration){
  if(!duration)return Promise.resolve();return new Promise(resolve=>{let done=false;const timeout=setTimeout(finish,duration+30);function finish(){if(done)return;done=true;clearTimeout(timeout);finishAnimation=null;resolve();}finishAnimation=finish;});
 }
 async function transition(images,target,step){
  // Five decoded photo layers move together; one hidden card is recycled after every step.
  paint(pool[step>0?3:1],target,images.get(target));paint(pool[step>0?4:0],target+step,images.get(wrap(target+step)));
  if(dragOffset)getComputedStyle(pool[2]).transform;
  stage.classList.remove('is-dragging');stage.style.setProperty('--space-drag','0px');dragOffset=0;
  root.dataset.spaceMoving='true';pool.forEach((slot,n)=>position(slot,n-2-step));
  await waitAnimation(reduced.matches||!visible||document.hidden?0:DURATION);if(disposed)return;
  index=target;if(step>0)pool.push(pool.shift());else pool.unshift(pool.pop());
  stage.classList.add('is-recycling');populate(images);pool[2].getBoundingClientRect();stage.classList.remove('is-recycling');root.dataset.spaceMoving='false';prune();
 }
 async function drain(manual){
  if(moving||disposed||!initialized)return;moving=true;stop();
  while(desired!==index&&!disposed){
   let target=desired,step=direction,images;
   for(let count=0;count<entries.length&&!images;count++){if(unavailable.has(entries[target].src)){target=wrap(target+step);continue;}try{images=await prepare(target);}catch{unavailable.add(entries[target].src);target=wrap(target+step);}}
   if(disposed)break;
   if(!images){feedback.textContent='사진을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';feedback.hidden=false;desired=index;stage.style.setProperty('--space-drag','0px');dragOffset=0;break;}
   if(desired!==target&&!unavailable.has(entries[desired].src))continue;
   desired=target;feedback.hidden=true;await transition(images,target,step);update(manual);
  }
  moving=false;schedule();
 }
 function choose(positionValue,step,manual=true){desired=wrap(positionValue);direction=step||(desired>=index?1:-1);stop();if(!initialized){beginInit();return;}if(desired===index){snapBack();return;}drain(manual);}
 async function snapBack(){
  if(!dragOffset){stage.classList.remove('is-dragging');schedule();return;}
  moving=true;getComputedStyle(pool[2]).transform;stage.classList.remove('is-dragging');stage.style.setProperty('--space-drag','0px');dragOffset=0;
  await waitAnimation(reduced.matches?0:DURATION);moving=false;schedule();
 }
 listen(root.querySelector('[data-space-prev]'),'click',()=>choose(desired-1,-1));listen(root.querySelector('[data-space-next]'),'click',()=>choose(desired+1,1));
 tabs.forEach((tab,tabIndex)=>{
  listen(tab,'click',()=>{const target=entries.findIndex(item=>item.room===Number(tab.dataset.spaceRoom));choose(target,target>=index?1:-1);});
  listen(tab,'keydown',event=>{let target=tabIndex;if(event.key==='ArrowRight')target=(target+1)%tabs.length;else if(event.key==='ArrowLeft')target=(target+tabs.length-1)%tabs.length;else if(event.key==='Home')target=0;else if(event.key==='End')target=tabs.length-1;else return;event.preventDefault();tabs[target].focus();tabs[target].click();});
 });
 listen(stage,'keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();choose(desired-1,-1);}else if(event.key==='ArrowRight'){event.preventDefault();choose(desired+1,1);}else if(event.key==='Home'){event.preventDefault();choose(0,-1);}else if(event.key==='End'){event.preventDefault();choose(entries.length-1,1);}});
 listen(stage,'pointerdown',event=>{if(!initialized){beginInit();return;}if(moving||event.button!==0||!event.isPrimary)return;suppressClick=false;drag={id:event.pointerId,x:event.clientX,y:event.clientY,active:false};stop();});
 listen(stage,'pointermove',event=>{
  if(!drag||drag.id!==event.pointerId||moving)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!drag.active){if(Math.abs(dy)>Math.abs(dx)+8){drag=null;schedule();return;}if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.15)return;drag.active=true;stage.setPointerCapture(event.pointerId);stage.classList.add('is-dragging');}
  event.preventDefault();dragOffset=Math.max(-stage.clientWidth*.44,Math.min(stage.clientWidth*.44,dx));stage.style.setProperty('--space-drag',dragOffset+'px');
 },{passive:false});
 function endDrag(event){
  if(!drag||drag.id!==event.pointerId)return;const moved=drag.active;drag=null;suppressClick=moved;
  if(stage.hasPointerCapture(event.pointerId))stage.releasePointerCapture(event.pointerId);
  if(!moved){schedule();return;}if(event.type==='pointercancel'){snapBack();return;}
  if(Math.abs(dragOffset)>Math.min(65,stage.clientWidth*.15))choose(index+(dragOffset<0?1:-1),dragOffset<0?1:-1);else snapBack();
 }
 listen(document,'pointerup',endDrag);listen(document,'pointercancel',endDrag);listen(stage,'lostpointercapture',event=>{if(drag&&drag.id===event.pointerId)endDrag(event);});
 listen(stage,'click',event=>{if(suppressClick){suppressClick=false;event.preventDefault();return;}const slot=event.target.closest('[data-space-position]');if(!slot||moving)return;const positionValue=Number(slot.dataset.spacePosition);if(Math.abs(positionValue)===1)choose(Number(slot.dataset.spaceIndex),positionValue);});
 listen(play,'click',()=>{paused=!paused;if(!paused){focused=false;play.blur();beginInit();}paintPlay();schedule();});
 // Hover deliberately does not pause: the mouse often remains on the photographs.
 listen(root,'focusin',()=>{focused=true;stop();});listen(root,'focusout',event=>{if(!root.contains(event.relatedTarget)){focused=false;schedule();}});
 listen(document,'visibilitychange',()=>{if(document.hidden){stop();finishAnimation?.();}else schedule();});
 listen(window,'resize',()=>{const width=stage.clientWidth;if(Math.abs(width-lastWidth)<1)return;lastWidth=width;if(drag){drag=null;stage.classList.remove('is-dragging');}stage.style.setProperty('--space-drag','0px');dragOffset=0;finishAnimation?.();});
 listen(reduced,'change',()=>{if(reduced.matches){paused=true;finishAnimation?.();}paintPlay();schedule();});
 let observer=null,initialObserver=null;
 if(typeof IntersectionObserver==='function'){observer=new IntersectionObserver(records=>{visible=records[0].isIntersecting;if(visible)schedule();else{stop();finishAnimation?.();}},{threshold:.12});observer.observe(root);}else visible=true;
 function beginInit(){
  if(initialized||initializing||disposed)return initializing;
  initialObserver?.disconnect();
  initializing=prepare(index).then(images=>{if(disposed)return;stage.classList.add('is-recycling');populate(images);pool[2].getBoundingClientRect();stage.classList.remove('is-recycling');initialized=true;root.dataset.spaceReady='true';if(desired!==index)drain(true);else schedule();}).catch(()=>{initializing=null;feedback.textContent='사진을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';feedback.hidden=false;});
  return initializing;
 }
 root.querySelectorAll('[data-space-controls]').forEach(control=>control.hidden=false);paintPlay();update(false);
 if(typeof IntersectionObserver==='function'){initialObserver=new IntersectionObserver(records=>{if(records[0].isIntersecting)beginInit();},{rootMargin:'600px 0px'});initialObserver.observe(root);}else beginInit();
 listen(window,'pagehide',event=>{if(event.persisted)return;disposed=true;stop();observer?.disconnect();initialObserver?.disconnect();finishAnimation?.();controller.abort();});
})();
