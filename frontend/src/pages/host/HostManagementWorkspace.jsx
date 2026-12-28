/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Màn hình hoặc route cho chủ trọ.
 * Phụ thuộc nội bộ gồm «HostManagementShell.jsx», «HostPropertyPage.jsx», «HostRoomTypesPage.jsx», «HostRoomsPage.jsx», «host-management-saas.css».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostManagementWorkspace».
 * HostManagementWorkspace.jsx · F00482 · docs/modules/M04.md. Mở qua /host/property, /host/room-types, /host/rooms. ROOM_HOST, ADMIN.
 */
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import {
  HOST_MANAGEMENT_TABS,
  HostManagementChrome,
  HostWorkspaceContext,
} from '../../components/HostManagementShell.jsx';
import HostPropertyPage from './HostPropertyPage.jsx';
import HostRoomTypesPage from './HostRoomTypesPage.jsx';
import HostRoomsPage from './HostRoomsPage.jsx';
import '../../styles/host-management-saas.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «currentIndex >= prevIndexRef.current», «reduce».
 * Nhận «{ activePath }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [currentIndex]».
 * Điểm gọi chính gồm «useSearchParams», «useState», «useShouldReduceMotion», «useMotionTokens», «params.get», «HOST_MANAGEMENT_TABS.findIndex».
 * Trả về cây giao diện cho React render.
 */
export default function HostManagementWorkspace({ activePath }) {
  const [params] = useSearchParams();
  /* Trạng thái «actionTarget» được cập nhật qua «setActionTarget». */
  const [actionTarget, setActionTarget] = useState(null);
  const reduce = useShouldReduceMotion();
  const { transition, shift } = useMotionTokens();
  const isUtilities = activePath === '/host/rooms' && params.get('utilities') === '1' && params.get('billing') !== '1';

  const currentIndex = Math.max(
    0,
    HOST_MANAGEMENT_TABS.findIndex(tab => tab.path === activePath)
  );
  /* Giữ «prevIndexRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const prevIndexRef = useRef(currentIndex);
  const direction = currentIndex >= prevIndexRef.current ? 1 : -1;

  useEffect(() => {
    prevIndexRef.current = currentIndex;
  }, [currentIndex]);

  const offsetX = reduce ? 0 : direction * (shift?.tabs || 12);

  return (
    <HostWorkspaceContext.Provider value={{ actionTarget, activePath }}>
      <div className="hm-workspace">
        {!isUtilities && (
          <HostManagementChrome
            activePath={activePath}
            actionSlotRef={setActionTarget}
            showTabs={activePath !== '/host/rooms' || params.get('publication') === '1'}
          />
        )}

        <div className="hm-workspace-stage">
          <motion.div
            key={activePath}
            className="hm-workspace-panel"
            data-ui-motion="tab-panel"
            initial={{
              opacity: 0,
              transform: reduce ? 'none' : `translateX(${offsetX}px)`,
            }}
            animate={{
              opacity: 1,
              transform: 'translateX(0px)',
              transition: reduce ? { duration: 0 } : transition.enter,
              transitionEnd: { transform: 'none' },
            }}
          >
            {activePath === '/host/property' && <HostPropertyPage />}
            {activePath === '/host/room-types' && <HostRoomTypesPage />}
            {activePath === '/host/rooms' && <HostRoomsPage />}
          </motion.div>
        </div>
      </div>
    </HostWorkspaceContext.Provider>
  );
}
