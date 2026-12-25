/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp các thao tác nhắn tin cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «community-images.js», «community-videos.js».
 * Được tham chiếu từ «MessageThread.jsx», «messaging-media.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «validateMessageFiles».
 * messaging-media.js · F00578 · docs/modules/M13.md.
 */
import {validatePostImages} from './community-images.js';
import {validatePostVideos} from './community-videos.js';
export const MESSAGE_MEDIA_ACCEPT='.jpg,.jpeg,.png,.mp4,image/jpeg,image/png,video/mp4';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «files.reduce((sum,file)=>sum+file.size,0)>80*1024*1024».
 * Nhận «files» · các tệp từ bên gọi.
 * Điểm gọi chính gồm «files.reduce», «files.filter», «validatePostImages», «validatePostVideos», «error.replaceAll».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H02875 được tham chiếu từ selectFiles.
 */
export async function validateMessageFiles(files){
 if(files.reduce((sum,file)=>sum+file.size,0)>80*1024*1024)return 'Tổng tệp trong tin nhắn không được vượt quá 80 MB.';
 const videos=files.filter(file=>file.type==='video/mp4'),photos=files.filter(file=>file.type!=='video/mp4');
 const error=await validatePostImages(photos)||await validatePostVideos(videos);
 return error.replaceAll('bài viết','tin nhắn');
}
