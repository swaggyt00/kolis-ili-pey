const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const lib = vm.runInNewContext(['deck.js', 'game.js'].map(source).join('\n') + `
;({defaults, start, capacity, challenge, question, next, decks, dares, phoneDares, wishes, touchWishes,
wardrobeWish, bonusAvailable, beginBonus, submitPrivate, current, topicsFor, poolFor})`);
const {decks, dares, phoneDares, start, next, question, challenge, current, defaults, capacity,
  beginBonus, bonusAvailable, submitPrivate, topicsFor, poolFor} = lib;
const all = Object.values(decks).flat();
const pairs = all.flatMap(d => d.levels.flat());
const polls = all.flatMap(d => d.polls.flat());
const tasks = [...dares.date.flat(), ...dares.party.flat(), ...phoneDares.flat()];
const wishes = [...lib.wishes.flat(), ...lib.touchWishes.flat(), lib.wardrobeWish];
const unique = (list, total) => {
  assert.equal(list.length, total);
  assert.equal(new Set(list).size, total);
};
unique(decks.date.map(d=>d.id), 8);
unique(decks.party.map(d=>d.id), 10);
for (const d of all) {
  assert.equal(d.levels.length, 3);
  assert.ok(d.levels.every(level=>level.length===6));
  if (decks.party.includes(d)) {
    assert.equal(d.polls.length, 3);
    assert.ok(d.polls.every(list=>list.length===2));
  }
}
unique(pairs.map(p=>p[0]), 342);
unique(pairs.map(p=>p[1]), 342);
unique(polls, 60);
unique(tasks.map(t=>t.text), 120);
unique(wishes, 36);
for (const p of pairs) assert.equal(p.length, 2);
for (const line of [...pairs.flat(), ...polls, ...tasks.map(t=>t.text), ...wishes]) {
  assert.ok(line.trim()===line && line.length>=10, line);
  assert.doesNotMatch(line, /[<>|]|невидимы. микрофон|от лица дивана|история по кругу|после полуночи ты внезапно|ровно три слова|сначала написал.*ясно|придумайте название/i);
}
for (const task of tasks) if ('time' in task) assert.ok(Number.isInteger(task.time)&&task.time>0&&task.time<=60);
for (const mode of ['date','party']) {
  assert.equal(dares[mode].length,3);
  for (const t of dares[mode].flat()) for (const id of t.requires||[]) {
    assert.ok(decks[mode].some(d=>d.id===id), t.text);
  }
  for(const d of decks[mode]) for(let level=0;level<3;level++){
    const g=start({...defaults(mode), topics:[d.id]});
    g.heat=level;
    assert.ok(poolFor(g).length>=5);
    for(const t of poolFor(g)) assert.ok(!t.requires||t.requires.every(x=>x===d.id));
  }
}
function vote(g,b,selection){
  assert.equal(b.step,'pass');
  if(b.date) b.selected=selection;
  b.step='choose';
  submitPrivate(g,b,selection);
}
function exerciseBonus(g, option){
  const c=g.config;
  const before = JSON.stringify([g.turn,g.key,g.phase,g.stats,g.round,g.more]);
  const b=beginBonus(g);
  assert.equal(b.order[0],g.turn);
  const stored=JSON.stringify(g);
  if(b.date){
    unique(b.options.map(o=>o.text),4);
    assert.equal(b.options.some(o=>o.kind==='touch'),c.touch);
    assert.equal(b.options.some(o=>o.kind==='wardrobe'),c.wardrobe&&g.heat===2);
    vote(g,b,[0,1]);
    assert.equal(b.selected.length,0);
    assert.equal(JSON.stringify(g),stored);
    vote(g,b,option%2?[1,2]:[]);
    assert.equal(b.match,option%2?b.options[1]:null);
    assert.equal(b.first.length+b.selected.length,0);
  }else{
    assert.ok(current(g).deck.polls[g.heat].includes(b.question));
    for(let i=0;i<c.names.length;i++){
      assert.equal(JSON.stringify(g),stored);
      vote(g,b,['yes','no','pass'][i%3]);
    }
    assert.equal(b.total,c.names.length-Math.floor(c.names.length/3));
    assert.equal(b.yes,Math.ceil(c.names.length/3));
  }
  assert.equal(b.step,'result');
  assert.equal(JSON.stringify([g.turn,g.key,g.phase,g.stats,g.round,g.more]),before);
  assert.equal(beginBonus(g),null);
  assert.doesNotMatch(JSON.stringify(g),/"(selected|first|yes|total|match|seat|order|options)"/);
}
let games=0, turns=0;
for(const mode of ['date','party']) for(let n=2;n<=(mode==='date'?2:12);n++)
for(const heat of [1,2,3]) for(const rounds of [3,6,9]) for(let opt=0;opt<8;opt++){
  const c={...defaults(mode),heat,rounds,names:Array(n).fill('X'),
    phone:!!(opt&1),touch:!!(opt&2),wardrobe:!!(opt&4),sip:!!(opt&2)};
  if(opt===0)c.topics=[mode==='party'?'room':'spark'];
  else if(opt===1)c.topics=decks[mode].map(d=>d.id);
  if(mode==='party')assert.equal(topicsFor(c).find(x=>x.id==='room').label,n===2?'О нас двоих':'За столом');
  const g=start(c);
  const used=new Set();
  const bonusSlots=new Set();
  for(let turn=0;turn<n*rounds;turn++){
    const level=Math.floor(Math.floor(turn/n)*heat/rounds);
    assert.equal(g.phase,'question');
    assert.equal(g.turn,turn%n);
    assert.equal(g.heat,level);
    assert.equal(g.round,Math.floor(turn/n));
    assert.ok(c.topics.includes(current(g).topic));
    assert.equal(g.more,false);
    assert.ok(!g.task);
    if(capacity(c)<=c.topics.length && opt<4)assert.ok(!used.has(g.key));
    used.add(g.key);
    const slot=mode==='date'?g.heat:g.round;
    assert.equal(bonusAvailable(g),(mode==='date'||n>=3)&&!bonusSlots.has(slot));
    if(bonusAvailable(g)){
      exerciseBonus(g,opt);
      bonusSlots.add(slot);
    }
    if(opt>=4&&turn%4===0){
      const key=g.key;
      question(g,true);
      assert.notEqual(key,g.key);
      assert.equal(g.rerolled,true);
    }
    const outcome=turn%3;
    if(outcome===1){
      challenge(g);
      assert.ok(!g.task.phone||c.phone);
      assert.ok(!bonusAvailable(g));
      assert.equal(g.phase,'dare');
      const task=g.task;
      challenge(g,true);
      assert.notEqual(task.key,g.task.key);
      assert.ok(!g.task.phone&&g.swapped);
      for(const x of [task,g.task])assert.ok(x.requires?.every(t=>c.topics.includes(t))??true);
    }
    next(g,outcome);
    turns++;
  }
  assert.equal(g.phase,'finish');
  assert.equal(g.heat,c.heat-1);
  assert.equal(bonusSlots.size,mode==='date'?heat:n>=3?rounds:0);
  for(const player of g.stats)assert.equal(player.reduce((a,b)=>a+b),rounds);
  assert.equal(new Set(g.history).size,g.history.length);
  games++;
}
// Finished games should not repeat a card while another one is still fresh.
for(const mode of ['date','party']){
  const c={...defaults(mode),heat:1,topics:[mode==='date'?'spark':'room']};
  let history=[];
  for(let i=0;i<6;i++)history=start(c,history).history;
  unique(history,6);
  assert.equal(start(c,history).key,history[0]);
}
// PCM offsets must address distinct, audible samples, each with a clean tail.
const bank=vm.runInNewContext(source('assets/foley.js')+';FOLEY');
const pcm=Buffer.from(bank.pcm,'base64');
const clips=Object.values(bank.clips);
assert.equal(bank.rate,24000);
assert.equal(clips.length,12);
let end=0;
for(const [offset,len] of clips){
  assert.ok(offset>=end && len>1000);
  end=offset+len;
  assert.ok(end*2<=pcm.length);
  let peak=0;
  for(let i=offset;i<end;i++)peak=Math.max(peak,Math.abs(pcm.readInt16LE(i*2)));
  assert.ok(peak>1000&&peak<16500);
  assert.equal(pcm.readInt16LE(2*end-2),0);
}
console.log(`OK: ${games} games, ${turns} turns, ${pairs.length} question pairs, ${tasks.length} dares, ${polls.length} polls, ${wishes.length} wishes, ${clips.length} sounds.`);
