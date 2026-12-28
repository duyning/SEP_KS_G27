/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các định danh và thao tác dùng cho «App».
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «index.js», «AuthContext.jsx», «PortalLayout.jsx», «AuthPage.jsx», «ContractSigningPage.jsx», «HostOnboardingPage.jsx».
 * Được tham chiếu từ «main.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ScreenRoute», «LegacyRedirect», «App».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * App.jsx · F00136 · docs/modules/M04.md.
 */
import { operationsDestination } from './routing/operations-navigation.js';

import { Suspense, useLayoutEffect, useRef } from 'react';
import {lazyPage as lazy} from './routing/lazy-page.js';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import PortalLayout from './layouts/PortalLayout.jsx';
import { ToastProvider } from './components/PortalUI.jsx';
import {
  DEFAULT_GLOBAL_LOADING_MESSAGE,
  DEFAULT_PAGE_LOADING_MESSAGE,
  DEFAULT_SESSION_LOADING_MESSAGE,
  GlobalLoading,
  GlobalLoadingOverlay,
  PageLoading,
  resolveRouteLoadingTier
} from './components/loading/index.js';
import { canAccess, landingFor, screens } from './routing/screens.js';

const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const LegalPolicyPage = lazy(() => import('./pages/LegalPolicyPage.jsx'));
const RoomDepositPage = lazy(() => import('./pages/public/RoomDepositPage.jsx'));
const ContractRenewalPage = lazy(() => import('./pages/ContractRenewalPage.jsx'));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'));
const BecomeHostPage = lazy(() => import('./pages/HostOnboardingPage.jsx'));
const ContractSigningPage = lazy(() => import('./pages/ContractSigningPage.jsx'));
const PortalScreens = lazy(() => import('./pages/PortalScreens.jsx'));
const InitialPasswordPage = lazy(() => import('./pages/InitialPasswordPage.jsx'));

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!canAccess(screen.portal, user)», «!user», «explicitLogout».
 * Nhận «{ screen }» từ bên gọi.
 * Điểm gọi chính gồm «useAuth», «useLocation», «canAccess», «landingFor», «operationsDestination», «resolveRouteLoadingTier».
 * Trả về cây giao diện cho React render.
 */
