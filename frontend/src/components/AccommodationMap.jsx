/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý tìm phòng · bản đồ.
 * Phụ thuộc nội bộ gồm «GoogleMapCanvas.jsx», «NearbyMapPlaces.jsx», «VietMapLayer.jsx», «MotionUI.jsx», «map-location.js», «map-provider.js», «property-registration.js».
 * Được tham chiếu từ «OpenStreetPropertyMap.jsx», «VerificationLocationMap.jsx», «PropertyReviewStep.jsx», «mobile-property-map.jsx», «HostPropertyPage.jsx», «DetailPrototype.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «money», «focusPoints», «pinPrice», «priceIcon», «Viewport», «LocationMarker», «click».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AccommodationMap.jsx · F00139 · docs/modules/M05.md.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { availabilityWarning, formatDistance, withSearchOrigin } from '../services/search-origin.js';
import '../styles/location-search.css';
import L from 'leaflet';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { MapPin, ArrowUpRight, Building2, Check, Navigation, Expand, Minimize, Focus, Map as MapIcon, Satellite, Plus, Minus, Tags } from 'lucide-react';
import NearbyMapPlaces from './NearbyMapPlaces.jsx';
import GoogleMapCanvas, { googleMapsEnabled } from './GoogleMapCanvas.jsx';
import VietMapLayer from './VietMapLayer.jsx';
import { MAP_PROVIDER, VIETMAP_KEY, vietmapFailureMessage, vietmapSatelliteUrl } from '../services/map-provider.js';
import { Effects } from '@animate-ui/react/primitives/effects/effect';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import { MotionButton, AnimatePresence } from './motion/MotionUI.jsx';
import { motion, useIsPresent } from 'motion/react';
import { AREA_CENTERS } from '../services/property-registration.js';
import { roomCoordinates, directionsUrl, accommodationDetailUrl } from '../services/map-location.js';
import 'leaflet/dist/leaflet.css';
import '../styles/accommodation-map.css';

const icon = L.divIcon({className:'nh-map-marker',html:'<span class="nh-map-pin"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M9 21v-8h6v8"/></svg></span>',iconSize:[38,46],iconAnchor:[19,44],popupAnchor:[0,-42]});
export const propertyMarkerIcon=icon;
const streetUrl = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const streetAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  + (import.meta.env.VITE_MAP_TILE_ATTRIBUTION ? ` | ${import.meta.env.VITE_MAP_TILE_ATTRIBUTION}` : '');
// A configured, licensed imagery provider is required; a public URL alone does not grant usage rights.
const satelliteUrl = import.meta.env.VITE_MAP_SATELLITE_URL;
const satelliteAttribution = import.meta.env.VITE_MAP_SATELLITE_ATTRIBUTION;
const satelliteAvailable = Boolean(satelliteUrl && satelliteAttribution);
const labelsUrl = import.meta.env.VITE_MAP_LABELS_URL;
const labelsAttribution = import.meta.env.VITE_MAP_LABELS_ATTRIBUTION || '';
/*
 * Điểm gọi chính gồm «format».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «RoomPinPopup», «RoomsMap».
 * H00337 được tham chiếu từ RoomPinPopup, RoomsMap.
 */
const money = value => new Intl.NumberFormat('vi-VN').format(value);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «points.length === 1», «points.length > 1».
 * Nhận «map», «points» từ bên gọi.
 * Điểm gọi chính gồm «map.setView», «map.fitBounds».
 * Điểm gọi trong mã gồm «Viewport».
 * H00338 nhận thao tác từ E00022.
 */
