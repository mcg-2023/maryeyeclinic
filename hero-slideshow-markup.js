(function(root,factory){if(typeof module!=='undefined')module.exports=factory;else root.ClinicHeroSlideshow=factory;})(typeof window!=='undefined'?window:this,function(){
 'use strict';
 const slides=[
  {title:'안내데스크',file:'facility-reception-current-01-v1.webp',width:2000,height:1331,focus:'38% 47%',mobileFocus:'32% 50%',alt:'현재 주례성모안과 로고가 설치된 원내 안내데스크'},
  {title:'대기 공간',file:'facility-waiting-01.jpg',width:1920,height:1440,focus:'50% 54%',mobileFocus:'50% 50%',alt:'주례성모안과의 밝고 편안한 대기 공간'},
  {title:'의료진',file:'doctors-group-original-20261130-v1.webp',mobile:'doctors-group-mobile-20261130-v1.webp',width:2172,height:724,focus:'10% 50%',kind:'doctors',alt:'주례성모안과 유지명, 이정헌, 송도윤 원장 프로필'},
  {title:'원장님 진료',file:'clinic-dec-doctor-care.webp',width:2240,height:1383,focus:'50% 15%',mobileFocus:'65% 50%',alt:'진료실에서 환자의 눈 상태를 살펴보는 원장님'},
  {title:'검사실',file:'facility-examination-01.jpg',width:1920,height:1246,focus:'55% 56%',mobileFocus:'66% 50%',kind:'room',alt:'주례성모안과의 눈 검사 장비와 검사실'},
  {title:'현미경 검사',file:'clinic-dec-doctor-exam.webp',width:2240,height:1336,focus:'50% 20%',mobileFocus:'76% 50%',alt:'세극등 현미경으로 눈을 검사하는 원장님'},
  {title:'진료실',file:'facility-treatment-01-v2.webp',width:1600,height:1132,focus:'50% 56%',mobileFocus:'40% 50%',kind:'room',alt:'주례성모안과의 진료실과 수술 장비'}
 ];
 // Restore edge contrast when the wide portrait is scaled to fill the hero.
 const detailFilter=(id,radius,amount)=>  '<filter id="'+id+'" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">'+
  '<feGaussianBlur stdDeviation="'+radius+'" edgeMode="duplicate" result="blur"/>'+
  '<feComposite in="blur" in2="SourceGraphic" operator="over" result="soft"/>'+
  '<feComposite in="SourceGraphic" in2="soft" operator="arithmetic" k2="'+(1+amount)+'" k3="'+(-amount)+'"/></filter>';
 const portraitFilter='<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'+
  detailFilter('hero-portrait-detail',1.1,.55)+detailFilter('hero-portrait-small',.65,.28)+'</defs></svg>';
 const photo=slides.map((slide,index)=>{
  const first=index===0,source=slide.mobile?'<source media="(max-width:700px)" data-srcset="assets/'+slide.mobile+'">':'';
  const image='<img '+(first?'src':'data-src')+'="assets/'+slide.file+'" width="'+slide.width+'" height="'+slide.height+'" alt="'+slide.alt+'" decoding="async" loading="'+(first?'eager':'lazy')+'" '+(first?'fetchpriority="high"':'fetchpriority="low"')+' draggable="false">';
  return '<div class="hero-photo-slide'+(first?' is-active':'')+'" data-hero-photo-slide="'+index+'"'+(slide.kind?' data-photo-kind="'+slide.kind+'"':'')+' aria-hidden="'+(!first)+'" style="--hero-photo-focus:'+slide.focus+';--hero-photo-mobile-focus:'+(slide.mobileFocus||slide.focus)+'">'+(slide.kind==='doctors'?portraitFilter:'')+'<picture>'+source+image+'</picture></div>';
 }).join('');
 const dots=slides.map((slide,index)=>'<button type="button" class="hero-photo-dot" data-hero-photo-dot="'+index+'" aria-label="'+slide.title+' 사진 '+(index+1)+' / '+slides.length+'" aria-controls="hero-photo-stage" aria-pressed="'+(index===0)+'"'+(index===0?' aria-current="true"':'')+'><span aria-hidden="true"></span></button>').join('');
 return '<section class="hero hero-video hero-slideshow" data-hero-slideshow aria-label="주례성모안과 소개 사진" aria-roledescription="슬라이드"><div class="hero-visual" id="hero-photo-stage" data-hero-photo-stage>'+photo+'</div><div class="hero-copy"><p class="eyebrow">YOUR EYES, OUR PROMISE</p><h1 id="hero-title">당신의 눈,<br>우리의 약속</h1><p class="hero-intro">각자의 전문 분야를 가진<br><strong>3인의 안과 전문의</strong>가 함께합니다.</p></div><div class="hero-video-toolbar hero-photo-toolbar"><span class="hero-photo-brand">JURYE ST. MARY’S EYE CLINIC</span><div class="hero-photo-controls" role="group" aria-label="메인 사진 슬라이드 조절"><button type="button" class="hero-photo-arrow" data-hero-photo-prev aria-label="이전 사진" aria-controls="hero-photo-stage"><span aria-hidden="true">‹</span></button><div class="hero-photo-dots" role="group" aria-label="사진 선택">'+dots+'</div><button type="button" class="hero-photo-arrow" data-hero-photo-next aria-label="다음 사진" aria-controls="hero-photo-stage"><span aria-hidden="true">›</span></button><button type="button" class="hero-photo-play" data-hero-photo-play aria-label="사진 자동 넘김 일시정지" aria-pressed="false"><span data-hero-photo-play-icon aria-hidden="true">Ⅱ</span></button></div></div><p class="sr-only" data-hero-photo-status role="status" aria-atomic="true"></p></section>';
});
