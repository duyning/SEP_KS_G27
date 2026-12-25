/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Màn hình hoặc route cho vận hành · hỗ trợ.
 * Phụ thuộc nội bộ gồm «OperationsLink.jsx», «PortalUI.jsx», «DemoNoticeBanner.jsx», «Field.jsx», «Modal.jsx», «StatusBadge.jsx», «MotionUI.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StaffAssistanceRequestDetailPage», «handleSendReply», «handleExecuteAction».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffAssistanceRequestDetailPage.jsx · F00518 · docs/modules/M13.md. Mở qua /staff/assistance/detail, /admin/assistance/detail. STAFF, ADMIN, ADMIN.
 */
import Link from '../../components/OperationsLink.jsx';
import UIField from '../../components/common/Field.jsx';
import { MotionButton, AnimatePresence } from '../../components/motion/MotionUI.jsx';
import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  LifeBuoy,
  Building2,
  User,
  Phone,
  Send,
  CheckCircle2,
  Clock,
  AlertCircle,
  MessageSquare
} from 'lucide-react';
import DemoNoticeBanner from '../../components/common/DemoNoticeBanner.jsx';
import Modal from '../../components/common/Modal.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import {
  appendSupportReply,
  loadSupportTickets,
  subscribeSupportTickets,
  transitionSupportTicketStatus,
} from '../../services/support-tickets-store.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/PortalUI.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!currentReq», «msg.senderRole === 'STAFF'», «currentReq.status !== 'RESOLVED'».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useSearchParams», «useNavigate», «useAuth», «useToast», «params.get», «useState».
 * Trả về cây giao diện cho React render.
 */
export default function StaffAssistanceRequestDetailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const notify = useToast();
  const requestId = params.get('id') || 'REQ-2026-001';

  /* Trạng thái «requests» được cập nhật qua «setRequests». K03122 · Nơi đặt lại gồm handleSendReply, handleExecuteAction. */
  const [requests, setRequests] = useState(() => loadSupportTickets());
  /* Hiệu ứng liên quan đến «subscribeSupportTickets» với danh sách phụ thuộc rỗng. */
  useEffect(() => subscribeSupportTickets(setRequests), []);
  const currentReq = requests.find(r => r.id === requestId) || requests[0];

  /* Trạng thái «replyText» được cập nhật qua «setReplyText». K03124 · Nơi đặt lại gồm handleSendReply. */
  const [replyText, setReplyText] = useState('');
  /* Trạng thái «actionModal» được cập nhật qua «setActionModal». K03125 · Nơi đặt lại gồm handleExecuteAction. */
  const [actionModal, setActionModal] = useState(null); // 'IN_PROGRESS' | 'WAITING_FOR_HOST' | 'RESOLVED'
  /* Trạng thái «actionNote» được cập nhật qua «setActionNote». K03126 · Nơi đặt lại gồm handleExecuteAction. */
  const [actionNote, setActionNote] = useState('');

  if (!currentReq) {
    return (
      <div className="portal-page-container staff-content" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2>Không tìm thấy yêu cầu hỗ trợ</h2>
        <Link /* «Quay lại danh sách» · Đích «/staff/assistance». E03455. */ to="/staff/assistance" className="p-button primary">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!replyText.trim()».
   * Điểm gọi chính gồm «replyText.trim», «appendSupportReply», «notify».
   * Các lời gọi cập nhật gồm «setRequests», «setReplyText».
   * H02501 nhận thao tác từ E03458.
   */
  const handleSendReply = () => {
    if (!replyText.trim()) return;
    const { tickets } = appendSupportReply(currentReq.id, {
      role: 'STAFF',
      author: `${user?.fullName || 'Nguyễn Văn An'} (Staff)`,
      text: replyText.trim(),
    });
    setRequests(tickets);
    setReplyText('');
    notify('Đã gửi phản hồi nghiệp vụ tới Chủ trọ!', 'success');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!actionModal».
   * Điểm gọi chính gồm «transitionSupportTicketStatus», «notify».
   * Các lời gọi cập nhật gồm «setRequests», «setActionModal», «setActionNote».
   * H02502 nhận thao tác từ E03465.
   */
  const handleExecuteAction = () => {
    if (!actionModal) return;
    const { ticket, tickets } = transitionSupportTicketStatus(currentReq.id, {
      nextStatus: actionModal,
      staffUser: user,
      note: actionNote,
    });
    setRequests(tickets);
    setActionModal(null);
    setActionNote('');
    notify(`Đã cập nhật trạng thái yêu cầu sang: ${ticket.statusLabel}`, 'success');
  };

  return (
    <div className="portal-page-container staff-content">
      <DemoNoticeBanner
        message="Chi tiết yêu cầu hỗ trợ đối tác. Nhân viên vận hành trao đổi trực tiếp và cập nhật tiến độ giải quyết."
      />

      {/* Back Link & Header */}
      <div style={{ marginBottom: '16px' }}>
        <Link
          /* «Quay lại danh sách yêu cầu» · Đích «/staff/assistance». E03456. */ to="/staff/assistance"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#0f766e', fontWeight: '600', textDecoration: 'none', marginBottom: '8px' }}
        >
          <ArrowLeft size={16} /> Quay lại danh sách yêu cầu
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span style={{ fontSize: '12px', fontWeight: '700', padding: '2px 8px', borderRadius: '4px', background: '#f0fdfa', color: '#0f766e', marginRight: '8px' }}>
              {currentReq.categoryLabel}
            </span>
            <span style={{ fontSize: '12px', color: '#94a3b8' }}>Mã: {currentReq.code}</span>
            <h1 style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a', margin: '4px 0 0 0' }}>
              {currentReq.title}
            </h1>
          </div>
          <StatusBadge status={currentReq.status}>{currentReq.statusLabel}</StatusBadge>
        </div>
      </div>

      {/* Split Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', alignItems: 'flex-start' }}>
        
        {/* Left Column (68%) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Section 1: Nội dung yêu cầu */}
          <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '22px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 14px 0' }}>
              1. Nội dung yêu cầu từ Chủ trọ
            </h2>
            <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', color: '#334155', lineHeight: '1.6' }}>
              {currentReq.description}
            </div>
          </section>

          {/* Section 2: Thông tin liên quan */}
          <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '22px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 14px 0' }}>
              2. Thông tin đối tác & Cơ sở liên quan
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '14px' }}>
              <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '12px', color: '#64748b' }}>Chủ trọ gửi yêu cầu:</span>
                <div style={{ fontWeight: '700', color: '#0f172a' }}>{currentReq.hostName}</div>
                <div style={{ fontSize: '12px', color: '#0f766e' }}>{currentReq.hostPhone}</div>
              </div>
              <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '12px', color: '#64748b' }}>Nhà trọ liên quan:</span>
                <div style={{ fontWeight: '700', color: '#0f172a' }}>{currentReq.propertyTitle}</div>
              </div>
            </div>
          </section>

          {/* Section 3: Trao đổi & Phản hồi */}
          <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '22px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 14px 0' }}>
              3. Trao đổi & Phản hồi nghiệp vụ
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px', maxHeight: '300px', overflowY: 'auto' }}>
              {(currentReq.messages || []).map(msg => (
                <div
                  key={msg.id}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    background: msg.senderRole === 'STAFF' ? '#f0fdfa' : '#f8fafc',
                    border: msg.senderRole === 'STAFF' ? '1px solid #ccfbf1' : '1px solid #e2e8f0',
                    alignSelf: msg.senderRole === 'STAFF' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '14px', fontSize: '11px', color: '#64748b', marginBottom: '4px' }}>
                    <strong>{msg.senderName}</strong>
                    <span>{new Date(msg.timestamp).toLocaleString('vi-VN')}</span>
                  </div>
                  <div style={{ fontSize: '14px', color: '#1e293b', lineHeight: '1.5' }}>{msg.text}</div>
                </div>
              ))}
            </div>

            {currentReq.status !== 'RESOLVED' && (
              <div>
                <UIField htmlFor="staff-response-input" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                  Gửi phản hồi cho Chủ trọ:
                </UIField>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <textarea
                    id="staff-response-input"
                    rows={3}
                    placeholder="Nhập hướng dẫn xử lý, yêu cầu thông tin hoặc kết quả kiểm tra..."
                    value={replyText}
                    /* «Nhập hướng dẫn xử lý, yêu cầu thông tin hoặc kết quả kiểm tra...» · hiển thị phụ thuộc currentReq.status !== 'RESOLVED' · cập nhật qua setReplyText. E03457. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setReplyText(e.target.value)}
                    style={{ flex: 1, padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                  <MotionButton
                    type="button"
                    className="p-button primary"
                    /* «Gửi phản hồi» · hiển thị phụ thuộc currentReq.status !== 'RESOLVED' · xét !replyText.trim() · cập nhật qua setRequests, setReplyText. E03458 → H02501. */ onClick={handleSendReply}
                  >
                    <Send size={15} /> Gửi phản hồi
                  </MotionButton>
                </div>
              </div>
            )}
          </section>

          {/* Section 4: History Timeline */}
          <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '22px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 14px 0' }}>
              4. Nhật ký xử lý & Lịch sử
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(currentReq.history || []).map((h, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0f766e', marginTop: '6px', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: '13px', color: '#334155' }}>
                      <strong>{h.actor}</strong>: {h.action} — {h.note}
                    </div>
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                      {new Date(h.timestamp).toLocaleString('vi-VN')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (32%) - Decision Aside */}
        <div style={{ position: 'sticky', top: '90px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '0 0 14px 0' }}>
              Điều phối & Trạng thái
            </h3>

            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>Trạng thái hiện tại:</span>
              <div style={{ marginTop: '4px' }}>
                <StatusBadge status={currentReq.status}>{currentReq.statusLabel}</StatusBadge>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#334155', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Nhân viên phụ trách:</span>
                <strong>{currentReq.assignedStaff || 'Chưa phân công'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Ngày tạo:</span>
                <span>{new Date(currentReq.createdAt).toLocaleDateString('vi-VN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Cập nhật lần cuối:</span>
                <span>{new Date(currentReq.updatedAt).toLocaleDateString('vi-VN')}</span>
              </div>
            </div>

            {currentReq.status !== 'RESOLVED' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {currentReq.status === 'PENDING' && (
                  <MotionButton
                    type="button"
                    className="p-button primary"
                    style={{ background: '#2563eb', borderColor: '#2563eb', padding: '10px' }}
                    /* «Tiếp nhận xử lý yêu cầu» · hiển thị phụ thuộc currentReq.status === 'PENDING' · cập nhật qua setActionModal, setActionNote. E03459. */ onClick={() => { setActionModal('IN_PROGRESS'); setActionNote(''); }}
                  >
                    Tiếp nhận xử lý yêu cầu
                  </MotionButton>
                )}
                <MotionButton
                  type="button"
                  className="p-button"
                  style={{ color: '#d97706', borderColor: '#fde68a', padding: '10px' }}
                  /* «Yêu cầu Host bổ sung thông tin» · hiển thị phụ thuộc nhánh của currentReq.status !== 'RESOLVED' · cập nhật qua setActionModal, setActionNote. E03460. */ onClick={() => { setActionModal('WAITING_FOR_HOST'); setActionNote(''); }}
                >
                  Yêu cầu Host bổ sung thông tin
                </MotionButton>
                <MotionButton
                  type="button"
                  className="p-button primary"
                  style={{ background: '#10b981', borderColor: '#10b981', padding: '10px' }}
                  /* «Hoàn tất / Giải quyết yêu cầu» · hiển thị phụ thuộc nhánh của currentReq.status !== 'RESOLVED' · cập nhật qua setActionModal, setActionNote. E03461. */ onClick={() => { setActionModal('RESOLVED'); setActionNote(''); }}
                >
                  Hoàn tất / Giải quyết yêu cầu
                </MotionButton>
              </div>
            ) : (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '14px', textAlign: 'center', color: '#166534' }}>
                <div style={{ fontSize: '24px', marginBottom: '4px' }}>✅</div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: '700' }}>Yêu cầu đã được giải quyết</h4>
                <p style={{ margin: 0, fontSize: '12px', color: '#15803d' }}>
                  Phiếu hỗ trợ đã đóng theo đúng quy trình nghiệp vụ.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* MODAL: ACTION CONFIRMATION */}
      <AnimatePresence>{actionModal && (
        <Modal
          isOpen={true}
          /* hiển thị phụ thuộc actionModal · cập nhật qua setActionModal. E03462. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setActionModal(null)}
          title={
            actionModal === 'IN_PROGRESS' ? 'Tiếp nhận xử lý yêu cầu' :
            actionModal === 'WAITING_FOR_HOST' ? 'Yêu cầu Host bổ sung thông tin' :
            'Hoàn tất giải quyết yêu cầu hỗ trợ'
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={{ margin: 0, fontSize: '14px', color: '#334155' }}>
              {actionModal === 'IN_PROGRESS' && 'Xác nhận tiếp nhận phụ trách phiếu hỗ trợ này và bắt đầu xử lý.'}
              {actionModal === 'WAITING_FOR_HOST' && 'Gửi thông báo yêu cầu Chủ trọ cung cấp thêm thông tin chứng minh hoặc hồ sơ.'}
              {actionModal === 'RESOLVED' && 'Xác nhận đã xử lý xong và hoàn tất giải quyết phiếu hỗ trợ.'}
            </p>
            <div>
              <UIField htmlFor="action-note-input" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                Ghi chú nghiệp vụ (tùy chọn):
              </UIField>
              <textarea
                id="action-note-input"
                rows={3}
                placeholder="Nhập ghi chú vào nhật ký..."
                value={actionNote}
                /* «Nhập ghi chú vào nhật ký...» · hiển thị phụ thuộc actionModal · cập nhật qua setActionNote. E03463. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setActionNote(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <MotionButton type="button" className="p-button" /* «Hủy» · hiển thị phụ thuộc actionModal · cập nhật qua setActionModal. E03464. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setActionModal(null)}>
                Hủy
              </MotionButton>
              <MotionButton
                type="button"
                className="p-button primary"
                /* «Xác nhận» · hiển thị phụ thuộc actionModal · xét !actionModal · cập nhật qua setRequests, setActionModal, setActionNote. E03465 → H02502. */ onClick={handleExecuteAction}
              >
                Xác nhận
              </MotionButton>
            </div>
          </div>
        </Modal>
      )}</AnimatePresence>

    </div>
  );
}
