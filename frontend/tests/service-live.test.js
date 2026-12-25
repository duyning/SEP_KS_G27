/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của dịch vụ qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «useRef», «useEffect», «subscribeRealtime», «setInterval».
 * service-live.test.js · F00906 · docs/modules/M04.md.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('service background updates pause when hidden, coalesce reads and abort on unmount', async () => {
  let cleanup, tick, resolve, signal, calls = 0, applied = 0;
  const window = new EventTarget(), document = new EventTarget(); document.visibilityState = 'visible';
  const source = readFileSync(new URL('../src/hooks/useServiceLive.js', import.meta.url), 'utf8').replace(/^import .*;\r?\n/gm, '').replace('export default function', 'function');
  let unsubscribed=false;
  const context = vm.createContext({ window, document, AbortController, queueMicrotask, SERVICE_UPDATED: 'changed', /* Cung cấp hook cho «useRef» trong phạm vi dịch vụ. */ useRef: () => ({}), /* Điểm gọi chính gồm «effect». Nhận «effect» từ bên gọi. */ useEffect: effect => { cleanup = effect(); }, /* Xử lý «subscribeRealtime» trong phạm vi cập nhật thời gian thực. Nhận «_options», «callback» từ bên gọi. */ subscribeRealtime:(_options,callback)=>{tick=callback;return()=>{unsubscribed=true;};},/* Điểm gọi chính gồm «assert.fail». */ setInterval:()=>assert.fail('Data polling must not be scheduled') });
  vm.runInContext(source + '\nthis.hook = useServiceLive;', context);
  context.hook(s => { calls++; signal = s; return new Promise(r => { resolve = r; }); }, () => { applied++; });
  document.visibilityState = 'hidden'; await tick(); assert.equal(calls, 0);
  document.visibilityState = 'visible'; const pending = tick(); await tick(); assert.equal(calls, 1);
  resolve({}); await pending; assert.equal(applied, 1);
  assert.equal(calls,2,'Events received during a read coalesce into one follow-up read');cleanup();assert.equal(signal.aborted,true);assert.equal(unsubscribed,true);
  resolve({});await new Promise(resolve=>setImmediate(resolve));assert.equal(applied,1);
  window.dispatchEvent(new Event('focus')); assert.equal(calls, 2);
});
