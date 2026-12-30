(() => {
 'use strict';
 const hero=document.querySelector('[data-hero-slideshow]');
 if(!hero)return;
 const slides=[...hero.querySelectorAll('[data-hero-photo-slide]')],dots=[...hero.querySelectorAll('[data-hero-photo-dot]')];
 if(slides.length<2)return;
 const play=hero.querySelector('[data-hero-photo-play]'),icon=hero.querySelector('[data-hero-photo-play-icon]'),status=hero.querySelector('[data-hero-photo-status]');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const pending=new WeakMap(),failed=new Set(),remove=[];
 let current=0,desired=0,timer=null,revision=0,userPaused=null,disposed=false,pointer=null;
 const paused=()=>userPaused??reduced.matches;
 const bounds=hero.getBoundingClientRect();let offscreen=bounds.bottom<=0||bounds.top>=innerHeight;
 function listen(target,event,fn,options){target?.addEventListener(event,fn,options);remove.push(()=>target?.removeEventListener(event,fn,options));}
 function stop(){if(timer!==null)clearTimeout(timer);timer=null;}
 function blocked(){return disposed||paused()||offscreen||document.hidden||document.getElementById('dialog')?.open||document.getElementById('menu-toggle')?.getAttribute('aria-expanded')==='true';}
 function load(index){
  const slide=slides[index],image=slide.querySelector('img');
  if(pending.has(image))return pending.get(image);
  slide.querySelectorAll('source[data-srcset]').forEach(source=>{source.srcset=source.dataset.srcset;source.removeAttribute('data-srcset');});
  if(image.dataset.src){image.src=image.dataset.src;image.removeAttribute('data-src');}
  image.loading='eager';
  const request=typeof image.decode==='function'?image.decode():new Promise((resolve,reject)=>{
   if(image.complete){image.naturalWidth?resolve():reject(new Error('photo unavailable'));return;}
   image.addEventListener('load',resolve,{once:true});image.addEventListener('error',reject,{once:true});
  });
  const promise=request.then(()=>{if(!image.naturalWidth)throw new Error('photo unavailable');failed.delete(index);return image;}).finally(()=>pending.delete(image));
  pending.set(image,promise);return promise;
 }
 function warmNext(){if(blocked())return;const next=(current+1)%slides.length;if(!failed.has(next))load(next).catch(()=>failed.add(next));}
 function paint(){
  const stopped=paused();
  play.setAttribute('aria-pressed',String(stopped));
  play.setAttribute('aria-label',stopped?'사진 자동 넘김 재생':'사진 자동 넘김 일시정지');
  icon.textContent=stopped?'▶':'Ⅱ';
  hero.dataset.autoplay=blocked()?'paused':'playing';
  hero.dataset.activeSlide=String(current);
 }
 function schedule(){
  stop();paint();if(blocked())return;
  warmNext();timer=setTimeout(()=>{timer=null;let next=(current+1)%slides.length;for(let i=0;i<slides.length&&failed.has(next);i++)next=(next+1)%slides.length;if(next!==current)show(next,false);else{userPaused=true;paint();}},4500);
 }
 const title=hero.querySelector('#hero-title'),intro=hero.querySelector('.hero-intro');
 let captionMotion=[];
 function changeCaption(slide){
  const caption=slide.querySelector('[data-hero-caption]')?.content;
  if(!caption)return;
  const replace=()=>{
   title.replaceChildren(caption.firstElementChild.cloneNode(true));
   intro.replaceChildren(caption.lastElementChild.cloneNode(true));
  };
  // Fade out before swapping text so the two captions never overlap.
  const opacity=captionMotion.length?getComputedStyle(title).opacity:1;
  captionMotion.forEach(animation=>animation.cancel());
  captionMotion=[];
  if(reduced.matches||!title.animate){replace();return;}
  const fadeOut=[title,intro].map(el=>el.animate([{opacity},{opacity:0}],{
   duration:240,easing:'ease-in-out',fill:'forwards'
  }));
  captionMotion=fadeOut;
  fadeOut[0].onfinish=()=>{
   if(captionMotion!==fadeOut)return;
   replace();
   fadeOut.forEach(animation=>animation.cancel());
   const fadeIn=[title,intro].map(el=>el.animate([
    {opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}
   ],{duration:710,easing:'cubic-bezier(.22,.61,.36,1)'}));
   captionMotion=fadeIn;
   fadeIn[0].onfinish=()=>{if(captionMotion===fadeIn)captionMotion=[];};
  };
 }
 async function show(index,manual=true){
  const next=(index+slides.length)%slides.length,token=++revision;desired=next;stop();
  if(next===current){schedule();return;}
  try{await load(next);}catch{
   failed.add(next);if(disposed||token!==revision)return;
   if(manual)status.textContent='사진을 불러오지 못했습니다. 다른 사진을 선택해 주세요.';
   desired=current;schedule();return;
  }
  if(disposed||token!==revision)return;
  if(!manual&&blocked()&&!failed.has(current)){desired=current;return;}
  current=next;
  changeCaption(slides[current]);
  slides.forEach((slide,i)=>{slide.classList.toggle('is-active',i===current);slide.setAttribute('aria-hidden',String(i!==current));});
  dots.forEach((dot,i)=>{dot.setAttribute('aria-pressed',String(i===current));if(i===current)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current');});
  if(manual)status.textContent=dots[current].getAttribute('aria-label');
  schedule();
 }
 dots.forEach((dot,i)=>listen(dot,'click',()=>show(i)));
 listen(hero.querySelector('[data-hero-photo-prev]'),'click',()=>show(desired-1));
 listen(hero.querySelector('[data-hero-photo-next]'),'click',()=>show(desired+1));
 listen(play,'click',()=>{userPaused=!paused();schedule();});
 listen(hero,'keydown',event=>{
  if(!event.target.closest('.hero-photo-controls'))return;
  const next=event.key==='ArrowLeft'?desired-1:event.key==='ArrowRight'?desired+1:event.key==='Home'?0:event.key==='End'?slides.length-1:null;
  if(next===null)return;event.preventDefault();show(next);
 });
 listen(hero,'pointerdown',event=>{if(event.target.closest('button,a,.hero-copy')||event.button>0)return;pointer={x:event.clientX,y:event.clientY,id:event.pointerId};});
 listen(hero,'pointercancel',()=>{pointer=null;});
 listen(hero,'pointerup',event=>{
  if(!pointer||event.pointerId!==pointer.id)return;
  const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;pointer=null;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)show(desired+(dx<0?1:-1));
 });
 listen(document,'visibilitychange',schedule);
 listen(reduced,'change',()=>{if(reduced.matches&&userPaused===false)userPaused=null;schedule();});
 let visibleObserver=null,menuObserver=null;
 if(typeof IntersectionObserver==='function'){
  visibleObserver=new IntersectionObserver(entries=>{offscreen=!entries[0].isIntersecting;schedule();},{threshold:.1});visibleObserver.observe(hero);
 }
 if(typeof MutationObserver==='function'){
  menuObserver=new MutationObserver(schedule);
  const menu=document.getElementById('menu-toggle'),dialog=document.getElementById('dialog');
  if(menu)menuObserver.observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
  if(dialog)menuObserver.observe(dialog,{attributes:true,attributeFilter:['open']});
 }
 function destroy(){disposed=true;revision++;stop();visibleObserver?.disconnect();menuObserver?.disconnect();remove.splice(0).forEach(fn=>fn());}
 listen(window,'pagehide',event=>{stop();if(!event.persisted)destroy();});
 listen(window,'pageshow',event=>{if(event.persisted)schedule();});
 hero.dataset.photoSlideshowReady='true';
 load(0).then(schedule,()=>{failed.add(0);show(1,false);});
})();
