/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng.
 * Phụ thuộc nội bộ gồm «useCommunityLive.js», «AuthContext.jsx», «community-load.js», «community.js».
 * Được tham chiếu từ «CommunityPage.jsx», «StaffCommunityModerationDetailPage.jsx», «StaffCommunityModerationPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useCommunityLoad», «refresh», «reload», «replace», «PostFieldError».
 * CommunityUI.jsx · F00169 · docs/modules/M08.md.
 */
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import useCommunityLive from './useCommunityLive.js';
import { communityApi } from '../services/community.js';
import { beginCommunityLoad, failCommunityLoad, initialCommunityLoadState, shouldRefreshCommunityOnFocus } from '../services/community-load.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «view === 'detail'», «controller.signal.aborted || requestVersion.current !== version», «[401, 403, 404].includes(error.status)».
 * Nhận «view», «id» · định danh từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [view, id, scope, revision]».
 * Điểm gọi chính gồm «useAuth», «useState», «initialCommunityLoadState», «useRef», «useCommunityLive», «window.addEventListener».
 * Các lời gọi cập nhật gồm «setRevision», «setState».
 * H00468 được tham chiếu từ StaffCommunityModerationDetailPage, StaffCommunityModerationPage.
 */
export function useCommunityLoad(view, id) {
  const { user } = useAuth();
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «useCommunityLoad». K00248 · Nơi đặt lại gồm useCommunityLoad, refresh, reload. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «state» được cập nhật qua «setState» trong «useCommunityLoad». K00249 · Nơi đặt lại gồm useCommunityLoad, replace. */
  const [state, setState] = useState(() => initialCommunityLoadState(''));
  const scope = `${view}:${id ?? ''}:${user?.userId ?? ''}`;
  /* Giữ «stateRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const stateRef = useRef(state);
  /* Giữ «scopeRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const scopeRef = useRef(scope);
  /* Giữ «requestVersion» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const requestVersion = useRef(0);
  /* Giữ «requestActive» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const requestActive = useRef(false);
  /* Giữ «lastSuccess» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lastSuccess = useRef({ scope: '', at: 0 });
  /* Giữ «lastAttempt» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lastAttempt = useRef({ scope: '', at: 0 });
  stateRef.current = state;
  scopeRef.current = scope;
  useCommunityLive('posts', () => setRevision(value => value + 1), view === 'detail' ? id : null);

  /* Hiệu ứng liên quan đến «shouldRefreshCommunityOnFocus», «setRevision», «window.addEventListener» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K00257 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
     * Điểm gọi chính gồm «shouldRefreshCommunityOnFocus».
     * Các lời gọi cập nhật gồm «setRevision».
     */
    const refresh = () => {
      if (!shouldRefreshCommunityOnFocus({
        visibility: document.visibilityState,
        requestActive: requestActive.current,
        scope: scopeRef.current,
        lastSuccess: lastSuccess.current,
        lastAttempt: lastAttempt.current,
      })) return;
      setRevision(value => value + 1);
    };
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);

  /* Hiệu ứng liên quan đến «beginCommunityLoad», «Date.now», «setState» khi phụ thuộc thay đổi, gồm «view», «id», «scope», «revision». Hàm trả về phụ trách dọn dẹp. K00258 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    const version = ++requestVersion.current;
    const current = stateRef.current;
    const loadingState = beginCommunityLoad(current, scope);
    requestActive.current = true;
    lastAttempt.current = { scope, at: Date.now() };
    stateRef.current = loadingState;
    setState(loadingState);
    communityApi[view](controller.signal, id)
      .then(data => {
        if (controller.signal.aborted || requestVersion.current !== version) return;
        const next = { loading: false, refreshing: false, data, error: '', refreshError: '', scope };
        lastSuccess.current = { scope, at: Date.now() };
        stateRef.current = next;
        setState(next);
      })
      .catch(error => {
        if (controller.signal.aborted || requestVersion.current !== version) return;
        const next = [401, 403, 404].includes(error.status)
          ? { ...initialCommunityLoadState(scope), loading: false, error: error.message }
          : failCommunityLoad(stateRef.current, scope, error.message);
        stateRef.current = next;
        setState(next);
      })
      .finally(() => {
        if (requestVersion.current === version) requestActive.current = false;
      });
    return () => {
      controller.abort();
      if (requestVersion.current === version) requestActive.current = false;
    };
  }, [view, id, scope, revision]);

  const current = state.scope === scope ? state : initialCommunityLoadState(scope);
  return { ...current,
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!requestActive.current».
     * Các lời gọi cập nhật gồm «setRevision».
     */
    reload: () => { if (!requestActive.current) setRevision(value => value + 1); },
    /*
     * Điểm gọi chính gồm «Date.now».
     * Nhận «data» từ bên gọi.
     * Các lời gọi cập nhật gồm «setState».
     */
    replace: data => {
      requestVersion.current += 1;
      requestActive.current = false;
      const next = { loading: false, refreshing: false, data, error: '', refreshError: '', scope };
      lastSuccess.current = { scope, at: Date.now() };
      stateRef.current = next;
      setState(next);
    } };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «errors[name]».
 * Nhận «{ name, errors }» từ bên gọi.
 */
export function PostFieldError({ name, errors }) {
  return errors[name] ? <p id={`${name}-error`} role="alert" style={{ color: '#b91c1c', fontSize: 13, margin: '5px 0 0' }}>{errors[name]}</p> : null;
}
