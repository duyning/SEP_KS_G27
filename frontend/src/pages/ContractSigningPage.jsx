/*
 * Module Hợp đồng, thuê phòng và định danh · Web React.
 * Màn hình hoặc route cho hợp đồng.
 * Phụ thuộc nội bộ gồm «ContractSigningForm.jsx», «HostPhoneVerificationModal.jsx», «RentalContractPreview.jsx», «AuthContext.jsx», «rental-contract-pdf.js», «rental-contracts.js», «rental-contracts.css».
 * Được tham chiếu từ «App.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractSigningPage», «ContractSigningView», «download».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ContractSigningPage.jsx · F00465 · docs/modules/M03.md. Mở qua /contracts/sign. Công khai. Các thao tác có thể đi qua A00308, A00309.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Download, FileText, LoaderCircle } from 'lucide-react';
import ContractSigningForm, { ContractSigningStatus } from '../components/ContractSigningForm.jsx';
import PhoneVerificationModal from '../components/HostPhoneVerificationModal.jsx';
import { RentalContractDocument } from '../components/RentalContractPreview.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { buildContractModel, rentalContractsApi } from '../services/rental-contracts.js';
import { downloadContractPdf } from '../services/rental-contract-pdf.js';
import '../styles/rental-contracts.css';

/*
 * Điểm gọi chính gồm «useLocation», «hash.slice».
 * Trả về cây giao diện cho React render.
 */
