/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Màn hình Trang chủ NestHub: tích hợp phân cấp quảng cáo 4 cấp độ cho khu vực "Nhà trọ nổi bật":
 *   - Tối đa 1 Nhà trọ Cao cấp (PREMIUM) hiển thị dạng Banner lớn 60/40 (thư viện 3 ảnh thực tế + thông tin & CTA).
 *   - Các nhà trọ còn lại (PREMIUM phụ, FEATURED tím, BASIC teal, NORMAL trắng) hiển thị trong Grid 3 cột gọn gàng.
 *   - Lắng nghe sự kiện realtime (property.*, room.*) để tự động làm mới ngay sau khi thanh toán payOS thành công.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useFavoriteActions } from '../../context/FavoritesContext.jsx';
import FavoriteNotice from '../../components/FavoriteNotice.jsx';
import useRealtime from '../../hooks/useRealtime.js';
import PropertyPremiumBanner from '../../components/property/PropertyPremiumBanner.jsx';
import PropertyTierCard from '../../components/property/PropertyTierCard.jsx';
import { splitHeroAndGridItems } from '../../components/advertising/AdvertisementTierConfig.js';
import {
  fetchPublicProperties,
  filterPublicProperties,
  normalizeLocation,
  homeRoomType,
  sortHomeProperties,
} from '../../services/public-properties.js';
import HomePrototype from './HomePrototype.jsx';
import '../../styles/home-landing.css';
import '../../styles/home-prototype.css';
import '../../styles/home-prototype-integration.css';
import '../../styles/home-mobile.css';
import '../../styles/advertising-tiers.css';
import '../../styles/property-room-ads.css';

const initialFilters = { location: 'all', price: 'all', type: 'all', tab: 'all', chip: 'all', sort: 'default' };
const viewKey = 'hlrcs:home-view';

function readHomeView() {
  const defaults = { filters: { ...initialFilters }, visible: 7 };
  try {
    const value = JSON.parse(sessionStorage.getItem(viewKey) || 'null');
    if (!value) return defaults;
    return {
      filters: Object.fromEntries(
        Object.entries(initialFilters).map(([key, fallback]) => [
          key,
          typeof value.filters?.[key] === 'string' &&
          !(key === 'type' && value.filters[key] === 'o-ghep') &&
          !(key === 'tab' && value.filters[key] === 'studio') &&
          !(key === 'sort' && !['default', 'price-asc', 'price-desc'].includes(value.filters[key]))
            ? value.filters[key]
            : fallback,
        ])
      ),
      visible:
        Number.isSafeInteger(value.visible) && value.visible >= 6 && value.visible <= 1000
          ? value.visible
          : 7,
    };
  } catch {
    return defaults;
  }
}

export function filterHomeProperties(data, filters) {
  const amenity = { 'dieu-hoa': 'airConditioner', 'tu-do': 'flexibleHours', 'ban-cong': 'balcony' }[filters.chip] || 'all';
  const base = filterPublicProperties(data, { area: filters.location, price: filters.price, amenity });
  return base.filter(property => {
    const types = property.roomTypes || [];
    const text = normalizeLocation([property.propertyType, ...types.map(type => type.name)].join(' '));
    const amenities = [...(property.amenities || []), ...types.flatMap(type => type.amenities || [])];
    if (['tan-xa', 'thach-hoa'].includes(filters.tab) && !filterPublicProperties([property], { area: filters.tab }).length) return false;
    if (filters.type === 'khep-kin' && !amenities.includes('privateBathroom') && !text.includes('khep kin')) return false;
    if (filters.type === 'gac-lung' && !amenities.includes('loft') && !text.includes('gac')) return false;
    if (filters.type === 'chung-cu-mini' && !/studio|chung cu|can ho/.test(text)) return false;
    if (
      filters.chip === 'gan-fpt' &&
      !(
        Number.isFinite(property.distanceToFptMeters) &&
        property.distanceToFptMeters >= 0 &&
        property.distanceToFptMeters < 1000
      )
    ) {
      return false;
    }
    return true;
  });
}

