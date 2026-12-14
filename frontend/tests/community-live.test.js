import test from 'node:test';
import assert from 'node:assert/strict';
import { readCommunityStream, startCommunityRealtime } from '../src/services/community-live.js';
import {realtime,subscribeRealtime} from '../src/services/realtime.js';

test('SSE decoder handles partial UTF-8 frames, CRLF and multiple events', async () => {
  const bytes = new TextEncoder().encode('event: community\r\ndata:{"type":"heartbeat"}\r\n\r\nevent: community\ndata:{"type":"posts","postId":7}\n\ndata:{"type":"notifications","label":"Cộng đồng"}\n\n');
  const stream = new ReadableStream({ start(controller) { for (let i = 0; i < bytes.length; i++) controller.enqueue(bytes.slice(i, i+1)); controller.close(); } });
  const events = [];
  await readCommunityStream(stream, event => events.push(event), new AbortController().signal);
  assert.deepEqual(events, [{ type: 'posts', postId: 7 }, { type: 'notifications', label: 'Cộng đồng' }]);
});

test('Malformed frames do not prevent a later valid resync event', async () => {
  const stream = new ReadableStream({ start(controller) { controller.enqueue(new TextEncoder().encode('data:broken\n\ndata:{"type":"resync"}\n\n')); controller.close(); } });
  const events = [];
  await readCommunityStream(stream, event => events.push(event), new AbortController().signal);
  assert.deepEqual(events, [{ type: 'resync' }]);
});

test('returning to a tab signals active subscribers without reopening the shared stream',async()=>{
 const names=['window','document','navigator','fetch','sessionStorage','localStorage'];
 const originals=new Map(names.map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
 const browser=new EventTarget(),doc=new EventTarget();doc.hidden=false;
 Object.defineProperty(globalThis,'window',{configurable:true,value:browser});
 Object.defineProperty(globalThis,'document',{configurable:true,value:doc});
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true}});
 globalThis.sessionStorage=globalThis.localStorage={getItem:()=>null};
 const signals=[],events=[],sources=[];
 const originalSource=realtime.EventSource;
 realtime.EventSource=class {constructor(url){this.url=url;this.readyState=1;sources.push(this);}addEventListener(){}close(){this.readyState=2;}};
 globalThis.fetch=async(_url,{signal})=>{signals.push(signal);return {ok:true,status:200,json:async()=>({success:true,data:{enabled:true}})};};
 let stop,unsubscribe;
 try{
  unsubscribe=subscribeRealtime({},event=>events.push(event));stop=startCommunityRealtime();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(sources.length,1);assert.equal(signals.length,1);
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.deepEqual(events.map(event=>event.type),['foreground']);assert.equal(signals.length,1);assert.equal(sources.length,1);
  stop();assert.equal(sources[0].readyState,2);assert.equal(signals[0].aborted,true);
 }finally{stop?.();unsubscribe?.();realtime.EventSource=originalSource;for(const [name,descriptor]of originals){if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name];}}
});
