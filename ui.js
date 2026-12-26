const $=s=>document.querySelector(s), stage=$('main'), dialog=$('dialog[aria-labelledby=modalName]');
const paths={
  arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7-7-7 7 7 7',
  users:'M3 20v-1a6 5 0 0 1 6-5h1a6 5 0 0 1 6 5v1M6 7a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0M16 4q6 3 0 7m2 4q4 1 3 5',
  clock:'M12 7v5l3 2M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0',
  help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3v.1',
  music:'M9 17V5l11-2v12M9 8l11-2M9 17.5A3.5 2.5 0 1 1 2 17.5a3.5 2.5 0 1 1 7 0M20 15.5a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0',
  sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q5 6 0 12',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
  close:'M5 5l14 14m0-14L5 19',plus:'M4 12h16M12 4v16',check:'M4 12l5 5 11-11',
  pause:'M8 5v14m8-14v14',play:'M6 4v16l13-8Z',
  flame:'M12 2c1 6-8 7-8 13a8 7 0 0 0 16 0c0-3-1-5-3-7l-2 3c1-3 0-6-3-9ZM9 19q-1-3 3-6 4 3 3 6',
  glass:'M3 4h18l-9 10L3 4Zm9 10v6m-5 0h10M7 8h10',
  chat:'M21 11a9 8.5 0 0 1-12 8L3 21l1.5-5.5A9 8.5 0 1 1 21 11ZM8 10h8m-8 4h5',
  heart:'M12 21 4 13C-2 6 6 0 12 7c6-7 14-1 8 6Z',
  grimace:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM7 9l2 1m6 0 2-1M7 14h10v3H7Z',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
  wallet:'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12q0 2 2 2h15V8m0 4h-5v4h5',
  case:'M3 7h18v13H3Zm5 0V4h8v3M3 12q9 3 18 0m-9 0v3',
  eye:'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  rose:'M5 3q7 1 12 8L21 5v5a8 7 0 1 1-16 0V3ZM11 6l4-3 2 4M13 17v5l-5-2',
  bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
  swap:'M4 10Q6 3 12 3q6 0 9 7l-5-1m5 1V5M20 14q-2 7-8 7-6 0-9-7l5 1m-5-1v5',
  shirt:'M8 3q4 6 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5Z',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  shrink:'M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6'
};
const ic=(k)=>'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const btn=(a,t,cls='',attrs='')=>'<button class="'+cls+'" data-a="'+a+'" '+attrs+'>'+t+'</button>';
const icon=(a,s,title)=>btn(a,ic(s),'circle','aria-label="'+title+'" title="'+title+'"');
const esc=s=>s.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const read=(k,f)=>{
  try{
    const value=localStorage.getItem('afterparty4:'+k);
    if(k==='audio'&&value===null)return localStorage.getItem('ap3:audio')!=='false';
    return JSON.parse(value)??f;
  }catch{return f}
};
const write=(k,v)=>{try{localStorage.setItem('afterparty4:'+k,JSON.stringify(v))}catch{}};
let ballot=null;
let cfg=defaults(), game=read('active',null), screen='home', sound=read('audio',true), timer, endTime, toastTime;
let effects=read('effects',true);
const mixer=$('#mixer');
const tracks={
  date:{title:'После полуночи',genre:'R&B · 80 BPM'},
  party:{title:'До утра',genre:'Дип-хаус · 112 BPM'}
};
const prefs=read('music',{});
const musicSettings={
  track:['auto','date','party'].includes(prefs.track)?prefs.track:'auto',
  volume:Number.isFinite(prefs.volume)?Math.min(100,Math.max(0,prefs.volume)):32,
  enabled:prefs.enabled!==false
};
const music=createMusic(updatePlayer);
let musicMode=null, paused=false;
const selectedTrack=()=>musicSettings.track==='auto'?(musicMode||game?.config.mode||cfg.mode):musicSettings.track;