export default function ContractSigningPage() {
  const { hash } = useLocation();
  const token = hash.slice(1);
  return <ContractSigningView key={token} token={token} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!validToken», «!controller.signal.aborted», «downloading».
 * Nhận «{ token }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [token, validToken, retry]».
 * Điểm gọi chính gồm «useAuth», «useRef», «useState», «test», «catch», «then».
 * Các lời gọi cập nhật gồm «setContract», «setFailure».
 * Trả về cây giao diện cho React render.
 */
function ContractSigningView({ token }) {
  const { user, refreshUser } = useAuth();
  /* Giữ «paper» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const paper = useRef(null);
  /* Trạng thái «contract» được cập nhật qua «setContract» trong «ContractSigningView». */
  const [contract, setContract] = useState(null);
  /* Trạng thái «failure» được cập nhật qua «setFailure» trong «ContractSigningView». */
  const [failure, setFailure] = useState(null);
  /* Trạng thái «retry» được cập nhật qua «setRetry». */
  const [retry, setRetry] = useState(0);
  /* Trạng thái «downloading» được cập nhật qua «setDownloading». K02302 · Nơi đặt lại gồm download. */
  const [downloading, setDownloading] = useState(false);
  /* Trạng thái «downloadError» được cập nhật qua «setDownloadError». K02303 · Nơi đặt lại gồm download. */
  const [downloadError, setDownloadError] = useState('');
  /* Trạng thái «verifyingPhone» được cập nhật qua «setVerifyingPhone». */
  const [verifyingPhone, setVerifyingPhone] = useState(false);
  const validToken = /^(?:local\.)?[A-Za-z0-9_-]{43}$/.test(token);

  /* Hiệu ứng liên quan đến «catch», «then», «rentalContractsApi.openSigningLink» khi phụ thuộc thay đổi, gồm «token», «validToken», «retry». Hàm trả về phụ trách dọn dẹp. K02305 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!validToken) return;
    const controller = new AbortController();
    rentalContractsApi.openSigningLink(token, controller.signal)
      .then(data => { if (!controller.signal.aborted) setContract(data); })
      .catch(error => { if (!controller.signal.aborted) setFailure(error); });
    return () => controller.abort();
  }, [token, validToken, retry]);

  /*
   * Điểm gọi chính gồm «downloadContractPdf», «paper.current.querySelector».
   * Các lời gọi cập nhật gồm «setDownloading», «setDownloadError».
   * Xử lý lỗi qua «catch».
   * H02025 nhận thao tác từ E02499.
   */
  async function download() {
    setDownloading(true);
    setDownloadError('');
    try {
      await downloadContractPdf(paper.current.querySelector('article'), contract.roomNumber);
    } catch {
      setDownloadError('Chưa tải được bản PDF. Vui lòng thử lại.');
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section className="rc-sign-page" aria-labelledby="contract-sign-title">
      <header className="rc-sign-page-header">
        <div className="rc-reader-heading">
          <span className="rc-reader-icon"><FileText size={21} aria-hidden="true" /></span>
          <div>
            <h1 id="contract-sign-title">Hợp đồng thuê phòng</h1>
            {contract && <p>Phòng {contract.roomNumber} · {contract.propertyName}</p>}
          </div>
        </div>
        {contract && (
          <button type="button" className="p-button" /* khóa khi downloading · hiển thị phụ thuộc contract · cập nhật qua setDownloading, setDownloadError. E02499 → H02025. */ onClick={download} disabled={downloading} aria-busy={downloading}>
            {downloading ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
            {downloading ? 'Đang tạo PDF…' : 'Tải bản PDF'}
          </button>
        )}
      </header>

      {!validToken && <p className="rc-sign-message" role="alert">Liên kết ký không hợp lệ. Hãy xin chủ trọ gửi lại liên kết.</p>}
      {failure && <div className="rc-sign-message">
        <p role="alert">{failure.message}</p>
        {failure.status === 401 ? <Link /* «Đăng nhập để mở liên kết cũ» · Đích «/login» · hiển thị phụ thuộc nhánh của failure.status === 401. E02500. */ to="/login" state={{ from: `/contracts/sign#${token}` }} className="p-button primary">
          Đăng nhập để mở liên kết cũ
        </Link> : failure.status === 403 && user ? <button type="button" className="p-button primary" /* «Xác minh số điện thoại» · hiển thị phụ thuộc nhánh của failure.status === 403 && user · cập nhật qua setVerifyingPhone. E02501. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setVerifyingPhone(true)}>
          Xác minh số điện thoại
        </button> : (
          <button type="button" className="p-button" /* «Thử lại» · hiển thị phụ thuộc nhánh của failure.status === 403 && user · cập nhật qua setFailure, setRetry. E02502. */ onClick={() => {
            setFailure(null);
            setRetry(attempt => attempt + 1);
          }}>Thử lại</button>
        )}
      </div>}
      {validToken && !failure && !contract && <p className="rc-sign-message rc-reader-loading" role="status">
        <LoaderCircle size={18} className="spin" aria-hidden="true" /> Đang mở hợp đồng…
      </p>}
      {contract && <>
        <div className="rc-sign-message">
          <ContractSigningStatus record={contract} />
          {downloadError && <p className="rc-error" role="alert">{downloadError}</p>}
        </div>
        <div ref={paper}>
          <RentalContractDocument model={buildContractModel(contract)} />
        </div>
        {contract.tenantSignature ? <p className="rc-sign-message" role="status">Chữ ký của bạn đã được lưu.</p> : (
          <ContractSigningForm name={contract.details.tenantName} phoneLabel="số điện thoại người thuê trên hợp đồng"
            documentHash={contract.documentHash} /* «contract.details.tenantName» · hiển thị phụ thuộc nhánh của contract.tenantSignature · có thể gọi POST /api/rental-contract-signing/signature/otp. E02503 → H03151. Đích có thể có A00308. */ onRequestOtp={(hash, signal) => rentalContractsApi.requestTenantOtp(token, hash, signal)}
            /* «contract.details.tenantName» · hiển thị phụ thuộc nhánh của contract.tenantSignature · có thể gọi POST /api/rental-contract-signing/signature · cập nhật qua setContract. E02504 → H03152. Đích có thể có A00309. */ onSign={async (signature, signal) => {
              const signed = await rentalContractsApi.signTenant(token, signature, signal);
              if (!signal.aborted) setContract(signed);
            }} />
        )}
      </>}
      {verifyingPhone && <PhoneVerificationModal user={user} /* hiển thị phụ thuộc verifyingPhone · cập nhật qua setVerifyingPhone. E02505. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setVerifyingPhone(false)} /* hiển thị phụ thuộc verifyingPhone · cập nhật qua setVerifyingPhone, setFailure, setRetry. E02506. */ onVerified={async () => {
        await refreshUser();
        setVerifyingPhone(false);
        setFailure(null);
        setRetry(attempt => attempt + 1);
      }} />}
    </section>
  );
}
