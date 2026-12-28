/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác nhà trọ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «property-registration.js».
 * Được tham chiếu từ «HostPropertyEditForm.jsx», «property-edit.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «propertyEditForm», «restoreEditDraft», «validatePropertyEdit».
 * property-edit.js · F00588 · docs/modules/M05.md.
 */
import {createPropertyForm,validatePropertyStep} from './property-registration.js';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «form[key]==null».
 * Nhận «details» từ bên gọi.
 * Điểm gọi chính gồm «createPropertyForm».
 * Điểm gọi trong mã gồm «restoreEditDraft».
 * H02986 được tham chiếu từ Editor, restoreEditDraft.
 */
export function propertyEditForm(details){const {photos,documents,...base}=createPropertyForm();const form={...base,...details,termsAccepted:false};for(const key of Object.keys(base)){if(form[key]==null)form[key]=base[key];}return form;}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «draft?.versionToken!==snapshot.versionToken», «key in base&&key!=='termsAccepted'&&key in (draft.fields||{})».
 * Nhận «snapshot», «draft» từ bên gọi.
 * Điểm gọi chính gồm «propertyEditForm».
 * H02987 được tham chiếu từ Editor.
 */
export function restoreEditDraft(snapshot,draft){
 const base=propertyEditForm(snapshot.details);
 if(draft?.versionToken!==snapshot.versionToken)return base;
 for(const key of snapshot.editableFields)if(key in base&&key!=='termsAccepted'&&key in (draft.fields||{}))base[key]=draft.fields[key];
 return base;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «retained.length+photos.length<1||retained.length+photos.length>10», «!documents[key]&&!existingDocuments.some(file=>file.type===type)», «!form.termsAccepted».
 * Nhận «form», «retained», «photos», «documents», «existingDocuments» từ bên gọi.
 * Điểm gọi chính gồm «validatePropertyStep», «existingDocuments.some».
 * H02988 được tham chiếu từ check.
 */
export function validatePropertyEdit(form,retained,photos,documents,existingDocuments){
 const errors={...validatePropertyStep(form,0),...validatePropertyStep(form,1),...validatePropertyStep(form,2)};
 if(retained.length+photos.length<1||retained.length+photos.length>10)errors.photos='Cần từ 1 đến 10 ảnh nhà trọ.';
 for(const [key,type] of [['ownership','OWNERSHIP'],['idCard','ID_CARD']])if(!documents[key]&&!existingDocuments.some(file=>file.type===type))errors[key]='Vui lòng bổ sung tài liệu bắt buộc.';
 if(!form.termsAccepted)errors.termsAccepted='Vui lòng xác nhận thông tin trước khi gửi lại xét duyệt.';
 return errors;
}
