import {createTutorialContext,mountTutorial} from './tutorial.mjs';
const tourContext=createTutorialContext('cloud-market',{autoStart:false});
const gameStorage=tourContext.storage;
import {introKey,orderHistory,featuredOrders,choices,checkFirstOrder,shouldOpenFirstOrders} from './first-orders.mjs';
import {bindSoundControls} from './sound.mjs';
const effects=bindSoundControls('cloud-market:effects:v1');
import {levels,purposes} from './levels.mjs';import {act,createState} from './engine.mjs';const $=s=>document.querySelector(s),key='cloud-market-v1';let data={stars:{},last:0,actions:[]};try{const d=JSON.parse(gameStorage.getItem(key));if(d&&d.stars&&Array.isArray(d.actions))data={...data,...d};}catch{}
let index=0,l=levels[0],s=createState(l),selected=0,past=[],run='',hints=0,undos=0,uid=0;
function save(){try{gameStorage.setItem(key,JSON.stringify(data));}catch{$('#feedback').textContent='기기에 진행을 저장하지 못했어요. 저장 공간을 확인해 주세요.';}}
function sprite(kind){const boxes={lamp:[0,0,627,627],cart:[627,0,627,627],wind:[0,627,627,627],badge:[627,627,627,627]},[x,y,w,h]=boxes[kind],id='crop'+(++uid);return `<svg class="sprite" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true"><defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><image clip-path="url(#${id})" href="assets/atlas.png" width="1254" height="1254"/></svg>`;}
function modal(html){$('#dialog-content').innerHTML=html;$('#dialog').showModal();}function load(i){index=i;l=levels[i];s=createState(l);selected=0;past=[];hints=0;undos=0;run=crypto.randomUUID();data.last=i;save();$('#hero').hidden=true;$('#game').hidden=false;$('#dialog').close();$('#quantity').value='';$('#method').value='';$('#packed').checked=false;$('#feedback').textContent='주문 목적과 자료를 읽고 상자를 만들어보세요.';render();$('#game').scrollIntoView({block:'start'});if(i===0)$('#method').focus();}
function render(){const windy=l.wind.length>0;$('#weather').hidden=!windy;$('#packed').closest('label').hidden=!windy;if(!windy)$('#packed').checked=false;$('#safe').hidden=!windy;$('#wait').hidden=!windy;
 $('#stages').innerHTML=levels.map((v,i)=>`<button data-stage="${i}" aria-label="장터 ${v.id}: ${v.title}" ${i===index?'aria-current="step"':''}>${v.id}<small>${'★'.repeat(data.stars[v.id]||0)||'·'}</small></button>`).join('');$('#stages').querySelectorAll('button').forEach(b=>b.onclick=()=>load(Number(b.dataset.stage)));
 $('.objective').textContent=windy?'목표: 모든 주문을 제때 배송하기. 이번 장터는 도착 차례의 돌풍도 살펴보세요.':'목표: 자료에 맞는 상자를 만들어 모든 주문을 제때 배송하기. 제작과 배송은 각각 한 차례예요.';$('#chapter').textContent=`${l.id}번째 장터 / ${levels.length}`;$('#title').textContent=l.title;$('#stars').textContent=Object.values(data.stars).reduce((a,b)=>a+b,0)+' / '+(levels.length*3)+' ★';$('#coins').textContent=`제작비 ${s.coins}동전`;$('#tick').textContent=`진행 ${s.tick} / ${l.close}차례`;$('#done').textContent=`주문 완료 ${s.done.length} / ${l.orders.length}`;
 $('#weather').innerHTML=Array.from({length:l.close},(_,i)=>`<span class="weather-cell ${l.wind.includes(i+1)?'wind':''} ${i+1<=s.tick?'past':''} ${i+1===s.tick+1?'current':''}">${i+1}차례 ${l.wind.includes(i+1)?sprite('wind')+'돌풍':'맑음'}</span>`).join('');
 $('#orders').innerHTML=l.orders.map((o,i)=>`<button data-order="${i}" aria-pressed="${i===selected}">${s.done.includes(i)?'✓ ':''}${o.name}<small>${o.deadline}차례까지 · 보상 ${o.reward}</small></button>`).join('');$('#orders').querySelectorAll('button').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.order);$('#quantity').value='';$('#method').value='';render();});
 const o=l.orders[selected];$('#order-meta').textContent=`${o.deadline}차례까지 도착 · 완료 보상 ${o.reward}동전`;$('#order-name').textContent=o.name;$('#purpose').textContent=purposes[o.rule];$('#data').innerHTML=o.data.map(n=>`<span>${n}</span>`).join('');$('#cargo-count').textContent=l.id<7?`상자 ${s.cargo.length}개`:`${s.cargo.length} / 2`;$('#cart-art').innerHTML=sprite('cart');$('#cargo').innerHTML=s.cargo.length?s.cargo.map(b=>`<div class="cargo-item">${sprite('lamp')}<div><strong>${b.quantity}개 묶음</strong><small>${l.orders[b.order].name} · ${b.packed?'튼튼한 포장':'기본 포장'}</small></div></div>`).join(''):'<p>수레가 비어 있어요.</p>';
 $('#make').disabled=s.status!=='playing'||s.done.includes(selected)||s.cargo.some(b=>b.order===selected)||s.cargo.length>=2;$('#fast').disabled=$('#safe').disabled=s.status!=='playing'||!s.cargo.length;$('#wait').disabled=s.status!=='playing';$('#undo').disabled=!past.length;$('#tip').textContent=l.tip;$('#tutorial').textContent=l.id===1?s.tick===0?'첫 행동: 중앙값을 선택하고 3을 입력한 뒤 상자를 만드세요.':'수레에 3개 묶음이 있어요. 빠른 길로 보내면 첫 거래가 끝나요.':!windy?'주문 목적에 맞는 대푯값을 고르고, 상자를 만들어 배송하세요.':
