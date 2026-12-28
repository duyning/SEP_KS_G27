/*
 * Module Quản lý Quảng cáo Nhà trọ (Host Portal · /host/advertisements).
 * Giao diện SaaS Dashboard hiện đại thay thế bảng nhiều cột bằng danh sách card chiến dịch nằm ngang:
 *   - Header tối giản ("Quảng cáo nhà trọ" + icon Làm mới + nút "+ Tạo quảng cáo").
 *   - 4 Card thống kê tổng quan (Đang hoạt động, Lượt hiển thị, Lượt nhấp + CTR, Tổng chi phí).
 *   - Thanh Tab ("Chiến dịch của tôi" / "Lịch sử thanh toán") + Bộ lọc trạng thái riêng từng tab.
 *   - Danh sách Card chiến dịch ngang có ảnh thực tế, huy hiệu cấp gói, thanh tiến trình thời gian còn lại,
 *     hiệu quả 3 cột và thanh hành động theo đúng phân quyền trạng thái.
 *   - Tự động đồng bộ dữ liệu qua Realtime + đồng hồ dùng chung 60 giây (không F5, không ghi nhận impression quản trị).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, ChevronDown, ChevronLeft, ChevronRight, RefreshCw, Search } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext.jsx';
import useRealtime from '../../../hooks/useRealtime.js';
import { advertisementApi } from '../../../services/advertisements.js';
import { hostApi } from '../../../services/host.js';
import { fetchPublicProperties, homeDetailUrl } from '../../../services/public-properties.js';
import { subscribeUiClock, stopUiClock } from '../../../services/ui-clock.js';
import { useToast } from '../../PortalUI.jsx';
import AdvertisingPageHeader from './AdvertisingPageHeader.jsx';
import AdvertisingStatistics from './AdvertisingStatistics.jsx';
import AdvertisingCampaignCard from './AdvertisingCampaignCard.jsx';
import AdvertisingPaymentHistory from './AdvertisingPaymentHistory.jsx';
import AdvertisingEmptyState from './AdvertisingEmptyState.jsx';
import {
  AdvertisingCampaignDetailModal,
  AdvertisingPauseConfirmModal,
} from './AdvertisingCampaignDetailModal.jsx';
import PropertyAdvertisingCheckoutModal from './PropertyAdvertisingCheckoutModal.jsx';
import {
  CAMPAIGN_STATUS_FILTER_OPTIONS,
  ORDER_STATUS_FILTER_OPTIONS,
  computeCampaignTimeMetrics,
  computeHostAdStatistics,
  resolveEffectiveCampaignStatus,
  sortHostCampaigns,
} from './host-ad-dashboard-helpers.js';
import '../../../styles/host-ad-dashboard.css';

const CAMPAIGNS_PER_PAGE = 5;
const ORDERS_PER_PAGE = 8;

export default function HostAdvertisingDashboard() {
  const { user } = useAuth();
  const notify = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // Dữ liệu từ Backend
  const [campaigns, setCampaigns] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Dữ liệu ảnh & đường dẫn tin đăng công khai cho từng nhà trọ / loại phòng
  const [propertyMetaMap, setPropertyMetaMap] = useState({});
  const [propertyMetaLoaded, setPropertyMetaLoaded] = useState(false);
  const [hostBlobThumbs, setHostBlobThumbs] = useState({});

  // Trạng thái tab, bộ lọc riêng từng tab, tìm kiếm nhanh & phân trang
  const [activeTab, setActiveTab] = useState('campaigns'); // 'campaigns' | 'orders'
  const [campaignStatusFilter, setCampaignStatusFilter] = useState('ALL');
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
  const [searchText, setSearchText] = useState('');
  const [campaignPage, setCampaignPage] = useState(1);
  const [orderPage, setOrderPage] = useState(1);

  // Trạng thái thao tác từng chiến dịch & modal
  const [busyCampaignId, setBusyCampaignId] = useState(null);
  const [pauseTarget, setPauseTarget] = useState(null);
  const [checkoutConfig, setCheckoutConfig] = useState(null);
  const [detailState, setDetailState] = useState({
    open: false,
    loading: false,
    campaignId: null,
    data: null,
    error: '',
  });
  const detailRequestVersionRef = useRef(0);
  const detailAbortRef = useRef(null);

  // Đồng hồ dùng chung toàn trang (cập nhật mỗi 60 giây để tính lại thanh tiến trình & phát hiện hết hạn)
  const [nowMs, setNowMs] = useState(() => Date.now());
  const expiryRefreshedRef = useRef(new Set());

  // Lấy dữ liệu chiến dịch & lịch sử thanh toán của riêng Host (chỉ phạm vi PROPERTY)
  const loadDashboardData = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const [campList, orderList] = await Promise.all([
        advertisementApi.listMyCampaigns('PROPERTY'),
        advertisementApi.listMyOrders(),
      ]);
      const safeCampaigns = Array.isArray(campList) ? campList : [];
      const propertyOrders = (Array.isArray(orderList) ? orderList : []).filter(
        o => !o.targetType || o.targetType === 'PROPERTY'
      );
      setCampaigns(safeCampaigns);
      setOrders(propertyOrders);
      setNowMs(Date.now());
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu quảng cáo.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboardData({ silent: false });
  }, [loadDashboardData]);

  // Tải thông tin ảnh công khai, địa chỉ và route tin đăng thực tế (không giả lập dữ liệu)
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const objectUrls = [];

    Promise.all([
      fetchPublicProperties(signal).catch(() => []),
      hostApi.property(signal).catch(() => ({ records: [] })),
    ]).then(([publicProps, hostResp]) => {
      if (signal.aborted) return;
      const meta = {};

      if (Array.isArray(publicProps)) {
        for (const p of publicProps) {
          if (!p?.propertyId) continue;
          const roomTypeUrls = {};
          const roomTypeImages = {};
          for (const rt of p.roomTypes || []) {
            if (rt?.roomTypeId) {
              roomTypeUrls[rt.roomTypeId] = `/properties/detail?propertyId=${p.propertyId}&roomTypeId=${rt.roomTypeId}`;
            }
          }
          meta[p.propertyId] = {
            address: p.address || '',
            coverUrl: p.photos?.[0] || null,
            defaultDetailUrl: homeDetailUrl(p),
            roomTypeUrls,
            roomTypeImages,
            eligible: true,
          };
        }
      }

      const hostRecords = Array.isArray(hostResp?.records) ? hostResp.records : [];
      for (const rec of hostRecords) {
        if (!rec?.propertyId) continue;
        if (!meta[rec.propertyId]) {
          meta[rec.propertyId] = {
            address: rec.address || '',
            coverUrl: null,
            defaultDetailUrl: null,
            roomTypeUrls: {},
            roomTypeImages: {},
            eligible: Boolean(rec.verified && !rec.reverificationRequired && rec.displayStatus === 'ACTIVE'),
          };
        } else if (!meta[rec.propertyId].address && rec.address) {
          meta[rec.propertyId].address = rec.address;
        }

        // Dự phòng ảnh trực tiếp từ hồ sơ chủ trọ nếu nhà trọ chưa có ảnh công khai
        if (!meta[rec.propertyId].coverUrl && rec.photos?.[0]?.documentId) {
          const docId = rec.photos[0].documentId;
          const pid = rec.propertyId;
          hostApi
            .propertyPhoto(docId, signal)
            .then(blob => {
              if (signal.aborted) return;
              const url = URL.createObjectURL(blob);
              objectUrls.push(url);
              setHostBlobThumbs(prev => ({ ...prev, [pid]: url }));
            })
            .catch(() => {});
        }
      }

      setPropertyMetaMap(meta);
      setPropertyMetaLoaded(true);
    });

    return () => {
      controller.abort();
      objectUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  // Tự động đồng bộ khi thanh toán payOS hoặc trạng thái chiến dịch thay đổi qua Realtime (không cần F5)
  const realtimeScopes = useMemo(
    () => (user?.userId ? [`user:${user.userId}`, 'public'] : ['public']),
    [user?.userId]
  );
  useRealtime(
    () => {
      void loadDashboardData({ silent: true });
    },
    {
      types: ['advertisement.order.updated', 'property.ad.updated'],
      scopes: realtimeScopes,
    }
  );

  // Một bộ đếm dùng chung mỗi phút để cập nhật thời gian còn lại cho toàn bộ danh sách
  useEffect(() => {
    const timer = subscribeUiClock(() => setNowMs(Date.now()), 60_000);
    return () => stopUiClock(timer);
  }, []);

  // Khi có chiến dịch ACTIVE vừa chạm mốc hết hạn theo đồng hồ -> làm mới dữ liệu từ Backend 1 lần
  useEffect(() => {
    const newlyExpired = campaigns.find(c => {
      if (c.status !== 'ACTIVE' || expiryRefreshedRef.current.has(c.campaignId)) return false;
      return computeCampaignTimeMetrics(c, nowMs).isExpiredByClock;
    });
    if (newlyExpired) {
      expiryRefreshedRef.current.add(newlyExpired.campaignId);
      void loadDashboardData({ silent: true });
    }
  }, [campaigns, nowMs, loadDashboardData]);

  // Hỗ trợ mở thẳng modal chi tiết từ thông báo (?campaignId=...) kèm chống race condition khi chuyển chiến dịch liên tục
  const queryCampaignId = searchParams.get('campaignId');
  const openCampaignDetail = useCallback(async campaignId => {
    detailAbortRef.current?.abort();
    const controller = new AbortController();
    detailAbortRef.current = controller;
    const version = ++detailRequestVersionRef.current;

    setDetailState({ open: true, loading: true, campaignId, data: null, error: '' });
    try {
      const data = await advertisementApi.getMyCampaignDetail(campaignId, controller.signal);
      if (controller.signal.aborted || version !== detailRequestVersionRef.current) return;
      setDetailState({ open: true, loading: false, campaignId, data, error: '' });
    } catch (err) {
      if (controller.signal.aborted || version !== detailRequestVersionRef.current) return;
      setDetailState({
        open: true,
        loading: false,
        campaignId,
        data: null,
        error: err.message || 'Không thể tải thông tin chiến dịch.',
      });
    }
  }, []);

  useEffect(() => () => detailAbortRef.current?.abort(), []);

  useEffect(() => {
    if (queryCampaignId && !Number.isNaN(Number(queryCampaignId))) {
      void openCampaignDetail(Number(queryCampaignId));
    }
  }, [queryCampaignId, openCampaignDetail]);

  const closeCampaignDetail = () => {
    detailAbortRef.current?.abort();
    detailRequestVersionRef.current += 1;
    setDetailState({ open: false, loading: false, campaignId: null, data: null, error: '' });
    if (queryCampaignId) {
      const next = new URLSearchParams(searchParams);
      next.delete('campaignId');
      setSearchParams(next, { replace: true });
    }
  };

  // Tính toán 4 chỉ số thống kê tổng quan
  const statistics = useMemo(
    () => computeHostAdStatistics(campaigns, orders, nowMs),
    [campaigns, orders, nowMs]
  );

  // Sắp xếp chiến dịch theo thứ tự quản lý tối ưu + lọc theo trạng thái & từ khóa
  const sortedCampaigns = useMemo(() => sortHostCampaigns(campaigns, nowMs), [campaigns, nowMs]);
  const campaignById = useMemo(() => {
    const map = new Map();
    for (const c of campaigns) map.set(c.campaignId, c);
    return map;
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return sortedCampaigns.filter(c => {
      if (campaignStatusFilter !== 'ALL') {
        const effectiveKey = resolveEffectiveCampaignStatus(c, nowMs).key;
        if (campaignStatusFilter === 'ACTIVE') {
          if (effectiveKey !== 'ACTIVE' && effectiveKey !== 'EXPIRING_SOON') return false;
        } else if (effectiveKey !== campaignStatusFilter) {
          return false;
        }
      }
      if (q && !String(c.targetTitle || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [sortedCampaigns, campaignStatusFilter, searchText, nowMs]);

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (orderStatusFilter === 'ALL') return true;
      return String(o.paymentStatus || '').toUpperCase() === orderStatusFilter;
    });
  }, [orders, orderStatusFilter]);

  // Reset trang về 1 khi đổi bộ lọc
  useEffect(() => {
    setCampaignPage(1);
  }, [campaignStatusFilter, searchText]);
  useEffect(() => {
    setOrderPage(1);
  }, [orderStatusFilter]);

  const campaignTotalPages = Math.max(1, Math.ceil(filteredCampaigns.length / CAMPAIGNS_PER_PAGE));
  const pagedCampaigns = useMemo(() => {
    const safePage = Math.min(campaignPage, campaignTotalPages);
    const start = (safePage - 1) * CAMPAIGNS_PER_PAGE;
    return filteredCampaigns.slice(start, start + CAMPAIGNS_PER_PAGE);
  }, [filteredCampaigns, campaignPage, campaignTotalPages]);

  const orderTotalPages = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PER_PAGE));
  const pagedOrders = useMemo(() => {
    const safePage = Math.min(orderPage, orderTotalPages);
    const start = (safePage - 1) * ORDERS_PER_PAGE;
    return filteredOrders.slice(start, start + ORDERS_PER_PAGE);
  }, [filteredOrders, orderPage, orderTotalPages]);

  // Bản đồ ảnh tổng hợp theo propertyId
  const thumbnailByPropertyId = useMemo(() => {
    const map = {};
    for (const [pid, meta] of Object.entries(propertyMetaMap)) {
      if (meta?.coverUrl) map[pid] = meta.coverUrl;
    }
    for (const [pid, blobUrl] of Object.entries(hostBlobThumbs)) {
      if (!map[pid] && blobUrl) map[pid] = blobUrl;
    }
    return map;
  }, [propertyMetaMap, hostBlobThumbs]);

  const resolvePublicListingUrl = campaign => {
    if (!campaign?.targetId) return null;
    const meta = propertyMetaMap[campaign.targetId];
    if (campaign.targetSubId != null) {
      return (
        meta?.roomTypeUrls?.[campaign.targetSubId] ||
        `/properties/detail?propertyId=${campaign.targetId}&roomTypeId=${campaign.targetSubId}`
      );
    }
    return meta?.defaultDetailUrl || null;
  };

  // Thao tác Tạm dừng & Tiếp tục chiến dịch (có loading riêng từng card, không khóa card khác)
  const handleConfirmPause = async campaign => {
    setBusyCampaignId(campaign.campaignId);
    try {
      await advertisementApi.pauseCampaign(campaign.campaignId, 'Chủ trọ tạm dừng chiến dịch');
      setPauseTarget(null);
      notify?.('Đã tạm dừng chiến dịch quảng cáo.', 'success');
      await loadDashboardData({ silent: true });
    } catch (err) {
      notify?.(err.message || 'Không thể tạm dừng chiến dịch.', 'error');
    } finally {
      setBusyCampaignId(null);
    }
  };

  const handleResume = async campaign => {
    setBusyCampaignId(campaign.campaignId);
    try {
      await advertisementApi.resumeCampaign(campaign.campaignId);
      notify?.('Đã kích hoạt tiếp tục chiến dịch quảng cáo.', 'success');
      await loadDashboardData({ silent: true });
    } catch (err) {
      notify?.(err.message || 'Không thể tiếp tục chiến dịch.', 'error');
    } finally {
      setBusyCampaignId(null);
    }
  };

  const openRenewModal = campaign => {
    setCheckoutConfig({
      initialTargetId: campaign.targetId,
      initialTargetSubId: campaign.targetSubId ?? null,
      initialRenewalId: campaign.campaignId,
      initialPackageId: campaign.packageId ?? null,
      initialDays: campaign.durationDaysSnapshot || 7,
    });
  };

  const openReAdvertiseModal = campaign => {
    setCheckoutConfig({
      initialTargetId: campaign.targetId,
      initialTargetSubId: campaign.targetSubId ?? null,
      initialRenewalId: null,
      initialPackageId: campaign.packageId ?? null,
      initialDays: campaign.durationDaysSnapshot || 7,
    });
  };

  const handleResumePendingOrder = (order, linkedCampaign) => {
    setCheckoutConfig({
      initialTargetId: linkedCampaign?.targetId ?? null,
      initialTargetSubId: linkedCampaign?.targetSubId ?? null,
      initialRenewalId: order.orderType === 'RENEWAL' ? order.campaignId : null,
      initialPackageId: linkedCampaign?.packageId ?? null,
      initialDays: order.durationDays || 7,
    });
  };

  const handleRepurchaseOrder = (order, linkedCampaign) => {
    setCheckoutConfig({
      initialTargetId: linkedCampaign?.targetId ?? null,
      initialTargetSubId: linkedCampaign?.targetSubId ?? null,
      initialRenewalId: null,
      initialPackageId: linkedCampaign?.packageId ?? null,
      initialDays: order.durationDays || 7,
    });
  };

  const statusOptions =
    activeTab === 'campaigns' ? CAMPAIGN_STATUS_FILTER_OPTIONS : ORDER_STATUS_FILTER_OPTIONS;
  const activeStatusValue = activeTab === 'campaigns' ? campaignStatusFilter : orderStatusFilter;
  const showQuickSearch = activeTab === 'campaigns' && campaigns.length > 4;

  const detailCampaign = detailState.data?.campaign || null;
  const detailThumb = detailCampaign ? thumbnailByPropertyId[detailCampaign.targetId] : null;
  const detailAddress = detailCampaign ? propertyMetaMap[detailCampaign.targetId]?.address || '' : '';

  return (
    <div className="nh-had-page">
      {/* 1. HEADER TỐI GIẢN */}
      <AdvertisingPageHeader
        refreshing={refreshing || loading}
        onRefresh={() => void loadDashboardData({ silent: true })}
        onCreate={() =>
          setCheckoutConfig({
            initialTargetId: null,
            initialTargetSubId: null,
            initialRenewalId: null,
          })
        }
      />

      {/* 2. TRẠNG THÁI LỖI TẢI DỮ LIỆU (KHÔNG HIỂN THỊ SỐ LIỆU GIẢ BẰNG 0) */}
      {error && !loading ? (
        <section className="nh-had-error-card" role="alert">
          <AlertCircle size={34} color="#dc2626" aria-hidden="true" />
          <h2>Không thể tải dữ liệu quảng cáo</h2>
          <p>{error}</p>
          <button
            type="button"
            className="nh-had-btn-primary"
            onClick={() => void loadDashboardData({ silent: false })}
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </section>
      ) : (
        <>
          {/* 3. BỐN CARD THỐNG KÊ TỔNG QUAN */}
          <AdvertisingStatistics
            stats={statistics}
            loading={loading}
            onFilterActive={() => {
              setActiveTab('campaigns');
              setCampaignStatusFilter('ACTIVE');
            }}
            onOpenTransactions={() => setActiveTab('orders')}
          />

          {/* 4. THANH TAB & BỘ LỌC TRẠNG THÁI */}
          <div className="nh-had-toolbar">
            <div className="nh-had-tabs" role="tablist" aria-label="Quản lý quảng cáo nhà trọ">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'campaigns'}
                className={`nh-had-tab${activeTab === 'campaigns' ? ' is-active' : ''}`}
                onClick={() => setActiveTab('campaigns')}
              >
                <span>Chiến dịch của tôi</span>
                <span className="nh-had-tab-count">{campaigns.length}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'orders'}
                className={`nh-had-tab${activeTab === 'orders' ? ' is-active' : ''}`}
                onClick={() => setActiveTab('orders')}
              >
                <span>Lịch sử thanh toán</span>
                <span className="nh-had-tab-count">{orders.length}</span>
              </button>
            </div>

            <div className="nh-had-filter-controls">
              {showQuickSearch && (
                <label className="nh-had-search-input">
                  <Search size={15} aria-hidden="true" />
                  <input
                    type="search"
                    value={searchText}
                    onChange={e => setSearchText(e.target.value)}
                    placeholder="Tìm nhà trọ, loại phòng..."
                    aria-label="Tìm chiến dịch theo tên nhà trọ hoặc loại phòng"
                  />
                </label>
              )}

              <div className="nh-had-select-wrap">
                <select
                  className="nh-had-status-select"
                  aria-label="Lọc theo trạng thái"
                  value={activeStatusValue}
                  onChange={e => {
                    if (activeTab === 'campaigns') setCampaignStatusFilter(e.target.value);
                    else setOrderStatusFilter(e.target.value);
                  }}
                >
                  {statusOptions.map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="nh-had-select-chevron" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* 5. NỘI DUNG TAB ĐANG CHỌN */}
          {loading ? (
            <section className="nh-had-camp-list" aria-busy="true" aria-label="Đang tải danh sách chiến dịch">
              {[1, 2].map(i => (
                <div key={i} className="nh-had-camp-card is-skeleton">
                  <div className="nh-had-camp-main">
                    <div className="nh-had-skel" style={{ height: 224, borderRadius: 14 }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div className="nh-had-skel" style={{ width: '52%', height: 28, borderRadius: 8 }} />
                      <div className="nh-had-skel" style={{ width: '38%', height: 18, borderRadius: 6 }} />
                      <div className="nh-had-skel" style={{ width: '100%', height: 76, borderRadius: 14 }} />
                      <div className="nh-had-skel" style={{ width: '80%', height: 24, borderRadius: 6 }} />
                    </div>
                  </div>
                </div>
              ))}
            </section>
          ) : activeTab === 'campaigns' ? (
            filteredCampaigns.length === 0 ? (
              <AdvertisingEmptyState
                variant={campaigns.length > 0 ? 'filtered' : 'campaigns'}
                onCreate={() =>
                  setCheckoutConfig({
                    initialTargetId: null,
                    initialTargetSubId: null,
                    initialRenewalId: null,
                  })
                }
                onClearFilter={() => {
                  setCampaignStatusFilter('ALL');
                  setSearchText('');
                }}
              />
            ) : (
              <>
                <section className="nh-had-camp-list" aria-label="Danh sách chiến dịch quảng cáo">
                  {pagedCampaigns.map(campaign => (
                    <AdvertisingCampaignCard
                      key={campaign.campaignId}
                      campaign={campaign}
                      nowMs={nowMs}
                      thumbnailUrl={thumbnailByPropertyId[campaign.targetId] || null}
                      publicListingUrl={resolvePublicListingUrl(campaign)}
                      actionBusy={busyCampaignId === campaign.campaignId}
                      onOpenDetail={c => void openCampaignDetail(c.campaignId)}
                      onRequestPause={c => setPauseTarget(c)}
                      onResume={c => void handleResume(c)}
                      onRenew={openRenewModal}
                      onReAdvertise={openReAdvertiseModal}
                    />
                  ))}
                </section>

                {campaignTotalPages > 1 && (
                  <nav className="nh-had-pagination" aria-label="Phân trang chiến dịch">
                    <button
                      type="button"
                      className="nh-had-page-btn"
                      disabled={campaignPage <= 1}
                      onClick={() => setCampaignPage(p => Math.max(1, p - 1))}
                    >
                      <ChevronLeft size={16} aria-hidden="true" />
                      <span>Trước</span>
                    </button>
                    <span className="nh-had-page-info">
                      Trang {campaignPage} / {campaignTotalPages}
                    </span>
                    <button
                      type="button"
                      className="nh-had-page-btn"
                      disabled={campaignPage >= campaignTotalPages}
                      onClick={() => setCampaignPage(p => Math.min(campaignTotalPages, p + 1))}
                    >
                      <span>Sau</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </nav>
                )}
              </>
            )
          ) : (
            <>
              <AdvertisingPaymentHistory
                orders={pagedOrders}
                nowMs={nowMs}
                campaignById={campaignById}
                thumbnailByPropertyId={thumbnailByPropertyId}
                onOpenCampaignDetail={id => void openCampaignDetail(id)}
                onResumePendingOrder={handleResumePendingOrder}
                onRepurchaseOrder={handleRepurchaseOrder}
                hasActiveFilter={orderStatusFilter !== 'ALL'}
                onClearFilter={() => setOrderStatusFilter('ALL')}
              />

              {orderTotalPages > 1 && (
                <nav className="nh-had-pagination" aria-label="Phân trang lịch sử thanh toán">
                  <button
                    type="button"
                    className="nh-had-page-btn"
                    disabled={orderPage <= 1}
                    onClick={() => setOrderPage(p => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                    <span>Trước</span>
                  </button>
                  <span className="nh-had-page-info">
                    Trang {orderPage} / {orderTotalPages}
                  </span>
                  <button
                    type="button"
                    className="nh-had-page-btn"
                    disabled={orderPage >= orderTotalPages}
                    onClick={() => setOrderPage(p => Math.min(orderTotalPages, p + 1))}
                  >
                    <span>Sau</span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          )}
        </>
      )}

      {/* MODAL CHI TIẾT CHIẾN DỊCH 2 CỘT */}
      <AdvertisingCampaignDetailModal
        open={detailState.open}
        loading={detailState.loading}
        error={detailState.error}
        detailData={detailState.data}
        nowMs={nowMs}
        thumbnailUrl={detailThumb}
        propertyAddress={detailAddress}
        targetEligible={
          !propertyMetaLoaded ||
          !detailCampaign ||
          propertyMetaMap[detailCampaign.targetId]?.eligible === true
        }
        actionBusy={detailCampaign != null && busyCampaignId === detailCampaign.campaignId}
        onClose={closeCampaignDetail}
        onRetry={() => {
          if (detailState.campaignId) void openCampaignDetail(detailState.campaignId);
        }}
        onRenew={openRenewModal}
        onResume={c => void handleResume(c)}
        onReAdvertise={openReAdvertiseModal}
      />

      {/* HỘP THOẠI XÁC NHẬN TẠM DỪNG */}
      <AdvertisingPauseConfirmModal
        campaign={pauseTarget}
        busy={pauseTarget != null && busyCampaignId === pauseTarget.campaignId}
        onConfirm={c => void handleConfirmPause(c)}
        onCancel={() => setPauseTarget(null)}
      />

      {/* MODAL MUA / GIA HẠN QUẢNG CÁO MỘT BƯỚC (PAYOS QR TRỰC TIẾP) */}
      {checkoutConfig && (
        <PropertyAdvertisingCheckoutModal
          open={Boolean(checkoutConfig)}
          onClose={() => setCheckoutConfig(null)}
          initialTargetId={checkoutConfig.initialTargetId}
          initialTargetSubId={checkoutConfig.initialTargetSubId}
          initialRenewalId={checkoutConfig.initialRenewalId}
          initialPackageId={checkoutConfig.initialPackageId}
          initialDays={checkoutConfig.initialDays || 7}
          onCompleted={() => void loadDashboardData({ silent: true })}
        />
      )}
    </div>
  );
}
