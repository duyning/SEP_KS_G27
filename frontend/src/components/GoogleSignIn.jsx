/*
 * Module Tài khoản và phân quyền · Web React.
 * Cung cấp thành phần giao diện xử lý Google.
 * Được tham chiếu từ «AuthPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «loadGoogleIdentity», «fail», «GoogleSignIn», «callback».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * GoogleSignIn.jsx · F00178 · docs/modules/M06.md.
 */
import { useEffect, useEffectEvent, useRef, useState } from 'react';

const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
let googleScript;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «window.google?.accounts?.id», «!googleScript».
 * Điểm gọi chính gồm «Promise.resolve».
 * Điểm gọi trong mã gồm «GoogleSignIn».
 * H00548 được tham chiếu từ GoogleSignIn.
 */
function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (!googleScript) {
    googleScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      const timeout = window.setTimeout(fail, 10000);

      /* Điểm gọi chính gồm «window.clearTimeout», «script.remove», «reject». H00549 được tham chiếu từ loadGoogleIdentity. */
      function fail() {
        window.clearTimeout(timeout);
        script.remove();
        googleScript = undefined;
        reject(new Error('Không tải được đăng nhập Google. Vui lòng thử lại.'));
      }

      script.onload = () => {
        const identity = window.google?.accounts?.id;
        if (!identity) { fail(); return; }
        window.clearTimeout(timeout);
        resolve(identity);
      };
      script.onerror = fail;
      document.head.append(script);
    });
  }
  return googleScript;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!clientId», «!active», «active».
 * Nhận «{ onCredential, disabled }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [attempt]».
 * Điểm gọi chính gồm «useRef», «useState», «useEffectEvent», «catch», «then», «loadGoogleIdentity».
 * Các lời gọi cập nhật gồm «setError».
 * Trả về cây giao diện cho React render.
 */
export default function GoogleSignIn({ onCredential, disabled }) {
  /* Giữ «container» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const container = useRef(null);
  /* Trạng thái «error» được cập nhật qua «setError» trong «GoogleSignIn». */
  const [error, setError] = useState('');
  /* Trạng thái «attempt» được cập nhật qua «setAttempt». */
  const [attempt, setAttempt] = useState(0);
  const receiveCredential = useEffectEvent(onCredential);

  /* Hiệu ứng liên quan đến «catch», «then», «loadGoogleIdentity» khi phụ thuộc thay đổi, gồm «attempt». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    if (!clientId) return;
    const button = container.current;
    let active = true;

    loadGoogleIdentity().then(identity => {
      if (!active) return;

      // Lấy chiều rộng của container để ép iframe của Google giãn 100%
      const containerWidth = button.offsetWidth || 340;

      identity.initialize({
        client_id: clientId,
        /*
         * Các điều kiện ảnh hưởng đến kết quả gồm «active».
         * Nhận «{ credential }» từ bên gọi.
         * Điểm gọi chính gồm «receiveCredential».
         */
        callback: ({ credential }) => {
          if (active) receiveCredential(credential);
        },
      });

      // Thêm thuộc tính width vào cấu hình renderButton
      identity.renderButton(button, {
        theme: 'outline',
        size: 'large',
        locale: 'vi',
        width: containerWidth
      });
    }).catch(() => {
      if (active) setError('Không tải được đăng nhập Google.');
    });

    return () => {
      active = false;
      button.replaceChildren();
    };
  }, [attempt]);

  if (!clientId) return null;

  return (
      <div style={{ width: '100%', margin: '1.5rem 0' }}>
        {/* Đường kẻ ngang phía trên */}
        <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '0 0 1.5rem 0' }} />

        <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
          <div ref={container} inert={disabled} style={{ width: '100%', display: 'flex', justifyContent: 'center' }} />
        </div>

        {error && (
            <p role="alert" style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.75rem', textAlign: 'center' }}>
              {error}{' '}
              <button className="flip-trigger-btn" type="button" disabled={disabled} /* «Thử lại» · khóa khi disabled · hiển thị phụ thuộc error · cập nhật qua setError, setAttempt. E00300. */ onClick={() => {
                setError('');
                setAttempt(value => value + 1);
              }}>Thử lại</button>
            </p>
        )}

        {/* Đường kẻ ngang phía dưới */}
        <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '1.5rem 0 0 0' }} />
      </div>
  );
}