// Decode the local foley bank once. No network request or autoplay, including on file://.
const fx = (() => {
  let context, buffer, last = '', previous = -Infinity;
  const playing=new Set();
  function stop(){
    for(const source of playing)source.stop();
    playing.clear();
    previous=-Infinity;
  }
  function unlock() {
    if (!sound) return;
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        context = new Audio({latencyHint:'interactive'});
        const raw = atob(FOLEY.pcm);
        buffer = context.createBuffer(1, raw.length / 2, FOLEY.rate);
        const pcm = buffer.getChannelData(0);
        for (let i=0; i<pcm.length; i++) {
          const n=raw.charCodeAt(2*i) + 256*raw.charCodeAt(2*i+1);
          pcm[i]=(n>32767 ? n-65536 : n)/32768;
        }
      }
      if (context.state !== 'running') context.resume().catch(()=>{});
      return context;
    } catch { buffer = null; }
  }
  function play(type) {
    if (!type || !sound || !effects) return;
    unlock();
    if (!buffer) return;
    const now=context.currentTime;
    if (now-previous<.052) return;
    const variants=type==='tap'?['tap0','tap1','tap2','tap3','tap4']:
      type==='card'?['slide','flip','snap']:[type];
    const id=variants.length>1 ? pick(variants.filter(v=>v!==last)) : variants[0];
    const [start,len]=FOLEY.clips[id];
    const source=context.createBufferSource();
    source.buffer=buffer;
    // The full sample is always played at its recorded length, without synthetic pitch ramps.
    source.connect(context.destination);
    playing.add(source);
    source.onended=()=>playing.delete(source);
    source.start(now,start/FOLEY.rate,len/FOLEY.rate);
    previous=now;
    last=id;
  }
  return {unlock,play,stop};
})();
