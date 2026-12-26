const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const game = vm.runInNewContext(['deck.js','game.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n')+
  '\n;({defaults, start, capacity, challenge, question, next, decks, dares, events, moves, wardrobe})');
const questions = game.decks.flatMap(d=>d.levels.flat());
const tasks = [...game.dares.flat(), ...game.moves, ...game.wardrobe];
assert.equal(new Set(questions).size,216);
assert.equal(new Set(tasks).size,72);
assert.equal(game.events.length,12);
assert.ok(questions.concat(tasks).every(s=>s.trim().length>20));
const history = [];
let games=0, total=0;
for(let n=2;n<=12;n++) for(let max=1;max<=3;max++) for(let rounds of [3,6,9]) for(let opt=0;opt<8;opt++){
  const config={...game.defaults(),heat:max,rounds,names:Array(n).fill('X'),events:!!(opt&1),moves:!!(opt&2),wardrobe:!!(opt&4)};
  if(opt===0) config.topics=[0];
  const g=game.start(config,history);
  const seen=new Set(), events=new Set(), undressed=new Set();
  for(let turn=0;turn<n*rounds;turn++){
    if(g.phase==='event'){
      assert.ok(config.events && turn%n===0 && !events.has(g.event));
      events.add(g.event);game.question(g);
    }
    assert.equal(g.phase,'question');
    assert.equal(g.turn,turn%n);
    assert.equal(g.round,Math.floor(turn/n));
    assert.equal(g.heat,Math.floor(max*g.round/rounds));
    const [t,l,j]=g.key.split('.').map(Number);
    assert.ok(config.topics.includes(t)&&l===g.heat&&game.decks[t].levels[l][j]);
    if(config.topics.length>=game.capacity(config))assert.ok(!seen.has(g.key));
    seen.add(g.key);
    if(turn%3!==0){
      game.challenge(g);
      if(g.kind==='w'){
        assert.ok(config.wardrobe && g.round>=Math.floor(rounds/2) && !undressed.has(g.turn));
        undressed.add(g.turn);
      }
      if(g.kind==='m')assert.ok(config.moves);
      const old=g.task;game.challenge(g,true);
      assert.notEqual(g.task,old);
      assert.ok(g.swapped && g.kind==='d'+l);
    }
    game.next(g,turn%3);
    total++;
  }
  assert.equal(g.phase,'finish');
  assert.equal(events.size,config.events?rounds-1:0);
  assert.ok(g.stats.every(row=>row.reduce((x,y)=>x+y)===rounds));
  games++;
}
console.log('OK', games,'games,',total,'turns');
