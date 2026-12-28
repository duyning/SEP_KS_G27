/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng · bình luận qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «community-comment-reports.js».
 * Điểm đọc đầu tiên gồm «getItem».
 * community-comment-reports.test.js · F00829 · docs/modules/M08.md.
 */
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {commentReportsApi,openPostCommentReview,commentReportReviewUrl} from '../src/services/community-comment-reports.js';
const original={fetch:globalThis.fetch,sessionStorage:globalThis.sessionStorage,localStorage:globalThis.localStorage};
globalThis.sessionStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi cộng đồng · bình luận. */ getItem:()=> 'member-token'};globalThis.localStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi cộng đồng · bình luận. */ getItem:()=>null};
after(()=>Object.assign(globalThis,original));
test('switching reported comments keeps navigation state but clears the previous comment reason and focus',()=>{
  const params=new URLSearchParams('post=166&id=5&status=OPEN&reportedPage=2&reason=SPAM&comment=8&root=4&commentPage=1');
  const url=new URL(commentReportReviewUrl(params,166,9),'http://localhost');
  assert.equal(url.pathname,'/admin/community/comment-reports');
  assert.equal(url.searchParams.get('post'),'166');assert.equal(url.searchParams.get('id'),'9');
  assert.equal(url.searchParams.get('review'),'1');assert.equal(url.searchParams.get('reportedPage'),'2');assert.equal(url.searchParams.get('status'),'OPEN');
  for(const key of ['reason','comment','root','commentPage'])assert.equal(url.searchParams.has(key),false);
  assert.equal(params.get('id'),'5');
});
test('reported comment navigation loads every status for the specific post with pagination',async()=>{
  let received;globalThis.fetch=async(url,options)=>{received={url,options};return new Response(JSON.stringify({success:true,data:{content:[{commentId:44,reportCount:3,openCount:2}],totalPages:2}}),{headers:{'Content-Type':'application/json'}});};
  const page=await commentReportsApi.queue('ALL',1,undefined,166);
  assert.equal(received.url,'/api/admin/community/comment-reports?status=ALL&page=1&postId=166');
  assert.equal(page.content[0].reportCount,3);assert.equal(page.content[0].openCount,2);
});
test('AI comment report status uses its own authenticated read endpoint and never triggers analysis',async()=>{
  let received;globalThis.fetch=async(url,options)=>{received={url,options};return new Response(JSON.stringify({success:true,data:{enabled:false,items:[]}}),{headers:{'Content-Type':'application/json'}});};
  const controller=new AbortController();const data=await commentReportsApi.ai(12,controller.signal);
  assert.equal(data.enabled,false);assert.equal(received.url,'/api/admin/community/comment-reports/12/ai');
  assert.equal(received.options.headers.Authorization,'Bearer member-token');assert.equal(received.options.signal,controller.signal);
  assert.notEqual(received.options.method,'POST');
});
test('comment report targets the comment ID and sends only reason and details',async()=>{
  let received;globalThis.fetch=async(url,options)=>{received={url,options};return new Response(JSON.stringify({success:true,data:{id:9}}),{headers:{'Content-Type':'application/json'}});};
  assert.deepEqual(await commentReportsApi.submit(4,8,'FRAUD','Yêu cầu đặt cọc'),{id:9});
  assert.equal(received.url,'/api/community/posts/4/comments/8/reports');
  assert.equal(received.options.headers.Authorization,'Bearer member-token');
  assert.deepEqual(JSON.parse(received.options.body),{reason:'FRAUD',details:'Yêu cầu đặt cọc'});
});
test('comment decisions carry the reviewed version to prevent stale moderation',async()=>{
  let received;globalThis.fetch=async(url,options)=>{received={url,options};return new Response(JSON.stringify({success:true,data:{comment:{hidden:true}}}),{headers:{'Content-Type':'application/json'}});};
  await commentReportsApi.resolve(9,'HIDE_COMMENT','Lý do xử lý đủ dài','reviewed-version');
  assert.equal(received.url,'/api/admin/community/comment-reports/9/decision');
  assert.deepEqual(JSON.parse(received.options.body),{action:'HIDE_COMMENT',reason:'Lý do xử lý đủ dài',version:'reviewed-version'});
});
test('closed or stale report conflicts remain errors rather than showing success',async()=>{
  globalThis.fetch=async()=>new Response(JSON.stringify({success:false,message:'Bình luận đã thay đổi.'}),{status:409,headers:{'Content-Type':'application/json'}});
  await assert.rejects(commentReportsApi.resolve(9,'DISMISS','Lý do xử lý đủ dài','old'),error=>error.status===409);
});
test('post queue and comment list use separate server-side grouping and filtering',async()=>{
  const urls=[];
  globalThis.fetch=async(url)=>{urls.push(url);return new Response(JSON.stringify({success:true,data:{content:[],totalElements:0}}),{headers:{'Content-Type':'application/json'}});};
  await commentReportsApi.posts('OPEN',2);
  await commentReportsApi.queue('ALL',1,undefined,16);
  assert.equal(urls[0],'/api/admin/community/comment-reports/posts?status=OPEN&page=2');
  assert.equal(urls[1],'/api/admin/community/comment-reports?status=ALL&page=1&postId=16');
});
test('old post-only links load a review directly and retain the selected report',async()=>{
  const urls=[];
  globalThis.fetch=async(url)=>{urls.push(url);const data=url.includes('?')?{content:[{selectedId:9}]}:{comment:{id:42,postId:16},reports:[]};return new Response(JSON.stringify({success:true,data}),{headers:{'Content-Type':'application/json'}});};
  const result=await openPostCommentReview(16,'OPEN');
  assert.equal(result.selectedReportId,9);assert.equal(result.comment.id,42);
  assert.deepEqual(urls,['/api/admin/community/comment-reports?status=OPEN&page=0&postId=16','/api/admin/community/comment-reports/9']);
});
test('post-only links fall back to closed reports when no pending reports remain',async()=>{
  const urls=[];
  globalThis.fetch=async(url)=>{urls.push(url);const data=url.includes('status=OPEN')?{content:[]}:url.includes('status=ALL')?{content:[{selectedId:8}]}:{comment:{id:40},reports:[]};return new Response(JSON.stringify({success:true,data}),{headers:{'Content-Type':'application/json'}});};
  assert.equal((await openPostCommentReview(16,'OPEN')).selectedReportId,8);
  assert.equal(urls.length,3);assert.match(urls[1],/status=ALL/);
});
test('a post without any reports does not request a nonexistent detail',async()=>{
  let calls=0;globalThis.fetch=async()=>{calls++;return new Response(JSON.stringify({success:true,data:{content:[]}}),{headers:{'Content-Type':'application/json'}});};
  assert.equal(await openPostCommentReview(16,'ALL'),null);assert.equal(calls,1);
});
