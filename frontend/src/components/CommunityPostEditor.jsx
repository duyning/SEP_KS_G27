/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · bài đăng.
 * Phụ thuộc nội bộ gồm «community-text-format.js».
 * Được tham chiếu từ «CommunityPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GrowingPostTextarea», «resize», «addProseMirrorPlugins», «filterTransaction», «CommunityPostEditor», «onUpdate», «selector».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityPostEditor.jsx · F00159 · docs/modules/M08.md.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { EditorContent, Extension, useEditor, useEditorState } from '@tiptap/react';
import { Plugin } from '@tiptap/pm/state';
import StarterKit from '@tiptap/starter-kit';
import { FontSize, TextStyle } from '@tiptap/extension-text-style';
import { Bold, Italic, List, ListOrdered, RemoveFormatting, Underline } from 'lucide-react';
import {
  cleanPostDocument, postContentLimit, postDocumentText, postFontSizes, readPostDocument, serializePostFormat,
} from '../services/community-text-format.js';

/*
 * Điểm gọi chính gồm «useRef», «resize», «observer.observe».
 * Nhận «{ value, style, ...props }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useLayoutEffect [value, style]».
 * Trả về cây giao diện cho React render.
 */
export function GrowingPostTextarea({ value, style, ...props }) {
  /* Giữ «field» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const field = useRef(null);
  /* Hiệu ứng liên quan đến «getComputedStyle», «parseFloat», «resize» khi phụ thuộc thay đổi, gồm «value», «style». Hàm trả về phụ trách dọn dẹp. K00178 · Có nhánh dọn tài nguyên qua observer.disconnect. */
  useLayoutEffect(() => {
    const element = field.current;
    /*
     * Điểm gọi chính gồm «getComputedStyle», «parseFloat».
     * Điểm gọi trong mã gồm «GrowingPostTextarea».
     * H00435 được tham chiếu từ GrowingPostTextarea.
     */
    const resize = () => {
      element.style.height = 'auto';
      const { borderTopWidth, borderBottomWidth } = getComputedStyle(element);
      element.style.height = `${element.scrollHeight + parseFloat(borderTopWidth) + parseFloat(borderBottomWidth)}px`;
    };
    resize();
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      if (width === element.clientWidth) return;
      width = element.clientWidth;
      resize();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [value, style]);

  return <textarea {...props} ref={field} value={value} style={style} />;
}

const controls = [
  ['bold', 'In đậm', Bold, 'toggleBold'],
  ['italic', 'In nghiêng', Italic, 'toggleItalic'],
  ['underline', 'Gạch chân', Underline, 'toggleUnderline'],
  ['bulletList', 'Danh sách dấu đầu dòng', List, 'toggleBulletList'],
  ['orderedList', 'Danh sách đánh số', ListOrdered, 'toggleOrderedList'],
];

const ContentLimit = Extension.create({
  name: 'communityContentLimit',
  /* Tạo hoặc ghi nhận «addProseMirrorPlugins» trong phạm vi cộng đồng · bài đăng. */
  addProseMirrorPlugins() {
    return [new Plugin({
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «!transaction.docChanged».
       * Nhận «transaction» từ bên gọi.
       * Điểm gọi chính gồm «cleanPostDocument», «transaction.doc.toJSON», «postDocumentText».
       * Xử lý lỗi qua «catch».
       */
      filterTransaction(transaction) {
        if (!transaction.docChanged) return true;
        try {
          const doc = cleanPostDocument(transaction.doc.toJSON());
          return postDocumentText(doc).length <= postContentLimit;
        } catch {
          return false;
        }
      },
    })];
  },
});

const extensions = [
  StarterKit.configure({ blockquote: false, code: false, codeBlock: false, heading: false,
    horizontalRule: false, link: false, strike: false }),
  TextStyle,
  FontSize,
  ContentLimit,
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!initial.current», «value».
 * Nhận «{ id, value, format, onChange, disabled, invalid, placeholder }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [editor, disabled, id, invalid, placeholder]».
 * Điểm gọi chính gồm «useRef», «readPostDocument», «useEditor», «String», «editor.setEditable», «editor.setOptions».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityPostEditor({ id, value, format, onChange, disabled, invalid, placeholder }) {
  /* Giữ «initial» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const initial = useRef(null);
  if (!initial.current) initial.current = readPostDocument(value, format);
  const editor = useEditor({
    extensions,
    content: initial.current,
    /*
     * Điểm gọi chính gồm «cleanPostDocument», «editor.getJSON», «onChange», «postDocumentText», «serializePostFormat».
     * Nhận «{ editor }» từ bên gọi.
     */
    onUpdate: ({ editor }) => {
      const doc = cleanPostDocument(editor.getJSON());
      onChange(postDocumentText(doc), serializePostFormat(doc));
    },
  });
  const attributes = {
    id,
    role: 'textbox',
    class: 'community-growing-content community-rich-text',
    'aria-labelledby': 'post-content-label',
    'aria-describedby': 'post-content-help content-error contentFormat-error',
    'aria-multiline': 'true',
    'aria-required': 'true',
    'aria-invalid': String(invalid),
    'data-placeholder': placeholder,
  };
  useEffect(() => {
    editor?.setEditable(!disabled, false);
    editor?.setOptions({ editorProps: { attributes } });
  }, [editor, disabled, id, invalid, placeholder]);

  const selection = useEditorState({
    editor,
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «editor».
     * Nhận «{ editor }» từ bên gọi.
     * Điểm gọi chính gồm «controls.map», «editor.isActive».
     */
    selector: ({ editor }) => editor ? {
      hasTextSelection: !editor.state.selection.empty,
      active: controls.map(([type]) => editor.isActive(type)),
    } : null,
  });

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «size».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «focus», «editor.chain», «run», «command.setFontSize», «command.unsetFontSize».
   * H00441 nhận thao tác từ E00155.
   */
  function changeSize(event) {
    const size = postFontSizes[event.target.value];
    const command = editor.chain().focus();
    if (size) command.setFontSize(size).run();
    else command.unsetFontSize().run();
  }

  return <div className="community-content-editor">
    <div className="community-format-controls" role="group" aria-label="Định dạng nội dung đã chọn">
      <select aria-label="Cỡ chữ nội dung" disabled={!selection?.hasTextSelection} value="" /* «Cỡ chữ nội dung» · khóa khi !selection?.hasTextSelection · xét size. E00155 → H00441. */ onChange={changeSize}>
        <option value="" disabled>Cỡ chữ</option>
        <option value="small">Nhỏ</option>
        <option value="normal">Vừa</option>
        <option value="large">Lớn</option>
      </select>
      {controls.map(([type, label, Icon, command], index) => <button key={type} type="button" title={label} aria-label={label}
        disabled={!editor || (index < 3 && !selection?.hasTextSelection)}
        aria-pressed={Boolean(selection?.active[index])} /* «label» · khóa khi !editor || (index < 3 && !selection?.hasTextSelection). E00156. */ onMouseDown={event => event.preventDefault()}
        /* «label» · khóa khi !editor || (index < 3 && !selection?.hasTextSelection). E00157. */ onClick={() => editor.chain().focus()[command]().run()}><Icon size={17} aria-hidden="true" /></button>)}
      <button type="button" title="Xóa định dạng chữ đã chọn" aria-label="Xóa định dạng chữ đã chọn"
        disabled={!selection?.hasTextSelection} /* «Xóa định dạng chữ đã chọn» · khóa khi !selection?.hasTextSelection. E00158. */ onMouseDown={event => event.preventDefault()}
        /* «Xóa định dạng chữ đã chọn» · khóa khi !selection?.hasTextSelection. E00159. */ onClick={() => editor.chain().focus().unsetAllMarks().run()}>
        <RemoveFormatting size={17} aria-hidden="true" />
      </button>
    </div>
    <EditorContent editor={editor} className={value ? '' : 'community-editor-empty'} />
  </div>;
}
