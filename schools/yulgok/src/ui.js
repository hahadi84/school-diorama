import {T,scene,v,pi,rad,clamp,mix,cos,sin,max,min} from './model.js'
import {$,fly,p,pathMode,current,cam,controls,notify} from './camera.js'
import {state,clockText,names,periods,period} from './weather.js'
import {UPPER,GATE,straight,wonRise,roadRise,fieldDatum} from './levels.js'
const paths={
 school:'M3 21V9L12 3l9 6v12M1 21h22M9 21v-6h6v6M6 12h.5M17 12h.5M6 16h.5M17 16h.5M12 8a1.7 1.7 0 1 1-.01 0',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',
 next:'M8 5l7 7-7 7',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
 camera:'M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 x:'M6 6l12 12M6 18 18 6',play:'M6 4L20 12 6 20Z',pause:'M6 4h4v16H6ZM14 4h4v16h-4Z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10.6 10h1.8v6M10.5 16h3.7M12 6.7v.6',
 pin:'M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 0-6 0 3 3 0 1 0 6 0'
}
const svg=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(n==='next'?2.3:1.77)+'" fill="'+(['play','pause'].includes(n)?'currentColor':'none')+'"><path d="'+paths[n]+'"/></svg>'
export function playback(){
 for(const [id,val,msg] of [['timelapse',state.ticking,'타임랩스'],['move',state.playing,'차량과 사람']]){
  const b=$(id);b.setAttribute('aria-pressed',String(val));b.innerHTML='<i>'+svg(val?'pause':'play')+'</i>';b.title=msg+(val?' 일시 정지':' 재생')+(id==='move'?' (Space)':' (T)');b.setAttribute('aria-label',b.title)
 }
}
// Selecting a shot cues the start of the manoeuvre. Changing direction
// keeps the current shot, so arrivals and departures can be compared.
const cues={
 crosswalk:[.3,.3],frontTraffic:[26.7,14.8],backTraffic:[79.4,66.5],
 backCross:[4.6,4.25],gymCross:[14.2,2.3],turnSteps:[14.4,42.5],straightSteps:[29.6,31.1]
}
function commute(key,out){
 const view=key||'wide'
 Object.assign(state,{minute:out?898:510,trafficTime:cues[view]?.[out?1:0]??8.5,
  playing:true,volley:false,ticking:false,sequence:false})
 playback()
 if(key)fly(view)
}
let lastCommute=''
function updateCommute(){
 const now=period(state.minute)
 const show=(now==='등교'||now==='하교')&&!state.ticking&&!pathMode
 const next=show?now+current:''
 if(next===lastCommute)return
 lastCommute=next
 $('commute').hidden=!show
 if(!show)return
 for(const b of $('commute').querySelectorAll('button')){
  b.setAttribute('aria-pressed',String(b.dataset.trip?b.dataset.trip===now:b.dataset.shot===current))
 }
}
const tours=[
 ['학교 건물',[
  ['gradeView','원대로와 운동장 높이','왼쪽 후문길에서 오른쪽 육교로 낮아지는 원대로'],
  ['fenceView','원대로 쪽 옹벽과 펜스','정문에서 초록 옹벽과 차양, 골대 뒤 방구망을 나란히 보기'],
  ['vergeView','원대로에서 본 운동장','보도와 잔디 둔덕 너머로 보이는 연두색 철망'],
  ['backWallView','후문길 옹벽과 펜스','노란 턱 위 연두색 철망과 보행자 보호난간'],
  ['backInside','운동장 안에서 본 후문길','골대 뒤 방구망과 차양 너머로 보이는 주택가'],
  ['backStreet','후문에서 원대로까지','돌기둥 옆에서 바라보는 어린이 보호구역과 학원가'],
  ['houses','후문 맞은편 주택가','아치창이 있는 벽돌 건물부터 골목 건너 피아노 학원까지'],
  ['school','율곡초 본관','붉은 교명 벽과 두 동을 잇는 원형 창'],
  ['courtLevel','놀이터와 현관','놀이터에서 현관까지 단차 없이 이어지는 마당'],
  ['wells','옹벽 안쪽 두 계단','노란색과 파란색 사이의 꺾이는 계단, 파란색과 녹색 사이의 직선 계단'],
  ['crosswalk','원대로 횡단보도','보행 신호에 맞춰 원대로를 건너는 학생들'],
  ['frontTraffic','정문 차량','원대로에서 정문으로 들어와 주차장으로 향하는 차'],
  ['backTraffic','후문 차량','접이식 문이 열리고 내리막길로 들어오는 차'],
  ['backCross','후문 통학로','횡단보도를 건너 보행문으로 들어오는 학생들'],
  ['gymCross','체육관 앞 횡단보도','차가 지나간 뒤 길을 건너 교실로 향하는 학생들'],
  ['parking','본관 앞 주차장','주차 구획과 체육관 옆 보행로를 위에서 보기'],
  ['parkingEntrance','주차장 입구','노란 외벽과 급식소 출입문, 오른쪽 창고 문'],
  ['parkingLED','주차장 LED 전광판','노란 외벽에 설치된 전광판을 가까이 보기'],
  ['parkingStairs','주차장 안쪽 계단','창고 옆벽에 맞춰 오른쪽으로 올라가는 첫 계단'],
  ['parkingLanding','주차장 계단참','왼쪽으로 90° 꺾이는 계단을 위에서 보기'],
  ['lanePlan','주차장에서 후문까지','옹벽과 운동장 사이로 이어지는 차도 전체'],
  ['plaza','앞마당과 옹벽','깃대 앞에서 계단까지 곧게 이어지는 난간과 차도'],
  ['turnSteps','본관 쪽 계단과 보도','오른쪽으로 꺾이는 계단과 빨간 건물 옆 보도'],
  ['straightSteps','놀이터 쪽 계단','횡단보도에서 놀이터로 곧장 올라가는 넓은 계단'],
  ['entry','현관과 깃대','둥근 유리 현관과 깃대가 있는 앞마당'],
  ['detail','운동장 너머 교실','붉은 역삼각형 장식과 층마다 다른 창틀'],
  ['gym','파란 지붕의 체육관','원대로를 향한 건물과 지붕의 네 면'],
  ['south','남쪽 별관','회색 외벽 위를 두른 노란 띠'],
  ['rear','후문에서 바라본 내리막','율곡초교길39번길에서 운동장을 따라 본관까지'],
  ['downhill','후문 안쪽 내리막','초록색 옹벽과 알록달록한 차양 사이로 이어지는 길'],
  ['gateEye','정문 눈높이','소나무와 운동장 사이에서 바라보는 교정']
 ]],
 ['운동장과 숲',[
  ['line','운동장 눈높이','남쪽에서 바라보는 교사동과 축구 골대'],
  ['canopy','알록달록한 차양','둥근 지붕 아래로 이어지는 관람석'],
  ['play','놀이터','건물 사이 모래빛 놀이터와 미끄럼틀'],
  ['court','배구 연습','작은 선수들이 공을 주고받는 상상 속 방과 후'],
  ['wood','교정 뒤 숲','교정을 감싸는 숲의 능선과 나무들'],
  ['walk','교정 자동 산책','정문에서 출발해 운동장 옆을 천천히 걷기']
 ]],
 ['교동의 사계',[
  ['jasmine','개나리가 핀 봄','교화인 개나리와 화단에 드리운 그림자',0,605],
  ['bridge','여름의 원대로','녹색 육교 아래를 지나는 차들',1,850],
  ['drone','가을 하늘에서','높이를 바꾸며 단풍 든 학교 한 바퀴',2,915],
  ['wide','눈 내린 교정','하얗게 쌓인 지붕과 운동장',3,675],
  ['street','저녁이 된 학교 앞','창틀만 희미하게 보이는 교정과 원대로의 가로등',1,1210],
  ['all','교동 한눈에 보기','학교를 중심으로 사방 250m의 모형 보기']
 ]]
]
const hrefs=[['브이월드 지형단면분석','https://map.vworld.kr/map/dtkmap.do?mode=MAPD101'],['건축사 · 율곡초등학교 설계 설명','https://masilwide.smilecast.co.kr/Image/backissues/V35-375.compressed.pdf#page=37'],['학교 홈페이지','https://yulgok.gwe.es.kr/main.do'],['학교 상징','https://yulgok.gwe.es.kr/sub/info.do?m=0103&s=yulgok'],['네이버 지도','https://naver.me/GZZUpTHR'],['정문 거리뷰','https://naver.me/FG35lHRh'],['운동장 거리뷰','https://naver.me/xZKZmoCn'],['원대로 거리뷰','https://naver.me/Gfr9dwg5'],['정문 쪽 옹벽','https://naver.me/5suqrCxp'],['원대로 쪽 펜스','https://naver.me/xgXqkPFc'],['후문길 펜스','https://naver.me/xVRvpALg'],['후문 서쪽 담장','https://naver.me/Fx2oc9fo'],['후문 앞 거리','https://naver.me/FiPYiOnC'],['주택가 골목','https://naver.me/Fkavm7fb'],['2022년 거리뷰','https://naver.me/GWWl7zWm'],['구글 지도','https://maps.app.goo.gl/o7yYh7x2HjRfJA1a6']]
function panel(title,html){
 $('heading').textContent=title;$('body').innerHTML=html;$('body').scrollTop=0
 if(!$('sheet').open)$('sheet').showModal()
}
function close(){$('sheet').close()}
function about(){
 panel('율곡초의 사계','<p>강원특별자치도 강릉시 원대로 129. 붉은 교명 벽을 따라 교정을 돌아보면 운동장 건너편으로 녹색 육교와 교동의 아파트가 보입니다.</p>'+
 '<h3>둘러보기</h3><p>끌어서 회전하고 휠이나 두 손가락으로 확대해 보세요. 우클릭이나 두 손가락으로 끌면 이동하고, 두 번 누르면 그곳으로 다가갑니다. 자동 산책과 드론은 화면을 끌어 멈출 수 있습니다.</p>'+
 '<p>계절과 시각을 고르거나 시간 막대 옆 재생 버튼으로 하루를 감상하세요. 처음에는 등교하는 학생과 차량이 자동으로 움직입니다. 왼쪽 아래에서 움직임을 멈추거나 속도를 바꿀 수 있습니다. 카메라를 누르면 화면의 버튼을 제외한 풍경을 PNG로 저장합니다.</p>'+
 '<p>등교와 하교를 바꾸면 걷는 방향이 달라집니다. 횡단보도, 정문 차량, 후문 차량을 누르면 해당 장면부터 재생합니다. 시각을 바꾼 뒤에는 학교 일과에서 등교나 하교를 누르세요.</p>'+
 '<p>T로 시간 재생, 스페이스바로 사람과 차량 재생, Home으로 전경을 선택합니다. 화살표 키로 회전하고 Shift와 함께 누르면 이동합니다.</p>'+
 '<h3>교정과 도로의 높이</h3><p>학교 산책에서 ‘원대로와 운동장 높이’를 선택하면 아파트를 잠시 가리고 학교를 동쪽에서 보여 줍니다. 원대로는 남쪽 교차로에서 정문 앞을 지나 북쪽 육교로 갈수록 낮아집니다.</p>'+
 '<p>브이월드에서 국토지리정보원의 2025년 수치표고모델로 확인한 지형 단면을 참고했습니다. 운동장과 본관 앞 주차장은 해발 약 27m, 놀이터와 현관 앞은 약 31m로 잡았습니다. 후문길은 단면에 완만한 높이 차가 있지만 현장 설명에 따라 붉은 구간을 약 29m로 평평하게 맞췄습니다. 표시는 모형의 근사 높이입니다.</p>'+
 '<p>정문 옆 초록색 옹벽과 연두색 철망은 2024년 9월과 2022년 4월 네이버 거리뷰에서 차양과 철망 기둥의 비율을 비교해 만들었습니다. 정문 보도에서 보이는 벽은 약 1.1m, 그 위 철망은 약 1.5m로 추정했습니다. 원대로 쪽에서는 잔디 둔덕이 벽의 아랫부분을 가립니다.</p>'+
 '<p>율곡초교길39번길의 보도에서는 운동장 쪽 옹벽 윗부분 약 16cm와 철망 약 1.5m가 보입니다. 운동장 쪽에서 보면 옹벽 윗면까지 약 2.5m입니다. 후문 서쪽 화단의 노란 담장은 보도에서 약 1.55m로 잡았습니다. 모두 2024년 9월 거리뷰를 참고한 추정치입니다.</p>'+
 '<h3>모형을 만든 기준</h3><p>네이버 위성지도와 2024년 9월 거리뷰, 과거 촬영본, 제공받은 후문과 옹벽 사진, 현장 설명과 학교 공개 자료를 참고해 건물 윤곽과 외벽, 다색 차양, 도로와 육교를 새로 그렸습니다. 후문 맞은편 건물은 촬영 당시의 외관을 참고했고, 간판 문구와 안쪽 골목은 일부 단순화했습니다. 화면에서 500m는 모형의 한 변 길이입니다.</p>'+
 '<p>건물 치수와 가려진 면, 일부 시설 용도, 놀이터 기구, 계단과 보도의 치수, 주차장과 차도의 폭, 진입로의 경사와 식생은 추정해 표현했습니다. 주변 주택과 아파트는 단순화했습니다. 현재의 시설과 차이가 있을 수 있습니다.</p>'+
 '<p>햇빛은 강릉의 위도와 계절별 대표일을 기준으로 계산합니다. 등하교 경로, 차량 출입과 신호 주기, 일과 시각과 배구 연습은 모형을 위한 가상의 연출입니다. 학교에서 운영하는 공식 안내 사이트가 아닙니다.</p>'+
 '<h3>참고 자료</h3>'+hrefs.map(([name,u])=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+name+'</a>').join(''))
}
let lastTab=0
function tour(i=lastTab){
 lastTab=i
 panel('학교 산책','<div class="tabs">'+tours.map(([t],n)=>'<button aria-pressed="'+(n===i)+'" data-tab="'+n+'">'+t+'</button>').join('')+'</div>'+
 tours[i][1].map(([k,n,d])=>'<button class="choice" data-goto="'+k+'"><i>'+svg('pin')+'</i><span>'+n+'<small>'+d+'</small></span><i>'+svg('next')+'</i></button>').join(''))
 for(let b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tour(+b.dataset.tab)
 for(let [j,b] of document.querySelectorAll('[data-goto]').entries())b.onclick=()=>{
  const [k,,,s,t]=tours[i][1][j]
  close();state.sequence=false;state.volley=k==='court'
  if(k==='turnSteps'||k==='straightSteps'){
   const phase=period(state.minute)
   if(!state.ticking&&(phase==='등교'||phase==='하교')){commute(k,phase==='하교');return}
  }else if(k in cues){commute(k,false);return}
  if(s!=null){state.season=s;state.minute=t;state.ticking=false}
  if(k==='court'){state.minute=962;state.ticking=false;state.playing=true}
  if(k==='bridge'||k==='street')state.playing=true
  playback();fly(k)
 }
}
const routines=[
 [480,'아침 교정','gate','햇살이 번지는 정문'],
 [510,'등교','crosswalk','신호를 기다렸다가 학교로 건너는 아이들'],
 [555,'오전 수업','school','창문 너머 아침 햇빛'],
 [630,'중간 놀이','pitch','드넓은 잔디 운동장'],
 [752,'점심시간','play','놀이터와 교정 산책'],
 [865,'오후 수업','detail','붉은 장식과 교실 창'],
 [898,'하교','crosswalk','교문을 나와 원대로를 건너는 아이들'],
 [950,'배구 연습','court','방과 후 작은 배구 경기'],
 [1110,'해 질 무렵','wide','황금빛 석양과 숲'],
 [1240,'밤의 원대로','bridge','녹색 육교와 가로등']
]
function schedule(){
 panel('학교 일과','<p>모형을 위해 구성한 가상의 하루입니다. 시간을 골라 그때의 교정을 둘러보세요.</p><button class="dark" id="runDay"><i>'+svg(state.sequence?'pause':'play')+'</i>'+(state.sequence?'이어서 보기 중지':'아침부터 밤까지 이어서 보기')+'</button>'+
 routines.map(([t,n,key,d],i)=>'<button data-r="'+i+'" class="choice"><b>'+clockText(t)+'</b><span>'+n+'<small>'+d+'</small></span><i>'+svg('next')+'</i></button>').join(''))
 $('runDay').onclick=()=>{
  close()
  if(state.sequence){state.sequence=false;state.ticking=false;state.playing=false}
  else{state.sequence=true;state.ticking=true;state.minute=480;state.playing=true;state.volley=false;state.slot=-1}
  playback()
 }
 for(let b of document.querySelectorAll('[data-r]'))b.onclick=()=>{
  let [t,,k]=routines[b.dataset.r]
  close()
  if(k==='crosswalk'){commute(k,t===898);return}
  Object.assign(state,{minute:t,sequence:false,ticking:false,volley:k==='court',playing:true});fly(k);playback()
 }
}
export function tick(dt){
 if(!state.ticking)return
 if(state.sequence){
  state.minute+=dt*13
  let slot=routines.findLastIndex(a=>state.minute>=a[0])
  if(slot!==state.slot){state.slot=slot;fly(routines[slot][2]);notify(routines[slot][1],1700)}
  if(state.minute>=1285){state.sequence=false;state.ticking=false;state.playing=false;playback()}
 }else state.minute=(state.minute+dt*1440/state.dayLength)%1440
}
const labels=[['율곡초등학교',-25,22,-20],['운동장',27,1,19],['체육관',39,15,-38],['놀이터',-22,UPPER+5,15],['정문',51,4,-16],['후문',-2.5,GATE+3,52],['조회대',4.37,4.1,22],['본관 쪽 계단',-7,4.7,-1],['놀이터 쪽 계단',-10.25,4.5,straight.z],['원대로',77,1+wonRise(18),18],['육교',76,8+wonRise(-47),-47],['율곡초교길39번길',13,roadRise(13)+1.3,59],['교정 뒤 숲',-65,20,-62],['남쪽 별관',-38,UPPER+9,38],['원대로128번길',150,1,-16],['교동 주택가',-49,13,95]]
const elevation=(name,x,h,z)=>[name+' 약 '+Math.round(fieldDatum+h)+'m',x,h+.22,z]
const gradeLabels=[
 elevation('운동장',27,.055,18),elevation('후문길',0,roadRise(0),58.65),
 elevation('남쪽 교차로',76,wonRise(55),55),elevation('정문 앞',76,wonRise(-16),-16),
 elevation('육교 아래',82,wonRise(-47.3),-47.3),elevation('놀이터',-20,UPPER,16)
]
let showNames=false,showHeights=true,lastPins=null
export function pins(){
 updateCommute()
 const terrain=current==='gradeView',list=terrain?gradeLabels:labels
 const hide=terrain?!showHeights:!showNames
 if(lastPins!==list||$('labels').hidden!==hide){
  lastPins=list
  $('labels').innerHTML=list.map(([name])=>'<span>'+(terrain?name.replace('약 ','<b>약 ')+'</b>':name)+'</span>').join('')
  $('labels').classList.toggle('altitudes',terrain)
  $('labels').hidden=hide
  $('map').setAttribute('aria-pressed',String(!hide))
  $('map').title=terrain?'모형의 근사 높이':'도로와 장소 이름'
  $('map').lastElementChild.textContent=terrain?'높이':'도로'
 }
 if(hide)return
 let busy=[]
 for(let [i,[name,x,y,z]] of list.entries()){
  let el=$('labels').children[i],a=v(x,y,z).project(cam)
  el.hidden=true
  if(Math.abs(a.x)>.91||Math.abs(a.y)>.8||a.z>1||a.z< -1)continue
  const left=innerWidth*(a.x+1)*.5,top=innerHeight*(1-a.y)*.5-13
  const compact=terrain&&innerWidth<=650
  const width=compact?57:terrain?name.length*10+18:name.length*14+26
  if(top<(innerWidth>650?115:171)||top>innerHeight-(innerWidth>650?65:140)||left<width/2||left>innerWidth-width/2)continue
  if(busy.some(([u,w,b])=>Math.abs(u-left)<(width+b)*.5&&Math.abs(w-top)<(compact?37:43)))continue
  busy.push([left,top,width]);el.hidden=false;el.style.transform='translate('+left+'px,'+top+'px) translate(-50%,-100%)'
 }
}
export function ui(save){
 for(let el of document.querySelectorAll('[data-icon]'))el.innerHTML=svg(el.dataset.icon)
 controls()
 for(const b of $('commute').querySelectorAll('button'))b.onclick=()=>{
  const out=(b.dataset.trip||period(state.minute))==='하교'
  commute(b.dataset.shot||current,out)
 }
 $('dismiss').onclick=close
 $('sheet').onclick=e=>{if(e.target===$('sheet')){let b=$('sheet').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}}
 $('about').onclick=about;$('tour').onclick=()=>tour();$('day').onclick=schedule
 $('hours').oninput=e=>{state.minute=+e.target.value;state.ticking=state.sequence=state.volley=false;playback()}
 $('timelapse').onclick=()=>{state.sequence=false;state.volley=false;state.ticking=!state.ticking;playback()}
 $('speed').onclick=()=>{
   const speeds=[120,60,30,300];state.dayLength=speeds[(speeds.indexOf(state.dayLength)+1)%4]
   $('speed').lastElementChild.textContent=state.dayLength===30?'30초':state.dayLength/60+'분'
   if(state.sequence){state.sequence=false;notify('하루 재생 속도를 바꿨습니다')}
 }
 $('move').onclick=()=>{state.playing=!state.playing;playback()}
 $('rate').onclick=()=>{state.rate=({1:2,2:4,4:.5,.5:1})[state.rate];$('rate').textContent=state.rate+'×'}
 for(let b of document.querySelectorAll('[data-season]'))b.onclick=()=>state.season=+b.dataset.season
 $('map').onclick=()=>{
  if(current==='gradeView')showHeights=!showHeights
  else showNames=!showNames
  pins()
 }
 $('save').onclick=save
 for(let id of ['world','views','nav'])$(id).addEventListener('pointerdown',()=>{if(state.sequence){state.sequence=false;state.ticking=false;playback()}state.volley=false},true)
 playback()
}