function syncMusic(immediate=false){
  const active=sound&&musicMode&&musicSettings.enabled&&musicSettings.volume>0&&!paused&&!document.hidden;
  music.set(active?selectedTrack():null,musicSettings.volume,immediate);
  updatePlayer();
}
function musicButton(){
  return btn('mixer',ic('music')+'<span class="meter" aria-hidden="true"><i></i><i></i><i></i><i></i></span>',
    'circle musicButton','title="Музыка" aria-label="Музыка" aria-haspopup="dialog"');
}
function updatePlayer(){
  const playing=music.status==='playing',loading=music.status==='loading';
  document.body.dataset.music=music.status;
  if(!mixer.open)return;
  const id=selectedTrack();
  const t=tracks[id];
  mixer.dataset.track=id;
  $('#nowPlaying').textContent=t.title;
  $('#musicStatus').textContent=music.status==='error'?'Нажми ▶, чтобы повторить':
    !sound?'Звук выключен':loading?'Загружаем…':t.genre;
  const transport=$('[data-a="transport"]');
  transport.innerHTML=ic(playing||loading?'pause':'play');
  transport.setAttribute('aria-label',playing||loading?'Приостановить музыку':'Включить музыку');
  const volume=$('#volume');
  volume.value=musicSettings.volume;
  $('#percent').textContent=musicSettings.volume+'%';
  volume.style.setProperty('--level',musicSettings.volume+'%');
  for(const button of mixer.querySelectorAll('[data-a^="track:"]')){
    button.setAttribute('aria-pressed',String(button.dataset.a==='track:'+musicSettings.track));
  }
  $('[data-a="fx"]').setAttribute('aria-checked',String(sound&&effects));
}
function openPlayer(){
  mixer.innerHTML=icon('dismiss','close','Закрыть')+`
    <h2 id="musicTitle">Музыка</h2>
    <div class="record">
      <div class="vinyl" aria-hidden="true"></div>
      <div class="now"><b id="nowPlaying"></b><small id="musicStatus" role="status"></small></div>
      ${btn('transport','','transport','aria-label="Включить музыку"')}
    </div>
    <div class="seg" role="group" aria-label="Выбор музыки">
      ${btn('track:auto','Авто')}${btn('track:date','R&B')}${btn('track:party','Хаус')}
    </div>
    <p class="small">«Авто» выбирает R&B для свидания и дип-хаус для компании.</p>
    <label for="volume">Громкость музыки <span id="percent"></span></label>
    <input id="volume" type="range" min="0" max="100" step="1">
    ${btn('fx',ic('sound')+'<span>Звуки игры</span><i></i>','toggle','role="switch"')}`;
  mixer.showModal();
  updatePlayer();
}
function setMaster(value){
  sound=value;
  write('audio',sound);
  if(!sound)fx.stop();
  topbar();
}
function playMusic(){
  if(!sound)setMaster(true);
  if(!musicSettings.volume)musicSettings.volume=32;
  musicMode??=game?.config.mode||cfg.mode;
  musicSettings.enabled=true;
}
function saveMusic(){
  if(!effects&&(!musicSettings.enabled||!musicSettings.volume))setMaster(false);
  write('music',musicSettings);
  syncMusic();
}
mixer.addEventListener('input',e=>{
  if(e.target.id!=='volume')return;
  musicSettings.volume=e.target.valueAsNumber;
  if(musicSettings.volume>0)playMusic();
  saveMusic();
});
mixer.addEventListener('click',e=>{
  if(e.target===mixer){
    const r=mixer.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)mixer.close();
    return;
  }
  const b=e.target.closest('button');
  if(!b)return;
  const [a,k]=b.dataset.a.split(':');
  if(a==='dismiss'){mixer.close();return}
  if(a==='fx'){
    effects=!(sound&&effects);
    write('effects',effects);
    if(!sound){
      musicSettings.enabled=false;
      setMaster(true);
    }
    if(effects)fx.play('lock');else fx.stop();
  }
  if(a==='track'){musicSettings.track=k;playMusic()}
  if(a==='transport'){
    if(['playing','loading'].includes(music.status))musicSettings.enabled=false;
    else playMusic();
  }
  saveMusic();
});

