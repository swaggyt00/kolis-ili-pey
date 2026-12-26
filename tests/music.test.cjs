const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// A controllable decoder lets us complete requests out of order without a browser.
const sources = [], volumes = [], requests = [];
let delayed,fail=false;
const context = {
  currentTime:0,
  decodeAudioData(url) {
    if(url.endsWith('party.mp3') && delayed) return delayed;
    return {duration:120,url};
  },
  createBufferSource() {
    return {
      connect(){},disconnect(){},
      start(time,offset) {this.offset=offset; sources.push(this)},
      stop(time) {this.stopped=time; this.onended()}
    };
  },
  createGain() {
    return {
      context,connect(){},disconnect(){},
      gain:{setValueAtTime(){},setTargetAtTime(v){volumes.push(v)}}
    };
  }
};
const createMusic = vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','music.js'),'utf8')+';createMusic',{
  fx:{unlock:()=>context}, AbortController,location:{protocol:'https:'},
  fetch:async(url,{signal})=>{
    requests.push({url,signal});
    assert.ok(fs.statSync(path.join(__dirname,'..',url)).size>500000);
    return {ok:!fail,arrayBuffer:async()=>url};
  }
});
(async()=>{
  const player=createMusic(()=>{});
  assert.equal(player.status,'off');
  assert.equal(requests.length,0);
  await player.set('date',32);
  assert.equal(player.status,'playing');
  assert.equal(sources[0].loop,true);
  assert.equal(sources[0].loopEnd,120);
  assert.equal(sources[0].buffer.url,'assets/date.mp3');
  const initial=volumes.at(-1);
  assert.ok(initial>0&&initial<.4);
  await player.set('date',70);
  assert.ok(volumes.at(-1)>initial);
  assert.equal(sources.length,1);
  context.currentTime=125.25;
  await player.set(null,70);
  assert.equal(player.status,'off');
  assert.ok(sources[0].stopped>125);
  await player.set('date',50);
  assert.equal(sources[1].offset,5.25);
  assert.equal(requests.length,1);
  let resolveParty;
  delayed=new Promise(resolve=>{resolveParty=resolve});
  const old=player.set('party',50);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(player.status,'loading');
  await player.set('date',50);
  assert.ok(requests[1].signal.aborted);
  resolveParty({duration:120});
  await old;
  assert.equal(sources.length,3);
  assert.equal(sources[2].buffer.url,'assets/date.mp3');
  fail=true;
  await player.set('party',35);
  assert.equal(player.status,'error');
  fail=false;
  await player.set('party',35);
  assert.equal(player.status,'playing');
  await player.set(null,0,true);
  assert.ok(sources.every(node=>node.stopped));
  assert.equal(player.status,'off');
  console.log('OK: music loops, volume, pause, resume, stale decode, error recovery, mute.');
})().catch(err=>{console.error(err);process.exitCode=1});
