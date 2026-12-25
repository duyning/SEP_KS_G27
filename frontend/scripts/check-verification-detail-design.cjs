/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-verification-detail-design.cjs» cho khởi chạy, giao diện chung và kiểm thử.
 * Điểm đọc đầu tiên gồm «main».
 * check-verification-detail-design.cjs · F00132 · docs/modules/M04.md.
 */
const assert=require('node:assert/strict');const path=require('node:path');const fs=require('node:fs');const output=path.resolve(__dirname,'../../target/verification-layout');fs.mkdirSync(output,{recursive:true});const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jz2kAAAAASUVORK5CYII=','base64');
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «window===window.top», «url==='/api/auth/me'», «url==='/api/host-applications'».
 * Điểm gọi chính gồm «chromium.launch», «browser.newPage», «page.setDefaultTimeout», «page.on», «errors.push», «page.addInitScript».
 * Xử lý lỗi qua «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
async function main(){const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1536,height:1050},reducedMotion:'reduce'});page.setDefaultTimeout(12000);const errors=[];page.on('pageerror',error=>errors.push(error.message));await page.addInitScript(()=>{if(window===window.top)sessionStorage.setItem('hlrcs_access_token','browser-only');});
 const detail={canReview:true,assignmentVersion:0,summary:{registrationId:12,name:'Nhà trọ kiểm tra bố cục thẩm định',address:'Số 18, thôn 2, Tân Xã',ownerName:'Chủ trọ kiểm thử',ownerEmail:'owner@example.test',ownerPhone:'0912345678',ownerId:8,status:'PENDING',createdAt:'2026-10-25T08:00:00'},submission:{name:'Nhà trọ kiểm tra bố cục thẩm định',propertyType:'Chung cư mini',description:'Mô tả đầy đủ do chủ trọ gửi, dùng để đối chiếu giao diện và kiểm tra dữ liệu.',managerName:'Người đại diện quản lý',contactPhone:'0987654321',zaloPhone:'0987654321',commune:'Tân Xã',addressDetail:'Số 18, thôn 2',nearby:'Gần trường học',latitude:'21.0188',longitude:'105.5215',amenities:['wifi','parking','camera'],selectedRules:['quietHours'],rules:'Quy định riêng của nhà trọ.',termsAccepted:true},photos:[{documentId:1,type:'PHOTO_0',fileName:'cover.png'},{documentId:2,type:'PHOTO_1',fileName:'second.png'}],documents:[{documentId:3,type:'OWNERSHIP',fileName:'ownership.pdf',fileSize:2621440,uploadedAt:'2026-10-25T07:45:00',verificationStatus:'PENDING',contentType:'application/pdf'},{documentId:4,type:'ID_CARD',fileName:'id-card.png',fileSize:2048,uploadedAt:'2026-10-25T07:46:00',verificationStatus:'PENDING',contentType:'image/png'}],history:[],reasonNote:null};
 let reviews=0;let fileFailure=false;
 await page.route('https://tile.openstreetmap.org/**',route=>route.fulfill({contentType:'image/png',body:png}));
 await page.route('http://127.0.0.1:5173/api/**',async route=>{const req=route.request(),url=new URL(req.url()).pathname;let data;
  if(url==='/api/auth/me')data={userId:1,fullName:'Staff kiểm thử',role:'STAFF'};
  else if(url==='/api/host-applications')data={content:[],totalElements:0,totalPages:0,number:0,size:1,stats:{total:0,pending:0,needsChanges:0,approved:0,rejected:0}};
      else if(url==='/api/staff/dashboard')data={pendingVerifications:1,pendingReports:0,pendingSupport:0,pendingCommunity:0,activeProperties:0,processedTasks:0,queue:[],activities:[]};
  else if(url==='/api/staff/verifications')data=Array.from({length:7},(_,i)=>({...detail.summary,registrationId:i+12,name:i===0?detail.summary.name:`Nhà trọ kiểm thử ${i+1}`,documentCount:3,createdAt:`2026-10-${String(20+i).padStart(2,'0')}T08:00:00`,status:i<3?'PENDING':i<5?'NEEDS_SUPPLEMENT':'APPROVED'}));
  else if(url==='/api/staff/verifications/12')data=detail;
  else if(url==='/api/staff/verifications/12/review'){
   reviews++;const value=req.postDataJSON();detail.summary.status=value.decision==='APPROVE'?'APPROVED':value.decision==='REJECT'?'REJECTED':'NEEDS_SUPPLEMENT';detail.summary.reviewedAt='2026-10-25T10:00:00';detail.summary.reviewerName='Staff kiểm thử';detail.reasonNote=value.note;detail.history.push({logId:reviews,staffName:'Staff kiểm thử',action:value.decision==='APPROVE'?'APPROVED':value.decision==='REJECT'?'REJECTED':'REQUESTED_SUPPLEMENT',note:value.note,createdAt:'2026-10-25T10:00:00'});data=detail;
  }else if(/\/api\/staff\/verifications\/12\/files\/\d+$/.test(url)){
   assert.match(req.headers().authorization,/^Bearer /);if(fileFailure)return route.fulfill({status:500,json:{success:false,message:'Không tải được tệp kiểm thử'}});
   return route.fulfill({contentType:url.endsWith('/3')?'application/pdf':'image/png',body:url.endsWith('/3')?Buffer.from('%PDF-1.4\n%test'):png});
  }else throw new Error(`Unexpected ${req.method()} ${url}`);
  return route.fulfill({json:{success:true,data}});
 });
 await page.goto('http://127.0.0.1:5173/staff/verifications');await page.locator('.sv-kpi').first().waitFor();
 assert.equal(await page.locator('.sw-verifications tbody tr').count(),5);
 await page.getByRole('button',{name:'Trang sau',exact:true}).click();assert.equal(await page.locator('.sw-verifications tbody tr').count(),2);
 await page.getByRole('button',{name:/^Chờ xác minh/}).click();assert.equal(await page.locator('.sw-verifications tbody tr').count(),3);
 await page.getByRole('button',{name:'Đặt lại',exact:true}).click();await page.getByLabel('Tìm hồ sơ',{exact:true}).fill('unmatched-test');await page.getByText('Không có hồ sơ phù hợp với bộ lọc.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Đặt lại',exact:true}).click();
 for(const width of [1440,1024,768,375]){await page.setViewportSize({width,height:1050});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`List overflow ${width}`);await page.screenshot({path:path.join(output,`list-${width}.png`),fullPage:true});}
 await page.getByLabel('Tìm hồ sơ',{exact:true}).fill('bố cục');await page.getByRole('link',{name:'Xem hồ sơ',exact:true}).click();await page.waitForURL('**/staff/verifications/detail?id=12');
 await page.setViewportSize({width:1536,height:1050});
 await page.goto('http://127.0.0.1:5173/staff/verifications/detail?id=12');await page.getByRole('heading',{name:detail.summary.name,exact:true}).waitFor();assert.equal(await page.locator('.svd-main>.svd-section').count(),4);await page.locator('.svd-map').waitFor();await page.locator('.svd-map .leaflet-interactive').waitFor({state:'attached'});assert.equal(await page.locator('.leaflet-marker-draggable').count(),0);
 assert.ok((await page.locator('.svd-location').innerText()).includes('21.0188'));assert.equal(await page.getByRole('link',{name:'Mở trên Google Maps ↗',exact:true}).getAttribute('href'),'https://www.google.com/maps/search/?api=1&query=21.0188%2C105.5215');
 await page.waitForFunction(()=>document.querySelectorAll('.svd-gallery-thumbnails img').length===2);await page.getByRole('button',{name:'Chọn ảnh nhà trọ 2',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Chọn ảnh nhà trọ 2',exact:true}).getAttribute('aria-pressed'),'true');
 assert.ok((await page.locator('.svd-document-list').innerText()).includes('2,5 MB'));await page.getByRole('button',{name:'Xem tài liệu',exact:true}).first().click();await page.getByRole('dialog').waitFor();assert.ok((await page.getByRole('link',{name:'Tải tài liệu',exact:true}).getAttribute('href')).startsWith('blob:'));await page.keyboard.press('Escape');await page.locator('dialog').waitFor({state:'detached'});
 for(const width of [1536,1024,768,375]){await page.setViewportSize({width,height:1050});await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo({top:0,behavior:'instant'});});await page.waitForFunction(()=>window.scrollY===0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Overflow ${width}`);if(width===1536){const main=await page.locator('.svd-main').boundingBox(),aside=await page.locator('.svd-decision-card').boundingBox();assert.ok(Math.abs(main.y-aside.y)<2,'Decision aligns with evidence');}await page.screenshot({path:path.join(output,`detail-${width}.png`),fullPage:true});}
 await page.setViewportSize({width:1536,height:1050});await page.getByRole('button',{name:'Phê duyệt hồ sơ',exact:true}).click();await page.getByRole('dialog',{name:'Phê duyệt hồ sơ nhà trọ',exact:true}).waitFor();assert.equal(reviews,0);await page.getByRole('button',{name:'Hủy bỏ',exact:true}).click();
 await page.getByRole('button',{name:'Từ chối hồ sơ',exact:true}).click();await page.getByRole('button',{name:'Xác nhận quyết định',exact:true}).click();await page.getByRole('alert').waitFor();assert.equal(reviews,0);await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Yêu cầu bổ sung',exact:true}).click();await page.getByRole('button',{name:'Gửi yêu cầu bổ sung',exact:true}).click();await page.getByText('Vui lòng chọn ít nhất một mục cần chủ trọ bổ sung.',{exact:true}).waitFor();assert.equal(reviews,0);assert.equal(await page.locator('.ssc-group').count(),5);await page.locator('.ssc-group input').first().check();await page.locator('.ssc-group').last().locator('input').nth(1).check();await page.locator('#staff-review-note').fill('Vui lòng chụp rõ hai mặt giấy tờ.');
 for(const width of [1536,390]){await page.setViewportSize({width,height:1050});assert.ok(await page.getByRole('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1));await page.screenshot({path:path.join(output,`hlrcs-supplement-checklist-${width}.png`)});}
 await page.setViewportSize({width:1536,height:1050});await page.getByRole('button',{name:'Gửi yêu cầu bổ sung',exact:true}).click();await page.locator('.svd-current-status .sw-status.needs_supplement').waitFor();assert.equal(reviews,1);assert.ok(detail.reasonNote.includes('Tên nhà trọ'));assert.ok(detail.reasonNote.includes('CCCD'));assert.ok(detail.reasonNote.includes('Vui lòng chụp rõ'));assert.ok(!detail.reasonNote.includes('Mô tả nhà trọ'));assert.ok((await page.locator('.svd-history').innerText()).includes('Yêu cầu bổ sung'));assert.equal(await page.getByRole('button',{name:'Yêu cầu bổ sung',exact:true}).isDisabled(),true);
 detail.submission=null;detail.documents=[{documentId:3,type:'OWNERSHIP',fileName:'legacy.pdf',verificationStatus:'PENDING'}];detail.photos=[];
 await page.reload();await page.getByText('Chưa có dữ liệu tọa độ định vị từ chủ trọ',{exact:true}).waitFor();assert.equal(await page.locator('.svd-map').count(),0);assert.ok((await page.locator('.svd-document-list').innerText()).includes('Dung lượng chưa được lưu'));assert.equal(await page.getByRole('button',{name:'Xem tài liệu',exact:true}).nth(1).isDisabled(),true);
 fileFailure=true;await page.getByRole('button',{name:'Xem tài liệu',exact:true}).first().click();await page.getByText('Không tải được tệp kiểm thử',{exact:true}).waitFor();assert.equal(await page.getByRole('dialog').count(),0);
 assert.deepEqual(errors,[]);console.log(JSON.stringify({passed:true,leftSections:4,readOnlyMap:true,privatePreview:true,legacyMissingData:true,confirmationAndValidation:true,viewportChecks:8,listFiltersPagination:true,mysqlMutations:0,pageErrors:errors}));
 }finally{await browser.close();}}
main().catch(error=>{console.error(error);process.exitCode=1;});
