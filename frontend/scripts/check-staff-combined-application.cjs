/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-staff-combined-application.cjs» cho khởi chạy, giao diện chung và kiểm thử.
 * Điểm đọc đầu tiên gồm «relativeDate», «ok».
 * check-staff-combined-application.cjs · F00124 · docs/modules/M04.md.
 */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.FRONTEND_URL||'http://127.0.0.1:5198',output=path.resolve(__dirname,'../../target/staff-combined-ui');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=','base64');
const summary={registrationId:103,name:'Nhà trọ hồ sơ gộp',address:'Thôn 2, Tân Xã',ownerName:'Người đăng ký',ownerEmail:'fixture@example.test',ownerPhone:'0912345678',ownerId:8,status:'PENDING',createdAt:'2026-11-11T10:00:00',submittedAt:'2026-11-16T10:00:00',documentCount:3,requiredDocumentCount:2,photoCount:1,coverId:1,canReview:true,readyForApproval:true,assignmentVersion:0,hostOnboarding:true};
const rows=[{...summary,registrationId:101,name:'Nhà trọ cũ',createdAt:'2026-11-10T10:00:00',submittedAt:null,hostOnboarding:false},{...summary,registrationId:102,targetPropertyId:9,name:'Nhà trọ mới',createdAt:'2026-11-15T10:00:00',submittedAt:null},summary];
/*
 * Điểm gọi chính gồm «toISOString», «Date.now».
 * Nhận «hours» từ bên gọi.
 */
