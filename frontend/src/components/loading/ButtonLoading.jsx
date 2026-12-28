/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «ButtonLoading».
 * Được tham chiếu từ «index.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ButtonLoading», «LoadingButton».
 */
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «loading», «loading && loadingText».
 * Nhận «{ loading = false, loadingText = '', icon = null, size = 15, children }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 * ButtonLoading.jsx · F00334 · docs/modules/M04.md.
 */
/**
 * Inline loading indicator for submit / save / confirm buttons.
 * Prevents full-screen blocking when performing localized user actions.
 */
export function ButtonLoading({
  loading = false,
  loadingText = '',
  icon = null,
  size = 15,
  children
}) {
  return (
    <span className="bl-inline" data-loading={loading ? 'true' : 'false'}>
      {loading ? (
        <span
          className="bl-spinner"
          style={{ width: `${size}px`, height: `${size}px` }}
          aria-hidden="true"
        />
      ) : (
        icon
      )}
      <span>{loading && loadingText ? loadingText : children}</span>
    </span>
  );
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «giá trị theo khai báo» từ bên gọi.
 */
export function LoadingButton({
  loading = false,
  loadingText = '',
  icon = null,
  size = 15,
  disabled = false,
  type = 'button',
  children,
  ...props
}) {
  return (
    <button /* Nơi sử dụng chuyển sự kiện qua props. Đang tải hoặc disabled sẽ khóa nút. */
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      <ButtonLoading loading={loading} loadingText={loadingText} icon={icon} size={size}>
        {children}
      </ButtonLoading>
    </button>
  );
}

export default ButtonLoading;
