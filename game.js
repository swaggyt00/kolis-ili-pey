const pick=a=>a[Math.floor(Math.random()*a.length)];
const defaults=()=>({names:['',''],topics:decks.map((_,i)=>i).slice(0,-1),heat:3,rounds:6,events:true,moves:false,wardrobe:false,sip:true});
const heatLabels=['Разогрев','Погорячее','Без фильтра'];
function intensity(config,round) {
  return Math.floor(round*config.heat/config.rounds);
}
function capacity(config) {
  const count=Array(config.heat).fill(0);
  for(let r=0;r<config.rounds;r++) count[intensity(config,r)]+=config.names.length;
  return Math.ceil(Math.max(...count)/6);
}
function draw(keys,history,previousTopic) {
  // Avoid recent cards across sessions. Once exhausted, recycle the oldest only.
  const available=keys.filter(k=>!history.includes(k));
  let key;
  if(available.length) {
    const fresh=available.filter(k=>k.split('.')[0]!==previousTopic);
    key=pick(fresh.length?fresh:available);
  } else key=history.find(k=>keys.includes(k));
  const ix=history.indexOf(key);
  if(ix>=0)history.splice(ix,1);
  history.push(key);
  return key;
}
function start(config,history) {
  const g={config,history,turn:0,round:0,stats:config.names.map(()=>[0,0,0]),lastTopic:'',wardUsed:[],moveUsed:false};
  question(g);
  return g;
}
function question(g){
  g.phase='question';
  g.heat=intensity(g.config,g.round);
  const keys=g.config.topics.flatMap(i=>decks[i].levels[g.heat].map((_,j)=>[i,g.heat,j].join('.')));
  g.key=draw(keys,g.history,g.lastTopic);
  g.lastTopic=g.key.split('.')[0];
  g.swapped=false;
}
function challenge(g,swap=false) {
  const {config:c,turn,round}=g;
  g.phase='dare';
  g.swapped=swap;
  let kind='d'+g.heat, pool=dares[g.heat];
  const late=round>=Math.floor(c.rounds/2);
  if(!swap&&c.wardrobe&&late&&!g.wardUsed.includes(turn)){
    kind='w';pool=wardrobe;g.wardUsed.push(turn);
  }else if(!swap&&c.moves&&(!g.moveUsed||Math.random()<.25)){
    kind='m';pool=moves;g.moveUsed=true;
  }
  g.kind=kind;
  const k=draw(pool.map((_,i)=>kind+'.'+i),g.history);
  g.task=pool[+k.split('.')[1]];
}
function next(g,outcome) {
  const c=g.config;
  g.stats[g.turn][outcome]++;
  if(++g.turn===c.names.length){
    g.turn=0;
    g.round++;
    if(g.round===c.rounds){g.phase='finish';return}
    if(c.events){
      g.phase='event';
      g.event=+draw(events.map((_,i)=>'e.'+i),g.history).slice(2);
      return;
    }
  }
  question(g);
}
