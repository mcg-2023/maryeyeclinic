(function(root,factory){if(typeof module!=='undefined')module.exports=factory;else root.ClinicHeroSlideshow=factory;})(typeof window!=='undefined'?window:this,function(){
 'use strict';
 const slides=[
  {title:'안내데스크',file:'facility-reception-current-01-v1.webp',width:2000,height:1331,focus:'38% 47%',mobileFocus:'32% 50%',alt:'현재 주례성모안과 로고가 설치된 원내 안내데스크',
   heading:'당신의 눈,<br>우리의 약속',intro:'2013년부터 주례동에서<br>지켜온 마음입니다.'},
  {title:'대기 공간',file:'facility-waiting-01.jpg',width:1920,height:1440,focus:'50% 54%',mobileFocus:'50% 50%',alt:'주례성모안과의 밝고 편안한 대기 공간',
   heading:'기다리는 시간도<br>편안하도록',intro:'잠시 눈을 쉬어가세요.<br>마음까지 편안한 공간입니다.'},
  {title:'의료진',file:'hero-trio-desktop-hd.webp',mobile:'hero-trio-mobile-hd.webp',width:4344,height:1448,focus:'10% 50%',kind:'doctors',alt:'주례성모안과 유지명, 이정헌, 송도윤 원장 프로필',
   heading:'세 사람의 시선이<br>당신을 향합니다',intro:'각자의 전문 분야를 가진<br><strong>3인의 안과 전문의</strong>가 함께합니다.'},
  {title:'원장님 진료',file:'clinic-dec-doctor-care.webp',width:2240,height:1383,focus:'50% 15%',mobileFocus:'65% 50%',alt:'진료실에서 환자의 눈 상태를 살펴보는 원장님',
   heading:'<span class="hero-wide-heading">눈을 보기 전에<br>마음을 먼저 봅니다</span>',intro:'어디가 불편하신지, 무엇이 걱정인지<br>먼저 듣겠습니다.'},
  {title:'검사실',file:'facility-examination-01.jpg',width:1920,height:1246,focus:'55% 56%',mobileFocus:'66% 50%',kind:'room',alt:'주례성모안과의 눈 검사 장비와 검사실',
   heading:'작은 변화도<br>놓치지 않도록',intro:'눈이 보내는 신호를<br>하나하나 꼼꼼히 살핍니다.'},
  {title:'현미경 검사',file:'clinic-dec-doctor-exam.webp',width:2240,height:1336,focus:'50% 20%',mobileFocus:'76% 50%',alt:'세극등 현미경으로 눈을 검사하는 원장님',
   heading:'<span class="hero-wide-heading">당신의 세상을<br>깊이 들여다봅니다</span>',intro:'눈 속 작은 떨림까지<br>오래, 그리고 세심하게 봅니다.'},
  {title:'진료실',file:'facility-treatment-01-v2.webp',width:1600,height:1132,focus:'50% 56%',mobileFocus:'40% 50%',kind:'room',alt:'주례성모안과의 진료실과 수술 장비',
   heading:'소중한 눈이기에<br>한 번 더 살핍니다',intro:'준비부터 마무리까지<br>정성을 다하겠습니다.'}
 ];
 const photo=slides.map((slide,index)=>{
  const first=index===0,source=slide.mobile?'<source media="(max-width:700px)" data-srcset="assets/'+slide.mobile+'">':'';
  const image='<img '+(first?'src':'data-src')+'="assets/'+slide.file+'" width="'+slide.width+'" height="'+slide.height+'" alt="'+slide.alt+'" decoding="async" loading="'+(first?'eager':'lazy')+'" '+(first?'fetchpriority="high"':'fetchpriority="low"')+' draggable="false">';
  const caption='<template data-hero-caption><span>'+slide.heading+'</span><span>'+slide.intro+'</span></template>';
  return '<div class="hero-photo-slide'+(first?' is-active':'')+'" data-hero-photo-slide="'+index+'"'+(slide.kind?' data-photo-kind="'+slide.kind+'"':'')+' aria-hidden="'+(!first)+'" style="--hero-photo-focus:'+slide.focus+';--hero-photo-mobile-focus:'+(slide.mobileFocus||slide.focus)+'">'+'<picture>'+source+image+'</picture>'+caption+'</div>';
 }).join('');
 const dots=slides.map((slide,index)=>'<button type="button" class="hero-photo-dot" data-hero-photo-dot="'+index+'" aria-label="'+slide.title+' 사진 '+(index+1)+' / '+slides.length+'" aria-controls="hero-photo-stage" aria-pressed="'+(index===0)+'"'+(index===0?' aria-current="true"':'')+'><span aria-hidden="true"></span></button>').join('');
 return '<section class="hero hero-video hero-slideshow" data-hero-slideshow aria-label="주례성모안과 소개 사진" aria-roledescription="슬라이드"><div class="hero-visual" id="hero-photo-stage" data-hero-photo-stage>'+photo+'</div><div class="hero-copy"><p class="eyebrow">YOUR EYES, OUR PROMISE</p><h1 id="hero-title">'+slides[0].heading+'</h1><p class="hero-intro">'+slides[0].intro+'</p></div><div class="hero-video-toolbar hero-photo-toolbar"><span class="hero-photo-brand">JURYE ST. MARY’S EYE CLINIC</span><div class="hero-photo-controls" role="group" aria-label="메인 사진 슬라이드 조절"><button type="button" class="hero-photo-arrow" data-hero-photo-prev aria-label="이전 사진" aria-controls="hero-photo-stage"><span aria-hidden="true">‹</span></button><div class="hero-photo-dots" role="group" aria-label="사진 선택">'+dots+'</div><button type="button" class="hero-photo-arrow" data-hero-photo-next aria-label="다음 사진" aria-controls="hero-photo-stage"><span aria-hidden="true">›</span></button><button type="button" class="hero-photo-play" data-hero-photo-play aria-label="사진 자동 넘김 일시정지" aria-pressed="false"><span data-hero-photo-play-icon aria-hidden="true">Ⅱ</span></button></div></div><p class="sr-only" data-hero-photo-status role="status" aria-atomic="true"></p></section>';
});