'돌풍은 출발이 아닌 도착 차례에 확인해요. 포장·제작·배송에 드는 비용과 차례를 함께 계획하세요.';cost();
}
function cost(){const n=Number($('#quantity').value);$('#cost').textContent=n>0?`예상 제작비 ${n+($('#packed').checked?2:0)}동전 · 이 표시는 정답 확인이 아니에요.`:'수량을 정하면 제작비를 볼 수 있어요.';}
function perform(a){const before=structuredClone(s),r=act(l,s,a);data.actions.push({run,level:l.id,at:new Date().toISOString(),action:a,method:$('#method').value,before,ok:r.ok,message:r.message,after:r.state});if(r.ok){past.push(before);s=r.state;if(a.kind==='ship'&&s.done.includes(selected)){const next=l.orders.findIndex((_,n)=>!s.done.includes(n));if(next>=0){selected=next;$('#quantity').value='';$('#method').value='';}}}void effects.play(!r.ok?'error':s.status==='won'?'win':s.status==='lost'?'error':'success');save();render();$('#feedback').textContent=r.message;if(r.ok&&s.status!=='playing')finish();else $('#feedback').scrollIntoView({block:'nearest'});}
function finish(){if(tourContext.practice)return;if(s.status==='won'){const stars=1+Number(s.mistakes===0&&s.losses===0)+Number(hints===0&&undos===0);data.stars[l.id]=Math.max(stars,data.stars[l.id]||0);save();render();modal(`${sprite('badge')}<h2>장터에 불이 켜졌어요!</h2><div class="reward-stars">${'★'.repeat(stars)}</div><p>${s.tick}차례 · 남은 제작비 ${s.coins}동전</p><p>별: 모든 주문 +1 / 오배송·분실 없이 +1 / 도움·되돌리기 없이 +1.</p><button class="primary" id="next">${index<levels.length-1?'다음 장터 →':'첫 장터로 →'}</button><p><a href="assessment/" target="_blank" rel="noopener">새로운 자료로 학습 확인 ↗</a></p>`);$('#next').onclick=()=>load((index+1)%levels.length);}else{modal(`${sprite('wind')}<h2>약속 시간이 지났어요</h2><p>배송 순서와 포장을 바꿔 다시 계획해보세요. 기다리는 동안에도 약속 시간이 지나가요.</p><button id="recover" class="primary">한 행동 되돌리기</button><button id="retry">처음부터 재도전</button>`);$('#recover').onclick=()=>{$('#dialog').close();undo();};$('#retry').onclick=()=>load(index);}}
function undo(){if(!past.length)return;s=past.pop();undos++;data.actions.push({run,level:l.id,at:new Date().toISOString(),action:{kind:'undo'},after:structuredClone(s)});save();render();$('#feedback').textContent='제작비·상자·시간을 되돌렸어요. 되돌리기 기록은 남아요.';}
$('#craft').onsubmit=e=>{e.preventDefault();perform({kind:'make',order:selected,quantity:Number($('#quantity').value),packed:$('#packed').checked});};$('#quantity').oninput=cost;$('#packed').onchange=cost;$('#fast').onclick=()=>perform({kind:'ship',route:'fast'});$('#safe').onclick=()=>perform({kind:'ship',route:'safe'});$('#wait').onclick=()=>perform({kind:'wait'});$('#start').onclick=()=>load(0);$('#continue').onclick=()=>load(Math.max(0,Math.min(levels.length-1,Number(data.last)||0)));$('#restart').onclick=()=>load(index);$('#undo').onclick=undo;$('#close').onclick=()=>$('#dialog').close();
$('#hint').onclick=()=>{hints++;data.actions.push({run,level:l.id,at:new Date().toISOString(),action:{kind:'hint'}});save();modal('<h2>목적에 맞는 대푯값</h2><p>평균은 모두 더해 개수로 나눈 값이에요. 중앙값은 작은 값부터 정렬한 뒤 가운데 값이에요. 자료가 짝수 개라면 가운데 두 값의 평균을 구해요. 최빈값은 가장 많이 나온 값이며 둘 이상일 수도 있어요.</p><p>극단적인 값의 영향을 줄인 중심은 중앙값, 똑같이 나눌 수량은 평균, 가장 자주 찾는 묶음은 최빈값을 생각해요. 실제 자료에서는 목적과 맥락을 함께 설명해야 해요.</p>');};
$('#help').onclick=()=>{if(!l.wind.length){modal('<h2>자료를 보고 만들고 보내요</h2><ol><li>주문을 읽고 알맞은 대푯값과 등불 개수를 정해요.</li><li>상자를 만들고, 수레로 보내요.</li><li>배송 보상으로 다음 주문을 만들어요. 모든 주문을 제때 보내면 성공!</li></ol><p>제작과 배송은 각각 한 차례예요. 부족한 돈은 작은 주문부터 보내 모을 수 있어요. 실패하면 한 행동 되돌리기로 다시 골라요.</p>');return;}modal('<h2>자료를 보고 거래를 계획해요</h2><ol><li>주문 목적과 조사 자료를 읽고 대푯값과 묶음 수량을 정하세요.</li><li>등불 한 개는 1동전. 제작은 한 차례이며 수레에는 상자 두 개까지 실어요.</li><li>빠른 길은 한 차례, 안전한 길은 두 차례. 싣고 있는 모든 상자를 함께 보내요.</li><li>빠른 길의 도착 차례가 돌풍이면 기본 포장 상자를 잃어요. 튼튼한 포장은 2동전 더 들지만 안전해요.</li><li>맞는 수량을 약속한 차례까지 보내면 보상을 받아 다음 제작에 쓸 수 있어요. 틀린 수량은 배송 후 반품되어 사라져요.</li></ol><p>모든 주문을 마치면 승리. 한 주문이라도 마감 차례까지 못 보내면 실패해요. 실제 시장의 미래 수요를 확정하는 통계 모델은 아니에요.</p>');};

