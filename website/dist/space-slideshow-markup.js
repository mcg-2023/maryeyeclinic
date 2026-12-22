(function(root,factory){
 'use strict';
 if(typeof module!=='undefined'&&module.exports)module.exports=groups=>factory(groups||require('./facility-galleries.json'));
 else root.ClinicSpaceSlideshow=groups=>factory(groups||JSON.parse(document.querySelector('[data-space-slides]')?.textContent||'[]'));
})(typeof window!=='undefined'?window:this,function(groups){
 'use strict';
 const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 if(groups[0]?.src){const map=new Map();groups.forEach(image=>{if(!map.has(image.room))map.set(image.room,{title:image.title,description:image.description,images:[]});map.get(image.room).images.push({src:image.src,alt:image.alt});});groups=[...map.values()];}
 const rooms=groups.filter(group=>Array.isArray(group.images)&&group.images.length);
 if(!rooms.length)return '';
 const photos=rooms.flatMap((group,room)=>group.images.map((image,photo)=>({src:image.src,alt:image.alt||group.title+' 사진',room,title:group.title,description:group.description||'',photo,total:group.images.length})));
 const first=photos[0];
 const arrow=direction=>'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+(direction==='prev'?'M25 16H7m8-8-8 8 8 8':'M7 16h18m-8-8 8 8-8 8')+'"/></svg>';
 const tabs=rooms.map((room,index)=>'<button type="button" role="tab" id="space-room-'+index+'" aria-controls="space-slideshow-viewport" aria-selected="'+(index===0)+'" tabindex="'+(index===0?'0':'-1')+'" data-space-room="'+index+'">'+esc(room.title)+'</button>').join('');
 return '<div class="space-slideshow" data-space-slideshow aria-roledescription="캐러셀" aria-label="주례성모안과 원내 둘러보기">'+
  '<div class="space-slideshow-tabs" role="tablist" aria-label="병원 공간 선택" data-space-controls hidden>'+tabs+'</div>'+
  '<div class="space-slideshow-stage" id="space-slideshow-viewport" role="tabpanel" tabindex="0" aria-labelledby="space-room-0">'+
   '<div class="space-slideshow-track">'+[-2,-1,0,1,2].map(slot=>'<div class="space-slideshow-slide" data-space-slot="'+slot+'" data-space-position="'+slot+'" aria-hidden="'+(slot!==0)+'">'+(slot===0?'<img src="'+esc(first.src)+'" alt="'+esc(first.alt)+'" loading="lazy" decoding="async" draggable="false">':'')+'</div>').join('')+'</div>'+
   '<p class="space-slideshow-feedback" role="status" hidden></p>'+
  '</div>'+
  '<div class="space-slideshow-bottom"><div class="space-slideshow-caption"><h3 data-space-title>'+esc(first.title)+'</h3><p data-space-description>'+esc(first.description)+'</p></div>'+
   '<div class="space-slideshow-navigation" data-space-controls hidden><p class="space-slideshow-count" aria-label="전체 '+photos.length+'장 중 1번째 사진"><strong data-space-current>01</strong><span aria-hidden="true">/</span><span data-space-total>'+String(photos.length).padStart(2,'0')+'</span></p>'+
   '<button class="space-slideshow-play" type="button" data-space-play aria-label="사진 자동 넘김 일시정지" aria-pressed="true"><span aria-hidden="true">Ⅱ</span></button>'+
   '<button class="space-slideshow-arrow" type="button" data-space-prev aria-label="이전 공간 사진">'+arrow('prev')+'</button><button class="space-slideshow-arrow" type="button" data-space-next aria-label="다음 공간 사진">'+arrow('next')+'</button></div></div>'+
  '<p class="sr-only" data-space-announcement role="status" aria-live="polite"></p>'+
  '<script type="application/json" data-space-slides>'+JSON.stringify(photos).replace(/</g,'\\u003c')+'</script></div>';
});
