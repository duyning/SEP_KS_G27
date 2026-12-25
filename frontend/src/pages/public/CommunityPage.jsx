/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Màn hình hoặc route cho cộng đồng.
 * Phụ thuộc nội bộ gồm «CommunityFooter.jsx», «CommunityPostEditor.jsx», «CommunityPostImage.jsx», «CommunityPostVideo.jsx», «CommunityPrototype.jsx», «CommunityUI.jsx», «PortalUI.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityPage», «beginPriceComposition», «focusPrice», «finishPriceEdit», «blurPrice», «startPriceComposition», «endPriceComposition».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityPage.jsx · F00503 · docs/modules/M08.md. Mở qua /community. Công khai. Các thao tác có thể đi qua A00067, A00061, A00063, A00062.
 */
import UIField from '../../components/common/Field.jsx';
import UIButton from '../../components/common/Button.jsx';
import { MotionButton, AnimatePresence } from '../../components/motion/MotionUI.jsx';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { X, ImagePlus, Video, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { communityApi, editPostPrice, formatPostPrice, hasPostDraftChanges, parsePostPrice, postPayload, validatePost, validPostContactLink } from '../../services/community.js';
import { PostFieldError } from '../../components/CommunityUI.jsx';
import useCommunityFeed from '../../components/useCommunityFeed.js';
import CommunityPostImage, { LocalPostImage } from '../../components/CommunityPostImage.jsx';
import { POST_IMAGE_ACCEPT, validatePostImages } from '../../services/community-images.js';
import { POST_VIDEO_ACCEPT, validatePostVideos } from '../../services/community-videos.js';
import CommunityPostVideo, { LocalPostVideo } from '../../components/CommunityPostVideo.jsx';
import CommunityPrototype from '../../components/CommunityPrototype.jsx';
import CommunityFooter from '../../components/CommunityFooter.jsx';
import CommunityPostEditor, { GrowingPostTextarea } from '../../components/CommunityPostEditor.jsx';
import { communityZones } from '../../services/community-prototype.js';
import DetailPrototypeShell from '../../components/detail/DetailPrototypeShell.jsx';
import Modal from '../../components/common/Modal.jsx';
import { useToast } from '../../components/PortalUI.jsx';
import '../../styles/community-post-form.css';
import '../../styles/community-feed.css';
import '../../styles/home-prototype.css';
import '../../styles/home-prototype-integration.css';
import '../../styles/community-prototype.css';
import '../../styles/community-prototype-integration.css';
import '../../styles/community-mobile.css';
import '../../styles/community-scroll.css';
import '../../styles/advertising-tiers.css';
import '../../styles/community-marketplace.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «hasZaloLink», «!isCreateModalOpen», «!dialog».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [user?.userId, mine]», «useEffect [user?.userId]».
 * Điểm gọi chính gồm «useSearchParams», «useToast», «useNavigate», «useAuth», «Boolean», «params.get».
 * Các lời gọi cập nhật gồm «setPostToDelete», «setDeleteError», «setDeleting», «setIsCreateModalOpen», «setBusy», «setCheckingImages».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityPage() {
  const [params, setParams] = useSearchParams();
  const notify = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const mine = Boolean(user) && params.get('view') === 'mine';
  const state = useCommunityFeed(mine, params);

  /* Trạng thái «isCreateModalOpen» được cập nhật qua «setIsCreateModalOpen» trong «CommunityPage». K02888 · Nơi đặt lại gồm openForm, requestCloseForm, handleCreatePost. */
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  /* Trạng thái «editingId» được cập nhật qua «setEditingId». K02889 · Nơi đặt lại gồm openForm. */
  const [editingId, setEditingId] = useState(null);
  /* Trạng thái «revisionNote» được cập nhật qua «setRevisionNote». K02890 · Nơi đặt lại gồm openForm. */
  const [revisionNote, setRevisionNote] = useState('');
  /* Trạng thái «errors» được cập nhật qua «setErrors». K02891 · Nơi đặt lại gồm changeZone, openForm, addPhotos. */
  const [errors, setErrors] = useState({});
  /* Trạng thái «submitError» được cập nhật qua «setSubmitError». K02892 · Nơi đặt lại gồm openForm, handleCreatePost. */
  const [submitError, setSubmitError] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy» trong «CommunityPage». K02893 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleCreatePost. */
  const [busy, setBusy] = useState(false);
  /* Giữ «submission» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submission = useRef(null);
  /* Giữ «initialDraft» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const initialDraft = useRef(null);
  /* Trạng thái «photos» được cập nhật qua «setPhotos» trong «CommunityPage». K02896 · Nơi đặt lại gồm openForm, requestCloseForm, addPhotos. */
  const [photos, setPhotos] = useState([]);
  /* Trạng thái «retainedImages» được cập nhật qua «setRetainedImages» trong «CommunityPage». K02897 · Nơi đặt lại gồm openForm. */
  const [retainedImages, setRetainedImages] = useState([]);
  /* Trạng thái «checkingImages» được cập nhật qua «setCheckingImages» trong «CommunityPage». K02898 · Nơi đặt lại gồm openForm, addPhotos. */
  const [checkingImages, setCheckingImages] = useState(false);
  /* Giữ «imageSelection» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const imageSelection = useRef(0);
  /* Giữ «imagePicker» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const imagePicker = useRef(null);
  /* Trạng thái «videos» được cập nhật qua «setVideos» trong «CommunityPage». K02901 · Nơi đặt lại gồm openForm, requestCloseForm, handleCreatePost. */
  const [videos, setVideos] = useState([]);
  /* Trạng thái «retainedVideos» được cập nhật qua «setRetainedVideos» trong «CommunityPage». K02902 · Nơi đặt lại gồm openForm. */
  const [retainedVideos, setRetainedVideos] = useState([]);
  /* Trạng thái «checkingVideos» được cập nhật qua «setCheckingVideos» trong «CommunityPage». K02903 · Nơi đặt lại gồm openForm, addVideos. */
  const [checkingVideos, setCheckingVideos] = useState(false);
  /* Giữ «videoSelection» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const videoSelection = useRef(0);
  /* Giữ «videoPicker» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const videoPicker = useRef(null);
  const checkingMedia = checkingImages || checkingVideos;
  useEffect(() => () => { imageSelection.current++; videoSelection.current++; }, []);
  /* Trạng thái «postToDelete» được cập nhật qua «setPostToDelete» trong «CommunityPage». K02907 · Nơi đặt lại gồm handleDeletePost. */
  const [postToDelete, setPostToDelete] = useState(null);
  /* Trạng thái «deleteError» được cập nhật qua «setDeleteError» trong «CommunityPage». K02908 · Nơi đặt lại gồm handleDeletePost. */
  const [deleteError, setDeleteError] = useState('');
  /* Trạng thái «deleting» được cập nhật qua «setDeleting» trong «CommunityPage». K02909 · Nơi đặt lại gồm handleDeletePost. */
  const [deleting, setDeleting] = useState(false);
  /* Giữ «deletion» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const deletion = useRef(null);
  /* Hiệu ứng liên quan đến «setPostToDelete», «setDeleteError», «setDeleting» khi phụ thuộc thay đổi, gồm «user.userId», «mine». Hàm trả về phụ trách dọn dẹp. K02911 · Có nhánh dọn tài nguyên qua deletion.current?.abort. */
  useEffect(() => {
    setPostToDelete(null);
    setDeleteError('');
    setDeleting(false);
    return () => { deletion.current?.abort(); deletion.current = null; };
  }, [user?.userId, mine]);
  /* Hiệu ứng liên quan đến «setIsCreateModalOpen», «setBusy», «setCheckingImages» khi phụ thuộc thay đổi, gồm «user.userId». Hàm trả về phụ trách dọn dẹp. K02912 · Có nhánh dọn tài nguyên qua submission.current?.abort. */
  useEffect(() => {
    setIsCreateModalOpen(false);
    setBusy(false);
    imageSelection.current++;
    setCheckingImages(false);
    setPhotos([]);
    setRetainedImages([]);
    videoSelection.current++;
    setCheckingVideos(false);
    setVideos([]);
    setRetainedVideos([]);
    return () => { submission.current?.abort(); submission.current = null; };
  }, [user?.userId]);

  // New Post Form State
  /* Trạng thái «postType» được cập nhật qua «setPostType». K02913 · Nơi đặt lại gồm openForm. */
  const [postType, setPostType] = useState('ROOM_TRANSFER');
  /* Trạng thái «postTitle» được cập nhật qua «setPostTitle». K02914 · Nơi đặt lại gồm openForm. */
  const [postTitle, setPostTitle] = useState('');
  /* Trạng thái «postContent» được cập nhật qua «setPostContent». K02915 · Nơi đặt lại gồm openForm. */
  const [postContent, setPostContent] = useState('');
  /* Trạng thái «contentFormat» được cập nhật qua «setContentFormat». K02916 · Nơi đặt lại gồm openForm. */
  const [contentFormat, setContentFormat] = useState('');
  /* Trạng thái «postPrice» được cập nhật qua «setPostPrice». K02917 · Nơi đặt lại gồm focusPrice, finishPriceEdit, changePrice. */
  const [postPrice, setPostPrice] = useState('');
  /* Trạng thái «priceImeActive» được cập nhật qua «setPriceImeActive». K02918 · Nơi đặt lại gồm beginPriceComposition, focusPrice, finishPriceEdit. */
  const [priceImeActive, setPriceImeActive] = useState(false);
  /* Giữ «priceIme» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const priceIme = useRef(false);
  /* Giữ «priceComposing» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const priceComposing = useRef(false);
  /*
   * Xử lý «beginPriceComposition» trong phạm vi cộng đồng.
   * Các lời gọi cập nhật gồm «setPriceImeActive».
   * Điểm gọi trong mã gồm «startPriceComposition», «changePrice», «skipPriceSeparator».
   * H02361 được tham chiếu từ startPriceComposition, changePrice.
   */
  const beginPriceComposition = () => {
    priceIme.current = true;
    setPriceImeActive(true);
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isNaN(parsePostPrice(input.value))».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «parsePostPrice», «replace», «input.value.slice», «input.value.replaceAll», «input.setSelectionRange».
   * Các lời gọi cập nhật gồm «setPriceImeActive», «setPostPrice».
   * H02362 nhận thao tác từ E03209.
   */
  const focusPrice = event => {
    priceIme.current = false;
    priceComposing.current = false;
    setPriceImeActive(false);
    const input = event.currentTarget;
    // Start with a plain numeric buffer before an IME can begin composing.
    if (!Number.isNaN(parsePostPrice(input.value))) {
      const position = input.value.slice(0, input.selectionStart ?? input.value.length).replace(/\D/g, '').length;
      const raw = input.value.replaceAll('.', '');
      input.value = raw;
      input.setSelectionRange(position, position);
      setPostPrice(raw);
    }
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!input.isConnected || document.activeElement === input || priceComposing.current».
   * Nhận «input» từ bên gọi.
   * Điểm gọi chính gồm «formatPostPrice», «input.value.trim».
   * Các lời gọi cập nhật gồm «setTimeout», «setPriceImeActive», «setPostPrice».
   * Điểm gọi trong mã gồm «blurPrice», «endPriceComposition».
   * H02363 được tham chiếu từ blurPrice, endPriceComposition.
   */
  const finishPriceEdit = input => {
    // Windows Telex can deliver a final input after compositionend/blur.
    // Leave its buffer alone until that event sequence has finished.
    setTimeout(() => {
      if (!input.isConnected || document.activeElement === input || priceComposing.current) return;
      priceIme.current = false;
      setPriceImeActive(false);
      const formatted = formatPostPrice(input.value.trim());
      input.value = formatted;
      setPostPrice(formatted);
    }, 0);
  };
  /*
   * Điểm gọi chính gồm «finishPriceEdit».
   * Nhận «event» · sự kiện từ bên gọi.
   * H02364 nhận thao tác từ E03210.
   */
  const blurPrice = event => finishPriceEdit(event.currentTarget);
  /* Điểm gọi chính gồm «beginPriceComposition». H02365 nhận thao tác từ E03211. */
  const startPriceComposition = () => {
    priceComposing.current = true;
    beginPriceComposition();
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «document.activeElement !== event.currentTarget».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «finishPriceEdit».
   * H02366 nhận thao tác từ E03212.
   */
  const endPriceComposition = event => {
    priceComposing.current = false;
    // Handle browsers that finish the IME session after the blur event.
    if (document.activeElement !== event.currentTarget) finishPriceEdit(event.currentTarget);
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «priceIme.current || native.isComposing || /Composition|Replacement/.test(native.inputType || '')».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «test», «beginPriceComposition», «editPostPrice», «input.setSelectionRange».
   * Các lời gọi cập nhật gồm «setPostPrice».
   * H02367 nhận thao tác từ E03207.
   */
  const changePrice = event => {
    const input = event.currentTarget;
    const native = event.nativeEvent;
    if (priceIme.current || native.isComposing || /Composition|Replacement/.test(native.inputType || '')) {
      beginPriceComposition();
      setPostPrice(input.value);
      return;
    }
    const next = editPostPrice(postPrice, input.value, input.selectionStart ?? input.value.length);
    // Update text and selection together, including edits whose formatted value is unchanged.
    input.value = next.value;
    input.setSelectionRange(next.caret, next.caret);
    setPostPrice(next.value);
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.nativeEvent.isComposing || event.keyCode === 229 || event.nativeEvent.keyCode === 229», «priceIme.current», «Number.isNaN(parsePostPrice(input.value))».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «beginPriceComposition», «parsePostPrice», «input.setSelectionRange».
   * H02368 nhận thao tác từ E03208.
   */
  const skipPriceSeparator = event => {
    const input = event.currentTarget;
    if (event.nativeEvent.isComposing || event.keyCode === 229 || event.nativeEvent.keyCode === 229) beginPriceComposition();
    if (priceIme.current) return;
    if (Number.isNaN(parsePostPrice(input.value))) return;
    const position = input.selectionStart;
    if (position !== input.selectionEnd) return;
    if (event.key === 'Backspace' && input.value[position - 1] === '.') input.setSelectionRange(position - 1, position - 1);
    if (event.key === 'Delete' && input.value[position] === '.') input.setSelectionRange(position + 1, position + 1);
  };
  /* Trạng thái «postLocation» được cập nhật qua «setPostLocation». K02921 · Nơi đặt lại gồm changeZone, openForm. */
  const [postLocation, setPostLocation] = useState('');
  /* Trạng thái «postZone» được cập nhật qua «setPostZone». K02922 · Nơi đặt lại gồm changeZone, openForm. */
  const [postZone, setPostZone] = useState('');
  /* Trạng thái «customLocation» được cập nhật qua «setCustomLocation». K02923 · Nơi đặt lại gồm openForm. */
  const [customLocation, setCustomLocation] = useState('');
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «zone === 'khac'».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «communityZones.find».
   * Các lời gọi cập nhật gồm «setPostZone», «setPostLocation», «setErrors».
   * H02369 nhận thao tác từ E03213.
   */
  const changeZone = event => {
    const zone = event.target.value;
    setPostZone(zone);
    setPostLocation(zone === 'khac' ? customLocation : communityZones.find(([key]) => key === zone)?.[1] || '');
    setErrors(current => ({ ...current, location: undefined }));
  };
  /* Trạng thái «authorName» được cập nhật qua «setAuthorName». K02924 · Nơi đặt lại gồm openForm. */
  const [authorName, setAuthorName] = useState('');
  /* Trạng thái «authorPhone» được cập nhật qua «setAuthorPhone». K02925 · Nơi đặt lại gồm openForm. */
  const [authorPhone, setAuthorPhone] = useState('');
  /* Trạng thái «facebookUrl» được cập nhật qua «setFacebookUrl». K02926 · Nơi đặt lại gồm openForm. */
  const [facebookUrl, setFacebookUrl] = useState('');
  /* Trạng thái «zaloUrl» được cập nhật qua «setZaloUrl». K02927 · Nơi đặt lại gồm openForm. */
  const [zaloUrl, setZaloUrl] = useState('');
  const hasZaloLink = Boolean(zaloUrl && validPostContactLink(zaloUrl, 'zalo'));
  const zaloNumber = hasZaloLink
    ? zaloUrl.match(/^https:\/\/(?:www\.)?zalo\.me\/((?:0|\+?84)[35789]\d{8})\/?$/)?.[1]?.replace(/^\+?84/, '0') ?? ''
    : zaloUrl;
  const hasLegacyZaloLink = hasZaloLink && !zaloNumber;
  const revisionChanged = editingId == null || hasPostDraftChanges({
    type: postType, title: postTitle, content: postContent, contentFormat, price: postPrice, location: postLocation,
    authorName, authorPhone, facebookUrl, zaloUrl, photos, videos, retainedImageIds: retainedImages.map(image => image.id), retainedVideoIds: retainedVideos.map(video => video.id),
  }, initialDraft.current, true);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «knownZone», «initial.location».
   * Nhận «post = null» từ bên gọi.
   * Điểm gọi chính gồm «navigate», «formatPostPrice», «map», «communityZones.find».
   * Các lời gọi cập nhật gồm «setEditingId», «setRevisionNote», «setPostType», «setPostTitle», «setPostContent», «setContentFormat».
   * H02370 nhận thao tác từ E03194, E03195.
   */
  const openForm = (post = null) => {
    if (!user) { navigate('/login', { state: { from: '/community' } }); return; }
    const initial = {
      type: post?.type || 'ROOM_TRANSFER', title: post?.title || '', content: post?.content || '',
      contentFormat: post?.contentFormat || '',
      price: formatPostPrice(post?.price), location: post?.location || '',
      authorName: post?.authorName || user.fullName || '', authorPhone: post?.authorPhone || user.phoneNumber || '',
      facebookUrl: post?.facebookUrl || '', zaloUrl: post?.zaloUrl || '',
      retainedImageIds: (post?.images || []).map(image => image.id),
      retainedVideoIds: (post?.videos || []).map(video => video.id),
    };
    initialDraft.current = initial;
    setEditingId(post?.id ?? null);
    setRevisionNote(post?.decisionNote || '');
    setPostType(initial.type);
    setPostTitle(initial.title);
    setPostContent(initial.content);
    setContentFormat(initial.contentFormat);
    priceIme.current = false;
    priceComposing.current = false;
    setPriceImeActive(false);
    setPostPrice(initial.price);
    setPostLocation(initial.location);
    const knownZone = communityZones.find(([key, label]) => key !== 'all' && key !== 'khac' && label === initial.location);
    setPostZone(knownZone ? knownZone[0] : initial.location ? 'khac' : '');
    setCustomLocation(knownZone ? '' : initial.location);
    setAuthorName(initial.authorName);
    setAuthorPhone(initial.authorPhone);
    setFacebookUrl(initial.facebookUrl);
    setZaloUrl(initial.zaloUrl);
    imageSelection.current++;
    setCheckingImages(false);
    setPhotos([]);
    setRetainedImages(post?.images || []);
    videoSelection.current++;
    setCheckingVideos(false);
    setVideos([]);
    setRetainedVideos(post?.videos || []);
    setErrors({});
    setSubmitError('');
    setIsCreateModalOpen(true);
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy || checkingMedia», «biểu thức tại chỗ».
   * Điểm gọi chính gồm «retainedImages.map», «retainedVideos.map», «hasPostDraftChanges», «window.confirm».
   * Các lời gọi cập nhật gồm «setIsCreateModalOpen», «setPhotos», «setVideos».
   * H02371 nhận thao tác từ E03200, E03201.
   */
  const requestCloseForm = () => {
    if (busy || checkingMedia) return;
    const values = { type: postType, title: postTitle, content: postContent, contentFormat, price: postPrice, location: postLocation, authorName, authorPhone, facebookUrl, zaloUrl, photos, videos, retainedImageIds: retainedImages.map(image => image.id), retainedVideoIds: retainedVideos.map(video => video.id) };
    if (hasPostDraftChanges(values, initialDraft.current, editingId != null)
      && !window.confirm('Bạn đã nhập dữ liệu vào bài viết. Nếu thoát, nội dung vừa nhập sẽ bị mất. Bạn có đồng ý thoát không?')) return;
    setIsCreateModalOpen(false);
    setPhotos([]);
    setVideos([]);
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!incoming.length», «biểu thức tại chỗ», «selection !== imageSelection.current».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «combined.some», «combined.push», «validatePostImages».
   * Các lời gọi cập nhật gồm «setCheckingImages», «setErrors», «setPhotos».
   * H02372 nhận thao tác từ E03220.
   */
  const addPhotos = async event => {
    const incoming = Array.from(event.target.files || []);
    event.target.value = '';
    if (!incoming.length) return;
    const selection = ++imageSelection.current;
    const combined = [...photos];
    for (const file of incoming) if (!combined.some(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified)) combined.push(file);
    setCheckingImages(true);
    setErrors(previous => ({ ...previous, images: undefined }));
    try {
      const failure = await validatePostImages(combined, retainedImages.length);
      if (selection !== imageSelection.current) return;
      if (failure) { setErrors(previous => ({ ...previous, images: failure })); return; }
      setPhotos(combined);
    } finally { if (selection === imageSelection.current) setCheckingImages(false); }
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submission.current || checkingMedia», «!revisionChanged», «Object.keys(validation).length».
   * Nhận «e» từ bên gọi.
   * Điểm gọi chính gồm «e.preventDefault», «retainedImages.map», «retainedVideos.map», «validatePost», «validatePostImages», «validatePostVideos».
   * Các lời gọi cập nhật gồm «setSubmitError», «setErrors», «setBusy», «setIsCreateModalOpen», «setPhotos», «setVideos».
   * Xử lý lỗi qua «error».
   * H02373 nhận thao tác từ E03202.
   */
  const handleCreatePost = async (e) => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    e.preventDefault();
    if (submission.current || checkingMedia) return;
    if (!revisionChanged) { setSubmitError('Bạn cần chỉnh sửa nội dung hoặc tệp đính kèm theo yêu cầu của nhân viên trước khi gửi lại.'); return; }
    const values = { type: postType, title: postTitle, content: postContent, contentFormat, price: postPrice, location: postLocation, authorName, authorPhone, facebookUrl, zaloUrl, retainedImageIds: retainedImages.map(image => image.id), retainedVideoIds: retainedVideos.map(video => video.id) };
    const validation = validatePost(values);
    setErrors(validation);
    setSubmitError('');
    if (Object.keys(validation).length) return;
    const controller = new AbortController();
    submission.current = controller;
    setBusy(true);
    try {
      const imageFailure = await validatePostImages(photos, retainedImages.length);
      if (controller.signal.aborted) return;
      if (imageFailure) { setErrors(previous => ({ ...previous, images: imageFailure })); return; }
      const videoFailure = await validatePostVideos(videos, retainedVideos.length);
      if (controller.signal.aborted) return;
      if (videoFailure) { setErrors(previous => ({ ...previous, videos: videoFailure })); return; }
      await communityApi.submit(postPayload(values), controller.signal, editingId, photos, videos);
      if (controller.signal.aborted) return;
      setIsCreateModalOpen(false);
      setPhotos([]);
      setVideos([]);
      state.reload();
      notify?.(editingId ? 'Đã gửi lại bài viết sau chỉnh sửa. Bạn có thể theo dõi kết quả tại Bài viết của tôi.' : 'Đã gửi bài, đang chờ kiểm duyệt. Bạn có thể theo dõi tại Bài viết của tôi.', 'success');
    } catch (error) {
      if (!controller.signal.aborted) { setSubmitError(error.message); setErrors(error.fields || {}); }
    } finally {
      if (submission.current === controller) { submission.current = null; setBusy(false); }
    }
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!incoming.length», «selection !== videoSelection.current», «failure».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «validatePostVideos».
   * Các lời gọi cập nhật gồm «setCheckingVideos», «setErrors», «setVideos».
   * H02374 nhận thao tác từ E03225.
   */
  const addVideos = async event => {
    const incoming = Array.from(event.target.files || []);
    event.target.value = '';
    if (!incoming.length) return;
    const selection = ++videoSelection.current;
    const combined = [...videos, ...incoming];
    setCheckingVideos(true);
    setErrors(previous => ({ ...previous, videos: undefined }));
    try {
      const failure = await validatePostVideos(combined, retainedVideos.length);
      if (selection !== videoSelection.current) return;
      if (failure) { setErrors(previous => ({ ...previous, videos: failure })); return; }
      setVideos(combined);
    } finally { if (selection === videoSelection.current) setCheckingVideos(false); }
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!postToDelete || deletion.current», «controller.signal.aborted», «!controller.signal.aborted».
   * Điểm gọi chính gồm «communityApi.remove», «state.remove», «notify».
   * Các lời gọi cập nhật gồm «setDeleting», «setDeleteError», «setPostToDelete».
   * Xử lý lỗi qua «error».
   * H02375 nhận thao tác từ E03199.
   */
  const handleDeletePost = async () => {
    if (!postToDelete || deletion.current) return;
    const controller = new AbortController();
    deletion.current = controller;
    setDeleting(true);
    setDeleteError('');
    try {
      await communityApi.remove(postToDelete.id, controller.signal);
      if (controller.signal.aborted) return;
      state.remove(postToDelete.id);
      setPostToDelete(null);
      notify?.('Đã xóa bài viết.', 'success');
    } catch (error) {
      if (!controller.signal.aborted) setDeleteError(error.message);
    } finally {
      if (deletion.current === controller) { deletion.current = null; setDeleting(false); }
    }
  };

  /* Hiệu ứng liên quan đến «document.querySelector», «dialog.querySelector», «forEach» khi phụ thuộc thay đổi, gồm «isCreateModalOpen». Hàm trả về phụ trách dọn dẹp. K02928 · Có nhánh dọn tài nguyên qua dialog.removeEventListener. */
  useEffect(() => {
    if (!isCreateModalOpen) return;
    const dialog = document.querySelector('.community-post-modal .modal-container');
    if (!dialog) return;
    const previous = document.activeElement;
    dialog.querySelector('#postType')?.focus();
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!details.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «forEach», «dialog.querySelectorAll», «details.contains».
     */
    const closeOtherRules = event => {
      dialog.querySelectorAll('details[open]').forEach(details => {
        if (!details.contains(event.target)) details.open = false;
      });
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'», «event.key !== 'Tab'», «!first».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «forEach», «dialog.querySelectorAll», «filter», «element.getClientRects», «focusable.at», «dialog.contains».
     */
    const keyboard = event => {
      if (event.key === 'Escape') {
        dialog.querySelectorAll('details[open]').forEach(details => { details.open = false; });
      }
      if (event.key !== 'Tab') return;
      const focusable = [...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,a[href]')]
        .filter(element => element.getClientRects().length > 0);
      const first = focusable[0], last = focusable.at(-1);
      if (!first) return;
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault(); first.focus();
      }
    };
    dialog.addEventListener('click', closeOtherRules);
    dialog.addEventListener('keydown', keyboard);
    return () => {
      dialog.removeEventListener('click', closeOtherRules);
      dialog.removeEventListener('keydown', keyboard);
      if (previous?.isConnected) previous.focus();
    };
  }, [isCreateModalOpen]);

  /* Hiệu ứng liên quan đến «Object.keys», «document.querySelector» khi phụ thuộc thay đổi, gồm «errors», «isCreateModalOpen». */
  useEffect(() => {
    if (!isCreateModalOpen || !Object.keys(errors).length) return;
    const fields = { type: '#postType', title: '#postTitle', content: '#postContent', price: '#postPrice', location: '#postLocation',
      authorName: '#authorName', authorPhone: '#authorPhone', facebookUrl: '#facebookUrl', zaloUrl: '#zaloUrl', images: '.community-post-form-images > button', videos: '.community-post-form-videos > button' };
    document.querySelector(fields[Object.keys(errors)[0]])?.focus();
  }, [errors, isCreateModalOpen]);

  return (
    <DetailPrototypeShell className="prototype-community" footer={<CommunityFooter />}>
      <CommunityPrototype state={state} mine={mine} user={user} params={params} setParams={setParams}
        /* xét !user · cập nhật qua setEditingId, setRevisionNote, setPostType. E03194 → H02370. */ onCreate={() => openForm()} /* xét !user · cập nhật qua setEditingId, setRevisionNote, setPostType. E03195 → H02370. */ onEdit={openForm} deleting={deleting}
        /* cập nhật qua setPostToDelete, setDeleteError. E03196. */ onDelete={post => { setPostToDelete(post); setDeleteError(''); }} />

      <AnimatePresence>{postToDelete && (
        <Modal
          title="Xóa bài viết?"
          /* «Xóa bài viết?» · hiển thị phụ thuộc postToDelete · cập nhật qua setPostToDelete. E03197. */ onClose={() => { if (!deleting) setPostToDelete(null); }}
          closeOnBackdrop={!deleting}
          closeOnEscape={!deleting}
        >
          <p>Bạn có chắc muốn xóa bài viết <strong style={{ overflowWrap: 'anywhere' }}>{postToDelete.title}</strong>? Bài viết sẽ bị xóa vĩnh viễn.</p>
          {deleteError && <p role="alert" style={{ color: '#b91c1c' }}>{deleteError}</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <MotionButton type="button" className="p-button" disabled={deleting} /* «Hủy» · khóa khi deleting · hiển thị phụ thuộc postToDelete · cập nhật qua setPostToDelete. E03198. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPostToDelete(null)}>Hủy</MotionButton>
            <MotionButton type="button" className="p-button" disabled={deleting} /* khóa khi deleting · hiển thị phụ thuộc postToDelete · xét !postToDelete || deletion.current · có thể gọi DELETE /api/community/posts/{} · cập nhật qua setDeleting, setDeleteError, setPostToDelete. E03199 → H02375. Đích có thể có A00067. */ onClick={handleDeletePost}
              style={{ background: '#b91c1c', color: '#fff', borderColor: '#b91c1c' }}>
              {deleting ? 'Đang xóa...' : 'Xóa bài viết'}
            </MotionButton>
          </div>
        </Modal>
      )}</AnimatePresence>

      {/* Create Post Modal */}
      <AnimatePresence>{isCreateModalOpen && (
        <Modal
          title={editingId ? 'Chỉnh sửa bài viết' : 'Đăng bài viết mới'}
          /* «editingId ? 'Chỉnh sửa bài viết' : 'Đăng bài viết mới'» · hiển thị phụ thuộc isCreateModalOpen · xét busy || checkingMedia · cập nhật qua setIsCreateModalOpen, setPhotos, setVideos. E03200 → H02371. */ onClose={requestCloseForm}
          closeOnBackdrop={false}
          closeOnEscape={false}
          maxWidth="1160px"
          className="community-post-modal"
          footer={<div className="community-post-form-actions">
            <span className="community-post-form-policy"><ShieldCheck size={16} aria-hidden="true" /> Bài viết sẽ được kiểm duyệt trước khi công khai.</span>
            <MotionButton type="button" className="p-button" disabled={busy || checkingMedia} /* «Hủy» · khóa khi busy || checkingMedia · hiển thị phụ thuộc isCreateModalOpen · xét busy || checkingMedia · cập nhật qua setIsCreateModalOpen, setPhotos, setVideos. E03201 → H02371. */ onClick={requestCloseForm}>Hủy</MotionButton>
            <MotionButton type="submit" form="community-post-form" className="p-button primary" disabled={busy || checkingMedia || !revisionChanged || postTitle.trim().length < 10 || postContent.trim().length < 10}>{busy ? 'Đang gửi...' : checkingMedia ? 'Đang kiểm tra tệp...' : editingId ? 'Gửi lại để kiểm duyệt' : 'Gửi bài kiểm duyệt'}</MotionButton>
          </div>}
        >
          <form id="community-post-form" noValidate /* hiển thị phụ thuộc isCreateModalOpen · xét submission.current || checkingMedia · cập nhật qua setSubmitError, setErrors, setBusy. E03202 → H02373. Đích có thể có A00061, A00063, A00062. */ onSubmit={handleCreatePost}>
          <fieldset disabled={busy || checkingMedia} className="community-post-form-grid">
            <p className="community-post-form-hint">Điền thông tin bài viết và cách liên hệ. Các mục có dấu <strong className="community-post-required-mark">*</strong> là bắt buộc.</p>
            {editingId && <div className="community-revision-note" style={{ gridColumn: '1 / -1' }}>
              <strong>Yêu cầu từ nhân viên</strong>
              <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{revisionNote}</p>
              <small>Hãy chỉnh sửa nội dung hoặc tệp đính kèm, sau đó chọn “Gửi lại để kiểm duyệt”.</small>
            </div>}
            {submitError && <p className="community-post-form-error" role="alert">{submitError}</p>}
            <div className="community-post-form-layout">
              <section className="community-post-form-section community-post-form-main" aria-labelledby="post-content-heading">
                <h4 id="post-content-heading">Nội dung bài viết</h4>
            <div className="community-post-form-category">
              <UIField htmlFor="postType" className="community-post-required-label" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                <span className="community-post-label-text">Chuyên mục bài viết <strong className="community-post-required-mark">*</strong></span>
              </UIField>
              <select
                id="postType"
                value={postType}
                /* hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setPostType. E03203. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={(e) => setPostType(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="ROOM_TRANSFER">Nhượng phòng trọ</option>
                <option value="ROOMMATE">Tìm người ở ghép</option>
                <option value="SECOND_HAND">Đồ cũ sinh viên</option>
              </select>
              <PostFieldError name="type" errors={errors} />
            </div>
            <div className="community-post-form-title">
              <UIField htmlFor="postTitle" className="community-post-required-label" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                <span className="community-post-label-text">Tiêu đề bài viết <strong className="community-post-required-mark">*</strong></span> <span aria-hidden="true">{postTitle.length}/100</span>
              </UIField>
              <GrowingPostTextarea
                id="postTitle"
                className="community-growing-title"
                rows={1}
                required
                minLength={10}
                maxLength={100}
                aria-invalid={Boolean(errors.title)}
                aria-describedby="post-title-help title-error"
                value={postTitle}
                /* «Nhập tiêu đề bài viết (10–100 ký tự)» · hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setPostTitle. E03204. */ onChange={(e) => setPostTitle(e.target.value.replaceAll('\n', ' '))}
                /* «Nhập tiêu đề bài viết (10–100 ký tự)» · hiển thị phụ thuộc isCreateModalOpen. E03205. */ onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.preventDefault(); }}
                placeholder="Nhập tiêu đề bài viết (10–100 ký tự)"
              />
              <PostFieldError name="title" errors={errors} />
              <small id="post-title-help" className="community-input-help-hidden">Tiêu đề cần từ 10–100 ký tự (không tính khoảng trắng ở đầu và cuối).</small>
            </div>
            <div className="community-post-form-content">
              <UIField id="post-content-label" htmlFor="postContent" className="community-post-required-label" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                <span className="community-post-label-text">Nội dung chi tiết <strong className="community-post-required-mark">*</strong></span> <span aria-hidden="true">{postContent.length}/2.500</span>
              </UIField>
              <CommunityPostEditor
                id="postContent"
                format={contentFormat}
                invalid={Boolean(errors.content || errors.contentFormat)}
                disabled={busy || checkingMedia}
                value={postContent}
                /* «Mô tả phòng, vị trí, giờ giấc hoặc đồ dùng sang nhượng… (10–2.500 ký tự)» · khóa khi busy || checkingMedia · hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setPostContent, setContentFormat. E03206. */ onChange={(text, format) => {
                  setPostContent(text);
                  setContentFormat(format);
                }}
                placeholder="Mô tả phòng, vị trí, giờ giấc hoặc đồ dùng sang nhượng… (10–2.500 ký tự)"
              />
              <PostFieldError name="content" errors={errors} />
              <PostFieldError name="contentFormat" errors={errors} />
              <small id="post-content-help" className="community-input-help-hidden">Mô tả cần từ 10–2.500 ký tự (không tính khoảng trắng ở đầu và cuối).</small>
            </div>
              </section>
              <div className="community-post-form-sidebar">
                <section className="community-post-form-section community-post-form-details" aria-labelledby="post-contact-heading">
                  <h4 id="post-contact-heading">Giá & thông tin liên hệ</h4>
            <div className="community-post-form-row">
              <div>
                <UIField htmlFor="postPrice" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  {postType === 'SECOND_HAND' ? 'Giá bán (đ)' : postType === 'ROOMMATE' ? 'Chi phí (đ/người/tháng)' : 'Giá thuê (đ/tháng)'}
                </UIField>
                <input
                  id="postPrice"
                  type="text"
                  inputMode="numeric"
                  maxLength={20}
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby="price-help price-error"
                  value={postPrice}
                  /* «Để trống nếu tự thỏa thuận giá» · hiển thị phụ thuộc isCreateModalOpen · xét priceIme.current || native.isComposing || /Composition|Replacement/.test(native.inputType || '') · cập nhật qua setPostPrice. E03207 → H02367. */ onChange={changePrice}
                  /* «Để trống nếu tự thỏa thuận giá» · hiển thị phụ thuộc isCreateModalOpen · xét event.nativeEvent.isComposing || event.keyCode === 229 || event.nativeEvent.keyCode === 229. E03208 → H02368. */ onKeyDown={skipPriceSeparator}
                  /* «Để trống nếu tự thỏa thuận giá» · hiển thị phụ thuộc isCreateModalOpen · xét !Number.isNaN(parsePostPrice(input.value)) · cập nhật qua setPriceImeActive, setPostPrice. E03209 → H02362. */ onFocus={focusPrice}
                  /* «Để trống nếu tự thỏa thuận giá» · hiển thị phụ thuộc isCreateModalOpen. E03210 → H02364. */ onBlur={blurPrice}
                  /* «Để trống nếu tự thỏa thuận giá» · hiển thị phụ thuộc isCreateModalOpen. E03211 → H02365. */ onCompositionStart={startPriceComposition}
                  /* «Để trống nếu tự thỏa thuận giá» · hiển thị phụ thuộc isCreateModalOpen · xét document.activeElement !== event.currentTarget. E03212 → H02366. */ onCompositionEnd={endPriceComposition}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Để trống nếu tự thỏa thuận giá"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                {priceImeActive && postPrice.trim() && !Number.isNaN(parsePostPrice(postPrice)) && <output htmlFor="postPrice" aria-live="polite" style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#0f766e', marginTop: 4 }}>Số tiền: {new Intl.NumberFormat('vi-VN').format(parsePostPrice(postPrice))} đ</output>}
                <small id="price-help" className="community-input-help-hidden">Để trống nếu thỏa thuận.{postType === 'SECOND_HAND' ? ' Có thể để 0 đồng.' : ''}</small>
                <PostFieldError name="price" errors={errors} />
              </div>
              <div>
                <UIField htmlFor="postZone" className="community-post-required-label" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  <span className="community-post-label-text">Khu vực <strong className="community-post-required-mark">*</strong></span>
                </UIField>
                <select id="postZone" required value={postZone} /* hiển thị phụ thuộc isCreateModalOpen · xét zone === 'khac' · cập nhật qua setPostZone, setPostLocation, setErrors. E03213 → H02369. */ onChange={changeZone}
                  aria-invalid={Boolean(errors.location)} aria-describedby={errors.location ? 'location-error' : undefined}
                  className="community-post-location-control">
                  <option value="" disabled>Chọn khu vực</option>
                  {communityZones.filter(([key]) => key !== 'all').map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
                {postZone === 'khac' && <>
                <UIField htmlFor="postLocation" className="community-post-custom-location-label community-post-required-label"><span className="community-post-label-text">Nhập khu vực / địa chỉ <strong className="community-post-required-mark">*</strong></span></UIField>
                <input
                  id="postLocation"
                  type="text"
                  required
                  maxLength={255}
                  aria-invalid={Boolean(errors.location)}
                  aria-describedby="location-error"
                  value={postLocation}
                  /* «VD: Thôn 3, xã Hạ Bằng» · hiển thị phụ thuộc postZone === 'khac' · cập nhật qua setPostLocation, setCustomLocation. E03214. */ onChange={(e) => { setPostLocation(e.target.value); setCustomLocation(e.target.value); }}
                  placeholder="VD: Thôn 3, xã Hạ Bằng"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                </>}
                <PostFieldError name="location" errors={errors} />
              </div>
            </div>
            <div className="community-post-form-row">
              <div>
                <UIField htmlFor="authorName" className="community-post-required-label" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  <span className="community-post-label-text">Tên liên hệ <strong className="community-post-required-mark">*</strong></span>
                </UIField>
                <input
                  id="authorName"
                  type="text"
                  required
                  maxLength={50}
                  aria-invalid={Boolean(errors.authorName)}
                  aria-describedby="authorName-help authorName-error"
                  value={authorName}
                  /* «Tên liên hệ (2–50 ký tự)» · hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setAuthorName. E03215. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Tên liên hệ (2–50 ký tự)"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <PostFieldError name="authorName" errors={errors} />
                <small id="authorName-help" className="community-input-help-hidden">Tên liên hệ cần từ 2–50 ký tự.</small>
              </div>
              <div>
                <UIField htmlFor="authorPhone" className="community-post-required-label" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  <span className="community-post-label-text">Số điện thoại <strong className="community-post-required-mark">*</strong></span>
                </UIField>
                <input
                  id="authorPhone"
                  type="tel"
                  required
                  maxLength={30}
                  aria-invalid={Boolean(errors.authorPhone)}
                  aria-describedby="authorPhone-error"
                  value={authorPhone}
                  /* «VD: …» · hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setAuthorPhone. E03216. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={(e) => setAuthorPhone(e.target.value)}
                  placeholder="VD: 0912345678"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <PostFieldError name="authorPhone" errors={errors} />
              </div>
            </div>
            <div className="community-post-form-row">
              <div>
                <UIField htmlFor="facebookUrl">Facebook</UIField>
                <input id="facebookUrl" type="url" maxLength={500} value={facebookUrl}
                  className="community-post-location-control" aria-invalid={Boolean(errors.facebookUrl)}
                  aria-describedby="facebookUrl-help facebookUrl-error" /* hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setFacebookUrl. E03217. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setFacebookUrl(event.target.value)}
                  placeholder="https://facebook.com/user" />
                <small id="facebookUrl-help" className="community-input-help-hidden">Link HTTPS facebook.com hoặc fb.com; tối đa 500 ký tự.</small>
                <PostFieldError name="facebookUrl" errors={errors} />
              </div>
              <div>
                <UIField htmlFor="zaloUrl">Số Zalo</UIField>
                <input id="zaloUrl" type="tel" autoComplete="off" maxLength={24} value={zaloNumber}
                  className="community-post-location-control" aria-invalid={Boolean(errors.zaloUrl)}
                  aria-describedby="zaloUrl-help zaloUrl-error" /* hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setZaloUrl. E03218. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setZaloUrl(event.target.value)}
                  placeholder={hasLegacyZaloLink ? 'Nhập số để thay liên kết đã lưu' : 'VD: 0912345678'} />
                <small id="zaloUrl-help" className="community-input-help-hidden">Nhập số điện thoại đăng ký Zalo để tạo liên kết công khai trên bài viết.</small>
                {hasLegacyZaloLink && <UIButton type="button" className="community-remove-saved-zalo" /* «Xóa liên kết Zalo đã lưu» · hiển thị phụ thuộc hasLegacyZaloLink · cập nhật qua setZaloUrl. E03219. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setZaloUrl('')}>Xóa liên kết Zalo đã lưu</UIButton>}
                <PostFieldError name="zaloUrl" errors={errors} />
              </div>
            </div>
                </section>
                <section className="community-post-form-section community-post-form-attachments" aria-labelledby="post-media-heading">
                  <h4 id="post-media-heading">Ảnh & video</h4>
                  <div className="community-post-form-media-grid">
            <div className="community-post-form-images">
              <UIField htmlFor="postImages" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Hình ảnh <span>{retainedImages.length + photos.length}/6</span></UIField>
              <input ref={imagePicker} id="postImages" type="file" multiple accept={POST_IMAGE_ACCEPT} /* hiển thị phụ thuộc isCreateModalOpen · xét !incoming.length · cập nhật qua setCheckingImages, setErrors, setPhotos. E03220 → H02372. */ onChange={addPhotos} style={{ display: 'none' }} />
              <MotionButton type="button" className="p-button" /* «Chọn ảnh» · hiển thị phụ thuộc isCreateModalOpen. E03221. */ onClick={() => imagePicker.current?.click()}
                aria-invalid={Boolean(errors.images)} aria-describedby="post-images-help images-error"><ImagePlus size={19} aria-hidden="true" /> Chọn ảnh</MotionButton>
              <small id="post-images-help">JPG/PNG · Tối đa 6 ảnh · 5 MB/ảnh</small>
              <details className="community-post-file-rules" /* hiển thị phụ thuộc isCreateModalOpen. E03222. */ onToggle={event => { if (event.currentTarget.open) event.currentTarget.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }}><summary>Định dạng & giới hạn</summary><div>Chấp nhận JPG/JPEG và PNG, tối đa 20 megapixel và 10.000 px mỗi chiều.<br />Từ chối WEBP, GIF, HEIC/HEIF, SVG, BMP, PDF, tệp rỗng/hỏng hoặc đổi đuôi giả.</div></details>
              {checkingImages && <p role="status">Đang kiểm tra ảnh...</p>}
              <PostFieldError name="images" errors={errors} />
              <div className="community-image-previews">
                {retainedImages.map(image => <figure key={image.id}>
                  <div><CommunityPostImage postId={editingId} image={image} images={retainedImages} /></div>
                  <figcaption title={image.fileName}>{image.fileName}</figcaption>
                  <MotionButton type="button" className="p-button" aria-label={`Bỏ ảnh ${image.fileName}`} /* hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setRetainedImages, setErrors. E03223. */ onClick={() => { setRetainedImages(items => items.filter(item => item.id !== image.id)); setErrors(previous => ({ ...previous, images: undefined })); }}>Bỏ ảnh</MotionButton>
                </figure>)}
                {photos.map((file, index) => <figure key={`${file.name}-${file.size}-${file.lastModified}`}>
                  <div><LocalPostImage file={file} /></div>
                  <figcaption title={file.name}>{file.name}</figcaption>
                  <MotionButton type="button" className="p-button" aria-label={`Bỏ ảnh ${file.name}`} /* hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setPhotos, setErrors. E03224. */ onClick={() => { setPhotos(items => items.filter((_, position) => position !== index)); setErrors(previous => ({ ...previous, images: undefined })); }}>Bỏ ảnh</MotionButton>
                </figure>)}
              </div>
            </div>
            <div className="community-post-form-videos">
              <UIField htmlFor="postVideos" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Video <span>{retainedVideos.length + videos.length}/1</span></UIField>
              <input ref={videoPicker} id="postVideos" type="file" accept={POST_VIDEO_ACCEPT} /* hiển thị phụ thuộc isCreateModalOpen · xét !incoming.length · cập nhật qua setCheckingVideos, setErrors, setVideos. E03225 → H02374. */ onChange={addVideos} style={{ display: 'none' }} />
              <MotionButton type="button" className="p-button" /* «Chọn video» · hiển thị phụ thuộc isCreateModalOpen. E03226. */ onClick={() => videoPicker.current?.click()} aria-invalid={Boolean(errors.videos)} aria-describedby="post-videos-help videos-error"><Video size={19} aria-hidden="true" /> Chọn video</MotionButton>
              <small id="post-videos-help">MP4 · Tối đa 1 video · 50 MB · 3 phút</small>
              <details className="community-post-file-rules" /* hiển thị phụ thuộc isCreateModalOpen. E03227. */ onToggle={event => { if (event.currentTarget.open) event.currentTarget.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }}><summary>Định dạng & giới hạn</summary><div>MP4 với video H.264/AVC, âm thanh AAC (nếu có), dài hơn 0 giây, tối đa Full HD 1920×1080 hoặc 1080×1920.<br />Từ chối MOV, AVI, MKV, WEBM, HEVC/H.265, tệp rỗng/hỏng hoặc đổi đuôi giả.</div></details>
              {checkingVideos && <p role="status">Đang kiểm tra video...</p>}
              <PostFieldError name="videos" errors={errors} />
              {retainedVideos.map(video => <figure className="community-video-preview" key={video.id}>
                <CommunityPostVideo postId={editingId} video={video} />
                <figcaption>{video.fileName}</figcaption>
                <MotionButton type="button" className="p-button" aria-label={`Bỏ video ${video.fileName}`} /* hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setRetainedVideos, setErrors. E03228. */ onClick={() => { setRetainedVideos([]); setErrors(previous => ({ ...previous, videos: undefined })); }}>Bỏ video</MotionButton>
              </figure>)}
              {videos.map(file => <figure className="community-video-preview" key={`${file.name}-${file.lastModified}`}>
                <LocalPostVideo file={file} />
                <figcaption>{file.name}</figcaption>
                <MotionButton type="button" className="p-button" aria-label={`Bỏ video ${file.name}`} /* hiển thị phụ thuộc isCreateModalOpen · cập nhật qua setVideos, setErrors. E03229. */ onClick={() => { setVideos([]); setErrors(previous => ({ ...previous, videos: undefined })); }}>Bỏ video</MotionButton>
              </figure>)}
            </div>
                  </div>
                </section>
              </div>
            </div>
          </fieldset>
          </form>
        </Modal>
      )}</AnimatePresence>
    </DetailPrototypeShell>
  );
}