const relativeDate=hours=>new Date(Date.now()-hours*3600000).toISOString();
rows[0].createdAt=relativeDate(144);rows[1].createdAt=relativeDate(24);summary.createdAt=relativeDate(120);summary.submittedAt=relativeDate(2);
const documents=[['OWNERSHIP',10,'2026-11-12'],['ID_CARD',11,'2026-11-13'],['ID_CARD_BACK',12,'2026-11-14'],['FIRE_SAFETY',13,'2026-11-16']].map(([type,documentId,date])=>({type,documentId,fileName:type+'.png',uploadedAt:date+'T10:00:00',fileSize:1024,contentType:'image/png',verificationStatus:'PENDING'}));
const detail={summary,canReview:true,assignmentVersion:0,submission:{name:summary.name,propertyType:'Chung cư mini',description:'Thông tin nhà trọ mẫu đầy đủ để kiểm tra giao diện hồ sơ gộp.',managerName:'Người quản lý',contactPhone:'0912345678',zaloPhone:'',commune:'Tân Xã',addressDetail:'Thôn 2, Tân Xã',latitude:'21.0188',longitude:'105.5215',amenities:['PARKING'],selectedRules:['NO_SMOKING'],rules:'',termsAccepted:true},documents,photos:[{documentId:1,type:'PHOTO_0',fileName:'cover.png'}],history:[],submissionEvents:[],hostApplication:{userName:summary.ownerName,email:summary.ownerEmail,phone:summary.ownerPhone,currentRole:'USER',phoneVerified:true,agreementAccepted:true,submittedAt:'2026-11-11T10:00:00',introduction:'Ghi chú trong đơn chủ trọ.'}};
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{fs.mkdirSync(output,{recursive:true});let actor='STAFF';const page=await browser.newPage({reducedMotion:'reduce',timezoneId:'Asia/Bangkok'}),errors=[],files=[];page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>sessionStorage.setItem('hlrcs_access_token','staff-combined-fixture'));await page.route('https://**/*',r=>r.abort());await page.route(base+'/api/**',r=>{const p=new URL(r.request().url()).pathname;assert.equal(r.request().method(),'GET','No writes allowed');/* Điểm gọi chính gồm «r.fulfill». Nhận «data» từ bên gọi. */ const ok=data=>r.fulfill({json:{success:true,data}});if(p==='/api/auth/me')return ok({userId:1,fullName:'Nhân viên kiểm thử',role:actor});if(p==='/api/host-applications')return ok({content:[],totalElements:0,totalPages:0,number:0,size:1,stats:{total:0,pending:0,needsChanges:0,approved:0,rejected:0}});if(p==='/api/staff/dashboard')return ok({pendingVerifications:3,pendingReports:0,pendingSupport:0,pendingCommunity:0,activeProperties:0,processedTasks:0,queue:[],activities:[]});if(p==='/api/staff/verifications')return ok(rows);if(p==='/api/staff/verifications/103')return ok(detail);if(p.includes('/files/')){assert.match(r.request().headers().authorization,/^Bearer /);files.push(Number(p.split('/').at(-1)));return r.fulfill({contentType:'image/png',body:png});}return ok({items:[],total:0});});
 let vietmapRequests=0;
 await page.route('https://maps.vietmap.vn/maps/styles/**',route=>{
   vietmapRequests++;
   return route.fulfill({headers:{'access-control-allow-origin':'*'},json:{version:8,sources:{},layers:[{id:'ground',type:'background',paint:{'background-color':'#e7efeb'}}]}});
 });
 await page.route('https://tile.openstreetmap.org/**',route=>route.fulfill({contentType:'image/png',body:png}));
 for(const width of [375,768,1024,1440]){await page.setViewportSize({width,height:1050});await page.goto(base+'/staff/verifications');await page.locator('.sv-property-title').first().waitFor();assert.equal(await page.getByLabel('Sắp xếp hồ sơ',{exact:true}).inputValue(),'NEWEST');assert.equal(await page.getByRole('link',{name:'Xác minh đăng ký chủ trọ',exact:true}).count(),0);assert.equal(await page.locator('.sv-wait-warning').count(),1);assert.deepEqual((await page.locator('.sv-record-badges').allTextContents()).map(text=>text.trim()),['Đã bổ sung','Cập nhật','Đăng ký mới']);assert.match(await page.locator('.sv-wait-warning').textContent(),/quá 48 giờ/);for(const row of await page.locator('[data-slot="verification-row"]').all()){assert.equal(await row.locator('.sv-record-badges > span').count(),1);assert.equal(await row.locator('.sv-col-actions a').count(),1);assert.equal(await row.locator('.sv-col-actions button').count(),0);assert.equal(await row.locator('.sv-col-actions a').textContent(),'Thẩm định ngay');}assert.deepEqual(await page.locator('.sv-property-title').allTextContents(),['Nhà trọ hồ sơ gộp','Nhà trọ mới','Nhà trọ cũ']);await page.getByLabel('Sắp xếp hồ sơ',{exact:true}).selectOption('FIFO');await page.getByRole('button',{name:'Đặt lại bộ lọc',exact:true}).click();assert.equal(await page.getByLabel('Sắp xếp hồ sơ',{exact:true}).inputValue(),'NEWEST');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.screenshot({path:path.join(output,'queue-'+width+'.png'),fullPage:true});await page.getByRole('link',{name:'Thẩm định ngay',exact:true}).first().focus();await page.keyboard.press('Enter');await page.waitForURL('**/staff/verifications/detail?id=103');await page.locator('#svd-section-owner h3').waitFor();
 assert.equal(await page.getByRole('link',{name:'Quay lại danh sách xác minh',exact:true}).count(),0);
 const location=page.locator('.svd-location');
 await location.locator('.leaflet-marker-icon').waitFor();
 assert.equal(await location.locator('.leaflet-marker-draggable').count(),0);
 if(process.env.EXPECT_STAFF_VIETMAP==='1'){
   await location.getByRole('link',{name:'VIETMAP',exact:true}).waitFor();
   await location.getByText('Đang tải bản đồ…',{exact:true}).waitFor({state:'hidden'});
   assert.ok(vietmapRequests>0,'The staff map must request the VietMap style');
   assert.equal(await location.getByText(/Đang dùng OpenStreetMap/).count(),0);
 }
 const panel=page.locator('.svd-decision-card');
 assert.equal(await page.getByText('Hồ sơ gộp: đăng ký chủ trọ và nhà trọ đầu tiên.',{exact:false}).count(),0);
 assert.equal(await page.getByText('Đây là phần xin cấp quyền tài khoản',{exact:false}).count(),0);
 assert.ok((await panel.boundingBox()).height<650,'default decision card is compact');
 const disclosure=panel.locator('details').filter({has:page.locator('summary').filter({hasText:'Điều kiện & thông tin hồ sơ'})});
 assert.equal(await disclosure.getAttribute('open'),null);
 const summaryControl=disclosure.locator('summary');await summaryControl.focus();await page.keyboard.press('Enter');
 await panel.getByLabel('Bảng kiểm điều kiện hồ sơ').waitFor();
 assert.ok(await panel.getByText('Ngày nộp ban đầu',{exact:true}).isVisible());
 await summaryControl.focus();await page.keyboard.press('Enter');assert.equal(await disclosure.getAttribute('open'),null);
 for(const label of ['Duyệt chủ trọ & Nhà trọ','Yêu cầu bổ sung từng mục','Từ chối hồ sơ']) {
   await panel.getByRole('button',{name:label,exact:true}).click();await page.getByRole('dialog').waitFor();
   if(label!=='Yêu cầu bổ sung từng mục') {
     const dialog=page.getByRole('dialog');const reject=label==='Từ chối hồ sơ';
     assert.ok(await dialog.getByText(summary.name,{exact:true}).isVisible());
     assert.ok((await dialog.boundingBox()).width<=562);
     const submit=dialog.getByRole('button',{name:reject?'Từ chối hồ sơ':'Phê duyệt hồ sơ',exact:true});
     assert.equal(await submit.isDisabled(),reject);
     if(reject){await dialog.locator('textarea').fill('Ngắn');assert.equal(await submit.isDisabled(),true);await dialog.locator('textarea').fill('Ảnh giấy tờ chưa rõ nét, không thể đối chiếu thông tin.');assert.equal(await submit.isEnabled(),true);}
     else {assert.ok((await dialog.locator('#staff-review-impact').textContent()).includes('cấp quyền Chủ trọ'));}
     await dialog.screenshot({path:path.join(output,(reject?'reject-':'approve-')+width+'.png')});
   }

   await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'hidden'});await page.locator('.portal-modal').waitFor({state:'detached'});
 }
 const tagColors=await page.locator('#svd-section-property .svd-tags > span').evaluateAll(tags=>tags.map(tag=>{const s=getComputedStyle(tag);return [s.color,s.backgroundColor,s.borderColor].join('|')}));
 assert.equal(new Set(tagColors).size,1,'amenities and rules have the same colors');
 const shortcuts=panel.locator('details').filter({has:page.locator('summary').filter({hasText:'Lối tắt kiểm tra nhanh'})});
 await shortcuts.locator('summary').click();assert.ok(await shortcuts.getByRole('button').first().isVisible());await shortcuts.locator('summary').click();
 await panel.screenshot({path:path.join(output,'decision-'+width+'.png')});
