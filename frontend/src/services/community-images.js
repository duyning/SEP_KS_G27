/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «CommunityPage.jsx», «messaging-media.js», «community-images.test.js», «community-post-form-fields.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «decodeImage», «validatePostImages».
 * community-images.js · F00555 · docs/modules/M08.md.
 */
export const POST_IMAGE_ACCEPT = '.jpg,.jpeg,.png,image/jpeg,image/png';
export const MAX_POST_IMAGES = 6;
export const MAX_POST_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_POST_IMAGE_PIXELS = 20_000_000;

/*
 * Điểm gọi chính gồm «URL.createObjectURL», «image.decode», «URL.revokeObjectURL».
 * Nhận «file» · tệp từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
async function decodeImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  } finally { URL.revokeObjectURL(url); }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «files.length + retainedCount > MAX_POST_IMAGES», «!file.size», «file.size > MAX_POST_IMAGE_BYTES».
 * Nhận «files» · các tệp, «retainedCount = 0», «decode = decodeImage» từ bên gọi.
 * Điểm gọi chính gồm «toLowerCase», «pop», «file.name.split», «includes», «arrayBuffer», «file.slice».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H02697 được tham chiếu từ addPhotos, handleCreatePost.
 */
export async function validatePostImages(files, retainedCount = 0, decode = decodeImage) {
  if (files.length + retainedCount > MAX_POST_IMAGES) return 'Mỗi bài viết được tối đa 6 ảnh. Vui lòng bỏ bớt ảnh.';
  for (const file of files) {
    const prefix = `Ảnh “${file.name}”: `;
    const extension = file.name.split('.').pop().toLowerCase();
    const jpeg = ['jpg', 'jpeg'].includes(extension) && file.type === 'image/jpeg';
    const png = extension === 'png' && file.type === 'image/png';
    if (!file.size) return `${prefix}Tệp rỗng, vui lòng chọn ảnh khác.`;
    if (file.size > MAX_POST_IMAGE_BYTES) return `${prefix}Vượt quá 5 MB/ảnh.`;
    if (!jpeg && !png) return `${prefix}Chỉ nhận JPG/JPEG (.jpg, .jpeg) hoặc PNG (.png). Không nhận WEBP, GIF, HEIC, SVG, PDF, video hay tệp đổi đuôi giả.`;
    try {
      const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
      const validHeader = jpeg ? header[0] === 255 && header[1] === 216 && header[2] === 255
        : [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => header[index] === byte);
      if (!validHeader) return `${prefix}Nội dung không khớp định dạng JPG/PNG; không chấp nhận tệp đổi đuôi giả.`;
      const { width, height } = await decode(file);
      if (width < 1 || height < 1 || width > 10000 || height > 10000 || width * height > MAX_POST_IMAGE_PIXELS) {
        return `${prefix}Tối đa 20 megapixel, mỗi chiều không quá 10.000 px.`;
      }
    } catch { return `${prefix}Không đọc được ảnh; tệp bị hỏng hoặc không đúng định dạng JPG/PNG.`; }
  }
  return '';
}
