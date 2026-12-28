/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác chủ trọ · đăng ký mới cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «HostOnboardingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «registration», «current», «submit», «propertyEdit», «resubmitProperty», «propertyPhoto», «lookup».
 * host-onboarding.js · F00570 · docs/modules/M04.md.
 */
import {request,ApiError} from './auth.js';
const basePath='/api/host-onboarding';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «data» từ bên gọi.
 * Điểm gọi chính gồm «includes».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «current», «submit», «resubmitProperty».
 * H02818 được tham chiếu từ onboardingApi.current, onboardingApi.submit.
 */
function registration(data){if(!data||!Number.isInteger(data.registrationId)||!['PENDING','NEEDS_SUPPLEMENT','APPROVED','REJECTED'].includes(data.status))throw new ApiError('Không đọc được trạng thái đăng ký.',502);return data;}
export const onboardingApi={
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!data||!Object.hasOwn(data,'registration')», «data.registration».
  * Nhận «signal» · tín hiệu hủy từ bên gọi.
  * Đường dẫn gửi yêu cầu gồm «GET /api/host-onboarding/current → HostOnboardingController.current».
  * Điểm gọi chính gồm «request», «registration».
  * Xử lý lỗi qua «ApiError».
  * Trả về Promise khi thao tác bất đồng bộ kết thúc.
  * H02819 được tham chiếu từ refresh · A00134.
  */
 async current(signal){const data=await request('/current',{basePath,signal});if(!data||!Object.hasOwn(data,'registration'))throw new ApiError('Không đọc được hồ sơ đăng ký.',502);if(data.registration)registration(data.registration);return data;},
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «documents[key]».
  * Nhận «account», «data», «signal» · tín hiệu hủy từ bên gọi.
  * Đường dẫn gửi yêu cầu gồm «POST /api/host-onboarding → HostOnboardingController.submit».
  * Điểm gọi chính gồm «body.append», «registration», «request».
  * Trả về Promise khi thao tác bất đồng bộ kết thúc.
  * H02820 được tham chiếu từ submit · A00135.
  */
 async submit(account,data,signal){const {photos,documents,...details}=data;const body=new FormData();for(const [key,value] of Object.entries({account,details}))body.append(key,new Blob([JSON.stringify(value)],{type:'application/json'}));for(const file of photos)body.append('photos',file);for(const key of ['ownership','fireSafety'])if(documents[key])body.append(key,documents[key]);return registration(await request('',{basePath,method:'POST',body,signal}));},
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!data?.details||typeof data.versionToken!=='string'||!Array.isArray(data.editableFields)».
  * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
  * Đường dẫn gửi yêu cầu gồm «GET /api/host-onboarding/{id}/edit → HostOnboardingController.edit».
  * Xử lý lỗi qua «ApiError».
  * Trả về Promise khi thao tác bất đồng bộ kết thúc.
  * H02821 được tham chiếu từ edit · A00138.
  */
 async propertyEdit(id,signal){const data=await request(`/${id}/edit`,{basePath,signal});if(!data?.details||typeof data.versionToken!=='string'||!Array.isArray(data.editableFields))throw new ApiError('Không đọc được hồ sơ bổ sung.',502);return data;},
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «documents[key]».
  * Nhận «id» · định danh, «edit», «photos», «documents», «signal» · tín hiệu hủy từ bên gọi.
  * Đường dẫn gửi yêu cầu gồm «POST /api/host-onboarding/{id}/resubmit → HostOnboardingController.resubmit».
  * Điểm gọi chính gồm «body.append», «registration», «request».
  * Trả về Promise khi thao tác bất đồng bộ kết thúc.
  * H02822 · A00139.
  */
 async resubmitProperty(id,edit,photos,documents,signal){const body=new FormData();body.append('edit',new Blob([JSON.stringify(edit)],{type:'application/json'}));for(const file of photos)body.append('photos',file);for(const key of ['ownership','idCard','idCardBack','fireSafety'])if(documents[key])body.append(key,documents[key]);return registration(await request(`/${id}/resubmit`,{basePath,method:'POST',body,signal}));},
 /*
  * Đường dẫn gửi yêu cầu gồm «GET /api/host-onboarding/photos/{id} → HostOnboardingController.photo».
  * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
  * H02823 · A00140.
  */
 propertyPhoto(id,signal){return request(`/photos/${id}`,{basePath,signal,responseType:'blob'});},
 /*
  * Đường dẫn gửi yêu cầu gồm «POST /api/host-onboarding/location/resolve → HostOnboardingController.location».
  * Nhận «input», «signal» · tín hiệu hủy từ bên gọi.
  * H02824 · A00136.
  */
 lookup(input,signal){return request('/location/resolve',{basePath,method:'POST',body:{input},signal});}
};
