const $=s=>document.querySelector(s), stage=$('main'), dialog=$('dialog');
const paths={
  arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7-7-7 7 7 7',
  users:'M3 20v-1a6 5 0 0 1 6-5h1a6 5 0 0 1 6 5v1M6 7a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0M16 4q6 3 0 7m2 4q4 1 3 5',
  clock:'M12 7v5l3 2M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0',
  help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3v.1',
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
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('ap3:'+k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem('ap3:'+k,JSON.stringify(v))}catch{}};
let cfg=defaults(), game=read('active',null), screen='home', sound=read('audio',true), audio, timer, endTime, toastTime;
function ping(type='tap'){
 if(!sound||!window.AudioContext)return;
 try{
  audio??=new AudioContext();audio.resume();
  const notes={tap:[540],go:[392,523,784],dare:[392,294],bell:[880,1320,1760],win:[523,659,784,1046]}[type];
  notes.forEach((f,i)=>{
   const at=audio.currentTime+i*.085,o=audio.createOscillator(),v=audio.createGain();
   o.type='sine';o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*1.04,at+.08);
   v.gain.setValueAtTime(.001,at);v.gain.exponentialRampToValueAtTime(.105,at+.01);v.gain.exponentialRampToValueAtTime(.001,at+.2);
   o.connect(v).connect(audio.destination);o.start(at);o.stop(at+.21);
  });
 }catch{}
}
function topbar(){
 $('header').innerHTML=btn('logo','<img src="assets/mark.svg" alt="">Afterparty','brand','aria-label="Afterparty, главная"')+
 '<nav>'+btn('help',ic('help')+'Как играть','help')+icon('audio',sound?'sound':'mute',sound?'Выключить звук':'Включить звук')+
 (document.fullscreenEnabled?icon('full',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Свернуть':'На весь экран'):'')+
 (screen==='game'?icon('pause','pause','Пауза'):'')+'</nav>';
}
document.addEventListener('fullscreenchange',topbar);
const star='<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 0Q22 18 40 20 22 22 20 40 18 22 0 20 18 18 20 0"/></svg>';
function home(){
 return `<section class="hero">
 <div class="copy">
 <div class="meta"><span>${ic('users')}2–12 игроков</span><i></i><span>${ic('clock')}от 15 минут</span><i></i><b>18+</b></div>
 <h1 aria-label="Колись или пей"><img src="assets/title.svg" alt="Колись или пей"><span>или<svg viewBox="0 0 200 104"><path d="M153 9C105-1 4 24 6 68S168 94 191 49C212 9 120-3 55 31"/></svg></span></h1>
 <div class="intro"><p>Отвечай честно или делай глоток<br>и выполняй челлендж.</p>
 ${game?btn('resume','Продолжить'+ic('play'),'primary maincta')+btn('fresh','Новая игра','link fresh'):btn('setup','Начать игру'+ic('arrow'),'primary maincta')}</div>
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
 <div class="tape" aria-hidden="true"><div>${Array(4).fill(['Флирт','Кринж','Секреты','Тусовки','Интим','Челленджи','Отношения','Авантюры'].map(t=>'<span>'+t+'</span><b></b>').join('')).join('')}</div></div>`;
}
const go=(a,t,disabled=false)=>btn(a,t+ic('arrow'),'primary wide',disabled?'disabled':'');
const sub=(step,title,txt)=>`<div class="sub">${icon('back','back','Назад')}<div class="steps">Шаг ${step} из 3 ${[1,2,3].map(i=>'<b class="'+(i<=step?'on':'')+'"></b>').join('')}</div></div><h2>${title}</h2><p class="hint">${txt}</p>`;
function players(){
 return '<section class="panel">'+sub(1,'Кто играет<span>?</span>','Передавайте один телефон по кругу. Можно оставить номера вместо имён.')+
 '<div class="names">'+cfg.names.map((n,i)=>`<div class="field"><b style="--c:${decks[i].color}">${i+1}</b><input aria-label="Игрок ${i+1}" data-player="${i}" value="${esc(n)}" maxlength="18" placeholder="Игрок ${i+1}" autocomplete="off">${cfg.names.length>2?icon('del:'+i,'close','Убрать игрока '+(i+1)):''}</div>`).join('')+'</div>'+
 (cfg.names.length<12?btn('add',ic('plus')+'Добавить игрока','add'):'')+go('topics','Выбрать темы')+'</section>';
}
function topics(){
 const n=cfg.topics.length;
 return '<section class="panel large">'+sub(2,'О чём <span>говорим?</span>','Оставьте темы, на которые согласны все. Нажмите на тему, чтобы убрать или вернуть её.')+
 '<div class="row"><b>Выбрано '+n+' из 12</b>'+btn('all',n===12?'Убрать все':'Выбрать все','link')+'</div><div class="topics">'+decks.map((d,i)=>btn('topic:'+i,ic(d.symbol)+d.label+'<em>'+ic('check')+'</em>','topic','style="--c:'+d.color+'" aria-pressed="'+cfg.topics.includes(i)+'"')).join('')+'</div>'+
 go('settings','Настроить игру',!n)+'</section>';
}
function seg(field,options){
 return '<div class="seg">'+options.map(([v,t])=>btn(field+':'+v,t,'','aria-pressed="'+(cfg[field]===v)+'"')).join('')+'</div>';
}
const addons=[
 ['events','bolt','Общие раунды','Между кругами играют все. Блеф, голосования и импровизация.'],
 ['moves','users','Движение','Танцы, приседания и отжимания от стены. На выбор есть замена сидя.'],
 ['wardrobe','shirt','Снять вещь','Во второй половине игры по одному разу на игрока. Только аксессуар или верхний слой, по согласию и без оголения.'],
 ['sip','glass','Глоток за отказ','После челленджа — глоток своего напитка. Алкоголь по желанию, вода тоже подходит. Выключите для игры без напитков.']
];
function settings(){
 const need=capacity(cfg);
 return '<section class="panel settings">'+sub(3,'Градус <span>игры</span>','Начинаем с лёгких историй. Выберите, насколько личными станут вопросы к финалу.')+
 '<h3>Максимальный накал</h3>'+seg('heat',heatLabels.map((s,i)=>[i+1,s]))+
 '<p class="small">'+['Весь вечер — первый уровень. Забавные случаи и привычки.','От смешных историй к неловким признаниям. Два уровня.','Три уровня. От лёгких историй до вопросов, которые обычно обходят стороной.'][cfg.heat-1]+'</p>'+
 '<h3>Круги <small>по одному ходу каждому</small></h3>'+seg('rounds',[3,6,9].map(v=>[v,v+' '+(v===3?'круга':'кругов')]))+
 (need>cfg.topics.length?'<p class="warn">Возможны повторы. Для такой партии без повторов '+(need>12?'сократите число кругов или повысьте накал.':'выберите тем не меньше '+need+'.')+'</p>':'')+
 '<div class="options">'+addons.map(([a,s,t,desc])=>btn('toggle:'+a,ic(s)+'<span><b>'+t+'</b><small>'+desc+'</small></span><i></i>','toggle','role="switch" aria-checked="'+cfg[a]+'"')).join('')+'</div>'+
 '<p class="small">Только 18+. Каждый может пропустить любую карточку без штрафа. Договоритесь о границах до старта.</p>'+go('start','Поехали!')+'</section>';
}
function name(c,i){return esc(c.names[i].trim()||'Игрок '+(i+1))}
function play(){
 const g=game,c=g.config,e=g.phase==='event',d=g.phase==='dare',q=g.phase==='question';
 const [t,l,j]=g.key.split('.').map(Number), deck=decks[t];
 const color=e?'#b59aff':d?'#ff71a8':'#ffe44b';
 const title=e?events[g.event][0]:d?({w:'Снять вещь',m:'Движение'}[g.kind]||'Челлендж'):deck.label;
 const body=e?events[g.event][1]:d?g.task:deck.levels[l][j];
 const heat=intensity(c,g.round);
 const nextName=name(c,(g.turn+1)%c.names.length);
 const time=+(body.match(/(\d+) секунд/)||[0,30])[1];
 return `<section class="panel board" style="--card:${color}">
 <div class="row"><b>Круг ${g.round+1} из ${c.rounds}</b><strong class="heat">${ic('flame')}${heatLabels[heat]}</strong></div>
 <div class="track">${Array.from({length:c.rounds},(_,i)=>'<i><b style="width:'+(i<g.round?100:i===g.round&&!e?100*(g.turn+1)/c.names.length:0)+'%"></b></i>').join('')}</div>
 <h2>${e?'Все вместе':name(c,g.turn)}</h2>
 <article><div>${ic(e?'bolt':d?'glass':deck.symbol)}${title}</div>
 <p class="${body.length>140?'long':''}">${body}</p>
 ${q?'<small>Правда или челлендж?</small>':btn('time:'+time,ic('clock')+'<span>Таймер · '+time+' с</span>','timer')}</article>
 ${q?'<div class="actions">'+btn('truth',ic('chat')+'Отвечаю','primary')+btn('dare',ic(c.sip?'glass':'bolt')+(c.sip?'Пью':'Челлендж'),'primary pink')+'</div>':
 (d?'<p class="small">'+(g.kind==='w'?'Только если хочется. Оставайся одетым. ':'')+(c.sip?'После задания — глоток своего напитка. Можно воды.':'Можно заменить задание или пропустить ход.')+'</p>':'')+go(e?'eventEnd':'done',e?'К вопросам':'Готово')}
 <div class="links">${d&&!g.swapped?btn('swap',ic('swap')+'Заменить','link'):''}${btn(e?'eventEnd':'pass','Пропустить','link')}</div>
 <div class="next">${e?'Начинает '+name(c,0):g.turn===c.names.length-1?(g.round===c.rounds-1?'Последний ход':c.events?'Дальше — общий раунд':'Дальше — '+nextName):'Дальше — '+nextName}</div>
 </section>`;
}
function finish(){
 const totals=[0,1,2].map(i=>game.stats.reduce((s,x)=>s+x[i],0));
 return `<section class="panel results"><img src="assets/devil.webp" alt=""><h2>Вот это <span>вечер!</span></h2>
 <div class="summary">${totals.map((v,i)=>'<div><b>'+v+'</b>'+['Правда','Челленджи','Пропуски'][i]+'</div>').join('')}</div>
 <div class="table"><div><small>Игрок</small><small>Правда</small><small>Задания</small><small>Пас</small></div>${game.stats.map((x,i)=>'<div><b>'+name(game.config,i)+'</b>'+x.map(s=>'<span>'+s+'</span>').join('')+'</div>').join('')}</div>
 ${go('again','Ещё партию')}${btn('edit','Изменить настройки','link')}${btn('home','На главную','link')}</section>`;
}
function render(to=screen,keep=false){
 const scroll=window.scrollY;
 screen=to;clearInterval(timer);endTime=0;
 document.body.dataset.screen=screen;topbar();
 stage.innerHTML=({home,players,topics,settings,game:play,finish})[screen]();
 if(!keep){stage.focus({preventScroll:true});window.scrollTo(0,0)}
 else window.scrollTo(0,scroll);
}
function modal(title,text){
 clearInterval(timer);endTime=0;
 const t=$('.timer span');if(t)t.textContent='Запустить заново';
 dialog.innerHTML=icon('close','close','Закрыть')+'<h2 id="modalName">'+title+'</h2>'+text;
 if(!dialog.open)dialog.showModal();
}
function help(){
 modal('Как играть?',`<ol>
 <li><b>Соберите компанию</b>Введите имена или оставьте номера. Выберите темы, максимум откровенности и дополнительные правила.</li>
 <li><b>Читайте вопрос вслух</b>Расскажите свою историю и нажмите «Отвечаю». Если такого не было, скажите, как поступили бы в этой ситуации.</li>
 <li><b>Не хочется отвечать?</b>Нажмите «Пью», выполните задание и сделайте глоток. Можно взять воду или играть совсем без напитков. Задание можно заменить один раз.</li>
 <li><b>Передайте телефон</b>Когда каждый сходил, начинается новый круг. Между кругами могут появиться мини-игры для всех. В конце увидите статистику.</li>
 </ol><p class="small">Только 18+. Любую карточку можно пропустить без объяснений. Не снимайте других без согласия. Имена и ход партии хранятся в этом браузере до конца игры. Ответы не записываются.</p>${go('close','Понятно')}`);
}
function notify(text){
 const el=$('#live');el.textContent=text;el.classList.add('show');
 clearTimeout(toastTime);toastTime=setTimeout(()=>el.classList.remove('show'),2100);
}
function save(){
 write('history',game.history);
 const finished=game.phase==='finish';
 write('active',finished?null:game);
 if(finished)ping('win');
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
  if(!left){clearInterval(timer);endTime=0;ping('bell')}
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
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-a]');
 if(!b||b.disabled)return;
 const [a,k]=b.dataset.a.split(':'),i=Number(k);
 if(a!=='time'&&dialog.open&&a!=='help')dialog.close();
 if(a!=='audio')ping(['start','again','setup','boop'].includes(a)?'go':a==='dare'?'dare':'tap');
 switch(a){
  case 'audio':sound=!sound;write('audio',sound);ping();topbar();notify(sound?'Звук включён':'Звук выключен');break;
  case 'full':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Полный экран недоступен')}break;
  case 'boop':b.animate([{rotate:'0deg'},{rotate:'-10deg',scale:'1.06'},{rotate:'5deg'},{rotate:'0deg'}],{duration:480});break;
  case 'help':help();break;
  case 'logo':if(screen==='game')pauseGame();else if(screen!=='home')toHome();break;
  case 'fresh':modal('Новая игра?','<p>Текущая партия и её счёт будут сброшены.</p>'+go('reset','Начать заново')+btn('close','Оставить партию','link'));break;
  case 'reset':game=null;write('active',null);cfg=defaults();render('players');break;
  case 'setup':render('players');break;
  case 'back':render({players:'home',topics:'players',settings:'topics'}[screen]);break;
  case 'add':if(cfg.names.length<12)cfg.names.push('');render(screen,true);$('[data-player="'+(cfg.names.length-1)+'"]').focus();break;
  case 'del':if(cfg.names.length>2)cfg.names.splice(i,1);render(screen,true);break;
  case 'topics':case 'settings':render(a);break;
  case 'all':cfg.topics=cfg.topics.length===decks.length?[]:decks.map((_,j)=>j);render(screen,true);break;
  case 'topic':cfg.topics=cfg.topics.includes(i)?cfg.topics.filter(x=>x!==i):[...cfg.topics,i];render(screen,true);break;
  case 'heat':case 'rounds':cfg[a]=i;render(screen,true);break;
  case 'toggle':cfg[k]=!cfg[k];render(screen,true);break;
  case 'start':begin();break;
  case 'resume':render('game');break;
  case 'dare':case 'swap':challenge(game,a==='swap');save();break;
  case 'time':runTimer(i);break;
  case 'truth':case 'done':case 'pass':next(game,{truth:0,done:1,pass:2}[a]);save();break;
  case 'eventEnd':question(game);save();break;
  case 'pause':pauseGame();break;
  case 'leave':render('home');break;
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
 const c=game.config;
 modal('Пауза','<p>Круг '+(game.round+1)+' из '+c.rounds+' · Макс. накал — '+heatLabels[c.heat-1]+'</p><p class="small">'+c.topics.map(i=>decks[i].label).join(' · ')+'</p>'+go('close','Продолжить')+btn('leave','Сохранить и выйти','link')+btn('end','Завершить игру','link'));
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&screen==='game'&&!document.fullscreenElement){e.preventDefault();pauseGame()}});
render();
