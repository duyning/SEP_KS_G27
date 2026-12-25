/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác định danh cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «TenantIdentityUpload.jsx», «rental-contracts.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «validIdentityImages», «prepareIdentityImage».
 * citizen-identity-images.js · F00550 · docs/modules/M04.md.
 */
const MAX_IMAGE_BYTES=5*1024*1024;
const MAX_SCAN_SIDE=2200;

/*
 * Điểm gọi chính gồm «files.every», «test».
 * Nhận «files» · các tệp từ bên gọi.
 * H02674 được tham chiếu từ selectFiles.
 */
export function validIdentityImages(files){
  return files.length>=1&&files.length<=2&&files.every(file=>
    file.size>0&&file.size<=MAX_IMAGE_BYTES&&
    (/^image\/(jpeg|png)$/i.test(file.type)||(!file.type&&/\.(jpe?g|png)$/i.test(file.name)))
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!context», «!image||image.type!=='image/jpeg'».
 * Nhận «file» · tệp, «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi chính gồm «signal.throwIfAborted», «createImageBitmap», «document.createElement», «canvas.getContext», «context.fillRect», «context.drawImage».
 * Xử lý lỗi qua «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H02675 được tham chiếu từ scan.
 */
export async function prepareIdentityImage(file,signal){
  signal.throwIfAborted();
  const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});
  const canvas=document.createElement('canvas');
  try{
    signal.throwIfAborted();
    const scale=Math.min(1,MAX_SCAN_SIDE/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext('2d',{alpha:false});
    if(!context)throw new Error('Image canvas unavailable');
    context.fillStyle='#fff';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.imageSmoothingQuality='high';
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.92));
    signal.throwIfAborted();
    if(!image||image.type!=='image/jpeg')throw new Error('Image encoding failed');
    return image;
  }finally{
    bitmap.close();
    canvas.width=0;
    canvas.height=0;
  }
}
