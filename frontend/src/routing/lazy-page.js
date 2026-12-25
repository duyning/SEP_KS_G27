/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các định danh và thao tác dùng cho «lazy-page».
 * Được tham chiếu từ «App.jsx», «AppErrorBoundary.jsx», «PortalScreens.jsx», «lazy-page.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «isPageLoadError», «loadPageWithRetry», «lazyPage».
 * lazy-page.js · F00539 · docs/modules/M04.md.
 */
import {lazy} from 'react';

/*
 * Điểm gọi chính gồm «test».
 * Nhận «error» từ bên gọi.
 * Điểm gọi trong mã gồm «loadPageWithRetry».
 * H02607 được tham chiếu từ render, loadPageWithRetry.
 */
export function isPageLoadError(error){
  return /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|error loading dynamically imported module|Unable to preload CSS for/i.test(error?.message||'');
}

// Retry only loading failures, before React.lazy retains the rejected promise.
// Never reload automatically or retry a component's syntax/runtime exception.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isPageLoadError(error)||attempt>=delays.length».
 * Nhận «load», «{delays=[350,1000],wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}» từ bên gọi.
 * Điểm gọi chính gồm «load», «isPageLoadError», «wait».
 * Xử lý lỗi qua «error», «throw».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «lazyPage».
 * H02608 được tham chiếu từ lazyPage.
 */
export async function loadPageWithRetry(load,{delays=[350,1000],wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
  for(let attempt=0;;attempt++){
    try{return await load();}
    catch(error){
      if(!isPageLoadError(error)||attempt>=delays.length)throw error;
      await wait(delays[attempt]);
    }
  }
}

/*
 * Điểm gọi chính gồm «lazy», «loadPageWithRetry».
 * Nhận «load» từ bên gọi.
 */
export const lazyPage=load=>lazy(()=>loadPageWithRetry(load));
