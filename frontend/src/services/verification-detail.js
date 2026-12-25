/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác xác minh cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «property-registration.js».
 * Được tham chiếu từ «VerificationDetailSections.jsx», «VerificationHostApplication.jsx», «VerificationLocationMap.jsx», «property-reverification.test.js», «verification-detail.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «verificationLocation», «attachmentSize», «newestVerificationAttachments», «time».
 * verification-detail.js · F00636 · docs/modules/M04.md.
 */
import {parsePropertyCoordinates} from './property-registration.js';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «coordinates», «query».
 * Nhận «summary», «submission» từ bên gọi.
 * Điểm gọi chính gồm «parsePropertyCoordinates», «join», «filter», «coordinates.join», «encodeURIComponent».
 * H03546 được tham chiếu từ VerificationLocationMap.
 */
export function verificationLocation(summary,submission){
 const coordinates=parsePropertyCoordinates(submission?.latitude,submission?.longitude);
 const address=summary.address||[submission?.addressDetail,submission?.commune].filter(Boolean).join(', ');
 const query=coordinates?coordinates.join(','):address;
 return {coordinates,address,mapsUrl:query?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`:null};
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isSafeInteger(bytes)||bytes<0», «bytes<1024», «bytes<1024*1024».
 * Nhận «bytes» từ bên gọi.
 * Điểm gọi chính gồm «format».
 * H03547 được tham chiếu từ VerificationDocuments.
 */
export function attachmentSize(bytes){
 if(!Number.isSafeInteger(bytes)||bytes<0)return null;
 if(bytes<1024)return `${bytes} B`;
 if(bytes<1024*1024)return `${new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(bytes/1024)} KB`;
 return `${new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(bytes/(1024*1024))} MB`;
}
export const reviewActionLabels={REVERIFICATION_SUBMITTED:'Chủ trọ gửi tái xác minh · Nhà trọ tạm ẩn',APPROVED:'Phê duyệt hồ sơ',REJECTED:'Từ chối hồ sơ',REQUESTED_SUPPLEMENT:'Yêu cầu bổ sung thông tin / hồ sơ',RESUBMITTED:'Chủ trọ bổ sung & Gửi lại xét duyệt',CHANGE_REQUESTED:'Chủ trọ đề nghị thay đổi thông tin'};

/*
 * Điểm gọi chính gồm «sort», «time».
 * Nhận «files=[]» từ bên gọi.
 * H03548 được tham chiếu từ VerificationDocuments, VerificationHostApplication.
 */
export function newestVerificationAttachments(files=[]){/* Các điều kiện ảnh hưởng đến kết quả gồm «Number.isFinite(result)». Nhận «value» từ bên gọi. Điểm gọi chính gồm «Date.parse». Điểm gọi trong mã gồm «newestVerificationAttachments». H03549 được tham chiếu từ newestVerificationAttachments. */ const time=value=>{const result=Date.parse(value||'');return Number.isFinite(result)?result:0;};return [...files].sort((a,b)=>time(b.uploadedAt)-time(a.uploadedAt)||(b.documentId||0)-(a.documentId||0));}
