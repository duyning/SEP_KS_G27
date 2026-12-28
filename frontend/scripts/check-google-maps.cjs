/*
 * Module Nhà trọ, phòng và tìm kiếm · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-google-maps.cjs» cho nhà trọ, phòng và tìm kiếm.
 * Điểm đọc đầu tiên gồm «Events», «addListener», «remove», «addEventListener», «removeEventListener», «emit», «LatLng».
 * check-google-maps.cjs · F00052 · docs/modules/M05.md.
 */
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.GOOGLE_ROOM_MAP_TEST_URL||'http://127.0.0.1:5174';
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const errors=[],consoleErrors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',message=>{if(message.type()==='error')consoleErrors.push(message.text());});
 await page.addInitScript(()=>{
  const lifecycle=window.mapTestLifecycle=[];
  /* Tổ chức phương thức và trạng thái cho nhà trọ, phòng và tìm kiếm. */
  class Events{
   handlers={};
   /*
    * Điểm gọi chính gồm «push».
    * Nhận «name» · tên, «callback» từ bên gọi.
    */
   addListener(name,callback){
    (this.handlers[name]??=[]).push(callback);
    return {/* Điểm gọi chính gồm «this.handlers.name.filter». */ remove:()=>{this.handlers[name]=this.handlers[name].filter(fn=>fn!==callback);}};
   }
   /*
    * Điểm gọi chính gồm «this.addListener».
    * Nhận «name» · tên, «callback» từ bên gọi.
    */
   addEventListener(name,callback){this.addListener(name,callback);}
   /*
    * Điểm gọi chính gồm «filter».
    * Nhận «name» · tên, «callback» từ bên gọi.
    */
   removeEventListener(name,callback){this.handlers[name]=(this.handlers[name]||[]).filter(fn=>fn!==callback);}
   /*
    * Điểm gọi chính gồm «this.handlers.name.forEach», «callback».
    * Nhận «name» · tên, «event» · sự kiện từ bên gọi.
    */
   emit(name,event){this.handlers[name]?.forEach(callback=>callback(event));}
  }
  /* Tổ chức phương thức và trạng thái cho nhà trọ, phòng và tìm kiếm. */
  class LatLng{
   /*
    * Các điều kiện ảnh hưởng đến kết quả gồm «typeof lat==='object'».
    * Nhận «lat», «lng» từ bên gọi.
    */
   constructor(lat,lng){this.value=typeof lat==='object'?lat:{lat,lng};}
   /* Xử lý «lat» trong phạm vi Google. */
   lat(){return this.value.lat;}
   /* Xử lý «lng» trong phạm vi Google. */
   lng(){return this.value.lng;}
  }
  /* Tổ chức phương thức và trạng thái cho nhà trọ, phòng và tìm kiếm. */
  class LatLngBounds{
   points=[];
   /*
    * Điểm gọi chính gồm «this.points.push».
    * Nhận «point» từ bên gọi.
    */
   extend(point){this.points.push(point);}
  }
  /* Tổ chức phương thức và trạng thái cho bản đồ. */
  class MapMock extends Events{
   /*
    * Các điều kiện ảnh hưởng đến kết quả gồm «options.center instanceof LatLng», «event.target===el».
    * Nhận «el», «options» từ bên gọi.
    * Điểm gọi chính gồm «lifecycle.push», «Boolean», «el.addEventListener», «this.emit».
    * Các lời gọi cập nhật gồm «setTimeout».
    */
   constructor(el,options){
    super();this.el=el;this.zoom=options.zoom;
    this.center=new LatLng(options.center instanceof LatLng?options.center.value:options.center).value;
    lifecycle.push(['map-created',Boolean(el),options.center instanceof LatLng]);
    window.testMap=this;el.style.background='#e7efeb';
    el.addEventListener('click',event=>{if(event.target===el)this.emit('click',{latLng:new LatLng(21.02,105.53)});});
    setTimeout(()=>{lifecycle.push(['tilesloaded',Object.keys(this.handlers)]);this.emit('tilesloaded');},100);
   }
   /* Đọc hoặc tra cứu «getCenter» trong phạm vi Google. */
   getCenter(){return new LatLng(this.center);}
   /*
    * Điểm gọi chính gồm «this.redraw».
    * Nhận «point» từ bên gọi.
    */
   setCenter(point){this.center=point;this.redraw();}
   /* Đọc hoặc tra cứu «getZoom» trong phạm vi Google. */
   getZoom(){return this.zoom;}
   /*
    * Điểm gọi chính gồm «this.redraw».
    * Nhận «zoom» từ bên gọi.
    */
   setZoom(zoom){this.zoom=zoom;this.redraw();}
   /*
    * Điểm gọi chính gồm «this.setCenter».
    * Nhận «bounds» từ bên gọi.
    */
   fitBounds(bounds){this.bounds=bounds;this.setCenter(bounds.points[0]);}
   /*
    * Điểm gọi chính gồm «this.emit».
    * Nhận «view» từ bên gọi.
    */
   setMapTypeId(view){this.view=view;this.emit('maptypeid_changed');}
   /* Đọc hoặc tra cứu «getMapTypeId» trong phạm vi bản đồ · loại. */
   getMapTypeId(){return this.view;}
   /* Đồng bộ hoặc cập nhật «setOptions» trong phạm vi Google. */
   setOptions(){}
   /* Điểm gọi chính gồm «requestAnimationFrame», «this.overlay.draw». */
   redraw(){requestAnimationFrame(()=>this.overlay?.draw());}
  }
  /* Tổ chức phương thức và trạng thái cho nhà trọ, phòng và tìm kiếm. */
  class OverlayView {
   /*
    * Các điều kiện ảnh hưởng đến kết quả gồm «!map».
    * Nhận «map» từ bên gọi.
    * Điểm gọi chính gồm «lifecycle.push», «Boolean», «this.onRemove», «this.pane.remove», «document.createElement», «map.el.append».
    */
   setMap(map){
    lifecycle.push(['overlay',Boolean(map)]);
    if(!map){this.onRemove();this.map.overlay=null;this.pane.remove();return;}
    this.map=map;map.overlay=this;
    this.pane=document.createElement('div');
    Object.assign(this.pane.style,{position:'absolute',inset:'0',pointerEvents:'none'});
    map.el.append(this.pane);
    this.onAdd();this.draw();
   }
   /* Đọc hoặc tra cứu «getPanes» trong phạm vi Google. */
   getPanes(){return {overlayMouseTarget:this.pane};}
   /* Đọc hoặc tra cứu «getProjection» trong phạm vi Google. */
   getProjection(){
    /*
     * Điểm gọi chính gồm «point.lng», «point.lat».
     * Nhận «point» từ bên gọi.
     */
    const toPixel=point=>({
     x:this.map.el.clientWidth/2+(point.lng()-this.map.center.lng)*7000,
     y:this.map.el.clientHeight/2-(point.lat()-this.map.center.lat)*7000,
    });
    return {fromLatLngToDivPixel:toPixel,fromLatLngToContainerPixel:toPixel,/* Điểm gọi chính gồm «this.map.getCenter». */ fromContainerPixelToLatLng:()=>this.map.getCenter()};
   }
  }
  /* Tổ chức phương thức và trạng thái cho nhà trọ, phòng và tìm kiếm. */
  class Marker extends Events{/* Điểm gọi chính gồm «document.createElement», «this.button.setAttribute», «this.button.append», «this.button.addEventListener», «this.emit», «o.map.el.append». Nhận «o» từ bên gọi. */ constructor(o){super();Object.assign(this,o);this.button=document.createElement('button');this.button.type='button';Object.assign(this.button.style,{position:'absolute',top:'200px',left:'40%'});this.button.setAttribute('aria-label',o.title);this.button.append(o.content||'●');this.button.addEventListener('click',()=>this.emit('gmp-click'));o.map.el.append(this.button);(window.testMarkers??=[]).push(this);}/* Các điều kiện ảnh hưởng đến kết quả gồm «!v». Nhận «v» từ bên gọi. Điểm gọi chính gồm «this.button.remove». */ set map(v){this._map=v;if(!v)this.button?.remove();}/* Chuẩn hóa hoặc chuyển đổi «map» trong phạm vi bản đồ. */ get map(){return this._map;}}
  /* Tổ chức phương thức và trạng thái cho nhà trọ, phòng và tìm kiếm. */
  class InfoWindow{/* Xử lý «constructor» trong phạm vi Google. Nhận «o» từ bên gọi. */ constructor(o){this.node=o.content;}/* Điểm gọi chính gồm «o.map.el.append». Nhận «o» từ bên gọi. */ open(o){o.map.el.append(this.node);}/* Điểm gọi chính gồm «this.node.remove». */ close(){this.node.remove();}}
  /* Tổ chức phương thức và trạng thái cho nhà trọ, phòng và tìm kiếm. */
  class Circle{/* Xử lý «constructor» trong phạm vi Google. Nhận «options» từ bên gọi. */ constructor(options){Object.assign(this,options);window.testSearchCircle=this;}/* Đồng bộ hoặc cập nhật «setMap» trong phạm vi bản đồ. Nhận «map» từ bên gọi. */ setMap(map){this.map=map;}}
  const maps={
   version:'3.65.0',Map:MapMock,OverlayView,LatLng,LatLngBounds,AdvancedMarkerElement:Marker,InfoWindow,Circle,
   event:{/* Điểm gọi chính gồm «obj.addListener». Nhận «obj», «name» · tên, «callback» từ bên gọi. */ addListener:(obj,name,callback)=>obj.addListener(name,callback),/* Điểm gọi chính gồm «listener.remove». Nhận «listener» từ bên gọi. */ removeListener:listener=>listener.remove(),
    /*
     * Điểm gọi chính gồm «obj.emit».
     * Nhận «obj», «name» · tên từ bên gọi.
     */
    trigger(obj,name){obj.emit(name);},/* Điểm gọi chính gồm «lifecycle.push». Nhận «obj» từ bên gọi. */ clearInstanceListeners(obj){lifecycle.push(['clear']);obj.handlers={};}},
  };
  maps.importLibrary=async()=>maps;
  window.google={maps};
 });

 const room={propertyId:12,roomTypeId:34,propertyName:'Nhà trọ kiểm thử',roomTypeName:'Studio',price:2200000,areaSqm:25,verificationStatus:'APPROVED',availableRooms:2,address:'Tân Xã',latitude:21.0188,longitude:105.5215};

 const other={...room,propertyId:13,roomTypeId:36,propertyName:'Nhà trọ ở vị trí khác',latitude:21.025,longitude:105.533};
 const grouped={...room,roomTypeId:35,roomTypeName:'Phòng gác lửng',price:2800000};
 const unlocated={...room,propertyId:14,roomTypeId:37,propertyName:'Nhà trọ thiếu tọa độ',latitude:null,longitude:null};
 await page.route('https://**/*',route=>route.abort());
 await page.route(base+'/api/**',r=>{const path=new URL(r.request().url()).pathname;let data;
 if(path==='/api/auth/me')data={userId:8,role:'ROOM_HOST',fullName:'Chủ trọ kiểm thử'};
 else if(path==='/api/property-location/status')data={enabled:false};
 else if(path.endsWith('/eligibility'))data={canRegister:true,reason:'ELIGIBLE'};
 else if(path.endsWith('/location/nearby'))data={places:[]};
 else if(path.endsWith('/location/resolve')){
  assert.equal(r.request().postDataJSON().input,'21.0196169, 105.5517238');
  data={latitude:21.0196169,longitude:105.5517238,places:[],warnings:[]};
 }
 else if(path.endsWith('/current'))data=null;
 else data={items:[room,grouped,other,unlocated],page:0,size:6,totalElements:4,totalPages:1};
 return r.fulfill({json:{success:true,data}});});
 await page.goto(base+'/map');
 const firstPin=page.getByRole('button',{name:/^Xem Nhà trọ kiểm thử,/});
 const otherPin=page.getByRole('button',{name:/^Xem Nhà trọ ở vị trí khác,/});
 try {
  await firstPin.waitFor({timeout:12000});await otherPin.waitFor({timeout:12000});
 } catch(error) {
  const state=await page.evaluate(()=>({
   map:Boolean(window.testMap),
   handlers:Object.keys(window.testMap?.handlers||{}),
   overlay:Boolean(window.testMap?.overlay),
   lifecycle:window.mapTestLifecycle,
   pins:document.querySelectorAll('.nh-google-react-pin').length,
   stage:document.querySelector('.nh-map-stage')?.textContent,
   searchError:document.querySelector('.search-empty-container')?.textContent,
  }));
  throw new Error(`${error.message}\n${JSON.stringify({state,errors,consoleErrors:consoleErrors.slice(-7)})}`);
 }
 assert.equal(await page.locator('.nh-google-react-pin').count(),2,'Pins share exact coordinates and omit missing ones');
 assert.equal(await page.getByRole('button',{name:/^Xem Nhà trọ thiếu tọa độ,/}).count(),0);
 assert.notEqual((await firstPin.boundingBox()).x,(await otherPin.boundingBox()).x);
 await page.getByRole('button',{name:'Xem vị trí Nhà trọ ở vị trí khác – Studio',exact:true}).click();
 await page.getByRole('button',{name:/^Xem Nhà trọ ở vị trí khác,/,pressed:true}).waitFor();
 await page.waitForFunction(()=>window.testMap.center.lat===21.025);
 await firstPin.focus();await page.keyboard.press('Enter');
 const popup=page.getByRole('region',{name:'Phòng tại Nhà trọ kiểm thử',exact:true});
 const links=popup.getByRole('link',{name:'Xem chi tiết',exact:true});
 await links.first().waitFor();
 assert.equal(await links.getAttribute('href'),'/properties/detail?propertyId=12&roomTypeId=34');
 await popup.getByRole('button',{name:'Loại phòng tiếp theo'}).click();
 await page.waitForFunction(()=>document.querySelector('.nh-google-room-popup .nh-popup-cta')?.getAttribute('href')==='/properties/detail?propertyId=12&roomTypeId=35');
 await page.keyboard.press('Escape');
 await popup.waitFor({state:'detached'});
 assert.ok(await firstPin.evaluate(el=>document.activeElement===el));
 await firstPin.click();
 await page.getByRole('button',{name:'Vệ tinh',exact:true}).click();assert.equal(await page.evaluate(()=>window.testMap.view),'hybrid');
 for(const width of [375,768,1024,1440]){await page.setViewportSize({width,height:1000});await page.locator('.nh-map-explorer').screenshot({path:path.resolve(__dirname,`../../target/google-room-map/${width}.png`)});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Fits '+width);}
 await page.evaluate(()=>document.documentElement.style.zoom='2');assert.ok(await page.locator('.nh-map-layers button').first().isVisible());await page.evaluate(()=>document.documentElement.style.zoom='1');
 await page.locator('.nh-map-layers').getByRole('button',{name:'Bản đồ',exact:true}).focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>window.testMap.view),'roadmap');
 assert.equal(await page.locator('.nh-google-canvas .nh-map-landmark-label').count(),4);
 await page.locator('.nh-google-canvas').getByRole('button',{name:'Học viện Tài chính',exact:true}).focus();
 await page.keyboard.press('Enter');
 await page.getByRole('button',{name:'Tìm phòng quanh trường này',exact:true}).click();
 await page.waitForURL(url=>url.searchParams.get('originLat')==='21.0212183'&&url.searchParams.get('radiusKm')==='2');
 await page.waitForFunction(()=>window.testSearchCircle?.radius===2000);
 assert.equal(await page.locator('.nh-google-canvas .nh-map-landmark-label.is-selected').innerText(),'HVTC');
 await page.getByRole('button',{name:'Dùng OpenStreetMap',exact:true}).click();
 await page.locator('.leaflet-container').waitFor();
 assert.equal(await page.locator('.nh-map-landmark-marker .is-selected').innerText(),'HVTC');
 assert.equal(await page.evaluate(()=>window.testSearchCircle.map),null);
 await page.getByRole('button',{name:'Dùng Google Maps',exact:true}).click();
 await page.waitForFunction(()=>window.testSearchCircle?.map && window.testSearchCircle.radius===2000);
 await page.getByRole('button',{name:'Xem vị trí Nhà trọ kiểm thử – Phòng gác lửng',exact:true}).waitFor();
 await page.evaluate(()=>window.dispatchEvent(new Event('hlrcs:google-maps-auth-error')));await page.locator('.leaflet-container').waitFor();assert.equal(await page.locator('.nh-map-list-card.is-selected').count(),1);
 assert.equal(await page.locator('.nh-map-landmark-marker .is-selected').innerText(),'HVTC');
 assert.equal(await page.evaluate(()=>window.testSearchCircle.map),null);
 await page.evaluate(()=>sessionStorage.setItem('hlrcs_access_token','google-fixture'));await page.goto(base+'/host/property/new');await page.locator('#name').fill('Nhà trọ Google');await page.locator('#description').fill('Nhà trọ đầy đủ thông tin, sạch sẽ và thoáng mát.');await page.locator('#managerName').fill('Chủ trọ kiểm thử');await page.locator('#contactPhone').fill('0912345678');await page.getByRole('button',{name:/Tiếp tục/}).click();
 const picker=page.getByRole('region',{name:'Bản đồ chọn vị trí nhà trọ',exact:true});
 await picker.locator('.nh-google-react-mount').first().waitFor();
 await page.waitForFunction(()=>Boolean(window.testMap?.handlers.click?.length && document.querySelector('.registration-map-shell button[aria-label="Xem vị trí các ghim"]:not(:disabled)')));
 await page.locator('#addressDetail').fill('Giữ địa chỉ đã nhập');
 await picker.locator('.nh-google-canvas').click({position:{x:200,y:230}});
 await picker.getByRole('button',{name:'Vị trí nhà trọ',exact:true}).waitFor();
 await page.waitForFunction(()=>window.testMap.center.lat===21.02 && window.testMarkers.at(-1).position.lng===105.53);
 await page.evaluate(()=>{const marker=window.testMarkers.at(-1);marker.position={lat:21.03,lng:105.54};marker.emit('gmp-dragend');});
 await page.waitForFunction(()=>window.testMap.center.lat===21.03);
 await page.locator('#property-pasted-address').fill('21.0196169, 105.5517238');
 await page.getByRole('button',{name:'Đặt ghim & điền thông tin',exact:true}).click();
 await page.waitForFunction(()=>{
  const center=window.testMap.center, pin=window.testMarkers.at(-1).position;
  return center.lat===21.0196169 && center.lng===105.5517238 && pin.lat===center.lat && pin.lng===center.lng;
 });
 assert.equal(await picker.getByRole('button',{name:'Vị trí nhà trọ',exact:true}).count(),1);
 for(const width of [375,768,1024,1440]){
  await page.setViewportSize({width,height:1000});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Picker fits '+width);
 }
 await page.evaluate(()=>window.dispatchEvent(new Event('hlrcs:google-maps-auth-error')));await page.locator('.leaflet-container').waitFor();assert.equal(await page.locator('#addressDetail').inputValue(),'Giữ địa chỉ đã nhập');assert.equal(await page.locator('.nh-map-marker').count(),1);assert.deepEqual(errors,[]);
 console.log('PASS google-map-react with mocked Google SDK: coordinate groups, price pins, popup/router links, card focus, layers, keyboard, four widths, 200% zoom, location picker and authorization fallback.');
 }finally{await browser.close();}})().catch(e=>{console.error(String(e.stack || e).replace(/AIza[\w-]+/g,'[redacted]'));process.exitCode=1;});
