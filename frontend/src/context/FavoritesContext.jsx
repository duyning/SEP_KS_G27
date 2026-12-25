/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp trạng thái và thao tác dùng chung cho yêu thích.
 * Phụ thuộc nội bộ gồm «AuthContext.jsx», «favorites.js».
 * Được tham chiếu từ «PublicNavbar.jsx», «main.jsx», «AccommodationDetailPage.jsx», «FavoritesPage.jsx», «HomeLandingPage.jsx», «RoomComparisonPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FavoritesProvider», «FavoritesSession», «publish», «load», «mutate», «restore», «remove».
 * FavoritesContext.jsx · F00441 · docs/modules/M05.md.
 */
import {createContext, useCallback, useContext, useEffect, useRef, useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {useAuth} from './AuthContext.jsx';
import {favoritesApi} from '../services/favorites.js';

const FavoritesContext = createContext(null);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user».
 * Nhận «{children}» từ bên gọi.
 * Điểm gọi chính gồm «useAuth».
 * Trả về cây giao diện cho React render.
 */
export function FavoritesProvider({children}) {
  const {user} = useAuth();
  // Account changes discard all prior account state and abort its outstanding requests.
  return <FavoritesSession key={user ? `${user.userId}:${user.role}` : 'guest'} user={user}>{children}</FavoritesSession>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!eligible», «ids.length», «signal?.aborted || !mounted.current || before !== version.current».
 * Nhận «{user, children}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useCallback [eligible]», «useEffect [load,revision]».
 * Điểm gọi chính gồm «useNavigate», «useLocation», «includes», «useRef», «useState», «ids.slice».
 * Trả về cây giao diện cho React render.
 */
function FavoritesSession({user, children}) {
  const navigate = useNavigate(), location = useLocation();
  const eligible = !!user && ['USER','ROOM_HOST'].includes(user.role);
  /* Giữ «store» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const store = useRef({items:new Map(), known:new Set(), pending:new Set(), total:null});
  /* Giữ «requests» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const requests = useRef(new Set()), version = useRef(0), mounted = useRef(true);
  /* Trạng thái «snapshot» được cập nhật qua «setSnapshot». K02107 · Nơi đặt lại gồm publish. */
  const [snapshot, setSnapshot] = useState({...store.current});
  /* Trạng thái «revision» được cập nhật qua «setRevision». K02108 · Nơi đặt lại gồm mutate, restore. */
  const [revision, setRevision] = useState(0), [actionError, setActionError] = useState('');
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «mounted.current».
   * Các lời gọi cập nhật gồm «setSnapshot».
   * Điểm gọi trong mã gồm «FavoritesSession», «load», «mutate».
   * H01896 được tham chiếu từ FavoritesSession, mutate.
   */
  const publish = () => { if (mounted.current) setSnapshot({...store.current}); };
  /* Hiệu ứng liên quan đến «requests.current.forEach», «c.abort» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K02110 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => { mounted.current = true; return () => {mounted.current = false;requests.current.forEach(c => c.abort());}; }, []);
  /* Giữ tham chiếu hàm «load» khi phụ thuộc thay đổi, gồm «eligible». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!eligible», «ids.length», «signal?.aborted || !mounted.current || before !== version.current».
   * Nhận «ids», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «ids.slice», «Promise.all», «batches.map», «favoritesApi.state», «ids.forEach», «store.current.items.delete».
   * Điểm gọi trong mã gồm «FavoritesSession».
   * K02111 · Đường gọi có thể tới A00090.
   */
  const load = useCallback(async (ids, signal) => {
    if (!eligible) return;
    const before = version.current;
    const batches = ids.length ? Array.from({length:Math.ceil(ids.length/50)}, (_, i) => ids.slice(i*50,i*50+50)) : [[]];
    const results = await Promise.all(batches.map(batch => favoritesApi.state(batch, signal)));
    if (signal?.aborted || !mounted.current || before !== version.current) return;
    ids.forEach(id => {store.current.items.delete(id);store.current.known.add(id);});
    results.forEach(result => result.items.forEach(item => store.current.items.set(item.roomTypeId, item.favoriteId)));
    store.current.total = results[0].total;
    publish();
  }, [eligible]);
  /* Hiệu ứng liên quan đến «catch», «load», «c.abort» khi phụ thuộc thay đổi, gồm «load», «revision». Hàm trả về phụ trách dọn dẹp. K02112 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => { const c = new AbortController();load([],c.signal).catch(()=>{});return()=>c.abort(); }, [load,revision]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «!eligible», «store.current.pending.has(roomTypeId)».
   * Nhận «roomTypeId», «favoriteId» từ bên gọi.
   * Điểm gọi chính gồm «navigate», «store.current.pending.has», «store.current.pending.add», «publish», «requests.current.add», «store.current.known.has».
   * Các lời gọi cập nhật gồm «setActionError», «setRevision».
   * Xử lý lỗi qua «error».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «remove».
   * H01898 được tham chiếu từ remove.
   */
  const mutate = async (roomTypeId, favoriteId) => {
    if (!user) { navigate('/login', {state:{from:`${location.pathname}${location.search}${location.hash}`}}); return false; }
    if (!eligible) {setActionError('Chỉ người thuê và chủ trọ được sử dụng danh sách yêu thích.');return false;}
    if (store.current.pending.has(roomTypeId)) return false;
    store.current.pending.add(roomTypeId);setActionError('');publish();
    const c = new AbortController();requests.current.add(c);
    // Invalidate earlier status reads before this mutation starts and again when it settles.
    version.current++;
    try {
      if (!favoriteId && !store.current.known.has(roomTypeId)) {
        const result = await favoritesApi.state([roomTypeId], c.signal);
        favoriteId = result.items[0]?.favoriteId;
      } else if (!favoriteId) favoriteId = store.current.items.get(roomTypeId);
      if (favoriteId) {
        await favoritesApi.remove(favoriteId, c.signal);
        if (!mounted.current) return false;
        store.current.items.delete(roomTypeId);
        if (store.current.total != null) store.current.total = Math.max(0,store.current.total-1);
      } else {
        const item = await favoritesApi.save(roomTypeId, c.signal);
        if (!mounted.current) return false;
        if (!store.current.items.has(roomTypeId) && store.current.total != null) store.current.total++;
        store.current.items.set(roomTypeId,item.favoriteId);
      }
      store.current.known.add(roomTypeId);
      return true;
    } catch (error) {
      if (!c.signal.aborted && mounted.current) setActionError(error.message);
      return false;
    } finally {
      requests.current.delete(c);version.current++;
      store.current.pending.delete(roomTypeId);
      if (mounted.current) {publish();setRevision(value=>value+1);}
    }
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user || !eligible», «store.current.pending.has(roomTypeId)», «!mounted.current».
   * Nhận «roomTypeId» từ bên gọi.
   * Điểm gọi chính gồm «store.current.pending.has», «store.current.pending.add», «publish», «requests.current.add», «favoritesApi.save», «store.current.items.has».
   * Các lời gọi cập nhật gồm «setActionError», «setRevision».
   * Xử lý lỗi qua «error».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  const restore = async roomTypeId => {
    if (!user || !eligible) return null;
    if (store.current.pending.has(roomTypeId)) return null;
    store.current.pending.add(roomTypeId);
    setActionError('');
    publish();
    const c = new AbortController();
    requests.current.add(c);
    version.current++;
    try {
      const item = await favoritesApi.save(roomTypeId, c.signal);
      if (!mounted.current) return null;
      if (!store.current.items.has(roomTypeId) && store.current.total != null) store.current.total++;
      store.current.items.set(roomTypeId, item.favoriteId);
      store.current.known.add(roomTypeId);
      return item;
    } catch (error) {
      if (!c.signal.aborted && mounted.current) setActionError(error.message);
      return null;
    } finally {
      requests.current.delete(c);
      version.current++;
      store.current.pending.delete(roomTypeId);
      if (mounted.current) {
        publish();
        setRevision(value => value + 1);
      }
    }
  };
  return <FavoritesContext.Provider value={{...snapshot, eligible, user, load, revision, actionError, toggle:mutate, restore,
    /*
     * Điểm gọi chính gồm «mutate».
     * Nhận «favoriteId», «roomTypeId» từ bên gọi.
     */
    remove:(favoriteId,roomTypeId)=>mutate(roomTypeId,favoriteId), /* Xử lý «clearError» trong phạm vi yêu thích. Các lời gọi cập nhật gồm «setActionError». */ clearError:()=>setActionError('')}}>{children}</FavoritesContext.Provider>;
}
/*
 * Điểm gọi chính gồm «useContext».
 * Điểm gọi trong mã gồm «useFavoriteActions».
 * H01902 được tham chiếu từ PublicNavbar, useFavoriteActions.
 */
export const useFavorites = () => useContext(FavoritesContext);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «key», «!c.signal.aborted».
 * Nhận «ids = []» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [favorites.load,favorites.revision,key,reload]».
 * Điểm gọi chính gồm «useFavorites», «join», «sort», «ids.filter», «useState», «catch».
 * Các lời gọi cập nhật gồm «setError».
 * H01903 được tham chiếu từ DetailContent, FavoritesPage.
 */
export function useFavoriteActions(ids = []) {
  const favorites = useFavorites();
  const key = [...new Set(ids.filter(id=>Number.isSafeInteger(id)&&id>0))].sort((a,b)=>a-b).join(',');
  /* Trạng thái «error» được cập nhật qua «setError» trong «useFavoriteActions». K02115 · Nơi đặt lại gồm useFavoriteActions. */
  const [error,setError] = useState(''), [reload,setReload] = useState(0);
  /* Hiệu ứng liên quan đến «setError», «catch», «favorites.load» khi phụ thuộc thay đổi, gồm «favorites.load», «favorites.revision», «key», «reload». Hàm trả về phụ trách dọn dẹp. K02117 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => {
    const c = new AbortController();setError('');
    favorites.load(key ? key.split(',').map(Number) : [],c.signal).catch(e=>{if(!c.signal.aborted)setError(e.message);});
    return()=>c.abort();
  }, [favorites.load,favorites.revision,key,reload]);
  return {...favorites, error:error||favorites.actionError,
    /*
     * Điểm gọi chính gồm «favorites.items.has».
     * Nhận «id» · định danh từ bên gọi.
     */
    isSaved:id=>favorites.items.has(id),
    /*
     * Điểm gọi chính gồm «favorites.pending.has», «favorites.known.has».
     * Nhận «id» · định danh từ bên gọi.
     */
    busy:id=>favorites.pending.has(id)||(favorites.eligible&&!favorites.known.has(id)&&!error),
    /*
     * Điểm gọi chính gồm «favorites.clearError».
     * Các lời gọi cập nhật gồm «setReload».
     */
    retry:()=>{favorites.clearError();setReload(value=>value+1);}};
}
