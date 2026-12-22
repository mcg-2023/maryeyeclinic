(() => {
 'use strict';
 const root=document.querySelector('[data-space-slideshow]');if(!root)return;
 let entries;try{entries=JSON.parse(root.querySelector('[data-space-slides]').textContent);}catch{return;}
 if(!Array.isArray(entries)||!entries.length)return;
 const groups=new Map();entries.forEach((item,n)=>{if(!groups.has(item.room))groups.set(item.room,[]);groups.get(item.room).push(n);});
 const stage=root.querySelector('.space-slideshow-stage');let pool=[...root.querySelectorAll('[data-space-slot]')];if(pool.length!==5)return;
 const tabs=[...root.querySelectorAll('[data-space-room]')],current=root.querySelector('[data-space-current]'),total=root.querySelector('[data-space-total]');
 const counter=root.querySelector('.space-slideshow-count'),announcement=root.querySelector('[data-space-announcement]'),feedback=root.querySelector('.space-slideshow-feedback');
 const play=root.querySelector('[data-space-play]'),previous=root.querySelector('[data-space-prev]'),next=root.querySelector('[data-space-next]'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const controller=new AbortController(),options={signal:controller.signal},cache=new Map(),unavailable=new Set(),DURATION=650,INTERVAL=4000;
 let index=0,desired=0,activeRoom=entries[0].room,desiredRoom=activeRoom,direction=1,generation=0,moving=false,drag=null,dragOffset=0,timer=null,visible=false,focused=false,paused=reduced.matches,disposed=false,initialized=false,initializing=null,finishAnimation=null,suppressClick=false,lastWidth=stage.clientWidth,currentImages=null;
 const group=(roomValue=activeRoom)=>groups.get(roomValue);
 const wrap=(value,roomValue=activeRoom)=>{const photos=group(roomValue);return photos[((value-photos[0])%photos.length+photos.length)%photos.length];};
 const listen=(target,event,callback,extra={})=>target.addEventListener(event,callback,{...options,...extra});
 function load(at){
  const item=entries[at];if(cache.has(item.src))return cache.get(item.src);
  const image=new Image();image.alt=item.alt;image.decoding='async';image.draggable=false;
  const ready=new Promise((resolve,reject)=>{image.onload=()=>image.decode().catch(()=>{}).then(()=>resolve(image));image.onerror=()=>{cache.delete(item.src);reject(Error('space photo'));};image.src=item.src;});cache.set(item.src,ready);return ready;
 }
 function paint(slot,at,image){
  const item=entries[at];if(Number(slot.dataset.spaceIndex)===at&&slot.firstElementChild?.getAttribute('src')===item.src)return;
  const copy=image.cloneNode();copy.alt=item.alt;copy.loading='eager';copy.draggable=false;copy.style.setProperty('--space-photo-focus',item.focal||'center');copy.style.setProperty('--space-photo-focus-mobile',item.focalMobile||'center');
  const caption=document.createElement('div'),heading=document.createElement('h3'),text=document.createElement('p');caption.className='space-slideshow-card-copy';heading.dataset.spaceTitle='';text.dataset.spaceDescription='';heading.textContent=item.title;text.textContent=item.description;caption.append(heading,text);
  slot.replaceChildren(copy,caption);slot.dataset.spaceIndex=String(at);slot.dataset.spaceImageRoom=String(item.room);
 }
 function position(slot,offset){slot.dataset.spacePosition=String(offset);slot.setAttribute('aria-hidden',String(offset!==0));}
 function stop(){clearTimeout(timer);timer=null;}
 function schedule(){stop();if(!disposed&&initialized&&visible&&!document.hidden&&!paused&&!reduced.matches&&!focused&&!moving&&!drag&&group().length>1)timer=setTimeout(()=>choose(index+1,1,false),INTERVAL);}
 function paintPlay(){const single=group().length<2;play.setAttribute('aria-pressed',String(!paused&&!single&&!reduced.matches));play.setAttribute('aria-label',paused?'사진 자동 넘김 재생':'사진 자동 넘김 일시정지');play.firstElementChild.textContent=paused?'▶':'Ⅱ';play.hidden=reduced.matches||single;previous.disabled=single;next.disabled=single;}
 function update(manual){
  const item=entries[index],photo=group().indexOf(index)+1,count=group().length;current.textContent=String(photo).padStart(2,'0');total.textContent=String(count).padStart(2,'0');
  counter.setAttribute('aria-label',item.title+' 사진 '+count+'장 중 '+photo+'번째');root.dataset.spaceIndex=String(index);root.dataset.spaceActiveRoom=String(activeRoom);root.dataset.spacePhoto=String(photo-1);root.dataset.spaceSingle=String(count===1);paintPlay();
  tabs.forEach(tab=>{const selected=Number(tab.dataset.spaceRoom)===activeRoom;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});stage.setAttribute('aria-labelledby','space-room-'+activeRoom);
  const selected=tabs.find(tab=>Number(tab.dataset.spaceRoom)===activeRoom),strip=root.querySelector('.space-slideshow-tabs');
  if(selected&&strip){const left=selected.offsetLeft-strip.offsetLeft,right=left+selected.offsetWidth;if(left<strip.scrollLeft||right>strip.scrollLeft+strip.clientWidth)strip.scrollTo({left:Math.max(0,left-(strip.clientWidth-selected.offsetWidth)/2),behavior:reduced.matches?'instant':'smooth'});}
  if(manual)announcement.textContent=item.title+' 사진 '+photo+' / '+count;
 }
 async function prepare(at,roomValue){
  at=wrap(at,roomValue);const center=await load(at),images=new Map([[at,center]]);
  await Promise.all([-2,-1,1,2].map(async offset=>{const key=wrap(at+offset,roomValue);try{images.set(key,await load(key));}catch{images.set(key,center);}}));return images;
 }
 function populate(images){pool.forEach((slot,n)=>{const at=wrap(index+n-2);paint(slot,at,images.get(at)||images.get(index));position(slot,n-2);});}
 function reset(images){root.dataset.spaceSingle=String(group().length===1);stage.classList.add('is-recycling');stage.classList.remove('is-dragging');stage.style.setProperty('--space-drag','0px');dragOffset=0;populate(images);pool[2].getBoundingClientRect();stage.classList.remove('is-recycling');root.dataset.spaceMoving='false';}
 function prune(){const keep=new Set(Array.from({length:7},(_,n)=>entries[wrap(index+n-3)].src));for(const src of cache.keys())if(!keep.has(src))cache.delete(src);}
 function waitAnimation(duration){if(!duration)return Promise.resolve();return new Promise(resolve=>{let done=false;const timeout=setTimeout(finish,duration+30);function finish(){if(done)return;done=true;clearTimeout(timeout);finishAnimation=null;resolve();}finishAnimation=finish;});}
 async function transition(images,target,step,targetRoom,token){
  paint(pool[step>0?3:1],target,images.get(target));const side=wrap(target+step,targetRoom);paint(pool[step>0?4:0],side,images.get(side));
  if(dragOffset)getComputedStyle(pool[2]).transform;root.dataset.spaceSingle=String(group(targetRoom).length===1);stage.classList.remove('is-dragging');stage.style.setProperty('--space-drag','0px');dragOffset=0;
  root.dataset.spaceMoving='true';pool.forEach((slot,n)=>position(slot,n-2-step));await waitAnimation(reduced.matches||!visible||document.hidden?0:DURATION);
  if(disposed)return false;if(token!==generation){reset(currentImages);return false;}
  index=target;activeRoom=targetRoom;if(step>0)pool.push(pool.shift());else pool.unshift(pool.pop());currentImages=images;reset(images);prune();return true;
 }
 async function drain(manual){
  if(moving||disposed||!initialized)return;moving=true;stop();
  while((desired!==index||desiredRoom!==activeRoom)&&!disposed){
   const token=generation,targetRoom=desiredRoom,step=direction;let target=desired,images;
   for(let count=0;count<group(targetRoom).length&&!images;count++){if(unavailable.has(entries[target].src)){target=wrap(target+step,targetRoom);continue;}try{images=await prepare(target,targetRoom);}catch{unavailable.add(entries[target].src);target=wrap(target+step,targetRoom);}}
   if(disposed)break;if(token!==generation||targetRoom!==desiredRoom)continue;
   if(!images){feedback.textContent='사진을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';feedback.hidden=false;desiredRoom=activeRoom;desired=index;reset(currentImages);break;}
   if(desired!==target&&!unavailable.has(entries[desired].src))continue;
   desired=target;feedback.hidden=true;const changedRoom=targetRoom!==activeRoom;if(await transition(images,target,step,targetRoom,token))update(manual||changedRoom);
  }
  moving=false;schedule();
 }
 function choose(value,step,manual=true){desired=wrap(value,desiredRoom);direction=step||(desired>=index?1:-1);stop();if(!initialized){beginInit();return;}if(desired===index&&desiredRoom===activeRoom){snapBack();return;}drain(manual);}
 function chooseRoom(roomValue){
  if(!groups.has(roomValue))return;generation++;desiredRoom=roomValue;desired=group(roomValue)[0];direction=desired>=index?1:-1;stop();
  if(drag){const id=drag.id;drag=null;if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);}finishAnimation?.();
  if(!initialized){beginInit();return;}if(desired===index&&desiredRoom===activeRoom){if(!moving)snapBack();return;}drain(true);
 }
 async function snapBack(){
  if(!dragOffset){stage.classList.remove('is-dragging');schedule();return;}moving=true;getComputedStyle(pool[2]).transform;stage.classList.remove('is-dragging');stage.style.setProperty('--space-drag','0px');dragOffset=0;
  await waitAnimation(reduced.matches?0:DURATION);moving=false;if(desiredRoom!==activeRoom||desired!==index)drain(true);else schedule();
 }
 listen(previous,'click',()=>choose(desired-1,-1));listen(next,'click',()=>choose(desired+1,1));
 tabs.forEach((tab,n)=>{
  listen(tab,'click',event=>{chooseRoom(Number(tab.dataset.spaceRoom));if(event.detail>0){tab.blur();focused=false;schedule();}});
  listen(tab,'keydown',event=>{let target=n;if(event.key==='ArrowRight')target=(target+1)%tabs.length;else if(event.key==='ArrowLeft')target=(target+tabs.length-1)%tabs.length;else if(event.key==='Home')target=0;else if(event.key==='End')target=tabs.length-1;else return;event.preventDefault();tabs[target].focus();tabs[target].click();});
 });
 listen(stage,'keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();choose(desired-1,-1);}else if(event.key==='ArrowRight'){event.preventDefault();choose(desired+1,1);}else if(event.key==='Home'){event.preventDefault();choose(group(desiredRoom)[0],-1);}else if(event.key==='End'){event.preventDefault();choose(group(desiredRoom).at(-1),1);}});
 listen(stage,'pointerdown',event=>{if(!initialized){beginInit();return;}if(moving||group().length<2||event.button!==0||!event.isPrimary)return;suppressClick=false;drag={id:event.pointerId,x:event.clientX,y:event.clientY,active:false};stop();});
 listen(stage,'pointermove',event=>{if(!drag||drag.id!==event.pointerId||moving)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;if(!drag.active){if(Math.abs(dy)>Math.abs(dx)+8){drag=null;schedule();return;}if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.15)return;drag.active=true;stage.setPointerCapture(event.pointerId);stage.classList.add('is-dragging');}event.preventDefault();dragOffset=Math.max(-stage.clientWidth*.44,Math.min(stage.clientWidth*.44,dx));stage.style.setProperty('--space-drag',dragOffset+'px');},{passive:false});
 function endDrag(event){if(!drag||drag.id!==event.pointerId)return;const moved=drag.active;drag=null;suppressClick=moved;if(stage.hasPointerCapture(event.pointerId))stage.releasePointerCapture(event.pointerId);if(!moved){schedule();return;}if(event.type==='pointercancel'){snapBack();return;}if(Math.abs(dragOffset)>Math.min(65,stage.clientWidth*.15))choose(index+(dragOffset<0?1:-1),dragOffset<0?1:-1);else snapBack();}
 listen(document,'pointerup',endDrag);listen(document,'pointercancel',endDrag);listen(stage,'lostpointercapture',event=>{if(drag&&drag.id===event.pointerId)endDrag(event);});
 listen(stage,'click',event=>{if(suppressClick){suppressClick=false;event.preventDefault();return;}const slot=event.target.closest('[data-space-position]');if(!slot||moving||group().length<2)return;const offset=Number(slot.dataset.spacePosition);if(Math.abs(offset)===1)choose(Number(slot.dataset.spaceIndex),offset);});
 listen(play,'click',()=>{paused=!paused;if(!paused){focused=false;play.blur();beginInit();}paintPlay();schedule();});
 // A stationary mouse does not stop the automatic photo sequence.
 listen(root,'focusin',()=>{focused=true;stop();});listen(root,'focusout',event=>{if(!root.contains(event.relatedTarget)){focused=false;schedule();}});
 listen(document,'visibilitychange',()=>{if(document.hidden){stop();finishAnimation?.();}else schedule();});
 listen(window,'resize',()=>{const width=stage.clientWidth;if(Math.abs(width-lastWidth)<1)return;lastWidth=width;if(drag){drag=null;stage.classList.remove('is-dragging');}stage.style.setProperty('--space-drag','0px');dragOffset=0;finishAnimation?.();});
 listen(reduced,'change',()=>{if(reduced.matches){paused=true;finishAnimation?.();}paintPlay();schedule();});
 let observer=null,initialObserver=null;if(typeof IntersectionObserver==='function'){observer=new IntersectionObserver(records=>{visible=records[0].isIntersecting;if(visible)schedule();else{stop();finishAnimation?.();}},{threshold:.12});observer.observe(root);}else visible=true;
 function beginInit(){
  if(initialized||initializing||disposed)return initializing;initialObserver?.disconnect();
  initializing=(async()=>{while(!initialized&&!disposed){const token=generation,roomValue=desiredRoom,target=desired,images=await prepare(target,roomValue);if(disposed)return;if(token!==generation||roomValue!==desiredRoom||target!==desired)continue;index=target;activeRoom=roomValue;currentImages=images;reset(images);initialized=true;root.dataset.spaceReady='true';update(false);prune();schedule();}})().catch(()=>{initializing=null;feedback.textContent='사진을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';feedback.hidden=false;});return initializing;
 }
 root.querySelectorAll('[data-space-controls]').forEach(control=>control.hidden=false);update(false);
 if(typeof IntersectionObserver==='function'){initialObserver=new IntersectionObserver(records=>{if(records[0].isIntersecting)beginInit();},{rootMargin:'600px 0px'});initialObserver.observe(root);}else beginInit();
 listen(window,'pagehide',event=>{if(event.persisted)return;disposed=true;stop();observer?.disconnect();initialObserver?.disconnect();finishAnimation?.();controller.abort();});
})();
