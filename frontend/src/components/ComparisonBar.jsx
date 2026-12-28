/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «ComparisonBar».
 * Phụ thuộc nội bộ gồm «detail-prototype.js», «favorites.js», «room-comparison.js».
 * Được tham chiếu từ «FavoritesPage.jsx», «SearchPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «normalizePreview», «SlotThumb», «ComparisonBar», «knownMap», «missingIdsKey».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ComparisonBar.jsx · F00170 · docs/modules/M04.md.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, Building2, Plus, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import { favoritesApi } from '../services/favorites.js';
import { MAX_COMPARE_ROOMS, MIN_COMPARE_ROOMS, comparisonPageUrl } from '../services/room-comparison.js';
import { detailMoney } from '../services/detail-prototype.js';

const previewCache = new Map();

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!item», «item.accommodation».
 * Nhận «item» từ bên gọi.
 * Điểm gọi trong mã gồm «ComparisonBar», «knownMap».
 * H00473 được tham chiếu từ ComparisonBar.
 */
function normalizePreview(item) {
  if (!item) return null;
  if (item.accommodation) {
    return {
      favoriteId: item.favoriteId,
      roomTypeId: item.roomTypeId,
      roomTypeName: item.accommodation.roomTypeName,
      propertyName: item.accommodation.propertyName,
      imageUrl: item.accommodation.imageUrl || null,
      price: item.accommodation.price,
      available: item.available !== false,
    };
  }
  return {
    favoriteId: item.favoriteId,
    roomTypeId: item.roomTypeId,
    roomTypeName: item.roomTypeName || 'Loại phòng đã chọn',
    propertyName: item.propertyName || '',
    imageUrl: item.imageUrl || null,
    price: item.price ?? null,
    available: item.available !== false,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!src || broken».
 * Nhận «{ src, alt }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [src]».
 * Điểm gọi chính gồm «useState».
 * Các lời gọi cập nhật gồm «setBroken».
 * Trả về cây giao diện cho React render.
 */
function SlotThumb({ src, alt }) {
  /* Trạng thái «broken» được cập nhật qua «setBroken» trong «SlotThumb». */
  const [broken, setBroken] = useState(false);
  /* Hiệu ứng liên quan đến «setBroken» khi phụ thuộc thay đổi, gồm «src». */
  useEffect(() => {
    setBroken(false);
  }, [src]);
  if (!src || broken) {
    return (
      <span className="nh-cbar-thumb-fallback" aria-hidden="true">
        <Building2 size={16} />
      </span>
    );
  }
  return <img src={src} alt={alt} loading="lazy" /* cập nhật qua setBroken. E00217. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setBroken(true)} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «normalized?.favoriteId», «!missingIdsKey», «fav.available && fav.accommodation».
 * Nhận «{ ids = [], items = [], onRemove, onClear, origin }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [items]», «useMemo [ids, knownMap, resolvedMap]», «useEffect [missingIdsKey]».
 * Điểm gọi chính gồm «useShouldReduceMotion», «useMotionTokens», «useState», «normalizePreview», «map.set», «previewCache.set».
 * Các lời gọi cập nhật gồm «setResolvedMap».
 * Xử lý lỗi qua «throw».
 * Trả về cây giao diện cho React render.
 */
export default function ComparisonBar({ ids = [], items = [], onRemove, onClear, origin }) {
  const reduceMotion = useShouldReduceMotion();
  const { spring, transition } = useMotionTokens();
  /* Trạng thái «resolvedMap» được cập nhật qua «setResolvedMap» trong «ComparisonBar». */
  const [resolvedMap, setResolvedMap] = useState(() => new Map(previewCache));

  /* Tính lại «knownMap» khi phụ thuộc thay đổi, gồm «items». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «normalized?.favoriteId».
   * Điểm gọi chính gồm «normalizePreview», «map.set», «previewCache.set».
   */
  const knownMap = useMemo(() => {
    const map = new Map();
    for (const raw of items || []) {
      const normalized = normalizePreview(raw);
      if (normalized?.favoriteId) {
        map.set(normalized.favoriteId, normalized);
        previewCache.set(normalized.favoriteId, normalized);
      }
    }
    return map;
  }, [items]);

  /* Tính lại «missingIdsKey» khi phụ thuộc thay đổi, gồm «ids», «knownMap», «resolvedMap». */
  /* Điểm gọi chính gồm «join», «ids.filter», «knownMap.has», «resolvedMap.has». */
  const missingIdsKey = useMemo(
    () => ids.filter(id => !knownMap.has(id) && !resolvedMap.has(id)).join(','),
    [ids, knownMap, resolvedMap]
  );

  // Hydrate thumbnail & name for any selected favorite not present on the current page
  /* Hiệu ứng liên quan đến «map», «missingIdsKey.split», «catch» khi phụ thuộc thay đổi, gồm «missingIdsKey». Hàm trả về phụ trách dọn dẹp. K00266 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!missingIdsKey) return undefined;
    const missing = missingIdsKey.split(',').map(Number);
    const controller = new AbortController();
    Promise.all(
      missing.map(favId =>
        favoritesApi
          .get(favId, controller.signal)
          .then(fav => [
            favId,
            fav.available && fav.accommodation
              ? normalizePreview(fav)
              : {
                  favoriteId: favId,
                  roomTypeName: 'Phòng không còn khả dụng',
                  propertyName: '',
                  imageUrl: null,
                  price: null,
                  available: false,
                },
          ])
          .catch(err => {
            if (err?.name === 'AbortError') throw err;
            return [
              favId,
              {
                favoriteId: favId,
                roomTypeName: `Phòng #${favId}`,
                propertyName: '',
                imageUrl: null,
                price: null,
                available: true,
              },
            ];
          })
      )
    )
      .then(entries => {
        if (controller.signal.aborted) return;
        setResolvedMap(prev => {
          const next = new Map(prev);
          for (const [favId, info] of entries) {
            next.set(favId, info);
            previewCache.set(favId, info);
          }
          return next;
        });
      })
      .catch(() => {
        // Ignore abort on unmount/selection change.
      });
    return () => controller.abort();
  }, [missingIdsKey]);

  const slots = Array.from({ length: MAX_COMPARE_ROOMS }, (_, index) => {
    const favId = ids[index];
    if (!favId) return null;
    return knownMap.get(favId) || resolvedMap.get(favId) || {
      favoriteId: favId,
      roomTypeName: `Phòng #${favId}`,
      propertyName: '',
      imageUrl: null,
      price: null,
      available: true,
    };
  });

  const canCompare = ids.length >= MIN_COMPARE_ROOMS;
  const barMotion = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 28 },
        animate: { opacity: 1, y: 0, transition: { ...spring.dialog, opacity: transition.fade } },
        exit: { opacity: 0, y: 24, transition: transition.dismiss },
      };

  return (
    <AnimatePresence>
      {ids.length > 0 && (
        <div className="nh-cbar-anchor">
          <motion.aside
            key="sticky-compare-bar"
            className="comparison-bar nh-cbar"
            aria-label="Thanh so sánh phòng đã chọn"
            {...barMotion}
          >
            <div className="nh-cbar-head">
              <div className="nh-cbar-title-row">
                <span className="nh-cbar-icon" aria-hidden="true">
                  <ArrowLeftRight size={17} />
                </span>
                <div>
                  <strong className="nh-cbar-title">
                    So sánh phòng
                    <span className="nh-cbar-count" role="status">
                      {ids.length}/{MAX_COMPARE_ROOMS}
                    </span>
                  </strong>
                  <p className="nh-cbar-hint">
                    {ids.length === MAX_COMPARE_ROOMS
                      ? 'Đã đủ 4 phòng tối đa. Bỏ một phòng nếu muốn chọn thêm.'
                      : ids.length < MIN_COMPARE_ROOMS
                        ? 'Chọn thêm ít nhất 1 phòng nữa để bắt đầu so sánh.'
                        : 'Sẵn sàng đối chiếu chi phí, diện tích và tiện nghi.'}
                  </p>
                </div>
              </div>

              <div className="nh-cbar-actions">
                <button type="button" className="nh-cbar-clear-btn" /* hiển thị phụ thuộc ids.length > 0. E00218. Tra nơi truyền E03270, E03430. */ onClick={onClear}>
                  <Trash2 size={14} aria-hidden="true" />
                  <span>Xóa lựa chọn</span>
                </button>
                {canCompare ? (
                  <Link className="nh-cbar-compare-btn" /* Đích theo to · hiển thị phụ thuộc nhánh của canCompare. E00219 → H03242. */ to={comparisonPageUrl(ids, origin)}>
                    <ArrowLeftRight size={15} aria-hidden="true" />
                    <span>So sánh ngay</span>
                  </Link>
                ) : (
                  <button /* Nút luôn bị khóa trong nhánh này và chỉ biểu thị trạng thái. */
                    type="button"
                    className="nh-cbar-compare-btn"
                    disabled
                    title="Chọn ít nhất 2 phòng để so sánh"
                  >
                    <ArrowLeftRight size={15} aria-hidden="true" />
                    <span>So sánh ngay</span>
                  </button>
                )}
              </div>
            </div>

            <div className="nh-cbar-slots" role="list" aria-label="Danh sách vị trí so sánh">
              {slots.map((slot, index) =>
                slot ? (
                  <div className="nh-cbar-slot is-filled" role="listitem" key={slot.favoriteId}>
                    <span className="nh-cbar-thumb">
                      <SlotThumb src={slot.imageUrl} alt={slot.roomTypeName} />
                    </span>
                    <div className="nh-cbar-slot-copy">
                      <strong title={slot.roomTypeName}>{slot.roomTypeName}</strong>
                      <span>
                        {Number.isFinite(slot.price)
                          ? `${detailMoney(slot.price)}/th`
                          : slot.propertyName || 'Đã lưu'}
                      </span>
                    </div>
                    {onRemove && (
                      <button
                        type="button"
                        className="nh-cbar-slot-remove"
                        aria-label={`Bỏ ${slot.roomTypeName} khỏi so sánh`}
                        title="Bỏ khỏi so sánh"
                        /* hiển thị phụ thuộc onRemove. E00220. Tra nơi truyền E03269, E03429. */ onClick={() => onRemove(slot.favoriteId)}
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="nh-cbar-slot is-empty" role="listitem" key={`empty-${index}`}>
                    <Plus size={14} aria-hidden="true" />
                    <span>Thêm phòng</span>
                  </div>
                )
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
