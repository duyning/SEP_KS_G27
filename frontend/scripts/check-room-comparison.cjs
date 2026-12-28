/*
 * Module Nhà trọ, phòng và tìm kiếm · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-room-comparison.cjs» cho nhà trọ, phòng và tìm kiếm.
 * Điểm đọc đầu tiên gồm «summary», «favorite», «ok», «pick».
 * check-room-comparison.cjs · F00102 · docs/modules/M05.md.
 */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.FRONTEND_URL||'http://127.0.0.1:5175';
const output=path.resolve(__dirname,'../../.local/comparison-ui');fs.mkdirSync(output,{recursive:true});
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «i===0», «i%2».
 * Nhận «i» từ bên gọi.
 * Điểm gọi trong mã gồm «favorite».
 * H00274 được tham chiếu từ favorite.
 */
const summary=i=>({propertyId:12,roomTypeId:30+i,propertyName:`Nhà trọ ${i+1} · Tân Xã`,roomTypeName:`Studio ${30+i}`,address:'Tân Xã, Hòa Lạc',price:1400000+i*300000,areaSqm:18+i*4,verificationStatus:'APPROVED',availableRooms:i===0?0:2,imageUrl:null,amenities:i%2?['airConditioner','balcony']:['waterHeater']});
/*
 * Điểm gọi chính gồm «summary».
 * Nhận «i» từ bên gọi.
 */
