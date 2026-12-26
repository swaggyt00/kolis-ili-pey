// The soundtrack shares the effects context, but has its own gain and transport.
// Decode just the selected track. A looping buffer keeps time even during a UI redraw.
function createMusic(onChange) {
  let track=null, status='off', level=0, pending, loaded, playing, local;
  const positions={date:0, party:0};

  function report(next) {
    status=next;
    onChange();
  }

  function adjustVolume() {
    if(local) local.volume=level;
    if(playing) {
      const {gain}=playing;
      gain.gain.setTargetAtTime(level,gain.context.currentTime,.035);
    }
  }

  function stop(immediate) {
    pending?.abort();
    pending=null;
    if(local) {
      positions[track]=local.currentTime;
      local.pause();
      local=null;
    }
    if(!playing) return;
    const {source,gain,start,period}=playing;
    const now=gain.context.currentTime;
    positions[track]=(now-start)%period;
    gain.gain.setTargetAtTime(0,now,immediate ? .003 : .042);
    source.stop(now+(immediate ? .015 : .24));
    playing=null;
  }

  function loop(ctx,buffer) {
    const source=ctx.createBufferSource();
    const gain=ctx.createGain();
    const now=ctx.currentTime;
    source.buffer=buffer;
    // Some decoders retain MP3 encoder delay instead of trimming the gapless tags.
    const period=Math.min(120,buffer.duration);
    const head=buffer.duration>120.02 ? 1105/44100 : 0;
    source.loop=true;
    source.loopStart=head;
    source.loopEnd=Math.min(buffer.duration,head+period);
    source.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0,now);
    gain.gain.setTargetAtTime(level,now,.18);
    source.onended=()=>{source.disconnect();gain.disconnect()};
    const offset=positions[track]%period;
    source.start(now,head+offset);
    playing={source,gain,start:now-offset,period};
  }

  async function set(next,volume,immediate=false) {
    level=(volume/100)**1.25;
    if(track===next && status!=='error') {
      adjustVolume();
      return;
    }
    stop(immediate);
    track=next;
    if(!track) {report('off');return}

    const operation=new AbortController();
    pending=operation;
    report('loading');
    const url='assets/'+next+'.mp3';
    try {
      const ctx=fx.unlock();
      if(location.protocol==='file:' || !ctx) {
        // Browsers restrict fetch() from a file opened directly on disk.
        local=new Audio(url);
        local.loop=true;
        local.volume=level;
        local.currentTime=positions[next];
        await local.play();
      } else {
        if(loaded?.track!==next) {
          loaded=null;
          const response=await fetch(url,{signal:operation.signal});
          if(!response.ok) throw Error('Music unavailable');
          const bytes=await response.arrayBuffer();
          if(operation.signal.aborted) return;
          const buffer=await ctx.decodeAudioData(bytes);
          if(operation.signal.aborted) return;
          loaded={track:next,buffer};
        }
        loop(ctx,loaded.buffer);
      }
      if(operation.signal.aborted) return;
      pending=null;
      report('playing');
    } catch {
      if(operation.signal.aborted) return;
      stop(true);
      report('error');
    }
  }

  return {set,get status(){return status}};
}
