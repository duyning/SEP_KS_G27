/*
 * Module Nhà trọ, phòng và tìm kiếm · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-google-map-failure.cjs» cho nhà trọ, phòng và tìm kiếm.
 * Điểm đọc đầu tiên gồm «broken», «MapDouble», «constructor», «setCenter», «setZoom», «getZoom», «fitBounds».
 * check-google-map-failure.cjs · F00051 · docs/modules/M05.md.
 */
// Simulate the SDK errors from the user's console on the real host property route.
// No live Google requests, credentials, or database writes are used.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.MAP_FAILURE_TEST_URL||'http://127.0.0.1:5198';
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const output=path.resolve(__dirname,'../../target/google-map-failure');fs.mkdirSync(output,{recursive:true});
 for(const mode of ['constructor','listener','position','auth','cleanup','controls','healthy']){
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(mode=>{
   sessionStorage.setItem('hlrcs_access_token','map-failure-fixture');
   /*
    * Xử lý «broken» trong phạm vi Google · bản đồ.
    * Xử lý lỗi qua «TypeError».
    * Điểm gọi trong mã gồm «setMapTypeId», «remove», «constructor».
    * H00114 được tham chiếu từ setMapTypeId, remove.
    */
   const broken=()=>{throw new TypeError("Cannot read properties of undefined (reading 'get')");};
   /* Tổ chức phương thức và trạng thái cho bản đồ. */
   class MapDouble{
    /* Xử lý «constructor» trong phạm vi Google · bản đồ. */
    constructor(){window.__testGoogleMap=this;}
    /* Đồng bộ hoặc cập nhật «setCenter» trong phạm vi Google · bản đồ. */
    setCenter(){}/* Đồng bộ hoặc cập nhật «setZoom» trong phạm vi Google · bản đồ. */ setZoom(){}/* Đọc hoặc tra cứu «getZoom» trong phạm vi Google · bản đồ. */ getZoom(){return 16;}/* Xử lý «fitBounds» trong phạm vi Google · bản đồ. */ fitBounds(){}
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «mode==='controls'».
     * Điểm gọi chính gồm «broken».
     */
    setMapTypeId(){if(mode==='controls')broken();}
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «name==='tilesloaded'».
     * Nhận «name» · tên, «fn» từ bên gọi.
     * Điểm gọi chính gồm «queueMicrotask».
     */
    addListener(name,fn){if(name==='tilesloaded')queueMicrotask(fn);return {/* Các điều kiện ảnh hưởng đến kết quả gồm «mode==='cleanup'». Điểm gọi chính gồm «broken». */ remove(){if(mode==='cleanup')broken();}};}
   }
   /* Tổ chức phương thức và trạng thái cho nhà trọ, phòng và tìm kiếm. */
   class MarkerDouble extends EventTarget{
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «mode==='constructor'».
     * Nhận «options» từ bên gọi.
     * Điểm gọi chính gồm «broken».
     */
    constructor(options){super();if(mode==='constructor')broken();this.savedPosition=options.position;this.map=options.map;window.__testGoogleMarker=this;}
    /* Xử lý «position» trong phạm vi Google · bản đồ. */
    get position(){return this.savedPosition;}
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «mode==='position'».
     * Nhận «value» từ bên gọi.
     * Điểm gọi chính gồm «broken».
     */
    set position(value){if(mode==='position')broken();this.savedPosition=value;}
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «mode==='listener'».
     * Nhận «name» · tên, «fn» từ bên gọi.
     * Điểm gọi chính gồm «broken», «addEventListener».
     */
    addEventListener(name,fn){if(mode==='listener')broken();super.addEventListener(name,fn);}
    /*
     * Tạo hoặc ghi nhận «addListener» trong phạm vi Google · bản đồ.
     * Xử lý lỗi qua «Error».
     */
    addListener(){throw new Error('Deprecated marker.addListener must not be called');}
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «mode==='cleanup'».
     * Nhận «name» · tên, «fn» từ bên gọi.
     * Điểm gọi chính gồm «broken», «removeEventListener».
     */
    removeEventListener(name,fn){if(mode==='cleanup')broken();super.removeEventListener(name,fn);}
   }
   /* Tổ chức phương thức và trạng thái cho nhà trọ, phòng và tìm kiếm. */
   class InfoDouble{/* Xử lý «constructor» trong phạm vi Google · bản đồ. */ constructor(){}/* Xử lý «open» trong phạm vi Google · bản đồ. */ open(){}/* Các điều kiện ảnh hưởng đến kết quả gồm «mode==='cleanup'». Điểm gọi chính gồm «broken». */ close(){if(mode==='cleanup')broken();}}
   window.google={maps:{/* Các điều kiện ảnh hưởng đến kết quả gồm «name==='maps'». Nhận «name» · tên từ bên gọi. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ importLibrary:async name=>name==='maps'?{Map:MapDouble,InfoWindow:InfoDouble}:{AdvancedMarkerElement:MarkerDouble},event:{/* Xử lý «trigger» trong phạm vi Google · bản đồ. */ trigger(){},/* Các điều kiện ảnh hưởng đến kết quả gồm «mode==='cleanup'». Điểm gọi chính gồm «broken». */ clearInstanceListeners(){if(mode==='cleanup')broken();}}}};
  },mode);
  await page.route('https://**/*',route=>route.abort());
  await page.route('**/api/**',route=>{
   assert.equal(route.request().method(),'GET','No writes permitted');
   /*
    * Điểm gọi chính gồm «route.fulfill».
    * Nhận «data» từ bên gọi.
    */
   const p=new URL(route.request().url()).pathname,ok=data=>route.fulfill({json:{success:true,data}});
   if(p==='/api/auth/me')return ok({userId:1,fullName:'Chủ trọ kiểm thử',role:'ROOM_HOST'});
   if(p==='/api/host/property')return ok({records:[{propertyId:3,registrationId:10,name:'Nhà trọ kiểm thử bản đồ',address:'Mục Uyên, Hạ Bằng, Hà Nội',displayStatus:'VISIBLE',verified:true,photos:[],documents:[],amenities:[],selectedRules:[],latitude:21.0196169,longitude:105.5517238,roomTypeCount:1,totalRooms:3,vacantRooms:2,pendingViewingCount:0,reverificationRequired:false}]});
   return ok({items:[],places:[],unreadCount:0});
  });
  await page.goto(base+'/host/property?id=3');await page.locator('.hp-detail').waitFor();
  if(['auth','cleanup','controls','healthy'].includes(mode)){
   await page.waitForFunction(()=>Boolean(window.__testGoogleMarker));
   if(mode==='auth'||mode==='cleanup')await page.evaluate(()=>window.gm_authFailure());
   if(mode==='controls')await page.getByRole('button',{name:'Vệ tinh',exact:true}).click();
   if(mode==='healthy'){
    await page.evaluate(()=>window.__testGoogleMarker.dispatchEvent(new Event('gmp-click')));
    assert.equal(await page.locator('.nh-google-map').count(),1);
   }
  }
  if(mode!=='healthy'){
   await page.getByText('Google Maps chưa khả dụng. Đang dùng OpenStreetMap; thông tin bạn nhập được giữ nguyên.',{exact:true}).waitFor();
   await page.locator('.leaflet-container').waitFor();
   assert.equal(await page.getByRole('heading',{name:'Nhà trọ kiểm thử bản đồ',exact:true}).count(),1);
   assert.equal(await page.getByRole('heading',{name:'Hồ sơ & Xét duyệt',exact:true}).count(),1);
   if(mode==='constructor')for(const width of [375,768,1024,1440]){
    await page.setViewportSize({width,height:1000});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    await page.screenshot({path:path.join(output,`fallback-${width}.png`),fullPage:true});
   }
   await page.getByRole('link',{name:'Quay lại danh sách nhà trọ',exact:true}).click();await page.locator('.hm-prop-card').waitFor();
   await page.goto(base+'/host/property?id=3');await page.locator('.hp-detail').waitFor();
  }
  assert.deepEqual(errors,[],mode);await page.close();
 }
 console.log('PASS: marker constructor/listener/position errors, late auth denial, throwing cleanup, controls, gmp-click, fallback/re-entry and property data intact at four widths. No live provider requests/writes.');
}finally{await browser.close();}})().catch(error=>{console.error(error);process.exitCode=1;});
