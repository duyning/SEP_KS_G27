/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «HomeFilterSelect».
 * Được tham chiếu từ «HomePrototype.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HomeFilterSelect», «close», «position», «choose», «onKeyDown».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HomeFilterSelect.jsx · F00179 · docs/modules/M04.md.
 */
import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Check, ChevronDown} from 'lucide-react';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!open», «!option || !container», «option.offsetTop < container.scrollTop».
 * Nhận «{id, value, options, onChange}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [open]», «useLayoutEffect [open]», «useLayoutEffect [open, active, id, menu.maxHeight]».
 * Điểm gọi chính gồm «useState», «useRef», «options.findIndex», «document.addEventListener», «position», «window.addEventListener».
 * Trả về cây giao diện cho React render.
 */
export default function HomeFilterSelect({id, value, options, onChange}) {
  /* Trạng thái «open» được cập nhật qua «setOpen». K00380 · Ban đầu false. true là đang mở, false là đang đóng. Nơi đặt lại gồm close, choose, onKeyDown. */
  const [open, setOpen] = useState(false);
  /* Trạng thái «active» được cập nhật qua «setActive». K00381 · Nơi đặt lại gồm onKeyDown. */
  const [active, setActive] = useState(0);
  /* Giữ «root» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const root = useRef(null);
  /* Giữ «list» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const list = useRef(null);
  /* Trạng thái «menu» được cập nhật qua «setMenu». K00384 · Nơi đặt lại gồm position. */
  const [menu, setMenu] = useState({above:false, maxHeight:260});
  const selected = Math.max(0, options.findIndex(option => option.value === value));
  /* Giữ «search» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const search = useRef({text:'', time:0});
  /* Hiệu ứng liên quan đến «setOpen», «document.addEventListener», «document.removeEventListener» khi phụ thuộc thay đổi, gồm «open». Hàm trả về phụ trách dọn dẹp. K00386 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!open) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!root.current?.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «root.current.contains».
     * Các lời gọi cập nhật gồm «setOpen».
     */
    const close = event => { if (!root.current?.contains(event.target)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  /* Hiệu ứng liên quan đến «root.current.getBoundingClientRect», «setMenu», «Math.max» khi phụ thuộc thay đổi, gồm «open». Hàm trả về phụ trách dọn dẹp. K00387 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useLayoutEffect(() => {
    if (!open) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «opensAbove».
     * Điểm gọi chính gồm «root.current.getBoundingClientRect».
     * Các lời gọi cập nhật gồm «setMenu».
     * Điểm gọi trong mã gồm «HomeFilterSelect».
     * H00554 được tham chiếu từ HomeFilterSelect.
     */
    const position = () => {
      const rect = root.current.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - 24, above = rect.top - 24;
      const opensAbove = below < 140 && above > below;
      setMenu({above:opensAbove,maxHeight:Math.max(80,Math.min(260,opensAbove ? above : below))});
    };
    position();
    window.addEventListener('resize',position);
    window.addEventListener('scroll',position,true);
    return () => {window.removeEventListener('resize',position);window.removeEventListener('scroll',position,true);};
  }, [open]);
  /* Hiệu ứng liên quan đến «document.getElementById» khi phụ thuộc thay đổi, gồm «open», «active», «id», «menu.maxHeight». */
  useLayoutEffect(() => {
    const option = open && document.getElementById(`${id}-option-${active}`);
    const container = list.current;
    if (!option || !container) return;
    // Scroll only the options, never the whole page or the hero's ancestors.
    if (option.offsetTop < container.scrollTop) container.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > container.scrollTop + container.clientHeight)
      container.scrollTop = option.offsetTop + option.offsetHeight - container.clientHeight;
  }, [open, active, id, menu.maxHeight]);
  /*
   * Điểm gọi chính gồm «onChange».
   * Nhận «index» từ bên gọi.
   * Các lời gọi cập nhật gồm «setOpen».
   * Điểm gọi trong mã gồm «onKeyDown».
   * H00555 nhận thao tác từ E00306.
   */
  const choose = index => {
    onChange({target:{id, value:options[index].value}});
    setOpen(false);
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «['ArrowDown','ArrowUp','Home','End'].includes(event.key)», «event.key === 'Home'», «event.key === 'End'».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «includes», «event.preventDefault», «choose», «Date.now», «event.key.toLocaleLowerCase», «options.findIndex».
   * Các lời gọi cập nhật gồm «setOpen», «setActive».
   * H00556 nhận thao tác từ E00302.
   */
  const onKeyDown = event => {
    if (['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      setOpen(true);
      setActive(event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : !open ? selected : (active + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
    } else if (event.key === 'Enter' || event.key === ' ') {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      if (open) choose(active); else { setActive(selected); setOpen(true); }
    } else if (event.key === 'Escape') {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault(); setOpen(false);
    } else if (event.key === 'Tab') {
      setOpen(false);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      search.current.text = (Date.now() - search.current.time < 700 ? search.current.text : '') + event.key.toLocaleLowerCase('vi');
      search.current.time = Date.now();
      const index = options.findIndex(option => option.label.toLocaleLowerCase('vi').startsWith(search.current.text));
      if (index >= 0) { event.preventDefault(); setActive(index); setOpen(true); }
    }
  };
  return <div className="home-filter-select" ref={root} /* cập nhật qua setOpen. E00301. */ onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <button type="button" id={id} className="home-filter-trigger" role="combobox" aria-labelledby={`${id}-label ${id}-value`} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-options`} aria-activedescendant={open ? `${id}-option-${active}` : undefined} /* xét ['ArrowDown','ArrowUp','Home','End'].includes(event.key) · cập nhật qua setOpen, setActive. E00302 → H00556. */ onKeyDown={onKeyDown} /* cập nhật qua setActive, setOpen. E00303. */ onClick={() => {setActive(selected);setOpen(previous => !previous);}}>
      <span id={`${id}-value`}>{options[selected].label}</span><ChevronDown size={18} aria-hidden="true"/>
    </button>
    {open && <div ref={list} id={`${id}-options`} className={`home-filter-options${menu.above ? ' opens-above' : ''}`} style={{maxHeight:menu.maxHeight}} role="listbox" aria-labelledby={`${id}-label`}>
      {options.map((option, index) => <div key={option.value} id={`${id}-option-${index}`} role="option" aria-selected={value === option.value} className={`home-filter-option ${active === index ? 'is-active' : ''}`} /* hiển thị phụ thuộc open · cập nhật qua setActive. E00304. Setter cục bộ, xem effect khi giá trị đổi. */ onPointerMove={() => setActive(index)} /* hiển thị phụ thuộc open. E00305. */ onPointerDown={event => event.preventDefault()} /* hiển thị phụ thuộc open · cập nhật qua setOpen. E00306 → H00555. Tra nơi truyền E03283, E03284. */ onClick={() => choose(index)}>
        <span>{option.label}</span>{value === option.value && <Check size={17} aria-hidden="true"/>}
      </div>)}
    </div>}
  </div>;
}
