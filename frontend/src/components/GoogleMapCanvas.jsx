/*
 * Module Bản đồ và địa chỉ · Web React.
 * Cung cấp thành phần giao diện xử lý Google · bản đồ.
 * Phụ thuộc nội bộ gồm «GoogleRoomMap.jsx», «MotionUI.jsx», «google-maps.js», «map-provider.js».
 * Được tham chiếu từ «AccommodationMap.jsx», «SearchMapWorkspace.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MapFallback», «MapErrorBoundary», «getDerivedStateFromError», «render», «GoogleMapCanvas», «release», «disposeMarker».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * GoogleMapCanvas.jsx · F00176 · docs/modules/M09.md.
 */
import { Component, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Focus, Map, Satellite } from 'lucide-react';
import { MotionButton } from './motion/MotionUI.jsx';
import GoogleRoomMap from './GoogleRoomMap.jsx';
import { loadGoogleMaps, GOOGLE_MAPS_KEY, GOOGLE_MAPS_MAP_ID } from '../services/google-maps.js';
import { MAP_PROVIDER } from '../services/map-provider.js';

export const googleMapsEnabled = MAP_PROVIDER === 'google';

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{children}» từ bên gọi.
 */
function MapFallback({children}){
  return <><p className="accommodation-map-status" role="status">Google Maps chưa khả dụng. Đang dùng OpenStreetMap; thông tin bạn nhập được giữ nguyên.</p>{children}</>;
}
// SDK failures must remain local to the map, including errors raised in React effects.
/* Tổ chức phương thức và trạng thái cho bản đồ. */
class MapErrorBoundary extends Component {
  state={failed:false};
  /* Đọc hoặc tra cứu «getDerivedStateFromError» trong phạm vi Google · bản đồ. */
  static getDerivedStateFromError(){return {failed:true};}
  /* Các điều kiện ảnh hưởng đến kết quả gồm «this.state.failed». */
  render(){return this.state.failed?<MapFallback>{this.props.fallback}</MapFallback>:this.props.children;}
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «props.browse || props.onSelect».
 * Nhận «props» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function GoogleMapCanvas(props){
  return <MapErrorBoundary fallback={props.fallback}>
    {props.browse || props.onSelect
      ? <GoogleRoomMap {...props} fallback={<MapFallback>{props.fallback}</MapFallback>}/>
      : <GoogleMapRuntime {...props}/>}
  </MapErrorBoundary>;
}
// Google's cleanup can also throw after authorization failure. Attempt every release.
/*
 * Điểm gọi chính gồm «action».
 * Nhận «action» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «disposeMarker».
 * H00520 được tham chiếu từ disposeMarker, GoogleMapRuntime.
 */
const release=action=>{try{action();}catch{/* A rejected SDK must not break unmount/fallback. */}};
/*
 * Điểm gọi chính gồm «item.listeners.forEach», «release», «listener.remove».
 * Nhận «item» từ bên gọi.
 * Điểm gọi trong mã gồm «GoogleMapRuntime».
 * H00521 được tham chiếu từ GoogleMapRuntime.
 */
const disposeMarker=item=>{item.listeners.forEach(listener=>release(()=>listener.remove()));release(()=>{item.marker.map=null;});};

/*
 * Điểm gọi chính gồm «document.createElementNS», «icon.setAttribute», «path.setAttribute», «icon.append».
 * Điểm gọi trong mã gồm «GoogleMapRuntime».
 * H00522 được tham chiếu từ GoogleMapRuntime.
 */
function createHouseIcon() {
  const namespace = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(namespace, 'svg');
  const attributes = {
    viewBox: '0 0 24 24', width: '20', height: '20', fill: 'none',
    stroke: 'currentColor', 'stroke-width': '2', 'aria-hidden': 'true',
  };
  for (const [name, value] of Object.entries(attributes)) icon.setAttribute(name, value);
  for (const shape of ['m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z', 'M9 21v-8h6v8']) {
    const path = document.createElementNS(namespace, 'path');
    path.setAttribute('d', shape);
    icon.append(path);
  }
  return icon;
}

// React owns the surrounding UI; Google alone owns the canvas and marker transforms.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «failed», «!active», «!host.current||!points.length».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [failed,preview]», «useEffect [ready,pointsKey]», «useEffect [ready,failed,markers,selectedKey,onSelect,preview]».
 * Điểm gọi chính gồm «useRef», «useState», «window.addEventListener», «loadGoogleMaps», «Promise.all», «maps.importLibrary».
 * Các lời gọi cập nhật gồm «setLoaded», «setTimeout», «setReady».
 * Xử lý lỗi qua «catch».
 * Trả về cây giao diện cho React render.
 */
function GoogleMapRuntime({ points=[], markers=[], onSelect, onMarkerSelect, selectedKey, focusRequest, focusPoint, label, fallback, preview=false }) {
  /* Giữ «host» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const host=useRef(), runtime=useRef(), latest=useRef();
  latest.current={points,markers,onSelect,onMarkerSelect,selectedKey,focusPoint};
  /* Trạng thái «ready» được cập nhật qua «setReady» trong «GoogleMapRuntime». K00335 · Nơi đặt lại gồm markFailed. */
  const [ready,setReady]=useState(false),[loaded,setLoaded]=useState(false),[failed,setFailed]=useState(false),[view,setView]=useState('roadmap'),[popup,setPopup]=useState(null);
  /*
   * Đồng bộ hoặc cập nhật «markFailed» trong phạm vi Google · bản đồ.
   * Các lời gọi cập nhật gồm «setFailed», «setReady», «setPopup».
   * Điểm gọi trong mã gồm «attempt», «fail».
   * H00524 được tham chiếu từ attempt, fail.
   */
  const markFailed=()=>{setFailed(true);setReady(false);setPopup(null);};
  /*
   * Điểm gọi chính gồm «action», «markFailed».
   * Nhận «action» từ bên gọi.
   * Xử lý lỗi qua «catch».
   * Điểm gọi trong mã gồm «GoogleMapRuntime», «fit», «click».
   * H00525 nhận thao tác từ E00286, E00287.
   */
  const attempt=action=>{try{action();}catch{markFailed();}};
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!r», «values.length===1», «values.length».
   * Điểm gọi chính gồm «attempt», «r.map.setCenter», «r.map.setZoom», «values.forEach», «bounds.extend», «r.map.fitBounds».
   * Điểm gọi trong mã gồm «GoogleMapRuntime».
   * H00526 nhận thao tác từ E00288.
   */
  const fit=()=>{
    const r=runtime.current;if(!r)return;
    const values=latest.current.points;
    attempt(()=>{
    if(values.length===1){r.map.setCenter({lat:values[0][0],lng:values[0][1]});r.map.setZoom(16);}
    else if(values.length){const bounds=new r.maps.LatLngBounds();values.forEach(p=>bounds.extend({lat:p[0],lng:p[1]}));r.map.fitBounds(bounds,80);}
    });
  };
  /* Hiệu ứng liên quan đến «markFailed», «window.addEventListener», «loadGoogleMaps» khi phụ thuộc thay đổi, gồm «failed», «preview». Hàm trả về phụ trách dọn dẹp. K00340 · Có nhánh dọn tài nguyên qua clearTimeout, window.removeEventListener, observer?.disconnect. */
  useEffect(()=>{
    if(failed)return;
    let active=true, observer, resize, timer, idle, click, auth;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «active».
     * Điểm gọi chính gồm «markFailed».
     * Điểm gọi trong mã gồm «GoogleMapRuntime».
     * H00527 được tham chiếu từ GoogleMapRuntime.
     */
    const fail=()=>{if(active)markFailed();};
    auth=fail;window.addEventListener('hlrcs:google-maps-auth-error',auth);
    (async()=>{
      try{
        const maps=await loadGoogleMaps();
        const [{Map:GoogleMap,InfoWindow},{AdvancedMarkerElement}]=await Promise.all([maps.importLibrary('maps'),maps.importLibrary('marker')]);
        if(!active)return;
        if(!host.current||!points.length){fail();return;}
        const map=new GoogleMap(host.current,{center:{lat:points[0][0],lng:points[0][1]},zoom:16,mapId:GOOGLE_MAPS_MAP_ID,mapTypeId:'roadmap',mapTypeControl:false,streetViewControl:false,fullscreenControl:!preview,zoomControl:!preview,gestureHandling:preview?'none':'cooperative',clickableIcons:!preview,keyboardShortcuts:!preview});
        runtime.current={map,maps,AdvancedMarkerElement,InfoWindow,items:new globalThis.Map()};
        fit();
        click=map.addListener('click',e=>attempt(()=>{if(e.latLng&&!e.placeId)latest.current.onSelect?.(e.latLng.lat(),e.latLng.lng());}));
        idle=map.addListener('tilesloaded',()=>{if(active){clearTimeout(timer);setLoaded(true);}});
        observer=new MutationObserver(()=>{if(host.current?.querySelector('.gm-err-container'))fail();});
        observer.observe(host.current,{childList:true,subtree:true});
        resize=new ResizeObserver(()=>{if(active)attempt(()=>maps.event.trigger(map,'resize'));});resize.observe(host.current);
        timer=setTimeout(fail,20000);
        setReady(true);
      }catch{fail();}
    })();
    return()=>{
      active=false;clearTimeout(timer);window.removeEventListener('hlrcs:google-maps-auth-error',auth);
      observer?.disconnect();resize?.disconnect();release(()=>idle?.remove());release(()=>click?.remove());
      const r=runtime.current;runtime.current=null;
      if(r){r.items.forEach(disposeMarker);release(()=>r.info?.close());release(()=>r.maps.event.clearInstanceListeners(r.map));}
    };
  },[failed,preview]);
  const pointsKey=JSON.stringify(points);
  /* Hiệu ứng liên quan đến «fit» khi phụ thuộc thay đổi, gồm «ready», «pointsKey». */
  useEffect(()=>{if(ready)fit();},[ready,pointsKey]);
  /* Hiệu ứng liên quan đến «attempt», «markers.map», «r.items.forEach» khi phụ thuộc thay đổi, gồm «ready», «failed», «markers», «selectedKey», «onSelect», «preview». K00342 · Có nhánh dọn tài nguyên qua disposeMarker. */
  useEffect(()=>{
    const r=runtime.current;if(!r||!ready||failed)return;
    attempt(()=>{
    const keys=new Set(markers.map(m=>m.id));
    r.items.forEach((item,key)=>{if(!keys.has(key)){disposeMarker(item);r.items.delete(key);}});
    for(const data of markers){
      let item=r.items.get(data.id);
      if(!item){
        const content=document.createElement('div');
        const marker=new r.AdvancedMarkerElement({map:r.map,position:{lat:data.point[0],lng:data.point[1]},title:data.title||'Vị trí nhà trọ',content,gmpClickable:!preview,gmpDraggable:Boolean(onSelect)});
        item={marker,content,listeners:[]};r.items.set(data.id,item);
        /*
         * Các điều kiện ảnh hưởng đến kết quả gồm «!current», «current.popup».
         * Điểm gọi chính gồm «attempt», «latest.current.markers.find», «latest.current.onMarkerSelect», «r.info.close», «document.createElement», «r.info.open».
         * Các lời gọi cập nhật gồm «setPopup».
         */
        const click=()=>attempt(()=>{
          const current=latest.current.markers.find(m=>m.id===data.id);if(!current)return;
          latest.current.onMarkerSelect?.(current.id);
          if(current.popup){r.info?.close();const node=document.createElement('div');r.info=new r.InfoWindow({content:node,maxWidth:290});setPopup({node,content:current.popup});r.info.open({map:r.map,anchor:marker});}
        });
        /*
         * Các điều kiện ảnh hưởng đến kết quả gồm «!position», «typeof position.lat==='function'», «typeof position.lng==='function'».
         * Điểm gọi chính gồm «attempt», «position.lat», «position.lng», «latest.current.onSelect».
         */
        const drag=()=>attempt(()=>{
          const position=marker.position;if(!position)return;
          const lat=typeof position.lat==='function'?position.lat():position.lat,lng=typeof position.lng==='function'?position.lng():position.lng;
          if(Number.isFinite(lat)&&Number.isFinite(lng))latest.current.onSelect?.(lat,lng);
        });
        marker.addEventListener('gmp-click',click);item.listeners.push({/* Điểm gọi chính gồm «marker.removeEventListener». */ remove:()=>marker.removeEventListener('gmp-click',click)});
        marker.addEventListener('gmp-dragend',drag);item.listeners.push({/* Điểm gọi chính gồm «marker.removeEventListener». */ remove:()=>marker.removeEventListener('gmp-dragend',drag)});
      }
      item.marker.position={lat:data.point[0],lng:data.point[1]};
      item.content.className=`nh-google-pin${data.price?' nh-google-price':''}${data.id===selectedKey?' is-selected':''}`;
      if(data.price)item.content.textContent=data.price;
      else if (!item.content.firstElementChild) item.content.replaceChildren(createHouseIcon());
    }
    });
  },[ready,failed,markers,selectedKey,onSelect,preview]);
  /* Hiệu ứng liên quan đến «attempt», «r.map.setCenter», «r.map.setZoom» khi phụ thuộc thay đổi, gồm «focusRequest», «ready», «failed». K00343 · Có nhánh dọn tài nguyên qua r.info?.close. */
  useEffect(()=>{const r=runtime.current,p=latest.current.focusPoint;if(r&&ready&&!failed&&focusRequest&&p)attempt(()=>{r.info?.close();r.map.setCenter({lat:p[0],lng:p[1]});r.map.setZoom(Math.max(15,r.map.getZoom()));});},[focusRequest,ready,failed]);
  if(failed)return <MapFallback>{fallback}</MapFallback>;
  return <div className="accommodation-map nh-google-map" role="region" aria-label={label||'Bản đồ Google Maps'}>
    <div className="nh-map-stage"><div ref={host} className="nh-google-canvas"/>
      {!preview && <div className="nh-map-layers" aria-label="Lớp nền bản đồ">
        <MotionButton type="button" aria-pressed={view==='roadmap'} className={view==='roadmap'?'active':''} /* «Bản đồ» · hiển thị phụ thuộc !preview · cập nhật qua setView. E00286 → H00525. */ onClick={()=>attempt(()=>{runtime.current?.map.setMapTypeId('roadmap');setView('roadmap');})}><Map size={17}/>Bản đồ</MotionButton>
        <MotionButton type="button" aria-pressed={view==='hybrid'} className={view==='hybrid'?'active':''} /* «Vệ tinh» · hiển thị phụ thuộc !preview · cập nhật qua setView. E00287 → H00525. */ onClick={()=>attempt(()=>{runtime.current?.map.setMapTypeId('hybrid');setView('hybrid');})}><Satellite size={17}/>Vệ tinh</MotionButton>
        <MotionButton type="button" aria-label="Xem vị trí các ghim" /* «Xem vị trí các ghim» · hiển thị phụ thuộc !preview · xét !r. E00288 → H00526. */ onClick={fit}><Focus size={17}/></MotionButton>
      </div>}
      {!preview && <div className="nh-map-hint">{onSelect?'Nhấn bản đồ hoặc kéo ghim để chọn vị trí':'Chạm ghim để xem phòng'} · Địa điểm xung quanh hiển thị theo mức thu phóng</div>}
      {!loaded&&<div className="nh-map-loading" role="status">Đang kết nối Google Maps…</div>}
    </div>{popup&&createPortal(popup.content,popup.node)}
  </div>;
}
