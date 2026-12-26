const pick = a => a[Math.floor(Math.random()*a.length)];
const heatLabels=['Разогрев','Погорячее','Без фильтра'];
function defaults(mode='date'){
  return {
    mode,names:['',''],heat:3,rounds:6,sip:true,phone:false,touch:false,wardrobe:false,
    topics:decks[mode].filter(d=>d.selected).map(d=>d.id)
  };
}
function intensity(c,r){
  return Math.floor(r*c.heat/c.rounds);
}
function capacity(c){
  return Math.ceil(Math.ceil(c.rounds/c.heat)*c.names.length/6);
}
function availableTopics(c){
  if(c.mode==='party'&&c.names.length===2){
    return decks.party.map(d=>d.id==='room'?decks.duo[0]:d);
  }
  return decks[c.mode];
}
function topicsFor(c){
  return availableTopics(c).filter(d=>c.topics.includes(d.id));
}
function questionPool(c,level){
  return topicsFor(c).flatMap(d=>d.levels[level].map((pair,i)=>({
    key:[d===decks.duo[0]?'duo':c.mode,d.id,level,i].join('.'),topic:d.id,pair,deck:d
  })));
}
function current(g){
  return questionPool(g.config,g.heat).find(card=>card.key===g.key);
}
// Unseen in this party first, then unseen on this device. Rotate themes within each stage.
function choose(g,items){
  const rank=new Map(g.history.map((key,i)=>[key,i]));
  const unused=items.filter(card=>!g.seen.includes(card.key));
  let choices=unused.length?unused:items;
  const fresh=choices.filter(card=>!rank.has(card.key));
  if(fresh.length) choices=fresh;
  if(!unused.length) choices=[choices.reduce((a,b)=>rank.get(a.key)<rank.get(b.key)?a:b)];
  if(choices[0].topic){
    const counts=new Map();
    for(const key of g.seen){
      const [mode,id,level]=key.split('.');
      if(['date','party','duo'].includes(mode)&&+level===g.heat)counts.set(id,(counts.get(id)||0)+1);
    }
    const count=id=>counts.get(id)||0;
    const different=choices.filter(card=>card.topic!==g.lastTopic);
    if(different.length)choices=different;
    const min=Math.min(...choices.map(x=>count(x.topic)));
    choices=choices.filter(card=>count(card.topic)===min);
  }
  if(!fresh.length){
    const first=Math.min(...choices.map(card=>rank.get(card.key)));
    choices=choices.filter(card=>rank.get(card.key)===first);
  }
  const card=pick(choices);
  if(rank.has(card.key))g.history.splice(rank.get(card.key),1);
  g.history.push(card.key);
  g.seen.push(card.key);
  return card;
}
function start(config,history=[]){
  const g={config,history:[...history],turn:0,round:0,stats:config.names.map(()=>[0,0,0]),
    lastTopic:null,seen:[],lastBonus:-1,phoneUsed:false,phoneLast:false};
  question(g);
  return g;
}
function question(g,reroll=false){
  g.phase='question';
  g.heat=intensity(g.config,g.round);
  const card=choose(g,questionPool(g.config,g.heat));
  g.key=card.key;g.lastTopic=card.topic;
  g.more=false;g.rerolled=reroll;g.swapped=false;
  delete g.task;
}
// Don't reintroduce a disabled topic via a dare. Date cards always concern the two people here.
function poolFor(g,phone=false){
  const c=g.config;
  const root=phone?'phone':c.mode;
  const pool=phone ? phoneDares : dares[c.mode];
  return pool[g.heat].map((item,i)=>({...item,key:['dare',root,g.heat,i].join('.'),phone}))
    .filter(x=>!x.requires||x.requires.every(tag=>c.topics.includes(tag)));
}
function challenge(g,swap=false){
  const phone=g.config.phone&&!swap&&!g.phoneLast&&(!g.phoneUsed||Math.random()<.30);
  const extra=phone?poolFor(g,true):[];
  const items=extra.length?extra:poolFor(g);
  g.task=choose(g,items.filter(x=>x.key!==g.task?.key));
  g.phoneLast=g.task.phone;
  if(g.phoneLast)g.phoneUsed=true;
  g.phase='dare';g.swapped=swap;
}
function next(g,outcome){
  g.stats[g.turn][outcome]++;
  if(++g.turn===g.config.names.length){
    g.turn=0;
    g.round++;
    if(g.round===g.config.rounds){g.phase='finish';return}
  }
  question(g);
}
// Side activities never change the active card, turn, score, or drinking rule.
// Only a used-slot marker and content history can be persisted. No ballots in g.
function bonusAvailable(g){
  if(g.phase!=='question')return false;
  return g.config.mode==='date' ? g.lastBonus!==g.heat :
    g.config.names.length>=3&&g.lastBonus!==g.round;
}
function beginBonus(g){
  if(!bonusAvailable(g))return null;
  const level=g.heat,date=g.config.mode==='date';
  const base={date,step:'pass',seat:0,order:g.config.names.map((_,i)=>(i+g.turn)%g.config.names.length)};
  if(!date){
    const topic=current(g).deck;
    const pool=topic.polls[level].map((text,i)=>({text,key:['vote',topic.id,level,i].join('.')}));
    return {...base,question:choose(g,pool).text,yes:0,total:0};
  }
  const options=[];
  function take(list,kind){
    const pool=list.map((text,i)=>({text,kind,key:['wish',kind,level,i].join('.')}));
    options.push(choose(g,pool.filter(x=>!options.some(y=>x.key===y.key))));
  }
  const wardrobe=g.config.wardrobe&&level===2;
  const touches=g.config.touch?(level===0?1:2):0;
  for(let i=0;i<4-touches-Number(wardrobe);i++)take(wishes[level],'talk');
  for(let i=0;i<touches;i++)take(touchWishes[level],'touch');
  if(wardrobe)options.push({text:wardrobeWish,kind:'wardrobe'});
  return {...base,options,selected:[],first:[]};
}
function submitPrivate(g,b,value){
  if(b.step!=='choose')return;
  if(b.date){
    if(b.seat===0)b.first=[...b.selected];
    else{
      const both=b.selected.filter(i=>b.first.includes(i));
      b.match=both.length?b.options[pick(both)]:null;
      b.first=[];
    }
    b.selected=[];
  }else if(value!=='pass'){
    b.total++;
    if(value==='yes')b.yes++;
  }
  b.seat++;
  if(b.seat<b.order.length)b.step='pass';
  else{
    b.step='result';
    g.lastBonus=b.date?g.heat:g.round;
  }
}
