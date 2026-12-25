/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác chủ trọ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js», «rooms.js».
 * Được tham chiếu từ «HostAvailabilityConfirmation.jsx», «MultiFloorRoomSetup.jsx», «PropertyCardCover.jsx», «RoomDetailModal.jsx», «RoomEditorModal.jsx», «RoomPublicationPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «pendingRegistration», «viewing», «postTemplateProperties», «confirmAvailability», «propertyEdit», «resubmitProperty», «rooms».
 * host.js · F00572 · docs/modules/M04.md.
 */
import { ApiError, request } from './auth.js';
import { isRoomStatus } from './rooms.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «data» từ bên gọi.
 * Điểm gọi chính gồm «includes».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «resubmitProperty», «currentRegistration», «submitRegistration».
 * H02829 được tham chiếu từ hostApi.resubmitProperty, hostApi.currentRegistration.
 */
function pendingRegistration(data) {
  if (!data || !Number.isInteger(data.registrationId) || data.registrationId < 1 || !['PENDING', 'NEEDS_SUPPLEMENT'].includes(data.status) || typeof data.name !== 'string') throw new ApiError('Phản hồi hồ sơ không hợp lệ. Vui lòng tải lại để kiểm tra trạng thái.', 502);
  return data;
}

export const hostApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/viewings/{id} → HostViewingController.detail».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H02830 được tham chiếu từ HostViewingRequestsPage · A00199.
   */
  viewing:(id,signal)=>request(`/viewings/${id}`,{basePath:'/api/host',signal}),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/post-templates → HostDashboardController.postTemplates».
   * Điểm gọi chính gồm «request», «data.every», «property.roomTypes.every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02831 được tham chiếu từ HostPostTemplatesPage.
   */
  async postTemplateProperties(signal) {
    const data = await request('/post-templates', { basePath: '/api/host', signal });
    if (!Array.isArray(data) || !data.every(property =>
      Number.isInteger(property?.propertyId) && property.propertyId > 0 && typeof property.name === 'string'
      && Array.isArray(property.roomTypes) && property.roomTypes.length > 0 && property.roomTypes.every(room =>
        Number.isInteger(room?.roomTypeId) && room.roomTypeId > 0 && typeof room.name === 'string'
        && Number.isInteger(room.availableRooms) && room.availableRooms > 0 && Array.isArray(room.amenities)
      ))) {
      throw new ApiError('Dữ liệu mẫu bài đăng không hợp lệ. Vui lòng thử lại.', 502);
    }
    return data;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-types/{id}/availability-confirmation → HostRoomTypeController.confirmAvailability».
   * Điểm gọi chính gồm «request», «roomTypeId», «Number», «Date.parse».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02832 được tham chiếu từ confirm.
   */
  async confirmAvailability(id, signal) {
    const value = await request(`/room-types/${roomTypeId(id)}/availability-confirmation`, {basePath:'/api/host', method:'POST', signal});
    if (!value || value.roomTypeId !== Number(id) || value.availabilityConfirmationStatus !== 'CURRENT'
      || !value.availabilityConfirmedAt || !Number.isFinite(Date.parse(value.availabilityConfirmedAt))
      || value.availabilityStale !== false || !Number.isInteger(value.vacantRooms) || !Number.isInteger(value.totalRooms)
      || value.vacantRooms < 0 || value.vacantRooms > value.totalRooms || value.totalRooms < 1)
      throw new ApiError('Chưa xác nhận được kết quả đã lưu. Vui lòng tải lại danh sách.', 502);
    return value;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/property-registrations/{id}/edit → PropertyRegistrationController.edit».
   * Điểm gọi chính gồm «request», «roomTypeId», «Number», «every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02833 được tham chiếu từ HostPropertyEditForm, PropertySupplement.
   */
  async propertyEdit(id,signal){
    const data=await request(`/property-registrations/${roomTypeId(id)}/edit`,{basePath:'/api/host',signal});
    if(!data||data.registrationId!==Number(id)||!data.details||!['editableFields','requestedFields','photos','documents'].every(key=>Array.isArray(data[key]))||typeof data.versionToken!=='string')throw new ApiError('Dữ liệu chỉnh sửa không hợp lệ.',502);
    return data;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «documents[key]».
   * Nhận «id» · định danh, «edit», «photos», «documents», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/property-registrations/{id}/resubmit → PropertyRegistrationController.resubmit».
   * Điểm gọi chính gồm «body.append», «pendingRegistration», «request», «roomTypeId».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async resubmitProperty(id,edit,photos,documents,signal){
    const body=new FormData();body.append('edit',new Blob([JSON.stringify(edit)],{type:'application/json'}));
    for(const file of photos)body.append('photos',file);
    for(const key of ['ownership','idCard','fireSafety'])if(documents[key])body.append(key,documents[key]);
    return pendingRegistration(await request(`/property-registrations/${roomTypeId(id)}/resubmit`,{basePath:'/api/host',method:'POST',body,signal}));
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «propertyId!=null», «typeId!=null», «query.size».
   * Nhận «signal» · tín hiệu hủy, «propertyId» · nhà trọ, «typeId» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/rooms → HostRoomsController.list».
   * Điểm gọi chính gồm «query.set», «roomTypeId», «request», «every», «data.rooms.every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async rooms(signal, propertyId, typeId) {
    const query=new URLSearchParams();
    if(propertyId!=null)query.set('propertyId',roomTypeId(propertyId));
    if(typeId!=null)query.set('roomTypeId',roomTypeId(typeId));
    query.set('compact','true');
    const data=await request(`/rooms${query.size?`?${query}`:''}`,{basePath:'/api/host',signal});
    if(!data||!['properties','roomTypes','rooms'].every(key=>Array.isArray(data[key]))||!Number.isInteger(data.pendingRegistrationCount)||!data.rooms.every(validRoom))throw new ApiError('Danh sách phòng không hợp lệ.',502);
    return data;
  },
  /*
   * Dùng ID để phân biệt tạo phòng và cập nhật phòng đã tồn tại. Phản hồi được kiểm tra trước khi chuyển cho màn quản lý. Các điều kiện ảnh hưởng đến kết quả gồm «id==null», «!validRoom(result)».
   * Nhận «id» · định danh, «data», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi POST /api/host/rooms → HostRoomsController.create hoặc PUT /api/host/rooms/{id} → HostRoomsController.update. «roomTypeId», «validRoom».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02836 được tham chiếu từ quickUpdateStatus, submit · A00186, A00187.
   */
  async saveRoom(id, data, signal) {
    const result=await request(`/rooms${id==null?'':`/${roomTypeId(id)}`}`,{basePath:'/api/host',method:id==null?'POST':'PUT',body:data,signal});
    if(!validRoom(result))throw new ApiError('Chưa xác nhận được phòng đã lưu. Vui lòng tải lại danh sách.',502);
    return result;
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «DELETE /api/host/rooms/{id} → HostRoomsController.delete».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «roomTypeId».
   * H02837 được tham chiếu từ remove · A00198.
   */
  deleteRoom(id, signal) {return request(`/rooms/${roomTypeId(id)}`,{basePath:'/api/host',method:'DELETE',signal});},
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «data», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rooms/layout → HostRoomsController.layout».
   * Điểm gọi chính gồm «request», «result.every», «validRoom».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02838 được tham chiếu từ save.
   */
  async createRoomLayout(data,signal){
    const result=await request('/rooms/layout',{basePath:'/api/host',method:'POST',body:data,signal});
    if(!Array.isArray(result)||result.length!==data.rooms.length||!result.every(room=>validRoom(room)&&room.propertyId===data.propertyId&&room.publicVisible===false))throw new ApiError('Chưa xác nhận được danh sách phòng đã tạo. Vui lòng tải lại trước khi thử lại.',502);
    return result;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «data», «photos», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rooms/setup → HostRoomsController.setup».
   * Điểm gọi chính gồm «body.append», «request», «data.types.map», «ids.some», «result.rooms.every», «validRoom».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02839 được tham chiếu từ save.
   */
  async createRoomSetup(data, photos, signal) {
    const body = new FormData();
    body.append('setup', new Blob([JSON.stringify(data)], { type: 'application/json' }));
    for (const file of photos) body.append('photos', file);
    const result = await request('/rooms/setup', { basePath: '/api/host', method: 'POST', body, signal });
    const ids = data.types.map(type => result?.createdTypes?.[type.localId]);
    if (ids.some(id => !Number.isInteger(id) || id < 1) || new Set(ids).size !== ids.length ||
        !Array.isArray(result?.rooms) || result.rooms.length !== data.rooms.length ||
        !result.rooms.every(room => validRoom(room) && room.propertyId === data.propertyId && room.publicVisible === false)) {
      throw new ApiError('Chưa xác nhận được kết quả thiết lập. Vui lòng tải lại trước khi gửi lại.', 502);
    }
    return result;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «data», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «PUT /api/host/rooms/publication → HostRoomsController.publish».
   * Điểm gọi chính gồm «request», «result.every», «validRoom», «data.roomIds.includes», «data.roomIds.every», «result.some».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02840 được tham chiếu từ save.
   */
  async publishRooms(data,signal){
    const result=await request('/rooms/publication',{basePath:'/api/host',method:'PUT',body:data,signal});
    if(!Array.isArray(result)||!result.every(room=>validRoom(room)&&room.propertyId===data.propertyId&&typeof room.publicVisible==='boolean'&&room.publicVisible===data.roomIds.includes(room.roomId))||!data.roomIds.every(id=>result.some(room=>room.roomId===id)))throw new ApiError('Chưa xác nhận được kết quả công khai phòng. Vui lòng tải lại.',502);
    return result;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «data», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «PATCH /api/host/rooms/publication → HostRoomsController.updateVisibility».
   * Điểm gọi chính gồm «request», «result.every», «validRoom», «expected.delete».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02841 được tham chiếu từ submitUpdate.
   */
  async updateRoomVisibility(data, signal) {
    const result = await request('/rooms/publication', { basePath: '/api/host', method: 'PATCH', body: data, signal });
    const expected = new Set(data.roomIds);
    if (!Array.isArray(result) || result.length !== expected.size ||
        !result.every(room => validRoom(room) && room.propertyId === data.propertyId &&
          room.publicVisible === data.publicVisible && expected.delete(room.roomId))) {
      throw new ApiError('Chưa xác nhận được mức hiển thị của các phòng. Vui lòng tải lại danh sách.', 502);
    }
    return result;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «!validRoom(room)||!expected.has(room.roomId)||room.propertyId!==data.propertyId», «data.status==='VACANT'&&room.status==='DEPOSITED'&&room.depositPaid===true».
   * Nhận «data», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «PATCH /api/host/rooms/status → HostRoomsController.updateStatuses».
   * Điểm gọi chính gồm «request», «map», «result.map», «result.every», «validRoom», «expected.has».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02842 được tham chiếu từ submitUpdate, submitSystemContract.
   */
  async updateRoomStatuses(data,signal){
    const result=await request('/rooms/status',{basePath:'/api/host',method:'PATCH',body:data,signal});
    const expected=new Set(data.roomIds);
    const byContractRoom=new Map((data.contracts||[]).map(c=>[c.roomId,c]));
    if(!Array.isArray(result)||result.length!==expected.size||new Set(result.map(room=>room.roomId)).size!==expected.size||!result.every(room=>{
      if(!validRoom(room)||!expected.has(room.roomId)||room.propertyId!==data.propertyId)return false;
      // Checking out an old tenant keeps a paid reservation for the next tenant.
      if(data.status==='VACANT'&&room.status==='DEPOSITED'&&room.depositPaid===true)return true;
      if(data.status!=='OCCUPIED')return room.status===data.status;
      // A future contract has not started: a deposited room remains reserved.
      if((room.status==='VACANT'||room.status==='DEPOSITED'&&room.depositPaid===true)&&room.scheduledStartDate)return true;
      const c=byContractRoom.get(room.roomId);
      const expectedStart=c?.startDate||data.leaseStartDate;
      const expectedEnd=c?.endDate||data.leaseEndDate;
      return room.status==='OCCUPIED'&&(!expectedStart||room.leaseStartDate===expectedStart)&&(!expectedEnd||room.leaseEndDate===expectedEnd);
    }))throw new ApiError('Chưa xác nhận được đầy đủ kết quả cập nhật. Vui lòng tải lại danh sách.',502);
    return result;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/property-registrations/eligibility → PropertyRegistrationController.eligibility».
   * Điểm gọi chính gồm «request», «includes».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02843 được tham chiếu từ PropertyApplicationStatusPage, HostDashboardContent.
   */
  async registrationEligibility(signal) {
    const data = await request('/property-registrations/eligibility', { basePath: '/api/host', signal });
    if (!data || typeof data.canRegister !== 'boolean' || !['HAS_PROPERTY','PENDING','NEEDS_SUPPLEMENT','PLAN_LIMIT','ELIGIBLE'].includes(data.reason) || data.canRegister !== (data.reason === 'ELIGIBLE')) throw new ApiError('Không thể xác minh quyền đăng ký nhà trọ.', 502);
    return data;
  },
  /*
   * Điểm gọi chính gồm «this.saveRoomType».
   * Nhận «data», «signal» · tín hiệu hủy, «photos = []» từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async createRoomType(data, signal, photos = []) {
    return this.saveRoomType(null, data, photos, signal);
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «data», «layout», «photos», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-types/with-rooms → HostRoomTypeController.createWithRooms».
   * Điểm gọi chính gồm «body.append», «request», «result.rooms.some».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02845 được tham chiếu từ submit.
   */
  async createRoomTypeWithRooms(data, layout, photos, signal) {
    const body=new FormData();body.append('details',new Blob([JSON.stringify(data)],{type:'application/json'}));
    body.append('layout',new Blob([JSON.stringify(layout)],{type:'application/json'}));for(const photo of photos)body.append('photos',photo);
    const result=await request('/room-types/with-rooms',{basePath:'/api/host',method:'POST',body,signal});
    if(!result||!Number.isInteger(result.roomTypeId)||result.propertyId!==data.propertyId||!Array.isArray(result.amenities)||!Array.isArray(result.rooms)||result.rooms.length!==layout.rooms.length||result.rooms.some(room=>room.roomTypeId!==result.roomTypeId||room.propertyId!==data.propertyId))throw new ApiError('Chưa xác nhận được toàn bộ loại phòng và danh sách phòng. Vui lòng tải lại trước khi gửi lại.',502);
    return result;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «id == null», «biểu thức tại chỗ».
   * Nhận «id» · định danh, «data», «photos», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi POST /api/host/room-types → HostRoomTypeController.create hoặc PUT /api/host/room-types/{id} → HostRoomTypeController.update. «request», «roomTypeId».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02846 được tham chiếu từ submit · A00178, A00179, A00180.
   */
  async saveRoomType(id, data, photos, signal) {
    const body = new FormData();
    body.append('details', new Blob([JSON.stringify(data)], { type: 'application/json' }));
    for (const photo of photos) body.append('photos', photo);
    const result = await request(`/room-types${id == null ? '' : `/${roomTypeId(id)}`}`, { basePath: '/api/host', method: id == null ? 'POST' : 'PUT', body, signal });
    if (!result || !Number.isInteger(result.roomTypeId) || result.propertyId !== data.propertyId || !Array.isArray(result.amenities)) throw new ApiError('Chưa xác nhận được loại phòng đã tạo. Vui lòng tải lại danh sách.', 502);
    return result;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/room-types/{id} → HostRoomTypeController.detail».
   * Điểm gọi chính gồm «request», «roomTypeId», «Number».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02847 được tham chiếu từ openEdit.
   */
  async roomTypeDetail(id, signal) {
    const result = await request(`/room-types/${roomTypeId(id)}`, { basePath: '/api/host', signal });
    if (!result || result.roomTypeId !== Number(id) || !Array.isArray(result.images) || !Array.isArray(result.amenities)) throw new ApiError('Thông tin loại phòng không hợp lệ.',502);
    return result;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!['image/jpeg','image/png','image/webp'].includes(blob.type) || !blob.size».
   * Nhận «id» · định danh, «imageId», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/room-types/{id}/images/{imageId} → HostRoomTypeController.image».
   * Điểm gọi chính gồm «request», «roomTypeId», «includes».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02848 được tham chiếu từ RoomTypePhoto.
   */
  async roomTypeImage(id, imageId, signal) {
    const blob=await request(`/room-types/${roomTypeId(id)}/images/${roomTypeId(imageId)}`,{basePath:'/api/host',signal,responseType:'blob'});
    if (!['image/jpeg','image/png','image/webp'].includes(blob.type) || !blob.size) throw new ApiError('Không tải được ảnh loại phòng.',502);
    return blob;
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «DELETE /api/host/room-types/{id} → HostRoomTypeController.delete».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «roomTypeId».
   * H02849 được tham chiếu từ remove · A00182.
   */
  deleteRoomType(id, signal) { return request(`/room-types/${roomTypeId(id)}`,{basePath:'/api/host',method:'DELETE',signal}); },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «id != null && (!/^\d+$/.test(String(id)) || Number(id) < 1 || Number(id) > 2147483647)», «id == null», «biểu thức tại chỗ».
   * Nhận «signal» · tín hiệu hủy, «id» · định danh từ bên gọi.
   * Gọi GET /api/host/property → HostPropertyController.getProperty.
   * Điểm gọi chính gồm «test», «String», «Number», «request», «data.records.some», «includes».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02850 · A00162.
   */
  async property(signal, id) {
    if (id != null && (!/^\d+$/.test(String(id)) || Number(id) < 1 || Number(id) > 2147483647)) throw new ApiError('Mã nhà trọ không hợp lệ.', 400);
    const query = id == null ? '' : `?${new URLSearchParams({ id })}`;
    const data = await request(`/property${query}`, { basePath: '/api/host', signal });
    if (!data || !Array.isArray(data.records) || data.records.some(record => !record || typeof record.name !== 'string'
      || !['VISIBLE', 'PENDING', 'NEEDS_SUPPLEMENT', 'REJECTED', 'INACTIVE', 'APPROVED'].includes(record.displayStatus)
      || !['amenities', 'selectedRules', 'photos', 'documents'].every(key => Array.isArray(record[key]))
      || !Number.isInteger(record.roomTypeCount) || record.roomTypeCount < 0
      || !Number.isInteger(record.pendingViewingCount) || record.pendingViewingCount < 0)) throw new ApiError('Thông tin nhà trọ không hợp lệ. Vui lòng tải lại.', 502);
    return data;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!['image/jpeg', 'image/png', 'image/webp'].includes(blob.type) || blob.size === 0».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/property/photos/{id} → HostPropertyController.photo».
   * Điểm gọi chính gồm «request», «includes».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02851 được tham chiếu từ PropertyCardCover.
   */
  async propertyPhoto(id, signal) {
    const blob = await request(`/property/photos/${id}`, { basePath: '/api/host', signal, responseType: 'blob' });
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(blob.type) || blob.size === 0) throw new ApiError('Không thể tải ảnh nhà trọ.', 502);
    return blob;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «data === null».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/property-registrations/current → PropertyRegistrationController.current».
   * Điểm gọi chính gồm «request», «pendingRegistration».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async currentRegistration(signal) {
    const data = await request('/property-registrations/current', { basePath: '/api/host', signal });
    return data === null ? null : pendingRegistration(data);
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «documents[key] && !documents[key].savedIdentity».
   * Nhận «data», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/property-registrations → PropertyRegistrationController.submit».
   * Điểm gọi chính gồm «body.append», «pendingRegistration», «request».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async submitRegistration(data, signal) {
    const { photos, documents, ...details } = data;
    const body = new FormData();
    body.append('details', new Blob([JSON.stringify(details)], { type: 'application/json' }));
    for (const file of photos) body.append('photos', file);
      for (const key of ['ownership', 'idCard', 'fireSafety']) if (documents[key] && !documents[key].savedIdentity) body.append(key, documents[key]);
    return pendingRegistration(await request('/property-registrations', { basePath: '/api/host', method: 'POST', body, signal }));
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/viewings → HostViewingController.getViewings».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02854 được tham chiếu từ HostViewingRequestsPage.
   */
  async viewings(signal) {
    const data = await request('/viewings', { basePath: '/api/host', signal });
    if (!data || !Array.isArray(data.properties) || !Array.isArray(data.viewings)
        || !Number.isInteger(data.pendingRegistrationCount) || data.pendingRegistrationCount < 0) {
      throw new ApiError('Dữ liệu yêu cầu xem phòng không hợp lệ. Vui lòng tải lại.', 502);
    }
    return data;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «propertyId == null», «biểu thức tại chỗ».
   * Nhận «signal» · tín hiệu hủy, «propertyId» · nhà trọ từ bên gọi.
   * Gọi GET /api/host/room-types → HostRoomTypeController.getRoomTypes.
   * Điểm gọi chính gồm «test», «String», «Number», «request».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02855 · A00184.
   */
  async roomTypes(signal, propertyId) {
    if (propertyId != null && (!/^\d+$/.test(String(propertyId)) || Number(propertyId) < 1 || Number(propertyId) > 2147483647)) {
      throw new ApiError('Mã nhà trọ không hợp lệ.', 400);
    }
    const query = propertyId == null ? '' : `?${new URLSearchParams({ propertyId })}`;
    const data = await request(`/room-types${query}`, { basePath: '/api/host', signal });
    if (!data || !Array.isArray(data.properties) || !Array.isArray(data.roomTypes)
        || !Number.isInteger(data.pendingRegistrationCount) || data.pendingRegistrationCount < 0) {
      throw new ApiError('Dữ liệu loại phòng không hợp lệ. Vui lòng tải lại.', 502);
    }
    return data;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/dashboard → HostDashboardController.dashboard».
   * Điểm gọi chính gồm «request», «every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02856 được tham chiếu từ useHostSidebarBadges, HostDashboardPage.
   */
  async dashboard(signal) {
    const data = await request('/dashboard', { basePath: '/api/host', signal });
    if (!data || !Array.isArray(data.properties) || !Array.isArray(data.recentViewings)
        || !['roomTypeCount', 'pendingViewingCount', 'pendingRegistrationCount'].every(key => Number.isInteger(data[key]) && data[key] >= 0)) {
      throw new ApiError('Dữ liệu bảng điều khiển không hợp lệ. Vui lòng tải lại.', 502);
    }
    return data;
  },
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d+$/.test(String(id)) || Number(id)<1 || Number(id)>2147483647».
 * Nhận «id» · định danh từ bên gọi.
 * Điểm gọi chính gồm «test», «String», «Number».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «confirmAvailability», «propertyEdit», «resubmitProperty».
 * H02857 được tham chiếu từ hostApi.confirmAvailability, hostApi.propertyEdit.
 */
function roomTypeId(id) {
  if (!/^\d+$/.test(String(id)) || Number(id)<1 || Number(id)>2147483647) throw new ApiError('Mã loại phòng hoặc ảnh không hợp lệ.',400);
  return id;
}
/*
 * Điểm gọi chính gồm «isRoomStatus».
 * Nhận «room» từ bên gọi.
 * Điểm gọi trong mã gồm «saveRoom», «createRoomLayout», «createRoomSetup».
 * H02858 được tham chiếu từ hostApi.saveRoom, hostApi.createRoomLayout.
 */
function validRoom(room) {return room&&Number.isInteger(room.roomId)&&Number.isInteger(room.roomTypeId)&&Number.isInteger(room.propertyId)&&typeof room.roomNumber==='string'&&typeof room.floor==='string'&&isRoomStatus(room.status)&&Array.isArray(room.amenities);}