const ownerPanel=page.locator('#svd-section-owner');
assert.doesNotMatch(await ownerPanel.innerText(),/Xác minh điện thoại|Gửi đơn chủ trọ|Cam kết quy chế đối tác|Vai trò hiện tại/);
assert.ok((await ownerPanel.locator('h3').textContent()).includes('Đơn đăng ký làm Chủ trọ'));assert.ok((await ownerPanel.textContent()).includes('Ghi chú trong đơn chủ trọ.'));assert.equal(await page.locator('#svd-section-documents .svd-document').count(),3);assert.equal(await page.locator('.svd-document-identity').count(),1);const cards=await page.locator('.svd-document-file strong').allTextContents();assert.deepEqual(cards,['FIRE_SAFETY.png','ID_CARD.png','ID_CARD_BACK.png','OWNERSHIP.png']);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await ownerPanel.screenshot({path:path.join(output,'account-'+width+'.png')});await page.locator('.svd-document-identity').screenshot({path:path.join(output,'identity-'+width+'.png')});if(width===1440){await page.evaluate(()=>document.documentElement.style.zoom='2');assert.ok(await ownerPanel.evaluate(el=>el.scrollWidth<=el.clientWidth+2),'account panel reflows at 200%');await page.evaluate(()=>document.documentElement.style.zoom='');for(const side of ['mặt trước','mặt sau']){await page.locator('.svd-document-identity').getByRole('button',{name:'Xem CCCD '+side,exact:true}).click();await page.getByRole('dialog').waitFor();await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'hidden'});}}}
 actor='ROOM_HOST';await page.goto(base+'/profile');await page.locator('#sidebarHostLinkItem a').waitFor();assert.equal((await page.locator('#sidebarHostLinkItem a').textContent()).replace(/\s+/g,' ').trim(),'Nhà trọ của tôi');assert.ok(files.includes(11)&&files.includes(12));assert.deepEqual(errors,[]);console.log('PASS latest-first queue/reset and attachments, combined host application/account/consent, both authenticated CCCD previews; four widths and zoom. Mock API only.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
