/*
 * Module Nhà trọ, phòng và tìm kiếm · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-property-portfolio.cjs» cho nhà trọ, phòng và tìm kiếm.
 * Điểm đọc đầu tiên gồm «main».
 * check-property-portfolio.cjs · F00090 · docs/modules/M05.md.
 */
const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const os=require('node:os');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jz2kAAAAASUVORK5CYII=','base64');
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «real», «index===0», «status==='NEEDS_SUPPLEMENT'».
 * Dùng đường dẫn API làm dữ liệu của kịch bản kiểm tra.
 * Điểm gọi chính gồm «chromium.launch», «browser.newPage», «page.on», «errors.push», «page.addInitScript», «sessionStorage.setItem».
 * Xử lý lỗi qua «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
async function main(){const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1536,height:1050}});const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>sessionStorage.setItem('hlrcs_access_token','browser-only'));
 const states=['VISIBLE','PENDING','NEEDS_SUPPLEMENT','INACTIVE','REJECTED'];
 const records=Array.from({length:15},(_,index)=>{const status=states[index%5],real=['VISIBLE','INACTIVE'].includes(status);return {propertyId:real?index+1:null,registrationId:101+index,name:index===0?'Nhà trọ Bình Yên':`Nhà trọ ${index+1} · Hòa Lạc`,address:`Số ${index+1}, thôn 2, Tân Xã, Thạch Thất, Hà Nội`,displayStatus:status,verified:real,propertyType:'Chung cư mini',managerName:'Người quản lý trong bản kiểm thử',contactPhone:'0912345678',description:'Thông tin chi tiết từ dữ liệu phản hồi kiểm thử, không lưu vào MySQL.',amenities:['wifi'],selectedRules:['quietHours'],photos:real?[{documentId:1000+index*2,type:'PHOTO_0',fileName:'cover.png'},{documentId:1001+index*2,type:'PHOTO_1',fileName:'gallery.png'}]:[],documents:[],roomTypeCount:real?2:0,totalRooms:real?10:null,vacantRooms:real?3:null,pendingViewingCount:0,createdAt:`2026-10-${String(index+1).padStart(2,'0')}T08:00:00`,reasonNote:status==='NEEDS_SUPPLEMENT'?'Cần bổ sung giấy tờ theo hồ sơ này.':null};});
 let empty=false;let photoReads=[];
 await page.route('**/api/**',async route=>{const req=route.request(),url=new URL(req.url());let data;assert.equal(req.method(),'GET','Portfolio must not write records');
  if(url.pathname==='/api/auth/me')data={userId:1,fullName:'Browser host',role:'ROOM_HOST'};
  else if(url.pathname==='/api/host/property-registrations/eligibility')data={canRegister:true,reason:'ELIGIBLE'};
  else if(url.pathname==='/api/host/property'){
   const id=url.searchParams.get('id');if(id&&!records.some(record=>String(record.propertyId)===id))return route.fulfill({status:404,json:{success:false,message:'Không tìm thấy nhà trọ trong danh sách quản lý.'}});
   data={records:empty?[]:id?records.filter(record=>String(record.propertyId)===id):records};
  }else if(url.pathname.startsWith('/api/host/property/photos/')){photoReads.push(url.pathname);return route.fulfill({contentType:'image/png',body:png});}
  else throw new Error(`Unexpected API ${url.pathname}`);
  return route.fulfill({json:{success:true,data}});
 });
 await page.goto('http://127.0.0.1:5173/host/property');await page.locator('.hp-property-card').first().waitFor();assert.equal(await page.locator('.hp-property-card').count(),6);assert.equal(await page.locator('.hp-detail').count(),0);assert.equal(await page.locator('.hp-information').count(),0);assert.ok(photoReads.length<=6);
 for(const width of [1536,768,390]){await page.setViewportSize({width,height:1050});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:path.join(os.tmpdir(),`hlrcs-property-portfolio-${width}.png`),fullPage:true});}
 await page.setViewportSize({width:1536,height:1050});await page.getByRole('button',{name:'Sau',exact:true}).click();await page.getByText('Trang 2 / 3',{exact:true}).waitFor();assert.equal(await page.locator('.hp-property-card').count(),6);await page.getByRole('button',{name:'Sau',exact:true}).click();await page.getByText('Trang 3 / 3',{exact:true}).waitFor();assert.equal(await page.locator('.hp-property-card').count(),3);assert.equal(await page.getByRole('button',{name:'Sau',exact:true}).isDisabled(),true);
  await page.getByLabel('Tìm nhà trọ',{exact:true}).fill('binh yen');await page.waitForFunction(()=>document.querySelectorAll('.hp-property-card').length===1);await page.getByRole('heading',{name:'Nhà trọ Bình Yên',exact:true}).waitFor();assert.equal(await page.locator('.hp-property-card').count(),1);assert.equal(new URL(page.url()).searchParams.has('page'),false);
 await page.getByRole('button',{name:'Đặt lại',exact:true}).click();await page.getByLabel('Lọc trạng thái nhà trọ',{exact:true}).selectOption('NEEDS_SUPPLEMENT');await page.waitForFunction(()=>document.querySelectorAll('.hp-property-card[data-status=NEEDS_SUPPLEMENT]').length===3&&document.querySelectorAll('.hp-property-card').length===3);assert.equal(await page.locator('.hp-property-card').count(),3);
 await page.locator('.hp-property-card').first().getByRole('link',{name:'Xem chi tiết',exact:true}).click();await page.locator('.hp-detail[data-status=NEEDS_SUPPLEMENT]').waitFor();assert.equal(await page.locator('.hp-detail').count(),1);assert.ok(new URL(page.url()).searchParams.has('registrationId'));await page.getByText('Phản hồi xét duyệt: Cần bổ sung giấy tờ theo hồ sơ này.',{exact:true}).waitFor();
 await page.getByRole('link',{name:'Danh sách nhà trọ',exact:true}).click();await page.locator('.hp-property-card').first().waitFor();assert.equal(await page.getByLabel('Lọc trạng thái nhà trọ',{exact:true}).inputValue(),'NEEDS_SUPPLEMENT');
 await page.getByLabel('Lọc trạng thái nhà trọ',{exact:true}).selectOption('VISIBLE');await page.waitForFunction(()=>document.querySelectorAll('.hp-property-card[data-status=VISIBLE]').length===3&&document.querySelectorAll('.hp-property-card').length===3);const card=page.locator('.hp-property-card').first();const roomLink=await card.getByRole('link',{name:'Quản lý phòng',exact:true}).getAttribute('href');assert.match(roomLink,/propertyId=\d+/);
 await card.getByRole('link',{name:'Xem chi tiết',exact:true}).click();await page.locator('.hp-detail[data-status=VISIBLE]').waitFor();assert.equal(await page.locator('.hp-detail').count(),1);assert.equal(await page.locator('.hp-gallery button').count(),2);
 await page.getByRole('link',{name:'Danh sách nhà trọ',exact:true}).click();await page.getByLabel('Tìm nhà trọ',{exact:true}).fill('No matching place');await page.getByRole('heading',{name:'Không có nhà trọ phù hợp',exact:true}).waitFor();await page.getByRole('button',{name:'Đặt lại bộ lọc',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('.hp-property-card').length===6);assert.equal(await page.locator('.hp-property-card').count(),6);
 await page.goto('http://127.0.0.1:5173/host/property?id=999');await page.getByText('Không tìm thấy nhà trọ trong danh sách quản lý.',{exact:true}).waitFor();
 empty=true;await page.goto('http://127.0.0.1:5173/host/property');await page.getByRole('heading',{name:'Bạn chưa đăng ký nhà trọ',exact:true}).waitFor();assert.equal(await page.locator('.hp-property-card').count(),0);
 assert.deepEqual(errors,[]);console.log(JSON.stringify({passed:true,pageSize:6,totalFixtureRecords:15,searchAndFilters:true,pendingAndApprovedDetail:true,responsiveWidths:[1536,768,390],mysqlWrites:0,pageErrors:errors}));
 }finally{await browser.close();}}
main().catch(error=>{console.error(error);process.exitCode=1;});
