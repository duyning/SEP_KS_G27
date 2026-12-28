/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác «application-status» cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «supplement-request.js».
 * Được tham chiếu từ «ApplicationActions.jsx», «ApplicationDetailDrawer.jsx», «ApplicationInformationCard.jsx», «ApplicationReviewProgress.jsx», «ApplicationStatusBadge.jsx», «PropertyApplicationStatusPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «describe», «normalizeApplicationStatus», «getApplicationStatusMeta», «buildReviewSteps», «formatApplicationDate», «formatApplicationCode», «extractFeedbackSummary».
 * application-status.js · F00547 · docs/modules/M04.md.
 */
import { parseSupplementFeedback } from './supplement-request.js';

/**
 * Pure backend-aligned mapping for NestHub Property Registration statuses.
 * Covers RegistrationStatus (PENDING, NEEDS_SUPPLEMENT, APPROVED, REJECTED, CANCELLED)
 * and HostProperty displayStatus (VISIBLE, INACTIVE) plus defensive IN_REVIEW support.
 * Never fabricates review percentages, ETAs, or claims staff started reviewing when status is PENDING.
 */

export const APPLICATION_STATUS_META = {
  PENDING: {
    code: 'PENDING',
    label: 'Chờ thẩm định',
    tone: 'warning',
    icon: 'clock',
    headline: 'Hồ sơ đang chờ thẩm định',
    /*
     * Xử lý «describe» trong phạm vi «application-status.js».
     * Nhận «name» · tên từ bên gọi.
     */
    describe: (name) =>
      `Hồ sơ ${name} đã được tiếp nhận và đang chờ nhân viên NestHub kiểm tra.`,
    visibilityNotice: 'Nhà trọ chưa được hiển thị công khai khi hồ sơ chưa được phê duyệt.',
    canEdit: false,
    canManageProperty: false,
  },
  IN_REVIEW: {
    code: 'IN_REVIEW',
    label: 'Đang thẩm định',
    tone: 'info',
    icon: 'clock',
    headline: 'Hồ sơ đang được thẩm định',
    /*
     * Xử lý «describe» trong phạm vi «application-status.js».
     * Nhận «name» · tên từ bên gọi.
     */
    describe: (name) =>
      `Nhân viên NestHub đang kiểm tra và đối chiếu thông tin cho hồ sơ ${name}.`,
    visibilityNotice: 'Nhà trọ chưa được hiển thị công khai cho đến khi quá trình thẩm định hoàn tất.',
    canEdit: false,
    canManageProperty: false,
  },
  NEEDS_SUPPLEMENT: {
    code: 'NEEDS_SUPPLEMENT',
    label: 'Yêu cầu bổ sung',
    tone: 'warning',
    icon: 'alert',
    headline: 'Hồ sơ cần bổ sung thông tin',
    /*
     * Xử lý «describe» trong phạm vi «application-status.js».
     * Nhận «name» · tên từ bên gọi.
     */
    describe: (name) =>
      `Nhân viên NestHub đã phản hồi về hồ sơ ${name}. Vui lòng xem ghi chú và cập nhật các mục được yêu cầu.`,
    visibilityNotice: 'Nhà trọ chưa được hiển thị công khai cho đến khi bạn bổ sung và hồ sơ được phê duyệt.',
    canEdit: true,
    canManageProperty: false,
  },
  APPROVED: {
    code: 'APPROVED',
    label: 'Đã phê duyệt',
    tone: 'success',
    icon: 'check',
    headline: 'Hồ sơ đã được phê duyệt',
    /*
     * Xử lý «describe» trong phạm vi «application-status.js».
     * Nhận «name» · tên từ bên gọi.
     */
    describe: (name) =>
      `Hồ sơ ${name} đã được nhân viên NestHub phê duyệt. Bạn có thể thiết lập loại phòng và quản lý cơ sở ngay bây giờ.`,
    visibilityNotice: 'Nhà trọ đã được phê duyệt. Hãy thiết lập và mở công khai phòng tại mục Nhà trọ của tôi.',
    canEdit: false,
    canManageProperty: true,
  },
  VISIBLE: {
    code: 'VISIBLE',
    label: 'Đã phê duyệt · Đang hiển thị',
    tone: 'success',
    icon: 'check',
    headline: 'Nhà trọ đã được phê duyệt và đang hiển thị',
    /*
     * Xử lý «describe» trong phạm vi «application-status.js».
     * Nhận «name» · tên từ bên gọi.
     */
    describe: (name) =>
      `Hồ sơ ${name} đã được phê duyệt và hiện đang hiển thị công khai tới người thuê trên NestHub.`,
    visibilityNotice: 'Nhà trọ đang hiển thị công khai trên hệ thống NestHub.',
    canEdit: false,
    canManageProperty: true,
  },
  INACTIVE: {
    code: 'INACTIVE',
    label: 'Đã duyệt · Tạm ẩn',
    tone: 'neutral',
    icon: 'info',
    headline: 'Nhà trọ đã được duyệt (đang tạm ẩn)',
    /*
     * Xử lý «describe» trong phạm vi «application-status.js».
     * Nhận «name» · tên từ bên gọi.
     */
    describe: (name) =>
      `Hồ sơ ${name} đã được phê duyệt trước đó nhưng hiện đang tạm ẩn khỏi danh sách công khai.`,
    visibilityNotice: 'Nhà trọ hiện chưa hiển thị công khai với người thuê.',
    canEdit: false,
    canManageProperty: true,
  },
  REJECTED: {
    code: 'REJECTED',
    label: 'Bị từ chối',
    tone: 'error',
    icon: 'x',
    headline: 'Hồ sơ chưa được phê duyệt',
    /*
     * Xử lý «describe» trong phạm vi «application-status.js».
     * Nhận «name» · tên từ bên gọi.
     */
    describe: (name) =>
      `Hồ sơ ${name} chưa đáp ứng điều kiện thẩm định. Vui lòng xem lý do từ nhân viên để điều chỉnh hoặc gửi lại.`,
    visibilityNotice: 'Nhà trọ không được hiển thị công khai khi hồ sơ bị từ chối.',
    canEdit: true,
    canManageProperty: false,
  },
  CANCELLED: {
    code: 'CANCELLED',
    label: 'Đã hủy',
    tone: 'neutral',
    icon: 'x',
    headline: 'Hồ sơ đăng ký đã bị hủy',
    /*
     * Xử lý «describe» trong phạm vi «application-status.js».
     * Nhận «name» · tên từ bên gọi.
     */
    describe: (name) => `Hồ sơ ${name} đã được đánh dấu hủy trên hệ thống.`,
    visibilityNotice: 'Hồ sơ đã hủy sẽ không được thẩm định hoặc hiển thị công khai.',
    canEdit: false,
    canManageProperty: false,
  },
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «raw === 'REVIEWING'», «APPLICATION_STATUS_META[raw]».
 * Nhận «record» từ bên gọi.
 * Điểm gọi chính gồm «toUpperCase», «trim», «String».
 * Điểm gọi trong mã gồm «getApplicationStatusMeta», «buildReviewSteps», «extractFeedbackSummary».
 * H02647 được tham chiếu từ ApplicationActions, ApplicationDetailDrawer.
 */
export function normalizeApplicationStatus(record) {
  const raw = String(record?.displayStatus || record?.status || 'PENDING').trim().toUpperCase();
  if (raw === 'REVIEWING') return 'IN_REVIEW';
  return APPLICATION_STATUS_META[raw] ? raw : 'PENDING';
}

/*
 * Điểm gọi chính gồm «normalizeApplicationStatus».
 * Nhận «record» từ bên gọi.
 * H02648 được tham chiếu từ ApplicationActions, ApplicationDetailDrawer.
 */
export function getApplicationStatusMeta(record) {
  return APPLICATION_STATUS_META[normalizeApplicationStatus(record)] || APPLICATION_STATUS_META.PENDING;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status === 'PENDING'», «status === 'IN_REVIEW'», «status === 'NEEDS_SUPPLEMENT'».
 * Nhận «record» từ bên gọi.
 * Điểm gọi chính gồm «normalizeApplicationStatus».
 */
/**
 * Computes the 3 real business stages strictly from the backend status.
 * Never fabricates percentages, ETAs, or unconfirmed "in review" progress.
 */
export function buildReviewSteps(record) {
  const status = normalizeApplicationStatus(record);

  const step1 = {
    id: 'submitted',
    title: 'Đã gửi hồ sơ',
    subtitle: 'Hệ thống đã tiếp nhận hồ sơ thành công',
    state: 'completed',
    icon: 'check',
  };

  if (status === 'PENDING') {
    return [
      step1,
      {
        id: 'review',
        title: 'Chờ nhân viên kiểm tra',
        subtitle: 'Hồ sơ đang trong hàng chờ thẩm định',
        state: 'current',
        icon: 'clock',
      },
      {
        id: 'decision',
        title: 'Kết quả thẩm định',
        subtitle: 'Thông báo khi có kết quả',
        state: 'upcoming',
        icon: 'file',
      },
    ];
  }

  if (status === 'IN_REVIEW') {
    return [
      step1,
      {
        id: 'review',
        title: 'Đang kiểm tra hồ sơ',
        subtitle: 'Nhân viên đang đối chiếu thông tin',
        state: 'current-info',
        icon: 'clock',
      },
      {
        id: 'decision',
        title: 'Kết quả thẩm định',
        subtitle: 'Thông báo khi hoàn tất kiểm tra',
        state: 'upcoming',
        icon: 'file',
      },
    ];
  }

  if (status === 'NEEDS_SUPPLEMENT') {
    return [
      step1,
      {
        id: 'review',
        title: 'Đã kiểm tra · Cần bổ sung',
        subtitle: 'Nhân viên đã gửi phản hồi yêu cầu bổ sung',
        state: 'warning',
        icon: 'alert',
      },
      {
        id: 'decision',
        title: 'Kết quả thẩm định',
        subtitle: 'Tiếp tục xét duyệt sau khi bổ sung',
        state: 'upcoming',
        icon: 'file',
      },
    ];
  }

  if (status === 'APPROVED' || status === 'VISIBLE' || status === 'INACTIVE') {
    return [
      step1,
      {
        id: 'review',
        title: 'Đã kiểm tra thông tin',
        subtitle: 'Nhân viên đã hoàn tất đối chiếu hồ sơ',
        state: 'completed',
        icon: 'check',
      },
      {
        id: 'decision',
        title: status === 'VISIBLE' ? 'Đã phê duyệt · Đang hiển thị' : 'Đã phê duyệt',
        subtitle: 'Hồ sơ đạt chuẩn hoạt động trên NestHub',
        state: 'completed',
        icon: 'check',
      },
    ];
  }

  if (status === 'REJECTED') {
    return [
      step1,
      {
        id: 'review',
        title: 'Đã kiểm tra thông tin',
        subtitle: 'Nhân viên đã hoàn tất đối chiếu hồ sơ',
        state: 'completed',
        icon: 'check',
      },
      {
        id: 'decision',
        title: 'Chưa được phê duyệt',
        subtitle: 'Xem lý do và chỉnh sửa gửi lại nếu phù hợp',
        state: 'error',
        icon: 'x',
      },
    ];
  }

  return [
    step1,
    {
      id: 'review',
      title: 'Đã dừng xét duyệt',
      subtitle: 'Hồ sơ đã bị hủy',
      state: 'upcoming',
      icon: 'file',
    },
    {
      id: 'decision',
      title: 'Đã hủy',
      subtitle: 'Không còn hiệu lực thẩm định',
      state: 'upcoming',
      icon: 'x',
    },
  ];
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «Number.isNaN(parsed.getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «parsed.getTime», «format».
 * H02650 được tham chiếu từ ApplicationDetailDrawer, ApplicationInformationCard.
 */
export function formatApplicationDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isInteger(Number(registrationId)) || Number(registrationId) < 1».
 * Nhận «registrationId» từ bên gọi.
 * Điểm gọi chính gồm «Number», «padStart», «String».
 * H02651 được tham chiếu từ ApplicationDetailDrawer, ApplicationInformationCard.
 */
export function formatApplicationCode(registrationId) {
  if (!Number.isInteger(Number(registrationId)) || Number(registrationId) < 1) return null;
  return `HS-${String(registrationId).padStart(5, '0')}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!record», «status === 'NEEDS_SUPPLEMENT'», «!inlineItems.length && !parsed.photoItems.length».
 * Nhận «record» từ bên gọi.
 * Điểm gọi chính gồm «normalizeApplicationStatus», «parseSupplementFeedback», «map», «filter», «Boolean».
 * H02652 được tham chiếu từ PropertyApplicationStatusPage.
 */
export function extractFeedbackSummary(record) {
  if (!record) return { hasFeedback: false, generalNote: '', inlineItems: [], photoItems: [] };
  const status = normalizeApplicationStatus(record);
  if (status === 'NEEDS_SUPPLEMENT') {
    const parsed = parseSupplementFeedback({
      reasonNote: record.reasonNote,
      requestedFields: record.requestedFields,
      fieldNotes: record.fieldNotes,
    });
    const inlineItems = Object.entries(parsed.notesByKey || {})
      .filter(([, text]) => Boolean(text))
      .map(([key, note]) => ({ key, note }));
    const hasFeedback = Boolean(parsed.generalNote || inlineItems.length || parsed.photoItems.length || record.reasonNote);
    return {
      hasFeedback,
      generalNote: parsed.generalNote || (!inlineItems.length && !parsed.photoItems.length ? record.reasonNote || '' : ''),
      inlineItems,
      photoItems: parsed.photoItems || [],
    };
  }
  if (record.reasonNote && status === 'REJECTED') {
    return {
      hasFeedback: true,
      generalNote: record.reasonNote,
      inlineItems: [],
      photoItems: [],
    };
  }
  return { hasFeedback: false, generalNote: '', inlineItems: [], photoItems: [] };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Array.isArray(records) || registrationId == null», «!Number.isInteger(target) || target < 1».
 * Nhận «records = []», «registrationId» từ bên gọi.
 * Điểm gọi chính gồm «Number», «records.find».
 * H02653 được tham chiếu từ PropertyApplicationStatusPage.
 */
export function findApplicationById(records = [], registrationId) {
  if (!Array.isArray(records) || registrationId == null) return null;
  const target = Number(registrationId);
  if (!Number.isInteger(target) || target < 1) return null;
  return records.find((item) => Number(item?.registrationId) === target) || null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!initial && !fullRecord», «!fullRecord», «!initial».
 * Nhận «initial», «fullRecord» từ bên gọi.
 * H02654 được tham chiếu từ PropertyApplicationStatusPage.
 */
export function mergeApplicationRecord(initial, fullRecord) {
  if (!initial && !fullRecord) return null;
  if (!fullRecord) return initial;
  if (!initial) return fullRecord;
  return {
    ...initial,
    ...fullRecord,
    registrationId: fullRecord.registrationId ?? initial.registrationId,
    name: fullRecord.name || initial.name,
    status: fullRecord.displayStatus || fullRecord.status || initial.status,
    createdAt: fullRecord.createdAt || initial.createdAt,
  };
}
