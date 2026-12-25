/*
 * Module Quảng cáo và Đẩy nổi bật · Web React.
 * Màn hình Quản lý Quảng cáo cho Chủ trọ (/host/advertisements — nằm trong Host Portal Layout)
 * và tái sử dụng cho màn Quảng cáo của tôi (/my-advertisements — dành cho chủ dịch vụ / tác giả bài cộng đồng).
 * Luồng nghiệp vụ:
 *   - Tải song song GET /api/advertisements/my/campaigns, /my/orders và /my/eligible-targets.
 *   - Cho phép chọn nhà trọ hoặc loại phòng (hoặc dịch vụ / bài cộng đồng) để mở AdvertisementPurchaseModal tạo chiến dịch.
 *   - Hiển thị trạng thái chiến dịch, thời gian còn lại, lượt hiển thị, lượt click, CTR và lịch sử thanh toán payOS.
 *   - Hỗ trợ mua trực tiếp qua QR, gia hạn (ACTIVE / EXPIRED), tạm dừng / tiếp tục và hủy theo chính sách.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  Clock3,
  Eye,
  Megaphone,
  MousePointerClick,
  Pause,
  Play,
  Plus,
  Receipt,
  RefreshCw,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  AD_PAYMENT_STATUS_META,
  AD_STATUS_META,
  AD_TARGET_TYPE_LABELS,
  advertisementApi,
  formatAdDateTime,
  formatAdMoney,
  formatRemainingDuration,
} from '../../services/advertisements.js';
import { useToast } from '../../components/PortalUI.jsx';
import AdvertisementPurchaseModal from '../../components/ads/AdvertisementPurchaseModal.jsx';
import PropertyAdvertisingCheckoutModal from '../../components/host/ads/PropertyAdvertisingCheckoutModal.jsx';
import HostAdvertisingDashboard from '../../components/host/ads/HostAdvertisingDashboard.jsx';
import '../../styles/advertisements.css';

export function AdvertisementWorkspace({ targetTypeFilter = null, title, subtitle, manageLink }) {
  const notify = useToast();
  const isPropertyHostFlow = targetTypeFilter === 'PROPERTY';
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState('campaigns'); // 'campaigns' | 'orders'
  const [campaigns, setCampaigns] = useState([]);
  const [orders, setOrders] = useState([]);
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  // Chọn đối tượng để tạo chiến dịch mới (chỉ dùng cho luồng Dịch vụ / Cộng đồng; Nhà trọ dùng 1 modal duy nhất)
  const [pickerOpen, setPickerOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState(null);
  const [propertyCheckoutConfig, setPropertyCheckoutConfig] = useState(null);

  // Chi tiết chiến dịch
  const [detailData, setDetailData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [campList, orderList, targetList] = await Promise.all([
        advertisementApi.listMyCampaigns(targetTypeFilter),
        advertisementApi.listMyOrders(),
        advertisementApi.listMyEligibleTargets(targetTypeFilter),
      ]);
      setCampaigns(Array.isArray(campList) ? campList : []);
      setOrders(Array.isArray(orderList) ? orderList : []);
      setTargets(Array.isArray(targetList) ? targetList : []);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu quảng cáo.');
    } finally {
      setLoading(false);
    }
  }, [targetTypeFilter]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // Mở sẵn chi tiết nếu điều hướng từ thông báo (?campaignId=...)
  const queryCampaignId = searchParams.get('campaignId');
  useEffect(() => {
    if (queryCampaignId && !Number.isNaN(Number(queryCampaignId))) {
      void handleOpenDetail(Number(queryCampaignId));
    }
  }, [queryCampaignId]);

  const metrics = useMemo(() => {
    const active = campaigns.filter(c => c.status === 'ACTIVE').length;
    const impressions = campaigns.reduce((sum, c) => sum + Number(c.impressions || 0), 0);
    const clicks = campaigns.reduce((sum, c) => sum + Number(c.clicks || 0), 0);
    const ctr = impressions > 0 ? ((clicks * 100) / impressions).toFixed(2) : '0.00';
    const totalSpent = campaigns.reduce((sum, c) => sum + Number(c.totalSpent || 0), 0);
    return { active, impressions, clicks, ctr, totalSpent };
  }, [campaigns]);

  async function handleOpenDetail(campaignId) {
    setLoadingDetail(true);
    try {
      const data = await advertisementApi.getMyCampaignDetail(campaignId);
      setDetailData(data);
    } catch (err) {
      notify?.(err.message || 'Không thể tải chi tiết chiến dịch.', 'error');
    } finally {
      setLoadingDetail(false);
    }
  }


  async function handlePauseResume(campaign) {
    setBusyId(campaign.campaignId);
    try {
      if (campaign.status === 'ACTIVE') {
        await advertisementApi.pauseCampaign(campaign.campaignId, 'Chủ sở hữu tạm dừng chiến dịch');
        notify?.('Đã tạm dừng chiến dịch quảng cáo.', 'success');
      } else {
        await advertisementApi.resumeCampaign(campaign.campaignId);
        notify?.('Đã kích hoạt chạy tiếp chiến dịch quảng cáo.', 'success');
      }
      await loadAll();
    } catch (err) {
      notify?.(err.message || 'Không thể cập nhật trạng thái chiến dịch.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(campaign) {
    const confirmed = window.confirm(
      `Bạn chắc chắn muốn hủy chiến dịch #${campaign.campaignId} (${campaign.targetTitle})?`
    );
    if (!confirmed) return;
    setBusyId(campaign.campaignId);
    try {
      await advertisementApi.cancelCampaign(campaign.campaignId, {
        reason: 'Người dùng chủ động hủy chiến dịch',
        requestRefund: campaign.paymentStatus === 'PAID' && !campaign.startAt,
      });
      notify?.('Đã hủy chiến dịch quảng cáo.', 'success');
      await loadAll();
    } catch (err) {
      notify?.(err.message || 'Không thể hủy chiến dịch.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  function startCreateForTarget(target) {
    setPickerOpen(false);
    setModalConfig({
      mode: 'CREATE',
      targetType: target.targetType,
      targetId: target.targetId,
      targetSubId: target.targetSubId,
      targetTitle: target.title,
      targetSubtitle: target.subtitle,
    });
  }

  return (
    <div className="nh-ad-page">
      <header className="nh-ad-page-header">
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        <div className="nh-ad-header-actions">
          <button
            type="button"
            className="nh-ad-btn is-secondary"
            disabled={loading}
            onClick={() => void loadAll()}
          >
            <RefreshCw size={15} className={loading ? 'is-spinning' : ''} aria-hidden="true" />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            className="nh-ad-btn is-primary"
            onClick={() => {
              if (isPropertyHostFlow) {
                setPropertyCheckoutConfig({
                  initialTargetId: null,
                  initialTargetSubId: null,
                  initialRenewalId: null,
                });
              } else {
                setPickerOpen(true);
              }
            }}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Tạo quảng cáo mới</span>
          </button>
        </div>
      </header>

      {/* 4 KPI Cards */}
      <section className="nh-ad-kpi-grid" aria-label="Thống kê quảng cáo">
        <div className="nh-ad-kpi-card">
          <div className="nh-ad-kpi-label">
            <span>Đang hoạt động</span>
            <Megaphone size={16} color="#0F766E" />
          </div>
          <div className="nh-ad-kpi-value">{metrics.active}</div>
          <div className="nh-ad-kpi-sub">Tổng chiến dịch: {campaigns.length}</div>
        </div>
        <div className="nh-ad-kpi-card">
          <div className="nh-ad-kpi-label">
            <span>Lượt hiển thị thực tế</span>
            <Eye size={16} color="#2563EB" />
          </div>
          <div className="nh-ad-kpi-value">{metrics.impressions.toLocaleString('vi-VN')}</div>
          <div className="nh-ad-kpi-sub">Tính khi xuất hiện trong vùng nhìn</div>
        </div>
        <div className="nh-ad-kpi-card">
          <div className="nh-ad-kpi-label">
            <span>Lượt click & CTR</span>
            <MousePointerClick size={16} color="#D97706" />
          </div>
          <div className="nh-ad-kpi-value">
            {metrics.clicks.toLocaleString('vi-VN')}{' '}
            <small style={{ fontSize: 13, color: '#0F766E' }}>({metrics.ctr}%)</small>
          </div>
          <div className="nh-ad-kpi-sub">CTR = Click / Impression × 100%</div>
        </div>
        <div className="nh-ad-kpi-card">
          <div className="nh-ad-kpi-label">
            <span>Tổng chi phí quảng cáo</span>
            <Receipt size={16} color="#059669" />
          </div>
          <div className="nh-ad-kpi-value">{formatAdMoney(metrics.totalSpent)}</div>
          <div className="nh-ad-kpi-sub">{orders.length} đơn giao dịch payOS</div>
        </div>
      </section>

      {error && (
        <div className="nh-ad-alert is-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* Bảng chiến dịch & lịch sử thanh toán */}
      <section className="nh-ad-card">
        <div className="nh-ad-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'campaigns'}
            className={`nh-ad-tab${tab === 'campaigns' ? ' is-active' : ''}`}
            onClick={() => setTab('campaigns')}
          >
            <BarChart3 size={15} />
            <span>Chiến dịch của tôi ({campaigns.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'orders'}
            className={`nh-ad-tab${tab === 'orders' ? ' is-active' : ''}`}
            onClick={() => setTab('orders')}
          >
            <Receipt size={15} />
            <span>Lịch sử thanh toán ({orders.length})</span>
          </button>
        </div>

        {loading ? (
          <div className="nh-ad-empty-inline">Đang tải dữ liệu quảng cáo...</div>
        ) : tab === 'campaigns' ? (
          campaigns.length === 0 ? (
            <div className="nh-ad-empty-inline">
              Bạn chưa có chiến dịch quảng cáo nào. Nhấn <strong>Tạo quảng cáo mới</strong> để đẩy nổi bật nội dung ngay!
            </div>
          ) : (
            <div className="nh-ad-table-wrap">
              <table className="nh-ad-table">
                <thead>
                  <tr>
                    <th>Chiến dịch & Đối tượng</th>
                    <th>Gói & Giá mua</th>
                    <th>Trạng thái</th>
                    <th>Thời hạn còn lại</th>
                    <th>Hiệu quả (Imp / Click / CTR)</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map(c => {
                    const statusMeta = AD_STATUS_META[c.status] || AD_STATUS_META.DRAFT;
                    const busy = busyId === c.campaignId;
                    return (
                      <tr key={c.campaignId}>
                        <td>
                          <strong>{c.targetTitle}</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            #{c.campaignId} · {AD_TARGET_TYPE_LABELS[c.targetType]}
                          </div>
                          {(c.rejectionReason || c.suspensionReason) && (
                            <div style={{ fontSize: 12, color: '#dc2626', marginTop: 3 }}>
                              Lý do: {c.rejectionReason || c.suspensionReason}
                            </div>
                          )}
                        </td>
                        <td>
                          <strong>{c.packageName}</strong>
                          <div style={{ fontSize: 12, color: '#0f766e', fontWeight: 700 }}>
                            {formatAdMoney(c.priceSnapshot)} · {c.durationDaysSnapshot} ngày
                          </div>
                        </td>
                        <td>
                          <span className={`nh-ad-pill is-${statusMeta.tone}`}>{statusMeta.label}</span>
                        </td>
                        <td>
                          {c.status === 'ACTIVE' ? (
                            <div>
                              <strong style={{ color: '#0f766e' }}>
                                {formatRemainingDuration(c.remainingSeconds)}
                              </strong>
                              <div style={{ fontSize: 11.5, color: '#64748b' }}>
                                Đến {formatAdDateTime(c.endAt)}
                              </div>
                            </div>
                          ) : c.endAt ? (
                            <span style={{ fontSize: 12, color: '#64748b' }}>
                              Kết thúc: {formatAdDateTime(c.endAt)}
                            </span>
                          ) : (
                            <span style={{ fontSize: 12, color: '#64748b' }}>Chưa kích hoạt</span>
                          )}
                        </td>
                        <td>
                          <strong>{Number(c.impressions || 0).toLocaleString('vi-VN')}</strong> /{' '}
                          <strong>{Number(c.clicks || 0).toLocaleString('vi-VN')}</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>CTR: {c.ctrPercent || 0}%</div>
                        </td>
                        <td>
                          <div className="nh-ad-table-actions">
                            {(c.status === 'ACTIVE' || c.status === 'EXPIRED') && (
                              <button
                                type="button"
                                className="nh-ad-btn is-primary is-sm"
                                disabled={busy}
                                onClick={() => {
                                  if (isPropertyHostFlow) {
                                    setPropertyCheckoutConfig({
                                      initialTargetId: c.targetId,
                                      initialTargetSubId: c.targetSubId ?? null,
                                      initialRenewalId: c.campaignId,
                                    });
                                  } else {
                                    setModalConfig({
                                      mode: 'RENEW',
                                      targetType: c.targetType,
                                      targetId: c.targetId,
                                      targetSubId: c.targetSubId,
                                      targetTitle: c.targetTitle,
                                      existingCampaignId: c.campaignId,
                                    });
                                  }
                                }}
                              >
                                <RotateCcw size={13} /> Gia hạn
                              </button>
                            )}
                            {(c.status === 'ACTIVE' || c.status === 'PAUSED') && (
                              <button
                                type="button"
                                className="nh-ad-btn is-secondary is-sm"
                                disabled={busy}
                                onClick={() => void handlePauseResume(c)}
                              >
                                {c.status === 'ACTIVE' ? (
                                  <>
                                    <Pause size={13} /> Tạm dừng
                                  </>
                                ) : (
                                  <>
                                    <Play size={13} /> Tiếp tục
                                  </>
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              className="nh-ad-btn is-secondary is-sm"
                              onClick={() => void handleOpenDetail(c.campaignId)}
                            >
                              Chi tiết
                            </button>
                            {c.status === 'PAUSED' && (
                              <button
                                type="button"
                                className="nh-ad-btn is-danger is-sm"
                                disabled={busy}
                                onClick={() => void handleCancel(c)}
                              >
                                <Trash2 size={13} /> Hủy
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : orders.length === 0 ? (
          <div className="nh-ad-empty-inline">Chưa phát sinh đơn thanh toán quảng cáo nào.</div>
        ) : (
          <div className="nh-ad-table-wrap">
            <table className="nh-ad-table">
              <thead>
                <tr>
                  <th>Mã đơn (ADS)</th>
                  <th>Loại & Gói</th>
                  <th>Số tiền</th>
                  <th>Trạng thái</th>
                  <th>Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => {
                  const payMeta = AD_PAYMENT_STATUS_META[o.paymentStatus] || AD_PAYMENT_STATUS_META.PENDING;
                  return (
                    <tr key={o.orderId}>
                      <td>
                        <code className="nh-ad-order-code">{o.orderCode}</code>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>
                          {o.targetTitle || `Chiến dịch #${o.campaignId}`}
                        </div>
                      </td>
                      <td>
                        <strong>{o.packageName}</strong>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                          {o.orderType === 'RENEWAL' ? 'Gia hạn' : 'Mua mới'} · {o.durationDays} ngày
                        </div>
                      </td>
                      <td>
                        <strong>{formatAdMoney(o.expectedAmount)}</strong>
                        {o.mismatchNote && (
                          <div style={{ fontSize: 11.5, color: '#dc2626' }}>{o.mismatchNote}</div>
                        )}
                      </td>
                      <td>
                        <span className={`nh-ad-pill is-${payMeta.tone}`}>{payMeta.label}</span>
                      </td>
                      <td>
                        <div style={{ fontSize: 12 }}>Tạo: {formatAdDateTime(o.createdAt)}</div>
                        {o.paidAt && (
                          <div style={{ fontSize: 12, color: '#059669' }}>
                            TT: {formatAdDateTime(o.paidAt)}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal chọn đối tượng cần quảng cáo */}
      {pickerOpen && (
        <div className="nh-ad-modal-backdrop" role="presentation" onClick={() => setPickerOpen(false)}>
          <div className="nh-ad-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <header className="nh-ad-modal-header">
              <div className="nh-ad-modal-title-group">
                <span className="nh-ad-modal-icon">
                  <Megaphone size={20} />
                </span>
                <div>
                  <h2>Chọn nội dung cần quảng cáo</h2>
                  <p>Chỉ các nội dung thuộc quyền sở hữu và đang công khai hợp lệ mới đủ điều kiện đẩy nổi bật.</p>
                </div>
              </div>
              <button type="button" className="nh-ad-modal-close" onClick={() => setPickerOpen(false)}>
                <X size={18} />
              </button>
            </header>
            <div className="nh-ad-modal-body">
              {targets.length === 0 ? (
                <div className="nh-ad-empty-inline">
                  Bạn chưa có nhà trọ, loại phòng, dịch vụ hoặc bài viết cộng đồng nào để quảng cáo.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {targets.map(t => (
                    <div
                      key={`${t.targetType}-${t.targetId}-${t.targetSubId || 'root'}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: '12px 14px',
                        borderRadius: 12,
                        border: '1px solid #e2e8f0',
                        background: t.eligible ? '#ffffff' : '#f8fafc',
                      }}
                    >
                      <div>
                        <strong>{t.title}</strong>
                        <div style={{ fontSize: 12.5, color: '#64748b' }}>
                          {AD_TARGET_TYPE_LABELS[t.targetType]} · {t.subtitle}
                        </div>
                        {!t.eligible && t.ineligibleReason && (
                          <div style={{ fontSize: 12, color: '#dc2626', marginTop: 2 }}>
                            {t.ineligibleReason}
                          </div>
                        )}
                        {t.activeCampaignId && (
                          <div style={{ fontSize: 12, color: '#0f766e', marginTop: 2 }}>
                            Đang chạy chiến dịch #{t.activeCampaignId} đến {formatAdDateTime(t.activeEndAt)}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="nh-ad-btn is-primary is-sm"
                        disabled={!t.eligible || Boolean(t.activeCampaignId)}
                        onClick={() => startCreateForTarget(t)}
                      >
                        {t.activeCampaignId ? 'Đang quảng cáo' : 'Chọn gói'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <footer className="nh-ad-modal-footer">
              <button type="button" className="nh-ad-btn is-secondary" onClick={() => setPickerOpen(false)}>
                Đóng
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Modal chi tiết chiến dịch & thống kê */}
      {(detailData || loadingDetail) && (
        <div
          className="nh-ad-modal-backdrop"
          role="presentation"
          onClick={() => {
            setDetailData(null);
            if (queryCampaignId) {
              searchParams.delete('campaignId');
              setSearchParams(searchParams, { replace: true });
            }
          }}
        >
          <div className="nh-ad-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <header className="nh-ad-modal-header">
              <div className="nh-ad-modal-title-group">
                <span className="nh-ad-modal-icon">
                  <BarChart3 size={20} />
                </span>
                <div>
                  <h2>
                    {loadingDetail
                      ? 'Đang tải chi tiết...'
                      : `Chi tiết chiến dịch #${detailData?.campaign?.campaignId}`}
                  </h2>
                  <p>{detailData?.campaign?.targetTitle}</p>
                </div>
              </div>
              <button
                type="button"
                className="nh-ad-modal-close"
                onClick={() => {
                  setDetailData(null);
                  if (queryCampaignId) {
                    searchParams.delete('campaignId');
                    setSearchParams(searchParams, { replace: true });
                  }
                }}
              >
                <X size={18} />
              </button>
            </header>
            <div className="nh-ad-modal-body">
              {loadingDetail || !detailData ? (
                <div className="nh-ad-empty-inline">Đang tải số liệu thống kê...</div>
              ) : (
                <>
                  <div className="nh-ad-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    <div className="nh-ad-kpi-card">
                      <div className="nh-ad-kpi-label"><span>Hiển thị</span></div>
                      <div className="nh-ad-kpi-value">{detailData.campaign.impressions}</div>
                    </div>
                    <div className="nh-ad-kpi-card">
                      <div className="nh-ad-kpi-label"><span>Click / Chi tiết</span></div>
                      <div className="nh-ad-kpi-value">
                        {detailData.campaign.clicks} / {detailData.campaign.detailViews}
                      </div>
                    </div>
                    <div className="nh-ad-kpi-card">
                      <div className="nh-ad-kpi-label"><span>Liên hệ / Đặt lịch</span></div>
                      <div className="nh-ad-kpi-value">
                        {detailData.campaign.contacts} / {detailData.campaign.bookings}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 style={{ margin: '0 0 8px', fontSize: 14 }}>Lịch sử đơn thanh toán</h3>
                    {detailData.orders?.length ? (
                      <div className="nh-ad-table-wrap">
                        <table className="nh-ad-table">
                          <thead>
                            <tr>
                              <th>Mã ADS</th>
                              <th>Loại</th>
                              <th>Số tiền</th>
                              <th>Trạng thái</th>
                            </tr>
                          </thead>
                          <tbody>
                            {detailData.orders.map(o => (
                              <tr key={o.orderId}>
                                <td><code>{o.orderCode}</code></td>
                                <td>{o.orderType === 'RENEWAL' ? 'Gia hạn' : 'Mua mới'}</td>
                                <td>{formatAdMoney(o.expectedAmount)}</td>
                                <td>{AD_PAYMENT_STATUS_META[o.paymentStatus]?.label || o.paymentStatus}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="nh-ad-empty-inline">Chưa có đơn thanh toán.</div>
                    )}
                  </div>

                  {detailData.refundPolicyText && (
                    <div className="nh-ad-note-inline">
                      <Clock3 size={15} />
                      <div style={{ whiteSpace: 'pre-line' }}>
                        <strong>Chính sách dừng & hoàn tiền:</strong>
                        {'\n'}
                        {detailData.refundPolicyText}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
            <footer className="nh-ad-modal-footer">
              <button
                type="button"
                className="nh-ad-btn is-secondary"
                onClick={() => setDetailData(null)}
              >
                Đóng
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Modal mua / gia hạn / thanh toán payOS */}
      {isPropertyHostFlow && propertyCheckoutConfig && (
        <PropertyAdvertisingCheckoutModal
          open={Boolean(propertyCheckoutConfig)}
          onClose={() => setPropertyCheckoutConfig(null)}
          initialTargetId={propertyCheckoutConfig.initialTargetId}
          initialTargetSubId={propertyCheckoutConfig.initialTargetSubId}
          initialRenewalId={propertyCheckoutConfig.initialRenewalId}
          initialPackageId={propertyCheckoutConfig.initialPackageId}
          initialDays={propertyCheckoutConfig.initialDays || 7}
          onCompleted={() => void loadAll()}
        />
      )}

      {!isPropertyHostFlow && modalConfig && (
        <AdvertisementPurchaseModal
          open={Boolean(modalConfig)}
          onClose={() => setModalConfig(null)}
          targetType={modalConfig.targetType}
          targetId={modalConfig.targetId}
          targetSubId={modalConfig.targetSubId}
          targetTitle={modalConfig.targetTitle}
          targetSubtitle={modalConfig.targetSubtitle}
          mode={modalConfig.mode}
          existingCampaignId={modalConfig.existingCampaignId}
          manageLink={manageLink}
          onCompleted={() => void loadAll()}
        />
      )}
    </div>
  );
}

export default function HostAdvertisementsPage() {
  return <HostAdvertisingDashboard />;
}