function topbar(){
 $('header').innerHTML=btn('logo','<img src="assets/mark.svg" alt="">Afterparty','brand','aria-label="Afterparty, главная"')+
 '<nav>'+btn('help',ic('help')+'Как играть','help')+musicButton()+icon('audio',sound?'sound':'mute',sound?'Выключить весь звук':'Включить звук')+
 (document.fullscreenEnabled?icon('full',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Свернуть':'На весь экран'):'')+
 (['game','bonus'].includes(screen)?icon('pause','pause','Пауза'):'')+'</nav>';
}
document.addEventListener('fullscreenchange',topbar);
const star='<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 0Q22 18 40 20 22 22 20 40 18 22 0 20 18 18 20 0"/></svg>';
function home(){
 return `<section class="hero">
 <div class="copy">
 <div class="meta"><span>${ic('users')}2–12 игроков</span><i></i><span>${ic('clock')}от 15 минут</span><i></i><b>18+</b></div>
 <h1 aria-label="Колись или пей"><img src="assets/title.svg" alt="Колись или пей"><span>или<svg viewBox="0 0 200 104"><path d="M153 9C105-1 4 24 6 68S168 94 191 49C212 9 120-3 55 31"/></svg></span></h1>
 <div class="intro"><p>Отвечай честно или выбирай<br>глоток с челленджем.</p>
 ${game?btn('resume','Продолжить'+ic('play'),'primary maincta')+btn('fresh','Новая игра','link fresh'):'<div class="startModes">'+btn('mode:date',ic('heart')+'Свидание','primary dateBtn')+btn('mode:party',ic('users')+'Компания','primary')+'</div>'}</div>
 </div>
 <div class="art" aria-hidden="true">
 <div class="aura"></div>
 <svg class="orbit" viewBox="0 0 620 510"><path d="M52 407C-90 394 87 234 260 155S668 29 581 160"/></svg>
 <button tabindex="-1" data-a="boop" class="devil"><img src="assets/devil.webp" alt=""></button>
 <svg class="orbit front" viewBox="0 0 620 510"><path d="M581 160C519 267 189 434 52 407Q29 402 27 398"/></svg>
 <div class="s1">${star}</div><div class="s2">${star}</div><div class="s3">${star}</div><div class="s4">${star}</div>
 <svg class="ticks" viewBox="0 0 86 76"><path d="M9 46 2 8q2-9 9-5l7 42Zm21 3L47 4q10-4 10 5L36 53Zm15 13 32-19q10 0 7 10L48 69Z"/></svg>
 <svg class="curl" viewBox="0 0 146 100"><path d="M140 5c-19 53-86 73-81 41 4-23 55-4 15 28Q45 94 7 76m19-12L5 76l15 19"/></svg>
 </div></section>
 <div class="tape" aria-hidden="true"><div>${Array(4).fill(['Флирт','Свидания','Секреты','Тусовки','Интим','Челленджи','Отношения','Бывшие'].map(t=>'<span>'+t+'</span><b></b>').join('')).join('')}</div></div>`;
}
const go=(a,t,disabled=false)=>btn(a,t+ic('arrow'),'primary wide',disabled?'disabled':'');
const sub=(step,title,txt)=>`<div class="sub">${icon('back','back','Назад')}<div class="steps">${modeName(cfg)} · ${step} / 3 ${[1,2,3].map(i=>'<b class="'+(i<=step?'on':'')+'"></b>').join('')}</div></div><h2>${title}</h2><p class="hint">${txt}</p>`;
const modeName=c=>c.mode==='date'?'Свидание':'Компания';
function players(){
  const date=cfg.mode==='date';
  const all=decks[cfg.mode];
  return `<section class="panel setup">
    ${sub(1,date?'Вы <span>вдвоём</span>':'Кто <span>играет?</span>',date?
      'Один телефон на двоих. Читайте вопросы друг другу. Для друзей без романтики есть режим «Компания».':
      'От двух до двенадцати взрослых. Введите имена по порядку, в котором будете передавать телефон.')}
    <div class="names">${cfg.names.map((n,i)=>`<div class="field"><b style="--c:${date?['#ff80ac','#ffdf77'][i]:all[i%all.length].color}">${i+1}</b><input aria-label="Игрок ${i+1}" data-player="${i}" value="${esc(n)}" maxlength="18" placeholder="Игрок ${i+1}" autocomplete="off">${cfg.names.length>2?icon('del:'+i,'close','Убрать игрока '+(i+1)):''}</div>`).join('')}</div>
    ${!date&&cfg.names.length<12?btn('add',ic('plus')+'Добавить игрока','add'):''}
    <p class="small">Можно оставить номера вместо имён.</p>
    ${go('topics','Выбрать темы')}
    <div class="modeInfo">${ic(date?'heart':'users')}<span>${date?'<b>Сверить желания</b>По очереди отметьте желания на одном телефоне. Увидите только то, чего хотите оба.':'<b>Было или нет?</b>От трёх игроков можно запустить тайный опрос по теме карточки. Вдвоём играете без опросов.'}</span></div>
  </section>`;
}
function topics(){
  const n=cfg.topics.length, all=availableTopics(cfg);
  return `<section class="panel large setup">
    ${sub(2,'О чём <span>говорим?</span>','Нажмите на тему, чтобы добавить или убрать её. Оставьте только то, что интересно всем.')}
    <div class="row"><b>Выбрано ${n} из ${all.length}</b>${btn('all',n===all.length?'Убрать все':'Выбрать все','link')}</div>
    <div class="topics ${cfg.mode}">${all.map(d=>btn('topic:'+d.id,ic(d.symbol)+d.label+'<em>'+ic('check')+'</em>','topic','style="--c:'+d.color+'" aria-pressed="'+cfg.topics.includes(d.id)+'"')).join('')}</div>
    ${go('settings','Настроить игру',!n)}
  </section>`;
}
function seg(field,options){
  return '<div class="seg">'+options.map(([v,t])=>btn(field+':'+v,t,'','aria-pressed="'+(cfg[field]===v)+'"')).join('')+'</div>';
}
const addons=[
  ['sip','glass','Глоток с челленджем','Один глоток своего напитка после задания. Можно взять воду или играть без напитков.'],
  ['phone','chat','Задания с телефоном','Показать своё фото или экранное время, включить трек. Никому ничего не отправляем.'],
  ['touch','heart','Прикосновения','Только в «Совпадении», если оба выбрали. От объятий до предложения поцелуя.'],
  ['wardrobe','shirt','Снять одну вещь','Только в «Совпадении» на последнем уровне. Вы сами выбираете аксессуар или верхний слой одежды.']
];
function settings(){
  const need=capacity(cfg);
  const warning=need>cfg.topics.length ? (need>decks[cfg.mode].length?'Сократите партию, если хотите избежать повторов.':'Чтобы избежать повторов, выберите хотя бы '+need+' тем.'):'';
  const options=addons.filter(([a])=>!['touch','wardrobe'].includes(a)||cfg.mode==='date'&&(a!=='wardrobe'||cfg.heat===3));
  const date=cfg.mode==='date';
  const sampleDeck=topicsFor(cfg).find(d=>d.id==='intimate')||topicsFor(cfg)[0];
  const preview=sampleDeck.levels[cfg.heat-1][0][0];
  const turns=cfg.names.length*cfg.rounds;
  const unit=turns%10===1&&turns%100!==11?'ход':[2,3,4].includes(turns%10)&&![12,13,14].includes(turns%100)?'хода':'ходов';
  return `<section class="panel settings setup">
    ${sub(3,'Градус <span>игры</span>','Начнём с разогрева. Выберите, до какого уровня дойдём к финалу.')}
    ${seg('heat',heatLabels.map((s,i)=>[i+1,s]))}
    <div class="sample"><b>Пример из финала · ${sampleDeck.label}</b>${preview}</div>
    <h3>Длина партии <small>${turns} ${unit}</small></h3>
    ${seg('rounds',[3,6,9].map(v=>[v,v+' '+(v===3?'круга':'кругов')]))}
    ${warning?'<p class="warn">'+warning+'</p>':''}
    <div class="options">${options.map(([a,s,t,desc])=>btn('toggle:'+a,ic(s)+'<span><b>'+t+'</b><small>'+desc+'</small></span><i></i>','toggle','role="switch" aria-checked="'+cfg[a]+'" aria-label="'+t+'"')).join('')}</div>
    <p class="small">18+ · Любой ход можно пропустить без штрафа.${date?' Совпадение — повод спросить. Для близости нужно ясное согласие обоих. Если кто-то пьян, оставайтесь за разговором.':''}</p>
    ${go('start','Начать игру')}
  </section>`;
}
function name(c,i){return esc(c.names[i].trim()||'Игрок '+(i+1))}
function play(){
  const g=game,c=g.config,q=g.phase==='question',date=c.mode==='date';
  const card=current(g),deck=card.deck;
  const title=q?deck.label:g.task.phone?'С телефона':'Челлендж';
  const body=q?card.pair[0]:g.task.text;
  const heat=intensity(c,g.round);
  const nextName=name(c,(g.turn+1)%c.names.length);
  const last=g.turn===c.names.length-1&&g.round===c.rounds-1;
  const available=bonusAvailable(g);
  return `<section class="panel board ${date?'couple':'group'} ${q?'truth':'action'}">
    <div class="row"><b>Круг ${g.round+1} из ${c.rounds}</b><strong class="heat">${ic('flame')}${heatLabels[heat]}</strong></div>
    <div class="track">${Array.from({length:c.rounds},(_,i)=>'<i><b style="width:'+(i<g.round?100:i===g.round?100*(g.turn+1)/c.names.length:0)+'%"></b></i>').join('')}</div>
    <div class="whos">${q?(date?'Читает '+nextName+' · отвечает':'Отвечает'):'Выполняет'}</div>
    <h2>${name(c,g.turn)}</h2>
    <article>
      <div>${ic(q?deck.symbol:g.task.phone?'chat':'bolt')}${title}</div>
      <p class="${body.length>134?'long':''}">${body}</p>
      ${q?(g.more?'<p class="follow">'+card.pair[1]+'</p>':btn('more',ic('plus')+'Вопрос вдогонку','deeper')):
      (g.task.time?btn('time:'+g.task.time,ic('clock')+'<span>Старт · '+g.task.time+' с</span>','timer'):'<small>'+(date?'Между вами':'Только для своей компании')+'</small>')}
    </article>
    ${q?'<div class="actions">'+btn('truth',ic('check')+'Ответ есть','primary')+btn('dare',ic(c.sip?'glass':'bolt')+(c.sip?'Пью':'Челлендж'),'primary pink')+'</div>':
    go('done','Готово')}
    <div class="next">${q?(c.sip?'«Пью» откроет челлендж. После него — глоток.':'Вместо ответа можно выполнить задание.'):(c.sip?'После задания — глоток. Можно воды.':'Без напитков')}</div>
    <div class="links">${q&&!g.rerolled?btn('reroll',ic('swap')+'Другой вопрос','link'):!q&&!g.swapped?btn('swap',ic('swap')+'Заменить','link'):''}${btn('pass','Пропустить','link')}</div>
    ${available?btn('bonus',ic(date?'heart':'users')+'<span>'+(date?'Совпадение':'Было или нет?')+'</span><small>'+(date?'Для двоих':'Тайный опрос')+'</small>'+ic('arrow'),'extra') : '<p class="after">'+(last?'Последний ход':'Дальше — '+nextName)+'</p>'}
  </section>`;
}
function bonus(){
  const b=ballot,c=game.config;
  const player=name(c,b.order[b.seat]??0);
  const heading=b.date?'Совпадение':'Было или нет?';
  let content='';
  if(b.step==='pass'){
    content=`<div class="privicon">${ic('lock')}</div>
      <p class="eyebrow">Телефон берёт</p><h2>${player}</h2>
      <p class="hint">${b.date?'Выберите втайне, чего вам хочется. Откроется один вариант, который отметили оба. Можно не выбрать ничего.':'Каждый отвечает про себя и передаёт телефон. Покажем только общий счёт, если ответят хотя бы трое.'}</p>
      ${go('reveal','Открыть для себя')}`;
  }else if(b.step==='choose'&&b.date){
    content=`<h2>Чего <span>хочется?</span></h2>
      <p class="hint">Отметь любые варианты или оставь все пустыми. Перед передачей телефона выбор скроется.</p>
      <div class="picks">${b.options.map((o,i)=>btn('pick:'+i,'<em>'+ic('check')+'</em>'+o.text,'wish','aria-pressed="'+b.selected.includes(i)+'"')).join('')}</div>
      ${go('cast',b.seat===0?'Скрыть и передать':'Сверить выбор')}`;
  }else if(b.step==='choose'){
    content=`<h2>${player}</h2><p class="pollQ">${b.question}</p>
      <div class="actions">${btn('cast:yes','Было','primary')}${btn('cast:no','Не было','primary pink')}</div>${btn('cast:pass','Не отвечать','link')}`;
  }else if(b.date){
    content=`<div class="privicon">${ic('heart')}</div>
      <h2>${b.match?'Оба <span>за</span>':'В этот раз<br><span>без совпадений</span>'}</h2>
      ${b.match?'<p class="pollQ">'+b.match.text+'</p><p class="hint">Спросите друг друга ещё раз. Можно передумать в любой момент.</p>':'<p class="hint">Личные ответы остались скрыты. Продолжим с той же карты.</p>'}
      ${go('return','К игре')}`;
  }else{
    content=`<h2>У кого <span>было?</span></h2><p class="pollQ">${b.question}</p>
      ${b.total<3?'<p class="hint">Меньше трёх ответов. Чтобы сохранить тайну, счёт не показываем.</p>':
      '<div class="tally"><strong>'+b.yes+' из '+b.total+'</strong><span>ответили «Было»</span><div><i style="width:'+100*b.yes/b.total+'%"></i></div></div>'}
      ${go('return','К игре')}`;
  }
  return `<section class="panel private">
    <div class="row"><b>${ic(b.date?'heart':'users')}${heading}</b><span>${b.step==='result'?'Итог':(b.seat+1)+' / '+b.order.length}</span></div>
    ${content}
    ${b.step==='result'?'':btn('return','Вернуться к карте','link cancel')}
  </section>`;
}
function finish(){
 const totals=[0,1,2].map(i=>game.stats.reduce((s,x)=>s+x[i],0));
 return `<section class="panel results"><img src="assets/devil.webp" alt=""><h2><span>Итоги</span> вечера</h2>
 <div class="summary">${totals.map((v,i)=>'<div><b>'+v+'</b>'+['Ответы','Челленджи','Пропуски'][i]+'</div>').join('')}</div>
 <div class="table"><div><small>Игрок</small><small>Ответы</small><small>Задания</small><small>Пас</small></div>${game.stats.map((x,i)=>'<div><b>'+name(game.config,i)+'</b>'+x.map(s=>'<span>'+s+'</span>').join('')+'</div>').join('')}</div>
 ${go('again','Ещё партию')}${btn('edit','Изменить настройки','link')}${btn('home','На главную','link')}</section>`;
}
function render(to=screen,keep=false){
 const scroll=window.scrollY;
 const focus=keep?document.activeElement?.dataset.a:null;
 const nextMode=to==='home'?null:['game','bonus','finish'].includes(to)?game.config.mode:cfg.mode;
 if(nextMode!==musicMode){
   musicMode=nextMode;
   syncMusic();
 }
 screen=to;clearInterval(timer);endTime=0;
 document.body.dataset.screen=screen;topbar();
 stage.innerHTML=({home,players,topics,settings,game:play,bonus,finish})[screen]();
 if(!keep){stage.focus({preventScroll:true});window.scrollTo(0,0)}
 else{
   stage.firstElementChild.style.animation='none';
   if(focus)stage.querySelector('[data-a="'+focus+'"]')?.focus({preventScroll:true});
   window.scrollTo(0,scroll);
 }
}
function modal(title,text){
 clearInterval(timer);endTime=0;
 const t=$('.timer span');if(t)t.textContent='Запустить заново';
 dialog.innerHTML=icon('close','close','Закрыть')+'<h2 id="modalName">'+title+'</h2>'+text;
 if(!dialog.open)dialog.showModal();
}
function help(){
  modal('Как играть?',`<ol>
  <li><b>Выберите формат</b>«Свидание» — для двоих с флиртом. «Компания» — для 2–12 друзей. Темы и максимальный накал выбираете вместе.</li>
  <li><b>Ход игрока</b>На свидании зачитывайте вопрос тому, чьё имя на экране. В компании читает сам игрок. Рассказали? Жмите «Ответ есть». Хотите подробностей — откройте вопрос вдогонку.</li>
  <li><b>Вместо ответа</b>«Пью» открывает задание. После него можно сделать глоток любого напитка, в том числе воды. Без напитков кнопка называется «Челлендж». Вопрос и задание можно заменить по разу за ход.</li>
  <li><b>Музыка</b>Нажмите на ноту или движущиеся полоски вверху, чтобы выбрать трек, изменить громкость или оставить только эффекты. Значок динамика выключает весь звук.</li>
  <li><b>По желанию</b>На свидании один раз за уровень можно сверить желания. В компании от трёх человек раз за круг доступен опрос без имён. Игра вернётся к той же карточке.</li>
  </ol><p class="small">18+ · Любую карточку можно пропустить без объяснений. Личные фото и приложения открывает только владелец телефона. Имена и ход партии хранятся в этом браузере до конца игры. Личные ответы не записываются.</p>${go('close','Понятно')}`);
}
function notify(text){
 const el=$('#live');el.textContent=text;el.classList.add('show');
 clearTimeout(toastTime);toastTime=setTimeout(()=>el.classList.remove('show'),2100);
}
function save(){
 write('history',game.history);
 const finished=game.phase==='finish';
 write('active',finished?null:game);
 if(finished)fx.play('toast');
 render(finished?'finish':'game');
}
function begin(){
 game=start(JSON.parse(JSON.stringify(cfg)),read('history',[]));save();
}
function runTimer(s){
 clearInterval(timer);
 const label=$('.timer span');
 if(endTime){endTime=0;label.textContent='Заново · '+s+' с';return}
 endTime=Date.now()+s*1000;
 function tick(){
  const left=Math.max(0,Math.ceil((endTime-Date.now())/1000));
  label.textContent=left?'Стоп · '+left+' с':'Время! Ещё раз?';
  if(!left){clearInterval(timer);endTime=0;fx.play('glass')}
 }
 timer=setInterval(tick,200);tick();
}
stage.addEventListener('input',e=>{if(e.target.matches('input'))cfg.names[+e.target.dataset.player]=e.target.value});
stage.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.matches('input')){
  const index=Number(e.target.dataset.player)+1;
  if(index<cfg.names.length)$('[data-player="'+index+'"]').focus();
  else e.target.blur();
 }
});
function soundFor(a){
  if(['reveal','cast','pick','return'].includes(a))return; // Don't leak choices through sound.
  if(['truth','pass','done'].includes(a)&&game.round===game.config.rounds-1&&game.turn===game.config.names.length-1)return;
  if(['truth','done','pass','reroll','swap','topics','settings'].includes(a))return 'card';
  if(a==='dare')return game.config.sip?'glass':'flip';
  if(['start','again','boop'].includes(a))return 'deal';
  if(['mode','pause','bonus','toggle'].includes(a))return 'lock';
  if(!['confirm','audio','mixer'].includes(a))return 'tap';
}
document.addEventListener('pointerdown',fx.unlock,{once:true});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-a]');
 if(!b||b.disabled||mixer.contains(b))return;
 const [a,k]=b.dataset.a.split(':'),i=Number(k);
 if(dialog.open)dialog.close();
 fx.play(soundFor(a));
 switch(a){
  case 'mixer':openPlayer();break;
  case 'audio':
    setMaster(!sound);
    if(sound){
      if(!effects&&(!musicSettings.enabled||!musicSettings.volume)){
        effects=true;write('effects',true);
      }
      fx.play('lock');
    }
    syncMusic(true);
    notify(sound?'Звук включён':'Звук выключен');
    break;
  case 'full':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Полный экран недоступен')}break;
  case 'boop':if(!matchMedia('(prefers-reduced-motion: reduce)').matches)b.animate([{rotate:'0deg'},{rotate:'-10deg',scale:'1.06'},{rotate:'5deg'},{rotate:'0deg'}],{duration:480});break;
  case 'help':help();break;
  case 'logo':if(['game','bonus'].includes(screen))pauseGame();else if(screen!=='home')toHome();break;
  case 'fresh':modal('Новая игра?','<p>Текущая партия и её счёт будут сброшены.</p>'+go('reset','Начать заново')+btn('close','Оставить партию','link'));break;
  case 'reset':game=null;write('active',null);cfg=defaults();render('home');break;
  case 'mode':if(cfg.mode!==k)cfg=defaults(k);render('players');break;
  case 'back':render({players:'home',topics:'players',settings:'topics'}[screen]);break;
  case 'add':if(cfg.names.length<12)cfg.names.push('');render(screen,true);$('[data-player="'+(cfg.names.length-1)+'"]').focus();break;
  case 'del':if(cfg.names.length>2)cfg.names.splice(i,1);render(screen,true);break;
  case 'topics':case 'settings':render(a);break;
  case 'all':cfg.topics=cfg.topics.length===decks[cfg.mode].length?[]:decks[cfg.mode].map(d=>d.id);render(screen,true);break;
  case 'topic':cfg.topics=cfg.topics.includes(k)?cfg.topics.filter(x=>x!==k):[...cfg.topics,k];render(screen,true);break;
  case 'heat':case 'rounds':cfg[a]=i;if(cfg.heat!==3)cfg.wardrobe=false;render(screen,true);break;
  case 'toggle':cfg[k]=!cfg[k];render(screen,true);break;
  case 'start':begin();break;
  case 'resume':render('game');break;
  case 'more':game.more=true;write('active',game);b.outerHTML='<p class="follow">'+current(game).pair[1]+'</p>';break;
  case 'reroll':question(game,true);save();break;
  case 'dare':case 'swap':challenge(game,a==='swap');save();break;
  case 'time':runTimer(i);break;
  case 'truth':case 'done':case 'pass':next(game,{truth:0,done:1,pass:2}[a]);save();break;
  case 'bonus':ballot=beginBonus(game);if(ballot)render('bonus');break;
  case 'reveal':ballot.step='choose';render('bonus');break;
  case 'pick':{
    const sel=ballot.selected,at=sel.indexOf(i);
    if(at<0)sel.push(i);else sel.splice(at,1);
    b.setAttribute('aria-pressed',String(at<0));
    break;
  }
  case 'cast':
    submitPrivate(game,ballot,k);
    if(ballot.step==='result'){
      fx.play(ballot.match?'toast':'slide');
      write('history',game.history);write('active',game);
    }
    render('bonus');break;
  case 'return':ballot=null;save();break;
  case 'pause':pauseGame();break;
  case 'leave':ballot=null;render('home');break;
  case 'end':modal('Завершить?','<p>Подведём итоги по сыгранным ходам. Вернуться к этой партии уже не получится.</p>'+go('confirm','К итогам')+btn('close','Отмена','link'));break;
  case 'confirm':game.phase='finish';save();break;
  case 'again':cfg=game.config;begin();break;
  case 'edit':cfg=game.config;game=null;render('players');break;
  case 'home':toHome();break;
 }
});
function toHome(){
 if(screen==='finish'){game=null;cfg=defaults()}
 render('home');
}
function pauseGame(){
 paused=true;syncMusic();
 if(screen==='bonus'){ballot=null;save()}
 const c=game.config;
 modal('Пауза','<p>'+modeName(c)+' · Круг '+(game.round+1)+' из '+c.rounds+'</p><p class="small">'+topicsFor(c).map(d=>d.label).join(' · ')+'</p>'+go('close','Продолжить')+btn('leave','Сохранить и выйти','link')+btn('end','Завершить игру','link'));
}
dialog.addEventListener('close',()=>{
 if(paused&&!dialog.open){paused=false;syncMusic()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&!mixer.open&&['game','bonus'].includes(screen)&&!document.fullscreenElement){e.preventDefault();pauseGame()}});
window.addEventListener('pagehide',()=>music.set(null,musicSettings.volume,true));
window.addEventListener('pageshow',()=>syncMusic());
document.addEventListener('visibilitychange',()=>{
 syncMusic(document.hidden);
 if(document.hidden&&ballot?.step==='choose'){
   ballot.selected=[];ballot.step='pass';render('bonus');
 }
});
render();