export default function HomeLandingPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [filters, setFilters] = useState(() => readHomeView().filters);
  const [visible, setVisible] = useState(() => readHomeView().visible);

  // Tự động đồng bộ danh sách Trang chủ khi có quảng cáo nhà trọ mới kích hoạt hoặc dữ liệu phòng thay đổi
  useRealtime(
    () => {
      setRevision(value => value + 1);
    },
    { types: ['property.*', 'room.*'], scopes: ['public'] }
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetchPublicProperties(controller.signal)
      .then(value => {
        if (!controller.signal.aborted) setData(value);
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [revision]);

  const previousFilters = useRef(filters);
  useEffect(() => {
    if (previousFilters.current !== filters) {
      previousFilters.current = filters;
      setVisible(7);
    }
  }, [filters]);

  useEffect(() => {
    try {
      sessionStorage.setItem(viewKey, JSON.stringify({ filters, visible }));
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage
    }
  }, [filters, visible]);

  useEffect(() => {
    const previous = document.title;
    document.title = 'NestHub | Hệ thống kết nối phòng trọ thông minh tại Hòa Lạc';
    return () => {
      document.title = previous;
    };
  }, []);

  const favorites = useFavoriteActions(data.map(property => homeRoomType(property)?.roomTypeId));
  const filtered = useMemo(
    () => sortHomeProperties(filterHomeProperties(data, filters), filters.sort),
    [data, filters]
  );

  // Tách tối đa 1 nhà trọ Cao cấp làm Banner lớn; các nhà trọ còn lại hiển thị trong Grid 3 cột (không trùng lặp)
  const visibleSlice = useMemo(() => filtered.slice(0, visible), [filtered, visible]);
  const { heroItem: heroProperty, gridItems: gridProperties } = useMemo(
    () => splitHeroAndGridItems(visibleSlice, { allowHero: true }),
    [visibleSlice]
  );

  const showResults = () => {
    setVisible(7);
    const heading = document.getElementById('home-results-heading');
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'center' });
  };

  const onClick = event => {
    const tab = event.target.closest('[data-tab]');
    const chip = event.target.closest('[data-chip]');
    if (tab) setFilters(previous => ({ ...previous, tab: tab.dataset.tab }));
    if (chip) {
      setFilters(previous => ({ ...previous, chip: chip.dataset.chip, tab: 'all' }));
      showResults();
    }
  };

  const onChange = event => {
    const key = {
      filterLocation: 'location',
      filterPrice: 'price',
      filterType: 'type',
      homePriceSort: 'sort',
    }[event.target.id];
    if (key) setFilters(previous => ({ ...previous, [key]: event.target.value }));
  };

  const onSubmit = event => {
    if (event.target.id !== 'searchForm') return;
    event.preventDefault();
    setFilters(previous => ({ ...previous, tab: 'all' }));
    showResults();
  };

  const heroBanner =
    !loading && !error && heroProperty ? (
      <PropertyPremiumBanner
        key={`home-hero-${heroProperty.propertyId}`}
        property={heroProperty}
        saved={favorites.isSaved(homeRoomType(heroProperty)?.roomTypeId)}
        saveBusy={favorites.busy(homeRoomType(heroProperty)?.roomTypeId)}
        onSave={() => favorites.toggle(homeRoomType(heroProperty)?.roomTypeId)}
      />
    ) : null;

  const listings = loading ? (
    <div className="home-list-state" role="status">
      Đang tải danh sách nhà trọ...
    </div>
  ) : error ? (
    <div className="home-list-state" role="alert">
      <h3>Chưa thể tải danh sách nhà trọ</h3>
      <p>{error}</p>
      <button className="btn-primary-sm" onClick={() => setRevision(value => value + 1)}>
        Thử lại
      </button>
    </div>
  ) : !filtered.length ? (
    <div className="home-list-state">
      <h3>{data.length ? 'Không tìm thấy phòng trọ phù hợp' : 'Chưa có nhà trọ được công khai'}</h3>
      <p>
        {data.length
          ? 'Vui lòng thử điều chỉnh lại bộ lọc hoặc chọn mức giá khác.'
          : 'Nhà trọ sẽ xuất hiện sau khi được xét duyệt và hiển thị.'}
      </p>
      {data.length > 0 && (
        <button className="btn-primary-sm" onClick={() => setFilters(initialFilters)}>
          Xem tất cả phòng
        </button>
      )}
    </div>
  ) : (
    gridProperties.map(property => (
      <PropertyTierCard
        key={property.propertyId}
        property={property}
        saved={favorites.isSaved(homeRoomType(property)?.roomTypeId)}
        saveBusy={favorites.busy(homeRoomType(property)?.roomTypeId)}
        onSave={() => favorites.toggle(homeRoomType(property)?.roomTypeId)}
      />
    ))
  );

  const more =
    !loading && !error && visible < filtered.length ? (
      <button className="btn-outline-lg" onClick={() => setVisible(value => value + 6)}>
        Xem thêm {filtered.length - visible} nhà trọ quanh Hòa Lạc
        <ChevronRight size={16} />
      </button>
    ) : null;

  return (
    <>
      <FavoriteNotice favorites={favorites} />
      <HomePrototype {...{ heroBanner, listings, more, filters, onClick, onSubmit, onChange }} />
    </>
  );
}