const favorite=i=>({favoriteId:100+i,roomTypeId:30+i,createdAt:'2026-11-05T10:00:00',available:true,accommodation:summary(i)});
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{
 const context=await b.newContext({viewport:{width:1440,height:1000}});await context.addInitScript(()=>sessionStorage.setItem('hlrcs_access_token','comparison-member'));
 const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));let hidden=false,fail=false,reads=0;const methods=[];
 await p.route(`${base}/api/**`,async r=>{const req=r.request(),url=new URL(req.url()),endpoint=url.pathname;methods.push(req.method());/* Điểm gọi chính gồm «r.fulfill». Nhận «data» từ bên gọi. */ const ok=data=>r.fulfill({json:{success:true,data}});
  if(endpoint==='/api/auth/me')return ok({userId:41,fullName:'Thành viên so sánh',email:'compare@example.test',role:'USER',status:'ACTIVE',capabilities:[]});
  if(endpoint==='/api/favorites/state')return ok({items:Array.from({length:7},(_,i)=>({roomTypeId:30+i,favoriteId:100+i})).filter(item=>(url.searchParams.get('roomTypeIds')||'').split(',').includes(String(item.roomTypeId))),total:7});
  if(endpoint==='/api/favorites'){const page=Number(url.searchParams.get('page'));return ok({items:Array.from({length:7},(_,i)=>favorite(i)).slice(page*6,page*6+6),page,size:6,totalElements:7,totalPages:2});}
  if(/^\/api\/favorites\/\d+$/.test(endpoint)){reads++;const id=Number(endpoint.split('/').pop()),i=id-100;if(i<0||i>6)return r.fulfill({status:404,json:{success:false,message:'Không tìm thấy mục yêu thích.'}});if(fail&&id===104)return r.fulfill({status:500,json:{success:false,message:'Máy chủ tạm thời bận.'}});return ok(hidden&&id===103?{...favorite(i),available:false,accommodation:null}:favorite(i));}
  if(endpoint.endsWith('/details')){const i=Number(endpoint.match(/room-types\/(\d+)/)[1])-30;return ok({summary:summary(i),gallery:[],amenities:summary(i).amenities,propertyAmenities:['parking','wifi'],selectedRules:[],rules:null,deposit:i===0?0:i===1?null:2000000,capacity:2,electricityPrice:3500,waterPrice:30000,internetPrice:null,servicePrice:100000,similar:[],publicContact:null,reviews:{totalReviews:0,averageRating:null,ratingCounts:[0,0,0,0,0],latest:[]}});}
  return r.fulfill({status:404,json:{success:false}});
 });
 await p.goto(`${base}/favorites`,{waitUntil:'domcontentloaded'});await p.locator('.comparison-select input').first().waitFor();
 /*
  * Điểm gọi chính gồm «click», «nth», «p.locator», «p.waitForFunction», «document.querySelectorAll».
  * Nhận «index», «count» từ bên gọi.
  */
 const pick=async(index,count)=>{await p.locator('.comparison-select input').nth(index).click();await p.waitForFunction(count=>document.querySelectorAll('.comparison-select input:checked').length===count,count);};
 await pick(0,1);assert.equal(await p.getByRole('button',{name:'So sánh ngay',exact:true}).isDisabled(),true);
 await pick(1,2);await pick(2,3);
 await p.getByRole('button',{name:'Sau →',exact:true}).click();await p.locator('[data-id="36"]').waitFor();await pick(0,1);await p.getByRole('status').filter({hasText:'Đã chọn 4/4 phòng'}).waitFor();
 await p.getByRole('button',{name:'← Trước',exact:true}).click();await p.locator('[data-id="30"]').waitFor();assert.equal(await p.locator('.comparison-select input:checked').count(),3);assert.equal(await p.locator('.comparison-select input').nth(3).isDisabled(),true);
 await p.setViewportSize({width:375,height:900});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.locator('.comparison-bar').screenshot({path:path.join(output,'selection-mobile.png')});await p.setViewportSize({width:1440,height:1000});
 await p.getByRole('link',{name:'So sánh ngay',exact:true}).click();await p.locator('.comparison-table').waitFor();assert.equal(await p.locator('.comparison-table thead th').count(),5);assert.equal(await p.getByRole('columnheader').filter({hasText:'Studio'}).count(),4);
 const rowCount=await p.locator('tbody tr').count();await p.getByRole('checkbox',{name:'Chỉ hiện điểm khác biệt'}).click();await p.waitForFunction(()=>document.querySelector('.comparison-toolbar input')?.checked);assert.ok(await p.locator('tbody tr').count()<rowCount);await p.reload({waitUntil:'domcontentloaded'});await p.locator('.comparison-table').waitFor();assert.equal(await p.getByRole('checkbox',{name:'Chỉ hiện điểm khác biệt'}).isChecked(),true);await p.getByRole('checkbox',{name:'Chỉ hiện điểm khác biệt'}).click();await p.waitForFunction(()=>!document.querySelector('.comparison-toolbar input')?.checked);
 assert.ok((await p.getByRole('row').filter({has:p.getByRole('rowheader',{name:'Tiền đặt cọc',exact:true})}).innerText()).includes('Chưa cập nhật'));
 for(const width of [375,720,768,1024,1440]){await p.setViewportSize({width,height:1000});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Page overflow ${width}`);if(width===375){const region=p.getByRole('region',{name:'Bảng so sánh phòng, cuộn ngang để xem các phòng'});assert.ok(await region.evaluate(n=>n.scrollWidth>n.clientWidth));await region.evaluate(n=>n.scrollLeft=n.scrollWidth);assert.ok(await region.evaluate(n=>n.scrollLeft>0));assert.ok(await p.evaluate(()=>{const wrap=document.querySelector('.comparison-table-wrap').getBoundingClientRect(),last=document.querySelector('.comparison-table thead th:last-child').getBoundingClientRect(),first=document.querySelector('.comparison-table thead th').getBoundingClientRect();return last.left>=first.right-1&&last.right<=wrap.right+1;}),'Last mobile column fits beside sticky criteria');await region.focus();await p.keyboard.press('Home');}await p.evaluate(()=>window.scrollTo(0,0));if(width===375||width===1440)await p.screenshot({path:path.join(output,`compare-${width}.png`),fullPage:true});}
 await p.getByRole('button',{name:'Bỏ phòng 4 khỏi bảng so sánh'}).click();await p.waitForFunction(()=>document.querySelectorAll('.comparison-table thead th').length===4);await p.getByRole('link',{name:'Chọn / thay phòng'}).click();await p.locator('.comparison-select input').first().waitFor();assert.equal(await p.locator('.comparison-select input:checked').count(),3);
 const before=reads;await p.goto(`${base}/favorites/compare?ids=100,101,102,103,104`,{waitUntil:'domcontentloaded'});await p.getByRole('heading',{name:'Chọn tối đa 4 loại phòng hợp lệ để so sánh.'}).waitFor();assert.equal(reads,before);
 hidden=true;await p.goto(`${base}/favorites/compare?ids=103,999`,{waitUntil:'domcontentloaded'});await p.locator('.comparison-table').waitFor();assert.equal(await p.getByRole('heading',{name:'Không còn khả dụng',exact:true}).count(),2);assert.equal(await p.getByText('Studio 33',{exact:true}).count(),0);
 fail=true;await p.goto(`${base}/favorites/compare?ids=100,104`,{waitUntil:'domcontentloaded'});await p.getByRole('heading',{name:'Chưa thể tải phòng'}).waitFor();fail=false;await p.getByRole('button',{name:'Thử lại',exact:true}).click();await p.waitForFunction(()=>document.querySelectorAll('.comparison-column-actions').length===2);
 assert.ok(methods.every(method=>method==='GET'),'Comparison must not mutate saved records');assert.deepEqual(errors,[]);await context.close();
 const guest=await b.newPage();await guest.goto(`${base}/favorites/compare?ids=100,101`,{waitUntil:'domcontentloaded'});await guest.waitForURL('**/login');await guest.close();
 console.log(JSON.stringify({passed:true,max4:true,min2:true,crossPageSelection:true,reloadAndDifferences:true,removeAndReplace:true,missingFees:true,oversizedURLBlocked:true,unavailableRedacted:true,retry:true,guestLogin:true,readOnly:true,widths:5,mobileHorizontalScroll:true,pageErrors:errors}));
}finally{await b.close();}})().catch(error=>{console.error(error);process.exitCode=1});