const firstShop=$('#first-orders'), firstChoices=$('#first-choices'), firstResult=$('#first-result'), firstNext=$('#first-next'), firstBack=$('#first-back');
let firstOrder=0,delivered=false,replayingFirst=false,wasPlaying=false;
function showRecords(values,marks=[]){
 const list=$('#first-records');
 list.replaceChildren(...values.map((n,i)=>{
  const tile=document.createElement('li');tile.textContent=n;
  if(marks[i]){tile.classList.add('is-answer');tile.setAttribute('aria-label',n+'개 · 주문에 맞는 값');}
  return tile;
 }));
}
function showFirstOrder(focus=false){
 delivered=false;
 $('#first-order-number').textContent='첫 거래 · '+(firstOrder+1)+' / '+featuredOrders.length;
 $('#first-customer').textContent=featuredOrders[firstOrder].name;
 $('#first-request').textContent=featuredOrders[firstOrder].request;
 $('#first-record-label').textContent='최근 주문 기록 · 등불 개수';
 showRecords(orderHistory);
 firstResult.textContent='';delete firstResult.dataset.correct;
 firstNext.hidden=true;
 firstChoices.hidden=false;
 firstChoices.replaceChildren(...choices.map(n=>{
  const b=document.createElement('button');b.type='button';b.textContent=n+'개 보내기';b.onclick=()=>sendFirstOrder(n);return b;
 }));
 if(focus)$('#first-request').focus({preventScroll:true});
}
function sendFirstOrder(n){
 if(delivered)return;
 const result=checkFirstOrder(firstOrder,n);
 if(!result)return;
 firstResult.dataset.correct=String(result.correct);
 if(!result.correct){
  firstResult.textContent=n+'개가 돌아왔어요. '+featuredOrders[firstOrder].hint;
  return;
 }
 delivered=true;
 $('#first-record-label').textContent='작은 수부터 정리한 같은 기록 · 등불 개수';
 showRecords(result.sorted,result.marks);
 firstChoices.hidden=true;
 const confirmation=document.createElement('span');
 confirmation.textContent='배송 완료! '+(firstOrder===0?'가운데에 있는 3개가 중앙값이에요.':'두 번 나온 2개가 최빈값이에요. 같은 기록도 손님이 원하는 게 다르면 답이 달라요.');
 firstResult.innerHTML=sprite('lamp');firstResult.append(confirmation);
 firstNext.textContent=firstOrder===0?'다음 손님 →':replayingFirst?'하던 장터로 돌아가기 →':'본격 장터 열기 →';
 firstNext.hidden=false;firstNext.focus({preventScroll:true});
}
function openFirstShop(replay=false){
 wasPlaying=!$('#game').hidden;replayingFirst=replay;firstOrder=0;
 $('#hero').hidden=$('#game').hidden=true;firstShop.hidden=false;firstBack.hidden=!replay;
 document.body.classList.add('first-orders');showFirstOrder(replay);
 if(replay)window.scrollTo(0,0);
}
function closeFirstShop(){
 firstShop.hidden=true;document.body.classList.remove('first-orders');
 if(replayingFirst){
  $('#game').hidden=!wasPlaying;$('#hero').hidden=wasPlaying;
  $('#tutorial-replay').focus({preventScroll:true});return;
 }
 try{gameStorage.setItem(introKey,'done');}catch{}
 // Opening orders are practice, not campaign stars or assessment evidence.
 load(1);
}
firstNext.onclick=()=>{if(!delivered)return;if(firstOrder===0){firstOrder=1;showFirstOrder(true);}else closeFirstShop();};
firstBack.onclick=closeFirstShop;
let seenFirst=false;
try{seenFirst=gameStorage.getItem(introKey)==='done';}catch{}
if(shouldOpenFirstOrders({practice:tourContext.practice,seen:seenFirst,last:data.last,stars:data.stars,actions:data.actions}))openFirstShop();
else $('#hero').hidden=false;
if(!tourContext.practice){
 const replay=$('#tutorial-replay');replay.textContent='첫 두 주문 다시';replay.onclick=()=>openFirstShop(true);
}

