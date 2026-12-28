/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của «lazy-page» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «lazy-page.js».
 * Điểm đọc đầu tiên gồm «default», «wait».
 * lazy-page.test.js · F00858 · docs/modules/M04.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {loadPageWithRetry,isPageLoadError} from '../src/routing/lazy-page.js';

test('temporary route fetch failure recovers without reloading or retrying successful modules',async()=>{
  let attempts=0;const waits=[],page={/* Xử lý «default» trong phạm vi «lazy-page.test.js». */ default:()=>null};
  const result=await loadPageWithRetry(async()=>{if(++attempts===1)throw new TypeError('Failed to fetch dynamically imported module: /home.js');return page;},{/* Điểm gọi chính gồm «waits.push». Nhận «ms» từ bên gọi. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ wait:async ms=>waits.push(ms)});
  assert.equal(result,page);assert.equal(attempts,2);assert.deepEqual(waits,[350]);
  attempts=0;await loadPageWithRetry(async()=>{attempts++;return page;},{/* Điểm gọi chính gồm «assert.fail». Trả về Promise khi thao tác bất đồng bộ kết thúc. */ wait:async()=>assert.fail('Successful import must not wait')});assert.equal(attempts,1);
});
test('persistent route fetch failure stops after three attempts and preserves original error',async()=>{
  let attempts=0;const error=new TypeError('error loading dynamically imported module'),waits=[];
  await assert.rejects(loadPageWithRetry(async()=>{attempts++;throw error;},{/* Điểm gọi chính gồm «waits.push». Nhận «ms» từ bên gọi. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ wait:async ms=>waits.push(ms)}),e=>e===error);
  assert.equal(attempts,3);assert.deepEqual(waits,[350,1000]);
});
test('syntax and runtime failures are not mistaken for network failures',async()=>{
  for(const error of [new SyntaxError('Unexpected token'),new TypeError('Cannot read properties of null'),new Error('Access denied')]){
    let attempts=0;assert.equal(isPageLoadError(error),false);
    await assert.rejects(loadPageWithRetry(async()=>{attempts++;throw error;},{/* Điểm gọi chính gồm «assert.fail». Trả về Promise khi thao tác bất đồng bộ kết thúc. */ wait:async()=>assert.fail('Do not retry application bugs')}),e=>e===error);
    assert.equal(attempts,1);
  }
  assert.equal(isPageLoadError(new TypeError('Importing a module script failed.')),true);
});
