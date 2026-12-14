// Display-only clock. It does not refresh resources or make network requests.
type Entry={callback:()=>void;period:number;last:number};
const listeners=new Set<Entry>();let frame:number|null=null;
function tick(){
  frame=null;const now=Date.now();
  for(const entry of listeners)if(now-entry.last>=entry.period){entry.last=now;entry.callback();}
  if(listeners.size)frame=requestAnimationFrame(tick);
}
export function subscribeUiClock(callback:()=>void,period=1000){
  const entry={callback,period,last:Date.now()};listeners.add(entry);
  if(frame===null)frame=requestAnimationFrame(tick);
  return()=>{listeners.delete(entry);if(!listeners.size&&frame!==null){cancelAnimationFrame(frame);frame=null;}};
}
export function stopUiClock(unsubscribe:(()=>void)|undefined){unsubscribe?.();}