if(tourContext.practice)mountTutorial(tourContext,{title:'구름 시장',begin:()=>load(0),steps:[
{target:['#purpose','#data'],title:'손님이 원하는 묶음은?',body:'이번 주문은 자료의 가운데 수량을 원해요. 4, 2, 3을 작은 수부터 놓으면 2, 3, 4예요.'},
{target:'#method',allow:'#method',title:'어떤 대푯값일까요?',body:'가운데 있는 값을 뜻하는 ‘중앙값’을 골라요. 다른 주문에서는 목적에 따라 평균이나 최빈값을 써요.',ready:()=>document.querySelector('#method').value==='중앙값'},
{target:'#quantity',allow:'#quantity',title:'가운데 수를 입력해요',body:'2, 3, 4의 가운데는 3이에요. 한 상자에 넣을 개수에 3을 입력해요.',ready:()=>Number(document.querySelector('#quantity').value)===3},
{target:'#make',allow:'#make',title:'상자를 만들어 실어요',body:'‘만들어 수레에 싣기’를 눌러요. 제작비를 쓰고 한 차례가 지나가요.',ready:()=>s.cargo.length===1},
{target:'#cargo',title:'수레에 3개 묶음이 있어요',body:'만들기만 해서는 거래가 끝나지 않아요. 손님에게 배송하면 보상으로 다음 제작비를 벌어요.'},
{target:'#fast',allow:'#fast',title:'첫 주문을 배송해요',body:'오늘은 돌풍이 없어요. ‘빠른 길로 보내기’를 눌러 거래를 끝내 보세요.',ready:()=>s.status==='won'},
{target:['#coins','#done'],title:'첫 거래 성공!',body:'자료 읽기 → 상자 만들기 → 배송하기. 다음에는 어떤 주문부터 처리할지 직접 골라 보세요.'}
]});