function ScreenRoute({ screen }) {
  const { user, explicitLogout } = useAuth();
  const location = useLocation();
  /* Người chưa đăng nhập được đưa về biểu mẫu đăng nhập. Người đã có phiên nhưng sai quyền về trang theo vai trò, tránh vòng lặp chuyển hướng. */
  if (!canAccess(screen.portal, user)) {
    if (!user) return <Navigate /* Đích «/login». E00001. */ to="/login" replace state={explicitLogout ? null : { from: `${location.pathname}${location.search}${location.hash}` }} />;
    return <Navigate /* Đích theo to. E00002 → H02612. */ to={landingFor(user)} replace />;
  }
  /* Giữ phần truy vấn và neo khi mở lại cùng nghiệp vụ dưới đường dẫn quản trị. */
  if (user?.role === 'ADMIN' && screen.portal === 'staff') {
    return <Navigate /* Đích theo to. E00003 → H02610. */ to={operationsDestination(user.role, location.pathname + location.search + location.hash)} replace state={location.state} />;
  }
  if (screen.kind === 'redirect') return <Navigate /* Đích theo to. E00004. */ to={`${screen.to}${location.search}${location.hash}`} replace />;
  if (screen.kind === 'legal') return <LegalPolicyPage policy={screen.policy} />;
  if (screen.kind === 'auth') {
    return (
      <Suspense fallback={<GlobalLoading message={DEFAULT_GLOBAL_LOADING_MESSAGE} />}>
        <AuthPage registerMode={screen.path === '/register'} />
      </Suspense>
    );
  }

  const routeFallback = resolveRouteLoadingTier(screen) === 'global'
    ? <GlobalLoading message={DEFAULT_GLOBAL_LOADING_MESSAGE} />
    : <PageLoading message={DEFAULT_PAGE_LOADING_MESSAGE} />;

  const content = screen.kind === 'contractSigning'
    ? <ContractSigningPage />
    : screen.kind === 'profile'
      ? <ProfilePage />
      : screen.kind === 'becomeHost'
        ? <BecomeHostPage />
        : <PortalScreens screen={screen} />;

  return (
    <PortalLayout screen={screen}>
      <Suspense fallback={routeFallback}>
        {content}
      </Suspense>
    </PortalLayout>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «screen.portal === 'staff' && screen.path === '/staff' && oldView», «query.size», «oldView».
 * Nhận «{ screen }» từ bên gọi.
 * Điểm gọi chính gồm «useLocation», «query.set».
 * Trả về cây giao diện cho React render.
 */
function LegacyRedirect({ screen }) {
  const location = useLocation();
  const oldView = ({ '#content-moderation': 'content-moderation', '#feedback-verification': 'feedback-verification', '#moderation-history': 'history' })[location.hash];
  const query = new URLSearchParams(location.search);
  if (screen.portal === 'staff' && screen.path === '/staff' && oldView) query.set('view', oldView);
  return <Navigate /* Đích theo to. E00005. */ to={`${screen.path}${query.size ? `?${query}` : ''}${oldView ? '' : location.hash}`} replace />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «previousPath.current === pathname», «!hash», «loading && !legalRoute».
 * Hook và phụ thuộc trực tiếp gồm «useLayoutEffect []», «useLayoutEffect [pathname, hash]».
 * Điểm gọi chính gồm «useAuth», «useLocation», «useRef», «window.scrollTo», «screens.some», «screens.map».
 * Trả về cây giao diện cho React render.
 */
export default function App() {
  const { user, loading, sessionError, retry, logout } = useAuth();
  const { pathname, hash } = useLocation();
  /* Giữ «previousPath» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const previousPath = useRef(null);

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  /* Hiệu ứng liên quan đến «window.scrollTo» khi phụ thuộc thay đổi, gồm «pathname», «hash». */
  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  // Email invitations are authorized by their one-time token, independent of account session recovery.
  const legalRoute = screens.some(screen => screen.kind === 'legal' && screen.path === pathname);
  const renewalRoute = pathname === '/contracts/renewal';
  if (loading && !legalRoute && !renewalRoute) {
    return <GlobalLoading message={DEFAULT_SESSION_LOADING_MESSAGE} />;
  }

  if (sessionError && !legalRoute && !renewalRoute) {
    return (
      <GlobalLoading
        error={sessionError}
        /* onRetry của GlobalLoading chuyển tới retry. E00006. */ onRetry={retry}
        /* onSecondaryAction của GlobalLoading chuyển tới catch, logout. E00007. */ onSecondaryAction={() => logout().catch(() => {})}
        secondaryLabel="Về đăng nhập"
      />
    );
  }

  if (user?.passwordChangeRequired && !renewalRoute) {
    return <Suspense fallback={<GlobalLoading message={DEFAULT_PAGE_LOADING_MESSAGE} />}>
      <InitialPasswordPage key={user.userId} />
    </Suspense>;
  }

  return (
    <ToastProvider key={`${user?.userId || 'guest'}:${user?.role || 'public'}`}>
      <Suspense fallback={<GlobalLoading message={DEFAULT_GLOBAL_LOADING_MESSAGE} />}>
        <Routes>
          <Route path="/viewing/:houseId" element={<Suspense fallback={<PageLoading/>}><RoomDepositPage/></Suspense>}/>
          <Route path="/contracts/renewal" element={<Suspense fallback={<PageLoading/>}><ContractRenewalPage/></Suspense>}/>
          {screens.map(screen => (
            <Route key={screen.path} path={screen.path} element={<ScreenRoute screen={screen} />} />
          ))}
          {screens.filter(screen => screen.source).map(screen => (
            <Route key={screen.source} path={`/${screen.source}`} element={<LegacyRedirect screen={screen} />} />
          ))}
          <Route path="/account" element={<Navigate /* Đích «/profile». E00008. */ to="/profile" replace />} />
          <Route
            path="*"
            element={
              <div className="session-screen">
                <h1>Không tìm thấy trang</h1>
                <Link className="p-button primary" /* «Về trang chủ» · Đích «/». E00009. */ to="/">Về trang chủ</Link>
              </div>
            }
          />
        </Routes>
      </Suspense>
      <GlobalLoadingOverlay />
    </ToastProvider>
  );
}
