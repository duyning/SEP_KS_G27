import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import VietMapLayer from './components/VietMapLayer.jsx';
import { VIETMAP_KEY, vietmapSatelliteUrl } from './services/map-provider.js';
import { bindMobileSearchMap } from './services/mobile-search-map-bridge.js';
import { AREA_CENTERS } from './services/property-registration.js';
import 'leaflet/dist/leaflet.css';
import './styles/mobile-search-map.css';

const center = AREA_CENTERS['Tân Xã'];
const zoom = 14;
const initialView = import.meta.env.VITE_MAP_DEFAULT_VIEW === 'satellite' ? 'satellite' : 'street';

function SatelliteLayer({ onReady, onFailure }) {
  const timer = useRef(null);
  const firstTile = useRef(false);
  useEffect(() => {
    timer.current = setTimeout(onFailure, 15_000);
    return () => clearTimeout(timer.current);
  }, [onFailure]);
  return (
    <TileLayer
      url={vietmapSatelliteUrl(VIETMAP_KEY)}
      attribution="&copy; <a href='https://vietmap.vn/'>VIETMAP</a>"
      maxZoom={19}
      eventHandlers={{
        loading: () => { firstTile.current = false; },
        tileload: () => { firstTile.current = true; },
        load: () => {
          clearTimeout(timer.current);
          if (firstTile.current) onReady();
          else onFailure();
        },
      }}
    />
  );
}

function SearchMapLayers({ send }) {
  const map = useMap();
  const [layer, setLayer] = useState({ view: initialView, fallback: false });
  useEffect(() => {
    map.attributionControl.setPosition('topleft');
    window.__NESThubMap = bindMobileSearchMap(map, {
      center, zoom, send,
      setLayer: view => {
        if (view === 'street' || view === 'satellite') setLayer({ view, fallback: false });
      },
    });
    send({ type: 'ready', mode: initialView });
    return () => { delete window.__NESThubMap; };
  }, [map, send]);

  const ready = () => send({ type: 'tiles-loaded', mode: layer.view });
  const fail = () => {
    if (layer.fallback) {
      send({ type: 'map-error' });
      return;
    }
    const nextView = layer.view === 'street' ? 'satellite' : 'street';
    send({ type: 'layer-fallback', mode: nextView });
    setLayer({ view: nextView, fallback: true });
  };
  return layer.view === 'satellite'
    ? <SatelliteLayer onReady={ready} onFailure={fail} />
    : <VietMapLayer view="street" revision={0} onLoading={() => {}} onReady={ready} onFailure={fail} />;
}

// Khởi tạo bản đồ tìm phòng nhúng trong ứng dụng di động và trả trạng thái về màn hình đang mở.
export function mountSearchMap(root, send) {
  if (!VIETMAP_KEY) {
    send({ type: 'map-error', reason: 'missing-vietmap-config' });
    return;
  }
  createRoot(root, { onUncaughtError: () => send({ type: 'map-error' }) }).render(
    <MapContainer
      className="mobile-search-map"
      center={center}
      zoom={zoom}
      minZoom={5}
      maxZoom={19}
      maxBounds={[[-85.051129, -180], [85.051129, 180]]}
      maxBoundsViscosity={1}
      zoomControl={false}
    >
      <SearchMapLayers send={send} />
    </MapContainer>
  );
}
