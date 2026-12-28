/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Cấu hình và vận hành.
 * Cung cấp các định danh và thao tác dùng cho «api-proxy».
 * Được tham chiếu từ «api-proxy.test.js», «vite.config.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «proxyFailureRecord», «configureApiProxy».
 * api-proxy.mjs · F00034 · docs/modules/M04.md.
 */
import {appendFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';

// Keep upstream socket failures separate from application HTTP 500s. No JWT,
// query strings, request bodies or response content are written to this log.
/*
 * Điểm gọi chính gồm «toISOString», «split».
 * Nhận «error», «request» · yêu cầu, «target» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «configureApiProxy».
 * H00055 được tham chiếu từ configureApiProxy.
 */
export function proxyFailureRecord(error,request,target){
  let origin='invalid-target';try{origin=new URL(target).origin;}catch{}
  return {at:new Date().toISOString(),method:request.method,path:(request.url||'').split('?')[0],target:origin,code:error.code||'UPSTREAM_ERROR'};
}
/*
 * Điểm gọi chính gồm «resolve», «process.cwd», «proxy.on», «proxyFailureRecord», «catch», «then».
 * Nhận «proxy», «target» từ bên gọi.
 * H00056 được tham chiếu từ configure.
 */
export function configureApiProxy(proxy,target){
  const directory=resolve(process.cwd(),'../logs');
  proxy.on('error',(error,request)=>{
    const record=proxyFailureRecord(error,request,target);
    void mkdir(directory,{recursive:true}).then(()=>appendFile(resolve(directory,'local-proxy-errors.log'),JSON.stringify(record)+'\n')).catch(()=>{});
  });
}
