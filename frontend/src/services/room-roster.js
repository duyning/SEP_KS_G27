import {ApiError,request} from './auth.js';
const base=id=>`/api/host/room-roster/${id}`;
export const rosterApi={
  template:id=>request('/template',{basePath:base(id),responseType:'blob'}),
  preview:(id,file,signal)=>{const body=new FormData();body.append('file',file);return request('/preview',{basePath:base(id),method:'POST',body,signal});},
  import:async(id,file,options,signal)=>{
    const body=new FormData();body.append('file',file);body.append('options',new Blob([JSON.stringify(options)],{type:'application/json'}));
    const result=await request('/import',{basePath:base(id),method:'POST',body,signal});
    if(!Number.isInteger(result?.created)||result.created<0||!Number.isInteger(result.skipped)||result.skipped<0
      ||!Array.isArray(result.contractIds)||result.contractIds.length!==result.created+result.skipped
      ||!Array.isArray(result.createdRooms)||result.createdRooms.length!==result.created
      ||!result.createdRooms.every(room=>Number.isInteger(room.roomId)&&room.roomId>0&&Number.isInteger(room.contractId)&&room.contractId>0
        &&result.contractIds.includes(room.contractId)&&typeof room.roomNumber==='string'&&room.status==='OCCUPIED'&&room.contractStatus==='ACTIVE'))
      throw new ApiError('Chưa xác nhận đầy đủ kết quả nhập. Hãy mở lại danh sách phòng để kiểm tra trước khi nhập lại.',502);
    return result;
  },
  inventory:(id,signal)=>request(`/rooms?propertyId=${id}&compact=true`,{basePath:'/api/host',signal}),
  reset:(id,propertyName,expectedCount,signal)=>request(`/rooms/property/${id}/all`,{basePath:'/api/host',method:'DELETE',body:{propertyName,expectedCount},signal}),
};
export function rosterImportProblem(preview,{paymentDay,existingContractsSigned}){
  if(!preview)return {message:'Chọn tệp Excel và kiểm tra danh sách trước khi nhập.'};
  if(preview.issues.length)return {message:'File còn lỗi. Hãy sửa các dòng được báo và kiểm tra lại trước khi nhập.'};
  if(!preview.rooms.length)return {message:'File chưa có thông tin người thuê để tạo hợp đồng.'};
  if(!Number.isInteger(paymentDay)||paymentDay<1||paymentDay>28)return {field:'paymentDay',message:'Ngày thu tiền phải là số nguyên từ 1 đến 28.'};
  if(!existingContractsSigned)return {field:'existingContractsSigned',message:'Vui lòng xác nhận người thuê đang ở và hai bên đã ký đầy đủ hợp đồng.'};
  return null;
}
