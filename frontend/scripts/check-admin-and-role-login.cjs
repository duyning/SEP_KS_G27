/*
 * Module Gói chủ trọ và quản trị · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-admin-and-role-login.cjs» cho gói chủ trọ và quản trị.
 * Điểm đọc đầu tiên gồm «overview», «ok», «signOut», «login».
 * check-admin-and-role-login.cjs · F00037 · docs/modules/M07.md.
 */
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const actors={host:{userId:20,role:'ROOM_HOST',fullName:'Chủ trọ kiểm thử',email:'host@test.local'},staff:{userId:21,role:'STAFF',fullName:'Nhân viên kiểm thử',email:'staff@test.local'},admin:{userId:22,role:'ADMIN',fullName:'Quản trị viên kiểm thử',email:'admin@test.local'},user:{userId:23,role:'USER',fullName:'Người thuê kiểm thử',email:'user@test.local'}};
 const accounts=Array.from({length:12},(_,i)=>({userId:i+1,fullName:['Nguyễn Văn An','Lê Thị Thảo','Trần Gia Huy','Nguyễn Minh Anh'][i%4]+(i>3?` ${i+1}`:''),email:`account${i+1}@example.test`,phoneNumber:'0912345678',role:['ADMIN','STAFF','ROOM_HOST','USER'][i%4],status:i===7?'INACTIVE':'ACTIVE',createdAt:'2026-10-20T10:00:00'}));
 const applications=Array.from({length:9},(_,i)=>({registrationId:i+1,name:['Nhà trọ An Khang','Studio Tân Xã','Căn hộ sinh viên Bình Yên'][i%3]+(i>2?` · Cơ sở ${i+1}`:''),ownerName:'Chủ hồ sơ kiểm thử',status:['PENDING','APPROVED','NEEDS_SUPPLEMENT'][i%3],assignedStaffId:i%3===0?null:21,assignedStaffName:i%3===0?null:'Nguyễn Văn An',assignedStaffStatus:i%3===0?null:'ACTIVE',assignmentVersion:i%3===0?0:1,createdAt:'2026-11-01T10:00:00'}));
 const activities=Array.from({length:9},(_,i)=>({logId:i+1,actor:i%2?'Nguyễn Văn An':'Lê Thị Thảo',type:['PROPERTY_REGISTRATION','COMMUNITY_POST','SERVICE_REGISTRATION'][i%3],targetId:i+1,action:i%2?'REQUESTED_SUPPLEMENT':'APPROVED',note:'Đã kiểm tra thông tin và ghi nhận kết quả xử lý hồ sơ.',createdAt:'2026-11-01T10:00:00'}));
 let releaseLogout,holdLogout=true,mode='data',hostReads=0,adminReads=0,writes=[];
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «mode==='empty'».
  * Điểm gọi chính gồm «map», «applications.slice», «activities.slice».
  */
 const overview=()=>mode==='empty'?{totalAccounts:0,activeAccounts:0,totalProperties:0,pendingVerifications:0,unassignedVerifications:0,roles:[],staff:[],recentApplications:[],activities:[],fetchedAt:'2026-11-02T10:00:00'}:{totalAccounts:12,activeAccounts:11,totalProperties:7,pendingVerifications:3,unassignedVerifications:3,roles:['ADMIN','STAFF','ROOM_HOST','USER'].map(role=>({role,count:3})),staff:[{userId:21,name:'Nguyễn Văn An',status:'ACTIVE',assigned:5,pending:2},{userId:24,name:'Lê Thị Thảo',status:'ACTIVE',assigned:4,pending:1}],recentApplications:applications.slice(0,6),activities:activities.slice(0,4),fetchedAt:'2026-11-02T10:00:00'};
 await page.route('**/api/**',async route=>{/* Điểm gọi chính gồm «route.fulfill». Nhận «data» từ bên gọi. */ const req=route.request(),url=new URL(req.url()),p=url.pathname,ok=data=>route.fulfill({json:{success:true,data}});
  if(req.method()!=='GET')writes.push(p);
  if(p==='/api/auth/me'){const token=(req.headers().authorization||'').replace('Bearer ','');return ok(actors[token]||actors.user);}
  if(p==='/api/auth/login'){const key=Object.keys(actors).find(k=>req.postDataJSON().email.startsWith(k))||'user';return ok({...actors[key],accessToken:key});}
  if(p==='/api/auth/logout'){if(holdLogout){holdLogout=false;await new Promise(resolve=>releaseLogout=resolve);return route.fulfill({status:401,json:{success:false,message:'Old logout response'}});}return ok(null);}
  if(p.startsWith('/api/host/')){hostReads++;if(p.endsWith('/eligibility'))return ok({canRegister:true,reason:'ELIGIBLE'});if(p.endsWith('/property'))return ok({records:[]});if(p.endsWith('/dashboard'))return ok({properties:[],recentViewings:[],roomTypeCount:0,pendingViewingCount:0,pendingRegistrationCount:0});}
  if(p==='/api/staff/dashboard')return ok({queue:[],activities:[],pendingVerifications:0,pendingReports:0,pendingFeedback:0,pendingSupport:0,pendingCommunity:0,activeProperties:0,processedTasks:0});
  if(p==='/api/host-applications')return ok({content:[],totalElements:0,totalPages:0,number:0,size:1,stats:{total:0,pending:0,needsChanges:0,approved:0,rejected:0}});
  if(p.startsWith('/api/admin/')){adminReads++;if(p.endsWith('/dashboard'))return mode==='error'?route.fulfill({status:503,json:{success:false,message:'Máy chủ kiểm thử tạm ngừng'}}):ok(overview());
   let rows=p.endsWith('/accounts')?accounts:p.endsWith('/assignments')?applications:activities;
   const q=url.searchParams.get('q')?.toLowerCase()||'',role=url.searchParams.get('role');if(q)rows=rows.filter(r=>[r.fullName,r.email,r.name,r.ownerName].some(v=>v?.toLowerCase().includes(q)));if(p.endsWith('/accounts')&&role&&role!=='ALL')rows=rows.filter(r=>r.role===role);if(url.searchParams.get('unassigned')==='true')rows=rows.filter(r=>!r.assignedStaffId&&r.status==='PENDING');const number=Number(url.searchParams.get('page')||0),size=Number(url.searchParams.get('size')||8);return ok({content:rows.slice(number*size,(number+1)*size),totalElements:rows.length,totalPages:Math.ceil(rows.length/size),number,size});
  }
  if(p==='/api/public/properties')return ok([]);
  return route.fulfill({status:503,json:{success:false,message:'Endpoint ngoài phạm vi kiểm thử giao diện.'}});
 });
 await page.addInitScript(()=>{if(!sessionStorage.getItem('admin-test-init')){localStorage.setItem('hlrcs_access_token','host');sessionStorage.setItem('admin-test-init','1');}});
 const base='http://127.0.0.1:5173'; /* Điểm gọi chính gồm «click», «page.locator». */ const signOut=async()=>{await page.locator('#btnHostUserDropdown').click();await page.locator('#btnPopoverLogout').click();};
 await page.goto(base+'/host/property');await page.locator('#btnHostUserDropdown').waitFor();
 await signOut();await page.waitForURL('**/login');
 assert.deepEqual(await page.evaluate(()=>[sessionStorage.getItem('hlrcs_access_token'),localStorage.getItem('hlrcs_access_token')]),[null,null]);
 /*
  * Điểm gọi chính gồm «fill», «page.locator», «click».
  * Nhận «actor» từ bên gọi.
  */
 const login=async actor=>{await page.locator('#loginIdentifier').fill(actor+'@test.local');await page.locator('#loginPassword').fill('test-password');await page.locator('#loginForm button[type=submit]').click();};
 await login('staff');await page.waitForURL(base+'/staff');assert.equal(await page.evaluate(()=>sessionStorage.getItem('hlrcs_access_token')),'staff');
 releaseLogout();await page.waitForTimeout(250);assert.equal(new URL(page.url()).pathname,'/staff');assert.equal(await page.evaluate(()=>sessionStorage.getItem('hlrcs_access_token')),'staff');
 const beforeHost=hostReads,beforeAdmin=adminReads;await page.goto(base+'/host/property');await page.waitForURL(base+'/staff');assert.equal(hostReads,beforeHost);await page.goto(base+'/admin');await page.waitForURL(base+'/staff');assert.equal(adminReads,beforeAdmin);
 await signOut();await page.waitForURL('**/login');await login('admin');await page.waitForURL(base+'/admin');await page.locator('.ad-metric').first().waitFor();await page.waitForFunction(()=>document.querySelector('.ad-metric>strong')?.textContent==='12');
 for(const width of [1440,1024,768,375]){await page.setViewportSize({width,height:1000});await page.waitForTimeout(180);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow admin '+width);if([1440,375].includes(width))await page.screenshot({path:path.join(os.tmpdir(),`hlrcs-admin-${width}.png`),fullPage:true});}
 await page.setViewportSize({width:1440,height:1000});const nav=page.getByRole('navigation',{name:'Mục quản trị'});await nav.getByRole('link',{name:'Tài khoản',exact:true}).click();await page.locator('.ad-accounts tbody tr').first().waitFor();assert.equal(await page.locator('.ad-accounts tbody tr').count(),8);await page.getByRole('button',{name:'Trang sau',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('.ad-accounts tbody tr').length===4);
 await page.getByLabel('Lọc vai trò').selectOption('STAFF');await page.waitForFunction(()=>document.querySelectorAll('.ad-accounts tbody tr').length===3);assert.equal(new URL(page.url()).searchParams.has('page'),false);await page.getByLabel('Tìm dữ liệu quản trị').fill('Không tồn tại');await page.getByRole('heading',{name:'Không có kết quả phù hợp',exact:true}).waitFor();await page.reload();assert.equal(await page.getByLabel('Tìm dữ liệu quản trị').inputValue(),'Không tồn tại');
 await nav.getByRole('link',{name:'Phân công xác minh',exact:true}).click();await page.locator('.ad-assignments tbody tr').first().waitFor();await page.getByRole('checkbox',{name:'Chờ duyệt, chưa phân công',exact:true}).click();await page.waitForFunction(()=>new URL(location.href).searchParams.get('unassigned')==='true');await page.waitForFunction(()=>document.querySelectorAll('.ad-assignments tbody tr').length===3);assert.equal(await page.getByRole('button',{name:/Lưu phân công|Phân công ngay/}).count(),0);
 await nav.getByRole('link',{name:'Nhật ký kiểm duyệt',exact:true}).click();await page.locator('.ad-activity li').first().waitFor();assert.equal(await page.locator('.ad-activity li').count(),8);
 mode='error';await nav.getByRole('link',{name:'Tổng quan',exact:true}).click();await page.getByRole('button',{name:'Làm mới dữ liệu',exact:true}).click();await page.getByRole('heading',{name:'Chưa thể tải dữ liệu',exact:true}).waitFor();assert.equal(await page.locator('.ad-metric>strong').first().innerText(),'—');mode='empty';await page.getByRole('button',{name:'Thử lại',exact:true}).click();await page.getByRole('heading',{name:'Chưa có hồ sơ xác minh',exact:true}).waitFor();assert.equal(await page.locator('.ad-metric>strong').first().innerText(),'0');
 await page.setViewportSize({width:375,height:844});await page.getByRole('button',{name:'Mở menu',exact:true}).click();await page.locator('#portal-navigation.is-open').waitFor();await page.keyboard.press('Escape');await page.locator('#portal-navigation.is-open').waitFor({state:'hidden'});await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:720,height:500});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.setViewportSize({width:1440,height:1000});await signOut();await page.waitForURL('**/login');await login('host');await page.waitForURL(base+'/host');await signOut();await page.waitForURL('**/login');await login('user');await page.waitForURL(base+'/');assert.equal(await page.evaluate(()=>sessionStorage.getItem('hlrcs_access_token')),'user');
 assert.deepEqual(errors,[]);assert.ok(writes.every(p=>['/api/auth/login','/api/auth/logout'].includes(p)));console.log(JSON.stringify({passed:true,lateLogoutCannotClearNewSession:true,rolesRedirected:4,unauthorizedPortalNeverFetched:true,clearsBothTokenStores:true,adminViewports:4,realCountsContract:true,serverFiltersAndPagination:true,readOnlyAssignment:true,emptyErrorRetry:true,mobileMenu:true,mysqlWrites:0}));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
