/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «MotionUI.jsx».
 * Được tham chiếu từ «HostAccountApplicationForm.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostCameraModal», «stopStream», «startCamera», «handleSnap».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostCameraModal.jsx · F00183 · docs/modules/M04.md.
 */
import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, ImagePlus, RefreshCw } from 'lucide-react';
import { Modal } from './PortalUI.jsx';
import { MotionButton } from './motion/MotionUI.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status === 'starting' || status === 'ready'», «status === 'denied'», «status === 'ready'».
 * Nhận «{ side, label, onCapture, onFallbackPicker, onClose }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [attempt]».
 * Điểm gọi chính gồm «useRef», «useState», «startCamera», «label.toLowerCase».
 * Trả về cây giao diện cho React render.
 */
/**
 * Interactive camera capture dialog for CCCD sides.
 * Requests camera permission ONLY after the user explicitly clicks "Chụp ảnh".
 * Always offers a direct fallback to pick a file from the device when permission is denied or unavailable.
 */
export default function HostCameraModal({ side, label, onCapture, onFallbackPicker, onClose }) {
  /* Giữ «videoRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const videoRef = useRef(null);
  /* Giữ «streamRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const streamRef = useRef(null);
  /* Trạng thái «status» · trạng thái được cập nhật qua «setStatus». K00411 · Nơi đặt lại gồm startCamera. */
  const [status, setStatus] = useState('starting'); // starting | ready | denied | unsupported | error
  /* Trạng thái «errorMessage» được cập nhật qua «setErrorMessage». K00412 · Nơi đặt lại gồm startCamera. */
  const [errorMessage, setErrorMessage] = useState('');
  /* Trạng thái «attempt» được cập nhật qua «setAttempt». */
  const [attempt, setAttempt] = useState(0);

  /* Hiệu ứng liên quan đến «streamRef.current.getTracks», «track.stop», «stopStream» khi phụ thuộc thay đổi, gồm «attempt». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    let cancelled = false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «streamRef.current».
     * Điểm gọi chính gồm «streamRef.current.getTracks», «track.stop».
     * Điểm gọi trong mã gồm «startCamera».
     * H00570 được tham chiếu từ HostCameraModal, startCamera.
     */
    const stopStream = () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) track.stop();
        streamRef.current = null;
      }
    };

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!navigator?.mediaDevices?.getUserMedia», «cancelled», «videoRef.current».
     * Điểm gọi chính gồm «stopStream», «navigator.mediaDevices.getUserMedia», «stream.getTracks», «track.stop», «catch», «videoRef.current.play».
     * Các lời gọi cập nhật gồm «setStatus», «setErrorMessage».
     * Xử lý lỗi qua «err».
     * Điểm gọi trong mã gồm «HostCameraModal».
     * H00571 được tham chiếu từ HostCameraModal.
     */
    async function startCamera() {
      stopStream();
      if (!navigator?.mediaDevices?.getUserMedia) {
        setStatus('unsupported');
        setErrorMessage('Trình duyệt hiện tại không hỗ trợ mở camera trực tiếp. Bạn có thể chọn ảnh có sẵn từ thiết bị.');
        return;
      }

      setStatus('starting');
      setErrorMessage('');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 800 } },
          audio: false
        });
        if (cancelled) {
          for (const track of stream.getTracks()) track.stop();
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setStatus('ready');
      } catch (err) {
        if (cancelled) return;
        const name = err?.name || '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
          setStatus('denied');
          setErrorMessage('Bạn đã từ chối quyền truy cập camera hoặc trình duyệt đang chặn quyền này. Hãy chọn ảnh từ thiết bị hoặc cấp lại quyền camera.');
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setStatus('unsupported');
          setErrorMessage('Không tìm thấy camera khả dụng trên thiết bị này. Vui lòng tải ảnh trực tiếp từ thiết bị.');
        } else {
          setStatus('error');
          setErrorMessage('Không thể khởi động camera lúc này. Bạn có thể thử lại hoặc chọn ảnh từ thiết bị.');
        }
      }
    }

    startCamera();
    return () => {
      cancelled = true;
      stopStream();
    };
  }, [attempt]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!video || !video.videoWidth || !video.videoHeight», «!ctx», «!blob».
   * Điểm gọi chính gồm «document.createElement», «canvas.getContext», «ctx.drawImage», «canvas.toBlob», «Date.now», «onCapture».
   * H00572 nhận thao tác từ E00342.
   */
  function handleSnap() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `cccd-${side}-${Date.now()}.jpg`, { type: 'image/jpeg' });
        onCapture(file);
        onClose();
      },
      'image/jpeg',
      0.92
    );
  }

  return (
    <Modal
      title={
        <span className="hob-modal-title">
          <Camera size={20} aria-hidden="true" />
          <span>Chụp ảnh {label.toLowerCase()}</span>
        </span>
      }
      className="hob-camera-modal"
      /* onClose của Modal chuyển tới onClose. E00340. Tra nơi truyền E00326. */ onClose={onClose}
    >
      <div className="hob-camera-body">
        {status === 'starting' || status === 'ready' ? (
          <>
            <div className="hob-camera-stage">
              <video ref={videoRef} playsInline muted autoPlay className="hob-camera-video" />
              <div className="hob-camera-frame" aria-hidden="true">
                <span>Căn đủ 4 góc thẻ CCCD trong khung</span>
              </div>
              {status === 'starting' && (
                <div className="hob-camera-loading" role="status">
                  Đang khởi động camera…
                </div>
              )}
            </div>
            <p className="hob-camera-tip">
              Đặt thẻ CCCD nơi đủ sáng, không lóa bóng đèn và không bị che mất chữ.
            </p>
          </>
        ) : (
          <div className="hob-camera-fallback" role="alert">
            <span className="hob-camera-fallback-icon" aria-hidden="true">
              <AlertCircle size={26} />
            </span>
            <h4>{status === 'denied' ? 'Chưa được cấp quyền camera' : 'Không thể sử dụng camera'}</h4>
            <p>{errorMessage}</p>
          </div>
        )}
      </div>

      <footer className="hob-camera-footer">
        <MotionButton
          type="button"
          className="hob-btn hob-btn-secondary"
          /* onClick của MotionButton chuyển tới onClose, onFallbackPicker. E00341. Tra nơi truyền E00326, E00325. */ onClick={() => {
            onClose();
            onFallbackPicker();
          }}
        >
          <ImagePlus size={16} aria-hidden="true" />
          <span>Chọn ảnh từ thiết bị</span>
        </MotionButton>

        {status === 'ready' ? (
          <MotionButton type="button" className="hob-btn hob-btn-primary" /* hiển thị phụ thuộc nhánh của status === 'ready' · xét !video || !video.videoWidth || !video.videoHeight. E00342 → H00572. Tra nơi truyền E00324, E02518. */ onClick={handleSnap}>
            <Camera size={16} aria-hidden="true" />
            <span>Chụp ảnh</span>
          </MotionButton>
        ) : (
          <MotionButton
            type="button"
            className="hob-btn hob-btn-primary"
            /* hiển thị phụ thuộc nhánh của status === 'ready' · cập nhật qua setAttempt. E00343. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setAttempt((n) => n + 1)}
          >
            <RefreshCw size={16} aria-hidden="true" />
            <span>Thử mở lại camera</span>
          </MotionButton>
        )}
      </footer>
    </Modal>
  );
}