function focusPoints(map, points) {
  if (points.length === 1) map.setView(points[0], 16, { animate: false });
  else if (points.length > 1) map.fitBounds(points, { paddingTopLeft: [32, 145], paddingBottomRight: [85, 45], maxZoom: 16, animate: false });
  else map.setView(AREA_CENTERS['Tân Xã'], 14, { animate: false });
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «rooms.length>1».
 * Nhận «rooms» từ bên gọi.
 * Điểm gọi chính gồm «rooms.map», «format».
 * Điểm gọi trong mã gồm «priceIcon», «RoomsMap».
 * H00339 được tham chiếu từ priceIcon, RoomsMap.
 */
function pinPrice(rooms) {
  const price = Math.min(...rooms.map(room => room.price));
  const text = new Intl.NumberFormat('vi-VN', {maximumFractionDigits:1}).format(price / 1000000);
  return `${rooms.length>1?'Từ ':''}${text} tr`;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «selected».
 * Nhận «rooms», «selected=false» từ bên gọi.
 * Điểm gọi chính gồm «L.divIcon», «pinPrice».
 * Điểm gọi trong mã gồm «RoomsMap».
 * H00340 được tham chiếu từ RoomsMap.
 */
function priceIcon(rooms, selected=false) {
  return L.divIcon({className:`nh-map-price-marker${selected?' is-selected':''}`,html:`<span>${pinPrice(rooms)}<span class="nh-map-price-unit">/tháng</span></span>`,iconSize:[108,38],iconAnchor:[54,42],popupAnchor:[0,-40]});
}

/*
 * Điểm gọi chính gồm «useMap», «useRef», «focusPoints», «observer.observe», «map.getContainer».
 * Nhận «{ points }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [map, key]», «useEffect [map]».
 */
function Viewport({ points }) {
  const map = useMap();
  const key = JSON.stringify(points);
  /* Giữ «latestPoints» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const latestPoints=useRef(points);latestPoints.current=points;
  /* Hiệu ứng liên quan đến «focusPoints» khi phụ thuộc thay đổi, gồm «map», «key». */
  useEffect(() => {
    focusPoints(map, points);
  }, [map, key]); // Key tracks values, avoiding viewport resets on unrelated renders.
  /* Hiệu ứng liên quan đến «map.invalidateSize», «focusPoints», «observer.observe» khi phụ thuộc thay đổi, gồm «map». Hàm trả về phụ trách dọn dẹp. K00015 · Có nhánh dọn tài nguyên qua observer.disconnect. */
  useEffect(() => {
    const observer = new ResizeObserver(() => { map.invalidateSize({ pan: false }); focusPoints(map, latestPoints.current); });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

/*
 * Điểm gọi chính gồm «useMapEvents».
 * Nhận «{ point, onSelect, title = 'Vị trí nhà trọ', hint = 'Kéo ghim để điều chỉnh vị trí nhà trọ.' }» từ bên gọi.
 */
export function LocationMarker({ point, onSelect, title = 'Vị trí nhà trọ', hint = 'Kéo ghim để điều chỉnh vị trí nhà trọ.' }) {
  useMapEvents({ /* Điểm gọi chính gồm «event.latlng.wrap», «onSelect». Nhận «event» · sự kiện từ bên gọi. */ click(event) {
    const value = event.latlng.wrap();
    onSelect(value.lat, value.lng);
  } });
  return point && <Marker position={point} icon={icon} draggable title={title} alt={title}
    eventHandlers={{ /* Điểm gọi chính gồm «wrap», «event.target.getLatLng», «onSelect». Nhận «event» · sự kiện từ bên gọi. */ dragend(event) { const value = event.target.getLatLng().wrap(); onSelect(value.lat, value.lng); } }}>
    <Popup>{hint}</Popup>
  </Marker>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «expanded», «reduce».
 * Nhận «{expanded}» từ bên gọi.
 * Điểm gọi chính gồm «useMotionTokens», «useShouldReduceMotion».
 * Trả về cây giao diện cho React render.
 */
function MapExpandIcon({expanded}) {
  const {transition,scale,blur}=useMotionTokens();const reduce=useShouldReduceMotion();
  return <span className="nh-map-tool-icon"><AnimatePresence initial={false} mode="popLayout"><motion.span key={expanded?'collapse':'expand'} initial={{opacity:0,scale:reduce?1:scale.icon,filter:blur.icon}} animate={{opacity:1,scale:1,filter:'blur(0px)',transition:transition.swap}} exit={{opacity:0,scale:reduce?1:scale.icon,filter:blur.icon,transition:transition.swap}}>{expanded?<Minimize size={20}/>:<Expand size={20}/>}</motion.span></AnimatePresence></span>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «expanded».
 * Nhận «{points,expanded,onExpand}» từ bên gọi.
 * Điểm gọi chính gồm «useMap», «useShouldReduceMotion».
 * Trả về cây giao diện cho React render.
 */
function MapTools({points,expanded,onExpand}) {
  const map=useMap(),reduce=useShouldReduceMotion();
  return <div className="nh-map-actions" ref={element=>{if(element)L.DomEvent.disableClickPropagation(element);}}>
    <MotionButton type="button" title="Xem vị trí các ghim" aria-label="Xem vị trí các ghim" /* «Xem vị trí các ghim» · xét points.length === 1. E00022 → H00338. */ onClick={()=>focusPoints(map,points)}><Focus size={20}/></MotionButton>
    <MotionButton type="button" title={expanded?'Thu gọn bản đồ':'Mở rộng bản đồ'} aria-label={expanded?'Thu gọn bản đồ':'Mở rộng bản đồ'} /* «expanded?'Thu gọn bản đồ':'Mở rộng bản đồ'» · điểm xử lý onExpand. E00023. */ onClick={onExpand}><MapExpandIcon expanded={expanded}/></MotionButton>
    <div className="nh-map-zoom"><MotionButton type="button" aria-label="Phóng to bản đồ" /* «Phóng to bản đồ» · điểm xử lý map.zoomIn. E00024. */ onClick={()=>map.zoomIn(1,{animate:!reduce})}><Plus size={22}/></MotionButton><MotionButton type="button" aria-label="Thu nhỏ bản đồ" /* «Thu nhỏ bản đồ» · điểm xử lý map.zoomOut. E00025. */ onClick={()=>map.zoomOut(1,{animate:!reduce})}><Minus size={22}/></MotionButton></div>
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «googleMapsEnabled && !props.osmOnly».
 * Nhận «props» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function MapCanvas(props) {
  if(googleMapsEnabled && !props.osmOnly)return <GoogleMapCanvas {...props} fallback={<LeafletMapCanvas {...props}/>}/>;
  return <LeafletMapCanvas {...props} useVietmap={MAP_PROVIDER==='vietmap'&&!props.osmOnly}/>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!preview&&(useVietmap||satelliteAvailable)&&import.meta.env.VITE_MAP_DEFAULT_VIEW==='satellite'», «!expanded», «view==='satellite'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [expanded]».
 * Điểm gọi chính gồm «useState», «useRef», «document.addEventListener», «vietmapSatelliteUrl», «vietmapFailureMessage».
 * Trả về cây giao diện cho React render.
 */
function LeafletMapCanvas({ points, children, label = 'Bản đồ vị trí nhà trọ', nearbyPoint, radiusArea, legend, useVietmap=false, preview=false }) {
  /* Trạng thái «state» được cập nhật qua «setState». K00021 · Nơi đặt lại gồm loading, failVietmap, events.load. */
  const [state,setState]=useState('loading');
  /* Trạng thái «vietmapFailed» được cập nhật qua «setVietmapFailed». K00022 · Nơi đặt lại gồm failVietmap. */
  const [vietmapFailed,setVietmapFailed]=useState({});
  /* Trạng thái «view» được cập nhật qua «setView». K00023 · Nơi đặt lại gồm failVietmap. */
  const [view,setView]=useState(!preview&&(useVietmap||satelliteAvailable)&&import.meta.env.VITE_MAP_DEFAULT_VIEW==='satellite'?'satellite':'street');
  const vietmapActive=useVietmap&&!vietmapFailed[view];
  const hasSatellite=(useVietmap&&!vietmapFailed.satellite)||satelliteAvailable;
  /* Trạng thái «showLabels» được cập nhật qua «setShowLabels». */
  const [showLabels,setShowLabels]=useState(true),[expanded,setExpanded]=useState(false),[revision,setRevision]=useState(0);
  /* Giữ «timer» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const timer=useRef();const failures=useRef(false);const shell=useRef();const expandButton=useRef();
  /* Hiệu ứng liên quan đến «clearTimeout» với danh sách phụ thuộc rỗng. K00031 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  /* Hiệu ứng liên quan đến «setExpanded», «filter», «shell.current.querySelectorAll» khi phụ thuộc thay đổi, gồm «expanded». Hàm trả về phụ trách dọn dẹp. K00032 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(()=>{
    if(!expanded)return;
    const previous=document.body.style.overflow;document.body.style.overflow='hidden';
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key==='Escape'», «event.key==='Tab'», «event.shiftKey&&document.activeElement===first».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «expandButton.current.focus», «filter», «shell.current.querySelectorAll», «element.getClientRects», «controls.at», «event.preventDefault».
     * Các lời gọi cập nhật gồm «setExpanded».
     */
    const close=event=>{
      if(event.key==='Escape'){setExpanded(false);expandButton.current?.focus();}
      if(event.key==='Tab'){
        const controls=[...shell.current.querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]')].filter(element=>element.getClientRects().length);
        const first=controls[0],last=controls.at(-1);
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
      }
    };
    document.addEventListener('keydown',close);
    return()=>{document.body.style.overflow=previous;document.removeEventListener('keydown',close);};
  },[expanded]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «vietmapActive».
   * Điểm gọi chính gồm «clearTimeout», «failVietmap».
   * Các lời gọi cập nhật gồm «setState», «setTimeout».
   * H00350 nhận thao tác từ E00034.
   */
  function loading(){clearTimeout(timer.current);failures.current=false;setState('loading');timer.current=setTimeout(()=>{if(vietmapActive)failVietmap();else setState('error');},15000);}
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «view==='satellite'».
   * Nhận «status» · trạng thái từ bên gọi.
   * Điểm gọi chính gồm «clearTimeout».
   * Các lời gọi cập nhật gồm «setVietmapFailed», «setView», «setState».
   * Điểm gọi trong mã gồm «loading», «tileerror».
   * H00351 nhận thao tác từ E00028.
   */
  function failVietmap(status){clearTimeout(timer.current);setVietmapFailed(value=>({...value,[view]:{status}}));if(view==='satellite')setView('street');setState('loading');}
  const events={loading,/* Các điều kiện ảnh hưởng đến kết quả gồm «failures.current». Điểm gọi chính gồm «clearTimeout». Các lời gọi cập nhật gồm «setState». */ load:()=>{clearTimeout(timer.current);setState(failures.current?'error':'ready');},/* Các điều kiện ảnh hưởng đến kết quả gồm «vietmapActive». Điểm gọi chính gồm «clearTimeout», «failVietmap». Các lời gọi cập nhật gồm «setState». */ tileerror:()=>{failures.current=true;clearTimeout(timer.current);if(vietmapActive)failVietmap();else setState('error');}};
  const url=view==='satellite'?(vietmapActive?vietmapSatelliteUrl(VIETMAP_KEY):satelliteUrl):streetUrl;
  const attribution=vietmapActive?'&copy; <a href="https://vietmap.vn/">VIETMAP</a>':view==='satellite'?satelliteAttribution:streetAttribution;
  return <div ref={shell} className={`accommodation-map${expanded?' accommodation-map-expanded':''}`} role="region" aria-label={label}>
    <div className="nh-map-stage">
      <MapContainer center={preview ? points[0] : AREA_CENTERS['Tân Xã']} zoom={preview ? 16 : 14} minZoom={3} maxZoom={19} maxBounds={[[-85.051129,-180],[85.051129,180]]} maxBoundsViscosity={1} scrollWheelZoom={false} zoomControl={false}
        dragging={!preview} doubleClickZoom={!preview} touchZoom={!preview} boxZoom={!preview} keyboard={!preview}>
        {vietmapActive&&view==='street'?<VietMapLayer view={view} revision={revision} /* hiển thị phụ thuộc nhánh của vietmapActive&&view==='street' · cập nhật qua setState. E00026. Setter cục bộ, xem effect khi giá trị đổi. */ onLoading={()=>setState('loading')} /* hiển thị phụ thuộc nhánh của vietmapActive&&view==='street' · cập nhật qua setState. E00027. Setter cục bộ, xem effect khi giá trị đổi. */ onReady={()=>setState('ready')} /* hiển thị phụ thuộc nhánh của vietmapActive&&view==='street' · xét view==='satellite' · cập nhật qua setVietmapFailed, setView, setState. E00028 → H00351. */ onFailure={failVietmap}/>:
          <TileLayer key={`${vietmapActive?'vietmap':'osm'}-${view}-${revision}`} url={url} attribution={attribution} maxZoom={19} keepBuffer={1} eventHandlers={events}/>}
        {!vietmapActive&&view==='satellite'&&showLabels&&labelsUrl&&<TileLayer key={`labels-${revision}`} url={labelsUrl} attribution={labelsAttribution} maxZoom={19} keepBuffer={1} zIndex={2}/>}
        <Viewport points={points}/>
        {radiusArea && <Circle center={radiusArea.center} radius={radiusArea.meters} pathOptions={{ color: '#6d348c', fillOpacity: 0.13 }} interactive={false} />}
        {children}
        {!preview && <><NearbyMapPlaces point={nearbyPoint===undefined?points[0]:nearbyPoint}/>
          <MapTools points={points} expanded={expanded} /* hiển thị phụ thuộc !preview · cập nhật qua setExpanded. E00029. Setter cục bộ, xem effect khi giá trị đổi. */ onExpand={()=>{expandButton.current=document.activeElement;setExpanded(value=>!value);}}/></>}
      </MapContainer>
      {!preview && <div className={`nh-map-layers${!hasSatellite?' nh-map-layers-street':''}`} aria-label="Lớp nền bản đồ">
        <MotionButton type="button" aria-pressed={view==='street'} className={view==='street'?'active':''} /* «Bản đồ» · hiển thị phụ thuộc !preview · cập nhật qua setView, setState. E00030. */ onClick={()=>{if(view!=='street'){setView('street');setState('loading');}}}><MapIcon size={17}/>Bản đồ</MotionButton>
        {hasSatellite&&<MotionButton type="button" aria-pressed={view==='satellite'} className={view==='satellite'?'active':''} title="Xem ảnh vệ tinh" /* «Xem ảnh vệ tinh» · hiển thị phụ thuộc hasSatellite · cập nhật qua setView, setState. E00031. */ onClick={()=>{if(view!=='satellite'){setView('satellite');setState('loading');}}}><Satellite size={17}/>Vệ tinh</MotionButton>}
        {!vietmapActive&&view==='satellite'&&labelsUrl&&<MotionButton type="button" aria-pressed={showLabels} title="Tên đường và địa điểm" /* «Tên đường và địa điểm» · hiển thị phụ thuộc !vietmapActive&&view==='satellite'&&labelsUrl · cập nhật qua setShowLabels. E00032. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setShowLabels(value=>!value)}><Tags size={17}/><span>Nhãn</span></MotionButton>}
      </div>}
      {!preview && <div className="nh-map-hint">{legend ?? <><span className="nh-map-legend-pin"/>Vị trí nhà trọ <span>· Chạm ghim để xem thông tin</span></>}</div>}
      {state==='loading'&&<div className="nh-map-loading" role="status">Đang tải bản đồ…</div>}
    </div>
    {useVietmap&&vietmapFailed[view]&&<div className="accommodation-map-status" role="status"><span>{vietmapFailureMessage(vietmapFailed[view].status)} Đang dùng OpenStreetMap. Vị trí đã chọn được giữ nguyên.</span><MotionButton type="button" /* «Thử lại VietMap» · hiển thị phụ thuộc useVietmap&&vietmapFailed[view] · cập nhật qua setRevision, setState, setVietmapFailed. E00033. */ onClick={()=>{setRevision(value=>value+1);setState('loading');setVietmapFailed(value=>({...value,[view]:false}));}}>Thử lại VietMap</MotionButton></div>}
    {state==='error'&&<div className="accommodation-map-status" role="status"><span>Chưa tải được đầy đủ nền bản đồ.</span><div><MotionButton type="button" /* «Thử lại» · hiển thị phụ thuộc state==='error' · xét vietmapActive · cập nhật qua setRevision, setState, setTimeout. E00034 → H00350. */ onClick={()=>{loading();setRevision(value=>value+1);}}>Thử lại</MotionButton>{view==='satellite'&&<MotionButton type="button" /* «Dùng bản đồ đường phố» · hiển thị phụ thuộc view==='satellite' · cập nhật qua setView, setState. E00035. */ onClick={()=>{setView('street');setState('loading');}}>Dùng bản đồ đường phố</MotionButton>}</div></div>}
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!point».
 * Nhận «{ room, osmOnly = false }» từ bên gọi.
 * Điểm gọi chính gồm «roomCoordinates», «directionsUrl».
 * Trả về cây giao diện cho React render.
 */
export function RoomLocationMap({ room, osmOnly = false }) {
  const point = roomCoordinates(room);
  if (!point) return <p className="accommodation-map-empty">Nhà trọ chưa cập nhật vị trí ghim trên bản đồ.</p>;
  return <><MapCanvas osmOnly={osmOnly} points={[point]} markers={[{id:"property",point,title:room.propertyName,popup:<div>{room.address}</div>}]}><Marker position={point} icon={icon} title={room.propertyName}><Popup>{room.address}</Popup></Marker></MapCanvas>
    <a className="accommodation-map-directions" /* «Chỉ đường» · Đích theo href. E00036 → H02868. */ href={directionsUrl(...point)} target="_blank" rel="noopener noreferrer">Chỉ đường</a></>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!request||!room».
 * Nhận «{room,request}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [map,request]».
 * Điểm gọi chính gồm «useMap», «map.closePopup», «map.setView», «roomCoordinates», «map.getZoom».
 */
function SelectedRoomFocus({room,request}) {
  const map=useMap();
  /* Hiệu ứng liên quan đến «map.closePopup», «map.setView», «roomCoordinates» khi phụ thuộc thay đổi, gồm «map», «request». */
  useEffect(()=>{
    if(!request||!room)return;
    // Card selection positions the map immediately; Leaflet owns marker popup panning.
    map.closePopup();
    map.setView(roomCoordinates(room),Math.max(map.getZoom(),15),{animate:false});
  },[map,request]);
  return null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!room.imageUrl||failed».
 * Nhận «{room}» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 * Trả về cây giao diện cho React render.
 */
function RoomMapPhoto({room}) {
  /* Trạng thái «failed» được cập nhật qua «setFailed». */
  const [failed,setFailed]=useState(false);
  if(!room.imageUrl||failed)return <span className="nh-room-photo-placeholder"><Building2 size={25}/></span>;
  return <img src={room.imageUrl} alt="" loading="lazy" /* cập nhật qua setFailed. E00037. Setter cục bộ, xem effect khi giá trị đổi. */ onError={()=>setFailed(true)}/>;
}

/*
 * Điểm gọi chính gồm «rooms.map», «money», «formatDistance», «withSearchOrigin», «accommodationDetailUrl».
 * Nhận «{rooms,origin}» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function RoomPinPopup({rooms,origin}) {
  return <div className="accommodation-map-popup">
    {rooms.map(room => <article key={room.roomTypeId}>
      {room.imageUrl && <img src={room.imageUrl} alt="" loading="lazy" /* hiển thị phụ thuộc room.imageUrl. E00038. */ onError={event => { event.currentTarget.hidden = true; }}/>}
      <strong>{room.propertyName} – {room.roomTypeName}</strong>
      <p>{money(room.price)} đ/tháng</p>
      {room.address && <p>{room.address}</p>}
      {origin && <p>Khoảng cách: {formatDistance(room.distanceKm)}</p>}
      <Link /* «Xem chi tiết phòng» · Đích theo to. E00039 → H03382, H02869. */ to={withSearchOrigin(accommodationDetailUrl(room),origin)}>Xem chi tiết phòng</Link>
    </article>)}
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduce».
 * Nhận «{room,origin}» từ bên gọi.
 * Điểm gọi chính gồm «useMotionTokens», «useShouldReduceMotion», «useIsPresent», «withSearchOrigin», «accommodationDetailUrl».
 * Trả về cây giao diện cho React render.
 */
function SelectedRoomSummary({room,origin}) {
  const {spring,transition,shift,blur}=useMotionTokens();
  const reduce=useShouldReduceMotion(),present=useIsPresent();
  return <motion.div className="nh-map-selection" inert={!present||undefined} aria-hidden={!present||undefined} initial={{opacity:0,y:reduce?0:shift.step,filter:blur.surface}} animate={{opacity:1,y:0,filter:'blur(0px)',transition:spring.pop}} exit={{opacity:0,y:reduce?0:shift.handoff,filter:blur.surface,transition:transition.dismiss}}><span className="nh-map-selection-icon"><MapPin size={20}/></span><div><small>ĐANG XEM VỊ TRÍ</small><strong>{room.propertyName} – {room.roomTypeName}</strong></div><Link /* «Chi tiết phòng» · Đích theo to. E00040 → H03382, H02869. */ to={withSearchOrigin(accommodationDetailUrl(room),origin)}>Chi tiết phòng<ArrowUpRight size={17}/></Link></motion.div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!groups.has(key)», «!located.length», «properties.length===1».
 * Nhận «{ rooms, origin }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «useMotionTokens», «rooms.filter», «located.find», «join», «roomCoordinates».
 * Trả về cây giao diện cho React render.
 */
export default function RoomsMap({ rooms, origin }) {
  /* Trạng thái «selectedId» được cập nhật qua «setSelectedId». K00039 · Nơi đặt lại gồm click. */
  const [selectedId,setSelectedId]=useState(null);
  /* Trạng thái «focusRequest» được cập nhật qua «setFocusRequest». */
  const [focusRequest,setFocusRequest]=useState(0);
  const {spring,shift,stagger,scale,blur}=useMotionTokens();
  const located=rooms.filter(roomCoordinates);
  const selected=located.find(room=>room.roomTypeId===selectedId);
  const groups=new Map();
  for(const room of located){const key=roomCoordinates(room).join(',');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(room);}
  if(!located.length)return <p className="accommodation-map-empty" role="status">Các phòng trên trang này chưa có tọa độ hợp lệ. Hãy xem danh sách hoặc chuyển trang.</p>;
  const pins=[...groups.entries()].map(([id,group])=>{
    const properties=[...new Set(group.map(room=>room.propertyName))];
    return {
      id,
      point:roomCoordinates(group[0]),
      title:properties.length===1?properties[0]:`${properties.length} nhà trọ cùng vị trí`,
      price:`${pinPrice(group)}/tháng`,
      popup:<RoomPinPopup rooms={group} origin={origin}/>,
    };
  });
  return <section className="nh-map-explorer" aria-label="Khám phá phòng trên bản đồ">
    <header className="nh-map-explorer-heading"><div><span className="nh-map-eyebrow"><Navigation size={14}/>KHÁM PHÁ KHU VỰC</span><h3>Tìm một nơi để gọi là nhà</h3><p>Chọn phòng, xem vị trí và khám phá khu vực xung quanh.</p></div><span className="nh-map-total"><Building2 size={17}/>{new Set(located.map(room=>room.propertyId)).size} nhà trọ <span>· {located.length} loại phòng</span></span></header>
    <div className="nh-map-workspace">
      <aside className="nh-map-room-panel" aria-label="Phòng có vị trí trên trang này"><div className="nh-map-panel-heading"><strong>Phòng trên bản đồ</strong><span>Chọn thẻ để định vị</span></div>
        <div className="nh-map-room-list"><Effects asChild fade slide={{offset:shift.step}} zoom={{initialScale:scale.menu}} blur={{initialBlur:parseFloat(blur.surface.replace('blur(',''))}} holdDelay={stagger.stack*1000} transition={spring.entrance}>
          {located.map(room=><article key={room.roomTypeId} className={`nh-map-room-card${selectedId===room.roomTypeId?' selected':''}`}>
            <MotionButton type="button" className="nh-map-room-choice" tapScale={scale.choice} aria-pressed={selectedId===room.roomTypeId} aria-label={`Xem vị trí ${room.propertyName} – ${room.roomTypeName}`} /* cập nhật qua setSelectedId, setFocusRequest. E00041. */ onClick={()=>{setSelectedId(room.roomTypeId);setFocusRequest(value=>value+1);}}>
              <span className="nh-map-room-photo"><RoomMapPhoto room={room}/>{selectedId===room.roomTypeId&&<span className="nh-map-chosen"><Check size={13}/></span>}</span>
              <span className="nh-map-room-copy"><span className="nh-map-card-title">{room.propertyName}</span><span className="nh-map-card-type">{room.roomTypeName}</span><span className="nh-map-card-address"><MapPin size={12}/>{room.address||'Chưa cập nhật địa chỉ'}</span>{origin&&<span>Khoảng cách: {formatDistance(room.distanceKm)}</span>}{room.availabilityStale===true&&<span className="accommodation-freshness">{availabilityWarning}</span>}<span className="nh-map-card-price">{money(room.price)} đ <small>/tháng</small></span></span>
            </MotionButton>
          </article>)}
        </Effects></div>
        <footer className="nh-map-panel-footer"><span className="nh-map-legend-pin"/>{located.length}/{rooms.length} loại phòng có tọa độ trên trang này</footer>
      </aside>
      <div className="nh-map-explorer-canvas"><MapCanvas browse points={pins.map(pin=>pin.point)} nearbyPoint={selected?roomCoordinates(selected):undefined}
 markers={pins}
 selectedKey={selected?roomCoordinates(selected).join(','):null} /* cập nhật qua setSelectedId. E00042. */ onMarkerSelect={id=>setSelectedId(groups.get(id)[0].roomTypeId)} focusRequest={focusRequest} focusPoint={selected?roomCoordinates(selected):null}>
        <SelectedRoomFocus room={selected} request={focusRequest}/>
        {[...groups.entries()].map(([key,group])=><Marker key={key} position={roomCoordinates(group[0])} icon={priceIcon(group,group.some(room=>room.roomTypeId===selectedId))} title={group[0].propertyName} eventHandlers={{/* Xử lý «click» trong phạm vi tìm phòng · bản đồ. Các lời gọi cập nhật gồm «setSelectedId». */ click:()=>setSelectedId(group[0].roomTypeId)}}>
          <Popup maxHeight={190}><RoomPinPopup rooms={group} origin={origin}/></Popup>
        </Marker>)}
      </MapCanvas></div>
    </div>
    <div className="nh-map-selection-slot" aria-live="polite"><AnimatePresence initial={false} mode="wait">{selected?<SelectedRoomSummary key={selected.roomTypeId} room={selected} origin={origin}/>:<div className="nh-map-selection-empty"><Focus size={18}/><span>Chọn một thẻ phòng hoặc ghim giá để bắt đầu khám phá.</span></div>}</AnimatePresence></div>
  </section>;
}
