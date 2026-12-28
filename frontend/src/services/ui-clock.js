// Display-only clock: countdown labels and animations. Never attach a data read here.
const listeners=new Set();let frame=null;
function tick(){
  frame=null;const now=Date.now();
  for(const entry of listeners)if(now-entry.last>=entry.period){entry.last=now;entry.callback();}
  if(listeners.size)frame=requestAnimationFrame(tick);
}
// Chia sẻ nhịp cập nhật thời gian để các nút phản hồi đề xuất đổi trạng thái khi đến hạn.
export function subscribeUiClock(callback,period=1000){
  const entry={callback,period,last:Date.now()};listeners.add(entry);
  if(frame===null)frame=requestAnimationFrame(tick);
  return()=>{listeners.delete(entry);if(!listeners.size&&frame!==null){cancelAnimationFrame(frame);frame=null;}};
}
export function stopUiClock(unsubscribe){unsubscribe?.();}
