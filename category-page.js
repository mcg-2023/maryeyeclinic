(function(root,factory){if(typeof module!=='undefined')module.exports=factory;else root.ClinicCategoryPage=factory;})(typeof window!=='undefined'?window:this,function(key){
 const data=typeof module!=='undefined'?require('./category-data.js'):window.ClinicCategoryData;
 const visual=typeof module!=='undefined'?require('./sub-visual.js'):window.ClinicSubVisual;
 const reservation=typeof module!=='undefined'?require('./eye-reservation.js'):window.ClinicEyeReservation;
 const booking=typeof module!=='undefined'?require('./cataract-booking.js'):window.ClinicCataractBooking;
 const p=data[key];if(!p)return '';
 const mark=label=>`<p class="uc-label"><img src="assets/favicon.svg" alt="Clinic" aria-hidden="true"><span>${label}</span></p>`;
 const issueCharts=typeof module!=='undefined'?require('./issue-charts.js'):window.ClinicIssueCharts;
 const checks=p.checks.map((text,i)=>`<label class="ct-test-item"><input type="checkbox" name="cataract-symptom" value="${i}"><span class="ct-test-box" aria-hidden="true">✓</span><span>${text}</span></label>`).join('');
 const checkTitle=key==='lens'||key.includes('exam')||key==='pediatric-dream'?'상담 전 확인해 보세요':'이런 증상이 있으신가요?';
 const comparisonReversed=['lens','pediatric-dream'].includes(key);
 const comparisonLabels=key==='retina-amd'?['정상 격자','시야 변화']:key==='pediatric-dream'?['드림렌즈 착용 전','드림렌즈 착용 후']:comparisonReversed?['백내장 시야 예시','선명한 시야 예시']:['기준 시야','시야 변화 예시'];
 const beforeAfter=p.beforeAfter?`<section class="uc-before-after uc-section" aria-labelledby="ptosis-before-after-title"><div class="uc-wrap"><div class="uc-section-heading">${mark('Before & After')}<h2 id="ptosis-before-after-title">${p.beforeAfter.title}</h2></div><div class="uc-before-after-grid">${[['BEFORE','교정 전',p.beforeAfter.before],['AFTER','교정 후',p.beforeAfter.after]].map(([label,caption,image])=>`<figure class="uc-before-after-card"><figcaption><span class="uc-before-after-label" lang="en">${label}</span></figcaption><div class="uc-before-after-photo"><img src="assets/${image}" alt="안검하수 ${caption} 눈꺼풀 모습" loading="lazy" decoding="async"></div></figure>`).join('')}</div></div></section>`:'';
 const causeIntro=key==='retina-detachment'?'망막의 찢어짐이나 흉터, 고도근시, 외상 등 관련 요인을 확인합니다.':key==='care-oculoplastic'?'노화나 선천적인 눈꺼풀 구조, 외상과 질환 등 관련 원인을 확인합니다.':`${p.causes.map(([title])=>title).join(', ')} 등을 함께 살펴봅니다.`;
 function lensFocus(mark){
  const products=[
   ['synthesis','신테시스','Synthesis','단초점','한 거리에 초점을 맞추는 기본형입니다. 먼 곳에 초점을 맞추면 책이나 휴대폰을 볼 때 돋보기가 필요할 수 있습니다.'],
   ['puresee','퓨어씨','TECNIS PureSee','초점심도 확장형','먼 곳부터 컴퓨터 화면 정도의 중간 거리까지 초점이 맞는 범위를 넓힌 렌즈입니다. 가까운 작은 글씨는 흐릴 수 있습니다.'],
   ['panoptix-enhanced','팬옵틱스','AcrySof IQ PanOptix','삼중초점','먼 곳과 더불어 약 60cm의 모니터, 약 40cm의 책을 볼 때도 초점이 맞도록 설계했습니다.'],
   ['clareon-panoptix','클라레온 팬옵틱스','Clareon PanOptix','삼중초점','팬옵틱스의 세 가지 초점 거리를 유지하면서 렌즈 소재를 클라레온으로 바꾼 모델입니다.'],
   ['finevision','파인비전','FineVision','삼중초점','가까운 곳과 중간 거리에 각각 초점을 만드는 두 가지 미세한 무늬를 겹쳐 먼 곳까지 세 거리로 빛을 나눕니다.'],
   ['lisatri','리사트리','ZEISS AT LISA tri','삼중초점','렌즈 중앙부는 가까운 곳과 중간 거리, 먼 곳에 초점을 맞추고 바깥쪽은 가까운 곳과 먼 곳에 초점을 맞춥니다.']
  ];
  const views=['단초점','다초점'].map((name,i)=>`<figure>
   <div class="lf-scene" aria-hidden="true">
    <img src="assets/iol-lifestyle-far.webp" alt="산책로 너머로 보이는 먼 산과 마을" loading="lazy">
    <div class="lf-phone"><span>화요일</span><b>10:24</b><small>☀ 23°</small></div>
   </div>
   <figcaption><strong>${name}</strong>${i?'먼 풍경과 가까운 휴대폰 글씨에 모두 초점이 맞는 예시입니다.':'먼 곳에 초점을 맞춘 경우 휴대폰 글씨가 흐려 보일 수 있습니다.'}</figcaption>
  </figure>`).join('');
  const rows=[
   ['초점 거리','가까운 곳이나 먼 곳 중 한 거리에 초점을 맞춥니다.','두 곳 이상에 초점을 맞춥니다. 중간 거리가 보이는 정도는 렌즈마다 다릅니다.'],
   ['안경 사용','먼 곳에 맞추면 책을 읽을 때 돋보기가 필요할 수 있습니다.','안경을 덜 쓰더라도 작은 글씨를 읽을 때는 돋보기가 필요할 수 있습니다.'],
   ['야간 시야','다초점에 비해 야간에 눈부심이나 빛 번짐을 느끼는 경우가 적습니다.','가로등 주변에 빛이 번지거나 둥근 테가 보일 수 있습니다.'],
   ['생활 습관','야간 운전이 잦거나 일정한 거리에서 오래 작업하는 분이 고려할 수 있습니다.','독서와 컴퓨터 작업 등 여러 거리를 번갈아 보는 분이 고려할 수 있습니다.']
  ];
  return `<section class="lf-compare uc-wrap" aria-labelledby="lf-title">
   <div class="uc-section-heading">${mark('Lens Comparison')}<h2 id="lf-title">단초점 <span>vs</span> 다초점</h2>
   <p>두 렌즈 모두 백내장 수술로 제거한 수정체를 대신합니다. 가장 큰 차이는 초점이 맞는 거리입니다.</p></div>
   <div class="lf-views">${views}</div>
   <p class="lf-note">시야 차이를 설명하기 위한 예시입니다. 실제 보이는 모습은 눈 상태와 렌즈에 따라 다릅니다.</p>
   <table aria-label="단초점과 다초점 인공수정체의 특징 비교"><thead><tr><th scope="col">비교 항목</th><th scope="col">단초점</th><th scope="col">다초점</th></tr></thead>
   <tbody>${rows.map(([label,one,many])=>`<tr><th scope="row">${label}</th><td>${one}</td><td>${many}</td></tr>`).join('')}</tbody></table>
  </section>
  <section class="lf-principle" aria-labelledby="lf-how"><div class="uc-wrap">
   <div>${mark('How It Works')}<h2 id="lf-how">다초점 인공수정체의 원리</h2>
   <p>다초점 인공수정체는 눈에 들어온 빛을 나누어 여러 초점을 만듭니다. 예를 들어 삼중초점 렌즈는 가까운 책, 중간 거리의 모니터, 멀리 있는 표지판을 볼 수 있도록 설계됩니다.</p>
   <p>빛이 여러 초점으로 나뉘면 어두운 곳에서 사물의 윤곽이 덜 또렷하게 느껴질 수 있습니다. 새로운 시야에 익숙해지는 데 걸리는 시간도 사람마다 다릅니다.</p></div>
   <figure><img src="assets/lens-focus.svg" loading="lazy" width="620" height="350" alt="인공수정체를 통과한 빛이 가까운 거리, 중간 거리, 먼 거리에 해당하는 세 초점으로 나뉘는 개념도"><figcaption>삼중초점 인공수정체의 예시</figcaption></figure>
  </div></section>
  <section class="lf-products uc-wrap" aria-labelledby="lf-guide">
   <div class="uc-section-heading">${mark('Lens Guide')}<h2 id="lf-guide">인공수정체별 특징</h2>
   <p>렌즈의 차이를 설명하기 위한 제품 예시입니다. 실제 사용 가능한 제품과 내 눈에 맞는 렌즈는 검사 후 의료진과 상담해 주세요.</p></div>
   <div class="lf-grid">${products.map(([asset,name,english,type,description])=>`<article class="lf-product">
    <div class="lf-photo"><img src="assets/lens-${asset}.webp" loading="lazy" alt="${name} 인공수정체 모양"></div>
    <span>${type}</span><h3>${name}</h3><small lang="en">${english}</small><p>${description}</p>
   </article>`).join('')}</div>
  </section>`;
 }
 const heroCompare=key==="pediatric-dream";
 const comparison=p.visionComparison!==false&&!['pediatric-strabismus','pediatric-exam','care-dry','care-exam','care-oculoplastic'].includes(key)?`<div class="ed-comparison uc-vision" data-effect="${p.effect}" data-mode="${key}" style="--ed-split:50%"><img src="assets/${p.scene}" alt="${p.sceneAlt||'기준 시야를 위한 장면'}" draggable="false" loading="${heroCompare?'eager':'lazy'}" decoding="async"><div class="ed-comparison-haze" aria-hidden="true"><img src="assets/${p.sceneChanged||p.scene}" alt="${p.sceneChangedAlt||'시야 변화를 연출한 장면'}" draggable="false" loading="${heroCompare?'eager':'lazy'}" decoding="async"><span class="uc-effect-overlay"></span></div><div class="ed-comparison-labels" aria-hidden="true"><span>${comparisonLabels[0]}</span><span>${comparisonLabels[1]}</span></div><div class="ed-comparison-line" aria-hidden="true"><b>↔</b></div><input type="range" min="0" max="100" value="50" aria-label="${p.title} 시야 비교 경계 조절"></div>`:'';
 const note=`<p class="uc-comparison-note">좌우로 움직여 비교해 보세요. 이해를 돕기 위한 연출 이미지입니다.</p>`;
 const hero=heroCompare&&comparison?`<div class="sub-visual-photo dream-vision">${comparison}</div>${note}`:null;
 return `<article class="eye-detail unified-category" data-eye-page="${key}">${visual(key,hero)}
 <section class="uc-about uc-section uc-wrap" id="explanation"><div class="uc-about-copy">${mark('About')}<h2>${p.title}</h2><p class="uc-highlight">${p.highlight}</p><div class="uc-description"><p>${p.about.join(' ')}</p></div></div><figure class="uc-about-photo${p.aboutComparison?' uc-about-comparison':''}"><img src="assets/${p.aboutImage}" alt="${p.aboutImageAlt||p.title+' 이해를 돕는 실사형 3D 의학 이미지'}" loading="lazy" decoding="async"></figure></section>
${comparison&&!heroCompare?`<section class="uc-compare uc-section uc-wrap" aria-label="${p.title} 시야 비교">${comparison}${note}</section>`:''}
 ${beforeAfter}${key==='lens'?lensFocus(mark):`<section class="uc-issue uc-section" id="issue"><div class="uc-wrap"><div class="uc-section-heading">${mark('Issue')}<h2>${p.title}</h2></div><div class="uc-issue-text">${p.issue.map(line=>`<p>${line}</p>`).join(' ')}</div><div class="uc-graphics">${issueCharts(key)}</div></div></section>`}
 <section class="uc-causes uc-section" id="causes"><div class="uc-wrap uc-cause-layout"><div class="uc-cause-intro">${mark('Causes of')}<h2>${p.title}</h2><h3>${p.causeHeading||(key==='lens'||key.includes('exam')||key==='pediatric-dream'?'함께 살펴보는 기준':'원인과 위험요인')}</h3><p>${causeIntro}</p></div><div class="uc-cause-track" tabindex="0" aria-label="${p.title} 원인과 관련 요인 카드">${p.causes.map(([title,description,image])=>`<article class="uc-cause-card"><div class="uc-cause-photo"><img src="assets/${image}" alt="${title} 관련 이미지" loading="lazy" decoding="async"></div><h3>${title}</h3><p>${description}</p></article>`).join('')}</div></div></section>
 ${reservation({title:checkTitle,checks,image:p.checkImage||p.hero,alt:p.title+' 상담 안내 이미지',caption:'눈의 변화를 살피고,<br>필요한 진료를 안내합니다.'})}
 ${booking.dialog({image:p.bookingImage||'booking-'+key+'-v1.webp'})}</article>`;
});
