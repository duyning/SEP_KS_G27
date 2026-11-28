import { useMemo, useState } from 'react';
import { AlertTriangle, Building2, Check, LoaderCircle, Layers, Plus } from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import BankLogo from './BankLogo.jsx';
import { formatPaymentAccountTitle } from './bank-account-helpers.js';
import { RESOLUTION_STATUS_META } from '../../services/payment-settings.js';

export default function PropertyPaymentTab({
  overview,
  loading,
  error,
  onRetry,
  onSaveSingle,
  onSaveBulk,
  onAddAccount,
}) {
  const properties = overview?.properties || [];
  const activeAccounts = overview?.activeAccounts || [];
  const defaultAccount = overview?.defaultAccount || null;

  const [drafts, setDrafts] = useState({});
  const [savingPropId, setSavingPropId] = useState(null);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkMode, setBulkMode] = useState('DEFAULT'); // 'DEFAULT' | 'CUSTOM'
  const [bulkAccountId, setBulkAccountId] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);

  const getDraft = item => {
    const existing = drafts[item.propertyId];
    if (existing) return existing;
    return {
      useDefaultAccount: item.useDefaultAccount,
      bankAccountId: item.customBankAccountId ? String(item.customBankAccountId) : activeAccounts[0] ? String(activeAccounts[0].id) : '',
    };
  };

  const setDraft = (propertyId, patch) => {
    setDrafts(prev => {
      const currentItem = properties.find(p => p.propertyId === propertyId);
      const base = prev[propertyId] || {
        useDefaultAccount: currentItem?.useDefaultAccount ?? true,
        bankAccountId: currentItem?.customBankAccountId ? String(currentItem.customBankAccountId) : activeAccounts[0] ? String(activeAccounts[0].id) : '',
      };
      return { ...prev, [propertyId]: { ...base, ...patch } };
    });
  };

  const isDirty = item => {
    const d = drafts[item.propertyId];
    if (!d) return false;
    if (d.useDefaultAccount !== item.useDefaultAccount) return true;
    if (!d.useDefaultAccount && String(item.customBankAccountId || '') !== String(d.bankAccountId || '')) return true;
    return false;
  };

  const handleSaveRow = async item => {
    const d = getDraft(item);
    setSavingPropId(item.propertyId);
    try {
      await onSaveSingle(item.propertyId, {
        useDefaultAccount: d.useDefaultAccount,
        bankAccountId: d.useDefaultAccount ? null : Number(d.bankAccountId),
      });
      setDrafts(prev => {
        const next = { ...prev };
        delete next[item.propertyId];
        return next;
      });
    } finally {
      setSavingPropId(null);
    }
  };

  const toggleSelect = pid => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(pid)) next.delete(pid);
      else next.add(pid);
      return next;
    });
  };

  const allSelected = properties.length > 0 && selectedIds.size === properties.length;
  const toggleAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(properties.map(p => p.propertyId)));
  };

  const handleBulkApply = async () => {
    if (selectedIds.size === 0 || bulkBusy) return;
    setBulkBusy(true);
    try {
      await onSaveBulk({
        propertyIds: [...selectedIds],
        useDefaultAccount: bulkMode === 'DEFAULT',
        bankAccountId: bulkMode === 'CUSTOM' ? Number(bulkAccountId || activeAccounts[0]?.id) : null,
      });
      setSelectedIds(new Set());
      setDrafts({});
    } finally {
      setBulkBusy(false);
    }
  };

  const invalidCount = useMemo(
    () => properties.filter(p => p.resolutionStatus === 'INVALID_CUSTOM_INACTIVE').length,
    [properties]
  );

  if (loading) {
    return (
      <div className="ps-surface" style={{ padding: 18, display: 'grid', gap: 12 }}>
        <div className="ps-skeleton" style={{ height: 48 }} />
        <div className="ps-skeleton" style={{ height: 64 }} />
        <div className="ps-skeleton" style={{ height: 64 }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="ps-banner is-danger" role="alert" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{error}</span>
        <button type="button" className="ps-btn ps-btn-sm" onClick={onRetry}>
          Thử lại
        </button>
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className="ps-surface">
        <div className="ps-empty">
          <span className="ps-empty-icon"><Building2 size={22} /></span>
          <h3>Chưa có nhà trọ nào trong tài khoản</h3>
          <p>Sau khi đăng ký nhà trọ, bạn có thể gán tài khoản ngân hàng riêng hoặc mặc định cho từng nhà trọ tại đây.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {invalidCount > 0 && (
        <div className="ps-banner is-danger" role="alert">
          <AlertTriangle size={17} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Có {invalidCount} nhà trọ đang có cấu hình tài khoản không hợp lệ.</strong> Tài khoản riêng trước đó đã ngừng sử dụng; hệ thống không tự động chuyển sang tài khoản khác để tránh chuyển nhầm tiền. Vui lòng chọn lại tài khoản nhận tiền cho nhà trọ này.
          </div>
        </div>
      )}

      <div className="ps-banner is-info">
        <span>
          Thay đổi tài khoản nhận tiền chỉ áp dụng cho hóa đơn chưa phát hành hoặc phát hành sau thời điểm cập nhật. Các hóa đơn cũ đã phát hành vẫn giữ nguyên tài khoản đã chốt.
        </span>
      </div>

      {selectedIds.size > 0 && (
        <div className="ps-bulk-bar" role="region" aria-label="Gán tài khoản hàng loạt">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.88rem' }}>
            <Layers size={16} color="var(--ps-primary)" aria-hidden="true" />
            <span>Đã chọn {selectedIds.size} nhà trọ</span>
          </div>
          <div className="ps-bulk-controls">
            <select
              className="ps-select ps-select-compact"
              aria-label="Chế độ gán hàng loạt"
              value={bulkMode}
              onChange={e => setBulkMode(e.target.value)}
            >
              <option value="DEFAULT">Dùng tài khoản mặc định</option>
              <option value="CUSTOM" disabled={activeAccounts.length === 0}>
                Dùng tài khoản riêng
              </option>
            </select>

            {bulkMode === 'CUSTOM' && (
              <select
                className="ps-select ps-select-compact"
                aria-label="Chọn tài khoản ngân hàng gán hàng loạt"
                value={bulkAccountId || String(activeAccounts[0]?.id || '')}
                onChange={e => setBulkAccountId(e.target.value)}
              >
                {activeAccounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {formatPaymentAccountTitle(acc)}
                    {acc.maskedAccountNumber ? ` · ${acc.maskedAccountNumber}` : ''}
                  </option>
                ))}
              </select>
            )}

            <MotionButton
              type="button"
              className="ps-btn ps-btn-primary ps-btn-sm"
              disabled={bulkBusy || (bulkMode === 'CUSTOM' && activeAccounts.length === 0)}
              onClick={handleBulkApply}
            >
              {bulkBusy ? <LoaderCircle size={14} className="spin" /> : <Check size={14} />}
              <span>Áp dụng cho {selectedIds.size} nhà trọ</span>
            </MotionButton>
            <button type="button" className="ps-btn ps-btn-sm" onClick={() => setSelectedIds(new Set())}>
              Bỏ chọn
            </button>
          </div>
        </div>
      )}

      <div className="ps-surface">
        <div className="ps-surface-head">
          <div>
            <h2>Cấu hình nhận tiền theo nhà trọ ({properties.length})</h2>
            <p>
              {defaultAccount
                ? `Tài khoản mặc định hiện tại: ${formatPaymentAccountTitle(defaultAccount)}${defaultAccount.maskedAccountNumber ? ` · ${defaultAccount.maskedAccountNumber}` : ''}${defaultAccount.accountHolder ? ` — ${defaultAccount.accountHolder}` : ''}`
                : 'Chưa có tài khoản mặc định đang hoạt động.'}
            </p>
          </div>
          {activeAccounts.length === 0 && (
            <MotionButton type="button" className="ps-btn ps-btn-primary ps-btn-sm" onClick={onAddAccount}>
              <Plus size={14} aria-hidden="true" />
              <span>Thêm tài khoản ngân hàng</span>
            </MotionButton>
          )}
        </div>

        <div className="ps-table-wrap">
          <table className="ps-table">
            <thead>
              <tr>
                <th style={{ width: 38 }}>
                  <input
                    type="checkbox"
                    aria-label="Chọn tất cả nhà trọ"
                    checked={allSelected}
                    onChange={toggleAll}
                  />
                </th>
                <th>Nhà trọ</th>
                <th>Số phòng</th>
                <th>Cấu hình nhận tiền</th>
                <th>Tài khoản áp dụng cuối cùng</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {properties.map(item => {
                const draft = getDraft(item);
                const dirty = isDirty(item);
                const statusMeta = RESOLUTION_STATUS_META[item.resolutionStatus] || {
                  label: item.resolutionStatus,
                  tone: 'neutral',
                };
                const savingThis = savingPropId === item.propertyId;
                return (
                  <tr key={item.propertyId}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Chọn nhà trọ ${item.propertyName}`}
                        checked={selectedIds.has(item.propertyId)}
                        onChange={() => toggleSelect(item.propertyId)}
                      />
                    </td>
                    <td>
                      <div className="ps-prop-cell">
                        {item.coverImageUrl ? (
                          <img src={item.coverImageUrl} alt={item.propertyName} className="ps-prop-thumb" loading="lazy" />
                        ) : (
                          <span className="ps-prop-thumb-fallback" aria-hidden="true">
                            <Building2 size={18} />
                          </span>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <span className="ps-bank-name">{item.propertyName}</span>
                          <span className="ps-bank-sub">{item.address || 'Chưa cập nhật địa chỉ'}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong>{item.roomCount}</strong> phòng
                    </td>
                    <td>
                      <div className="ps-inline-config">
                        <select
                          className="ps-select ps-select-compact"
                          aria-label={`Chế độ nhận tiền cho ${item.propertyName}`}
                          value={draft.useDefaultAccount ? 'DEFAULT' : 'CUSTOM'}
                          onChange={e =>
                            setDraft(item.propertyId, {
                              useDefaultAccount: e.target.value === 'DEFAULT',
                              bankAccountId: draft.bankAccountId || String(activeAccounts[0]?.id || ''),
                            })
                          }
                        >
                          <option value="DEFAULT">Dùng tài khoản mặc định</option>
                          <option value="CUSTOM" disabled={activeAccounts.length === 0}>
                            Dùng tài khoản riêng
                          </option>
                        </select>

                        {!draft.useDefaultAccount && (
                          <select
                            className="ps-select ps-select-compact"
                            aria-label={`Chọn tài khoản riêng cho ${item.propertyName}`}
                            value={draft.bankAccountId}
                            onChange={e => setDraft(item.propertyId, { bankAccountId: e.target.value })}
                          >
                            <option value="">— Chọn tài khoản —</option>
                            {activeAccounts.map(acc => (
                              <option key={acc.id} value={acc.id}>
                                {acc.bankShortName} · {acc.maskedAccountNumber}
                                {acc.nickname ? ` (${acc.nickname})` : ''}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>
                    <td>
                      {item.effectiveAccount ? (
                        <div className="ps-bank-cell" style={{ minWidth: 165 }}>
                          <BankLogo
                            logoUrl={item.effectiveAccount.bankLogoUrl}
                            shortName={item.effectiveAccount.bankShortName || 'QR'}
                            bankCode={item.effectiveAccount.bankCode || 'QR'}
                            size="sm"
                          />
                          <div>
                            <span className="ps-bank-name">
                              {formatPaymentAccountTitle(item.effectiveAccount)}
                              {item.effectiveAccount.maskedAccountNumber ? (
                                <>
                                  {' · '}
                                  <span className="ps-mono">{item.effectiveAccount.maskedAccountNumber}</span>
                                </>
                              ) : null}
                            </span>
                            <span className="ps-bank-sub">
                              {item.effectiveAccount.accountHolder || 'Ảnh mã QR nhận tiền'}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--ps-danger)', fontSize: '0.82rem', fontWeight: 500 }}>
                          {item.statusMessage || 'Chưa có tài khoản hợp lệ'}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`ps-badge is-${statusMeta.tone}`}>{statusMeta.label}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <MotionButton
                        type="button"
                        className={`ps-btn ps-btn-sm ${dirty ? 'ps-btn-primary' : ''}`}
                        disabled={!dirty || savingThis || (!draft.useDefaultAccount && !draft.bankAccountId)}
                        onClick={() => handleSaveRow(item)}
                      >
                        {savingThis ? <LoaderCircle size={13} className="spin" /> : <Check size={13} />}
                        <span>{savingThis ? 'Đang lưu…' : 'Lưu'}</span>
                      </MotionButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
