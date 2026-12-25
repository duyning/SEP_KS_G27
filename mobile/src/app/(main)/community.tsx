/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Màn hình hoặc route cho cộng đồng.
 * Phụ thuộc nội bộ gồm «tokens.ts», «community-post-card.tsx», «community-sheets.tsx», «animated-pressable.tsx», «home-search-bar.tsx», «motion.ts», «auth-context.tsx».
 * Điểm đọc đầu tiên gồm «CommunityFeedSkeleton», «CommunityFeedScreen», «filterKey», «loadFeed», «handleRefresh», «handleLoadMore», «handleOpenCreate».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * community.tsx · F00950 · docs/modules/M08.md. Mở qua /community. Kiểm tra layout và phiên theo màn hình.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { HomeSearchBar } from '@/components/home/home-search-bar';
import { CommunityPostCard } from '@/components/community/community-post-card';
import {
  CommunityContactSheet,
  CommunityDeleteConfirmSheet,
  CommunityFilterSheet,
  CommunityGuidelinesSheet,
  CommunityPostMenuSheet,
  ReportCommunityPostSheet,
  type CommunityFilterState,
} from '@/components/community/community-sheets';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { tokenStore } from '@/services/auth';
import {
  authorInitials,
  COMMUNITY_CATEGORIES,
  COMMUNITY_SORTS,
  COMMUNITY_ZONES,
  formatCommunityPrice,
  type CommunityCategoryFilter,
  type CommunityLocalPhoto,
  type CommunityPost,
  type CommunityReportReason,
} from '@/services/community';
import {
  deleteCommunityPost,
  fetchCommunityFeed,
  fetchMyCommunityPostCount,
  submitCommunityReport,
} from '@/services/community-api';

/*
 * Điểm gọi chính gồm «map».
 * Trả về cây giao diện cho React render.
 */
function CommunityFeedSkeleton() {
  return (
    <View style={s.skeletonWrap} accessibilityLabel="Đang tải bảng tin cộng đồng">
      {[0, 1, 2].map(idx => (
        <View key={idx} style={s.skeletonCard}>
          <View style={s.skeletonHeader}>
            <View style={s.skeletonAvatar} />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={[s.skeletonLine, { width: '44%', height: 13 }]} />
              <View style={[s.skeletonLine, { width: '62%', height: 11 }]} />
            </View>
          </View>
          <View style={[s.skeletonLine, { width: '82%', height: 16 }]} />
          <View style={[s.skeletonLine, { width: '96%', height: 12 }]} />
          <View style={[s.skeletonLine, { width: '70%', height: 12 }]} />
          <View style={s.skeletonMedia} />
        </View>
      ))}
    </View>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «controller.signal.aborted», «token».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [queryInput]», «useFocusEffect», «useCallback [user]».
 * Điểm gọi chính gồm «useAuth», «useState», «useRef», «queryInput.trim», «then», «tokenStore.get».
 * Các lời gọi cập nhật gồm «setTimeout», «setKeyword», «setMyCount», «setAuthToken», «setLoadingMore», «setMoreError».
 * Xử lý lỗi qua «err», «catch».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityFeedScreen() {
  const { user } = useAuth();
  /* Trạng thái «queryInput» được cập nhật qua «setQueryInput». */
  const [queryInput, setQueryInput] = useState('');
  /* Trạng thái «keyword» · từ khóa được cập nhật qua «setKeyword» trong «CommunityFeedScreen». */
  const [keyword, setKeyword] = useState('');
  /* Trạng thái «filters» được cập nhật qua «setFilters». */
  const [filters, setFilters] = useState<CommunityFilterState>({
    category: 'ALL',
    location: 'all',
    sort: 'newest',
  });

  /* Trạng thái «items» được cập nhật qua «setItems» trong «CommunityFeedScreen». K03306 · Nơi đặt lại gồm handleConfirmDelete. */
  const [items, setItems] = useState<CommunityPost[]>([]);
  /* Trạng thái «counts» được cập nhật qua «setCounts» trong «CommunityFeedScreen». */
  const [counts, setCounts] = useState<Record<string, number>>({});
  /* Trạng thái «nextCursor» được cập nhật qua «setNextCursor» trong «CommunityFeedScreen». */
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  /* Trạng thái «hasMore» được cập nhật qua «setHasMore» trong «CommunityFeedScreen». */
  const [hasMore, setHasMore] = useState(false);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «CommunityFeedScreen». K03310 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing» trong «CommunityFeedScreen». K03311 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. Nơi đặt lại gồm handleRefresh. */
  const [refreshing, setRefreshing] = useState(false);
  /* Trạng thái «loadingMore» được cập nhật qua «setLoadingMore» trong «CommunityFeedScreen». */
  const [loadingMore, setLoadingMore] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError» trong «CommunityFeedScreen». */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «moreError» được cập nhật qua «setMoreError» trong «CommunityFeedScreen». */
  const [moreError, setMoreError] = useState<string | null>(null);
  /* Trạng thái «myCount» được cập nhật qua «setMyCount» trong «CommunityFeedScreen». K03315 · Nơi đặt lại gồm handleConfirmDelete. */
  const [myCount, setMyCount] = useState(0);
  /* Trạng thái «authToken» được cập nhật qua «setAuthToken» trong «CommunityFeedScreen». */
  const [authToken, setAuthToken] = useState<string | null>(null);
  /* Trạng thái «revision» được cập nhật qua «setRevision». K03317 · Nơi đặt lại gồm handleRefresh. */
  const [revision, setRevision] = useState(0);

  // Active sheets
  /* Trạng thái «filterOpen» được cập nhật qua «setFilterOpen». */
  const [filterOpen, setFilterOpen] = useState(false);
  /* Trạng thái «guidelinesOpen» được cập nhật qua «setGuidelinesOpen». */
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  /* Trạng thái «menuPost» được cập nhật qua «setMenuPost». */
  const [menuPost, setMenuPost] = useState<CommunityPost | null>(null);
  /* Trạng thái «contactPost» được cập nhật qua «setContactPost». */
  const [contactPost, setContactPost] = useState<CommunityPost | null>(null);
  /* Trạng thái «deleteTarget» được cập nhật qua «setDeleteTarget». K03322 · Nơi đặt lại gồm handleConfirmDelete. */
  const [deleteTarget, setDeleteTarget] = useState<CommunityPost | null>(null);
  /* Trạng thái «deleteBusy» được cập nhật qua «setDeleteBusy». K03323 · Nơi đặt lại gồm handleConfirmDelete. */
  const [deleteBusy, setDeleteBusy] = useState(false);
  /* Trạng thái «deleteError» được cập nhật qua «setDeleteError». K03324 · Nơi đặt lại gồm handleConfirmDelete. */
  const [deleteError, setDeleteError] = useState<string | null>(null);
  /* Trạng thái «reportTarget» được cập nhật qua «setReportTarget». K03325 · Nơi đặt lại gồm handleSubmitReport. */
  const [reportTarget, setReportTarget] = useState<CommunityPost | null>(null);
  /* Trạng thái «reportBusy» được cập nhật qua «setReportBusy». K03326 · Nơi đặt lại gồm handleSubmitReport. */
  const [reportBusy, setReportBusy] = useState(false);
  /* Trạng thái «reportError» được cập nhật qua «setReportError». K03327 · Nơi đặt lại gồm handleSubmitReport. */
  const [reportError, setReportError] = useState<string | null>(null);

  /* Giữ «generation» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const generation = useRef(0);
  /* Giữ «requestRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const requestRef = useRef<AbortController | null>(null);
  /* Giữ «busyRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const busyRef = useRef(false);

  // Debounce search query
  /* Hiệu ứng liên quan đến «setTimeout», «setKeyword», «queryInput.trim» khi phụ thuộc thay đổi, gồm «queryInput». Hàm trả về phụ trách dọn dẹp. K03331 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    const timer = setTimeout(() => setKeyword(queryInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [queryInput]);

  // Sync user's post count & token when focused
  useFocusEffect(
    useCallback(() => {
      if (!user) {
        setMyCount(0);
        setAuthToken(null);
        return;
      }
      const controller = new AbortController();
      void tokenStore.get().then(token => {
        if (controller.signal.aborted) return;
        setAuthToken(token);
        if (token) {
          void fetchMyCommunityPostCount(token, controller.signal)
            .then(n => {
              if (!controller.signal.aborted) setMyCount(n);
            })
            .catch(() => {});
        }
      });
      return () => controller.abort();
    }, [user])
  );

  /* Tính lại «filterKey» khi phụ thuộc thay đổi, gồm «filters», «keyword». */
  /* Xử lý «filterKey» trong phạm vi cộng đồng. */
  const filterKey = useMemo(
    () => JSON.stringify({ ...filters, q: keyword }),
    [filters, keyword]
  );

  /* Giữ tham chiếu hàm «loadFeed» khi phụ thuộc thay đổi, gồm «filterKey». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «append», «controller.signal.aborted || ver !== generation.current», «err instanceof Error».
   * Nhận «cursor: string | null», «append: boolean», «controller: AbortController», «ver: number» từ bên gọi.
   * Điểm gọi chính gồm «fetchCommunityFeed», «values», «merged.map».
   * Các lời gọi cập nhật gồm «setLoadingMore», «setMoreError», «setLoading», «setError», «setItems», «setCounts».
   * Xử lý lỗi qua «err».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «CommunityFeedScreen», «handleLoadMore».
   */
  const loadFeed = useCallback(
    async (
      cursor: string | null,
      append: boolean,
      controller: AbortController,
      ver: number
    ) => {
      busyRef.current = true;
      if (append) {
        setLoadingMore(true);
        setMoreError(null);
      } else {
        setLoading(true);
        setError(null);
        setMoreError(null);
      }
      try {
        const parsed = JSON.parse(filterKey) as CommunityFilterState & { q: string };
        const page = await fetchCommunityFeed({
          mine: false,
          category: parsed.category,
          q: parsed.q,
          location: parsed.location,
          sort: parsed.sort,
          cursor,
          signal: controller.signal,
        });
        if (controller.signal.aborted || ver !== generation.current) return;
        setItems(prev => {
          const merged = append ? [...prev, ...page.items] : page.items;
          return [...new Map(merged.map(p => [p.id, p])).values()];
        });
        setCounts(page.counts);
        setNextCursor(page.nextCursor);
        setHasMore(page.hasMore);
        setError(null);
        setMoreError(null);
      } catch (err) {
        if (controller.signal.aborted || ver !== generation.current) return;
        const msg =
          err instanceof Error ? err.message : 'Không thể tải bảng tin cộng đồng.';
        if (append) setMoreError(msg);
        else setError(msg);
      } finally {
        if (ver === generation.current && !controller.signal.aborted) {
          busyRef.current = false;
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
        }
      }
    },
    [filterKey]
  );

  /* Hiệu ứng liên quan đến «loadFeed», «controller.abort» khi phụ thuộc thay đổi, gồm «loadFeed», «revision». Hàm trả về phụ trách dọn dẹp. K03336 · Có nhánh dọn tài nguyên qua requestRef.current?.abort, controller.abort. */
  useEffect(() => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    const ver = ++generation.current;
    void loadFeed(null, false, controller, ver);
    return () => controller.abort();
  }, [loadFeed, revision]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busyRef.current».
   * Các lời gọi cập nhật gồm «setRefreshing», «setRevision».
   * H03854 nhận thao tác từ E03683.
   */
  const handleRefresh = () => {
    if (busyRef.current) return;
    setRefreshing(true);
    setRevision(v => v + 1);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busyRef.current || !hasMore || !nextCursor || moreError».
   * Điểm gọi chính gồm «loadFeed».
   * H03855 nhận thao tác từ E03684, E03689.
   */
  const handleLoadMore = () => {
    if (busyRef.current || !hasMore || !nextCursor || moreError) return;
    const controller = new AbortController();
    requestRef.current = controller;
    void loadFeed(nextCursor, true, controller, generation.current);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user».
   * Điểm gọi chính gồm «Keyboard.dismiss», «triggerHaptic», «Alert.alert», «router.push».
   * H03856 nhận thao tác từ E03673, E03678, E03688.
   */
  const handleOpenCreate = () => {
    Keyboard.dismiss();
    void triggerHaptic('light');
    if (!user) {
      Alert.alert(
        'Đăng nhập để đăng bài',
        'Vui lòng đăng nhập tài khoản NestHub để đăng bài lên cộng đồng Hòa Lạc.',
        [
          { text: 'Để sau', style: 'cancel' },
          { text: 'Đăng nhập', /* Điểm gọi chính gồm «router.push». */ onPress: () => router.push('/login') },
        ]
      );
      return;
    }
    router.push('/community/create');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user».
   * Điểm gọi chính gồm «Keyboard.dismiss», «router.push».
   * H03858 nhận thao tác từ E03677.
   */
  const handleOpenMyPosts = () => {
    Keyboard.dismiss();
    if (!user) {
      router.push('/login');
      return;
    }
    router.push('/community/mine');
  };

  /* Giữ tham chiếu hàm «handleOpenDetail» với danh sách phụ thuộc rỗng. */
  /*
   * Điểm gọi chính gồm «router.push», «String».
   * Nhận «post: CommunityPost» từ bên gọi.
   */
  const handleOpenDetail = useCallback((post: CommunityPost) => {
    router.push({
      pathname: '/community/[postId]',
      params: { postId: String(post.id) },
    });
  }, []);

  /* Giữ tham chiếu hàm «handleSharePost» với danh sách phụ thuộc rỗng. */
  /*
   * Điểm gọi chính gồm «Share.share», «formatCommunityPrice».
   * Nhận «post: CommunityPost» từ bên gọi.
   * Xử lý lỗi qua «catch».
   */
  const handleSharePost = useCallback(async (post: CommunityPost) => {
    try {
      await Share.share({
        message: `[NestHub Cộng đồng] ${post.title}\n${formatCommunityPrice(post.price, post.type)} · ${post.location}\nLiên hệ: ${post.authorName} (${post.authorPhone})`,
      });
    } catch {
      // User dismissed share sheet
    }
  }, []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «deleteBusy», «!token», «err instanceof Error».
   * Nhận «post: CommunityPost» từ bên gọi.
   * Điểm gọi chính gồm «tokenStore.get», «deleteCommunityPost», «prev.filter», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setDeleteError», «setDeleteBusy», «setItems», «setMyCount», «setDeleteTarget».
   * Xử lý lỗi qua «err».
   * H03861 nhận thao tác từ E03702.
   */
  const handleConfirmDelete = async (post: CommunityPost) => {
    if (deleteBusy) return;
    const token = await tokenStore.get();
    if (!token) {
      setDeleteError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
      return;
    }
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await deleteCommunityPost(post.id, token);
      setItems(prev => prev.filter(p => p.id !== post.id));
      setMyCount(prev => Math.max(0, prev - 1));
      setDeleteTarget(null);
      void triggerHaptic('success');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Chưa thể xóa bài viết.');
    } finally {
      setDeleteBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «reportBusy», «!user», «!token».
   * Nhận «post: CommunityPost», «reason: CommunityReportReason», «details: string», «evidence: CommunityLocalPhoto | null» từ bên gọi.
   * Điểm gọi chính gồm «router.push», «tokenStore.get», «submitCommunityReport», «triggerHaptic», «Alert.alert».
   * Các lời gọi cập nhật gồm «setReportTarget», «setReportError», «setReportBusy».
   * Xử lý lỗi qua «err».
   * H03862 nhận thao tác từ E03704.
   */
  const handleSubmitReport = async (
    post: CommunityPost,
    reason: CommunityReportReason,
    details: string,
    evidence: CommunityLocalPhoto | null
  ) => {
    if (reportBusy) return;
    if (!user) {
      setReportTarget(null);
      router.push('/login');
      return;
    }
    const token = await tokenStore.get();
    if (!token) {
      setReportError('Vui lòng đăng nhập lại để gửi báo cáo.');
      return;
    }
    setReportBusy(true);
    setReportError(null);
    try {
      await submitCommunityReport({ postId: post.id, reason, details, evidence, token });
      setReportTarget(null);
      void triggerHaptic('success');
      Alert.alert(
        'Đã gửi báo cáo',
        'Cảm ơn bạn đã phản ánh. Đội ngũ kiểm duyệt NestHub sẽ xem xét bài viết này.'
      );
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Chưa thể gửi báo cáo.');
    } finally {
      setReportBusy(false);
    }
  };

  const activeFilterCount =
    Number(filters.category !== 'ALL') +
    Number(filters.location !== 'all') +
    Number(filters.sort !== 'newest');

  const categoryTabs: {
    id: CommunityCategoryFilter;
    label: string;
    icon: 'grid' | 'home' | 'users' | 'shopping-bag';
  }[] = [
    { id: 'ALL', label: 'Tất cả', icon: 'grid' },
    ...COMMUNITY_CATEGORIES.map(cat => ({
      id: cat.id as CommunityCategoryFilter,
      label: cat.shortLabel,
      icon: cat.icon,
    })),
  ];

  const zoneLabel =
    filters.location !== 'all'
      ? COMMUNITY_ZONES.find(z => z.id === filters.location)?.label
      : null;
  const sortLabel =
    filters.sort !== 'newest'
      ? COMMUNITY_SORTS.find(sOpt => sOpt.id === filters.sort)?.label
      : null;

  /* Giữ tham chiếu hàm «renderItem» khi phụ thuộc thay đổi, gồm «authToken», «handleOpenDetail», «handleSharePost». */
  /*
   * Trả về cây giao diện cho React render.
   * Nhận «{ item }: { item: CommunityPost }» từ bên gọi.
   */
  const renderItem = useCallback(
    ({ item }: { item: CommunityPost }) => (
      <CommunityPostCard
        post={item}
        authToken={authToken}
        /* gọi tiếp router.push, String. E03669 → H03859. */ onPressDetail={handleOpenDetail}
        /* cập nhật qua setMenuPost. E03670. Setter cục bộ, xem effect khi giá trị đổi. */ onPressMenu={setMenuPost}
        /* cập nhật qua setContactPost. E03671. Setter cục bộ, xem effect khi giá trị đổi. */ onPressContact={setContactPost}
        /* gọi tiếp Share.share, formatCommunityPrice. E03672 → H03860. */ onPressShare={handleSharePost}
      />
    ),
    [authToken, handleOpenDetail, handleSharePost]
  );

  const listHeader = (
    <View style={s.listHeaderWrap}>
      {/* Quick Composer Entry */}
      <AnimatedPressable
        scaleTo={0.988}
        style={s.quickComposer}
        accessibilityLabel="Mở màn đăng bài viết cộng đồng mới"
        /* xét !user. E03673 → H03856. */ onPress={handleOpenCreate}
      >
        <View style={s.composerAvatar}>
          <Text style={s.composerAvatarText}>
            {user ? authorInitials(user.fullName) : '+'}
          </Text>
        </View>
        <Text style={s.composerPrompt} numberOfLines={1}>
          Bạn muốn chia sẻ điều gì?
        </Text>
        <View style={s.composerPhotoBadge}>
          <Feather name="image" size={16} color={c.primary} />
        </View>
      </AnimatedPressable>

      {/* Active filter summary pills */}
      {(zoneLabel || sortLabel) && (
        <View style={s.activeFiltersRow}>
          {zoneLabel && (
            <AnimatedPressable
              style={s.activePill}
              /* hiển thị phụ thuộc zoneLabel · cập nhật qua setFilters. E03674. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setFilters(p => ({ ...p, location: 'all' }))}
            >
              <Feather name="map-pin" size={11.5} color={c.primary} />
              <Text style={s.activePillText}>{zoneLabel}</Text>
              <Feather name="x" size={12.5} color={c.primary} />
            </AnimatedPressable>
          )}
          {sortLabel && (
            <AnimatedPressable
              style={s.activePill}
              /* hiển thị phụ thuộc sortLabel · cập nhật qua setFilters. E03675. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setFilters(p => ({ ...p, sort: 'newest' }))}
            >
              <Feather name="sliders" size={11.5} color={c.primary} />
              <Text style={s.activePillText}>{sortLabel}</Text>
              <Feather name="x" size={12.5} color={c.primary} />
            </AnimatedPressable>
          )}
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      {/* Compact Header */}
      <View style={s.topChrome}>
        <View style={s.headerRow}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={s.headerTitle}>Cộng đồng</Text>
            <Text style={s.headerSub} numberOfLines={1}>
              Cư dân &amp; Sinh viên Hòa Lạc
            </Text>
          </View>

          <View style={s.headerActions}>
            <AnimatedPressable
              style={s.iconBtn}
              accessibilityLabel="Quy tắc cộng đồng"
              /* cập nhật qua setGuidelinesOpen. E03676. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setGuidelinesOpen(true)}
            >
              <Feather name="shield" size={18} color={c.forestInk} />
            </AnimatedPressable>

            <AnimatedPressable
              style={s.iconBtn}
              accessibilityLabel="Bài viết của tôi"
              /* xét !user. E03677 → H03858. */ onPress={handleOpenMyPosts}
            >
              <Feather name="file-text" size={18} color={c.forestInk} />
              {myCount > 0 && (
                <View style={s.countBadge}>
                  <Text style={s.countBadgeText}>{myCount > 9 ? '9+' : myCount}</Text>
                </View>
              )}
            </AnimatedPressable>

            <AnimatedPressable
              style={s.postBtn}
              accessibilityLabel="Đăng bài viết mới"
              /* xét !user. E03678 → H03856. */ onPress={handleOpenCreate}
            >
              <Feather name="plus" size={16} color="#FFFFFF" />
              <Text style={s.postBtnText}>Đăng bài</Text>
            </AnimatedPressable>
          </View>
        </View>

        {/* Search Bar + Filter Trigger */}
        <HomeSearchBar
          compact
          query={queryInput}
          /* «Tìm bài viết, địa điểm, đồ dùng...» · cập nhật qua setQueryInput. E03679. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeQuery={setQueryInput}
          /* «Tìm bài viết, địa điểm, đồ dùng...» · cập nhật qua setKeyword. E03680. */ onSubmitSearch={() => setKeyword(queryInput.trim())}
          /* «Tìm bài viết, địa điểm, đồ dùng...» · cập nhật qua setFilterOpen. E03681. */ onOpenFilter={() => {
            Keyboard.dismiss();
            setFilterOpen(true);
          }}
          activeFilterCount={activeFilterCount}
          placeholder="Tìm bài viết, địa điểm, đồ dùng..."
        />

        {/* Horizontal Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.categoryRow}
        >
          {categoryTabs.map(tab => {
            const active = filters.category === tab.id;
            const catCount = counts[tab.id];
            return (
              <AnimatedPressable
                key={tab.id}
                scaleTo={0.97}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[s.catChip, active && s.catChipActive]}
                /* cập nhật qua setFilters. E03682 → H04970. */ onPress={() => {
                  void triggerHaptic('selection');
                  setFilters(prev => ({ ...prev, category: tab.id }));
                }}
              >
                <Feather
                  name={tab.icon}
                  size={13.5}
                  color={active ? '#FFFFFF' : c.primary}
                />
                <Text style={[s.catChipText, active && s.catChipTextActive]}>
                  {tab.label}
                  {typeof catCount === 'number' && catCount > 0 ? ` (${catCount})` : ''}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Feed List */}
      <FlatList
        data={items}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={listHeader}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        removeClippedSubviews
        initialNumToRender={5}
        maxToRenderPerBatch={6}
        windowSize={7}
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshing={refreshing}
        /* xét busyRef.current · cập nhật qua setRefreshing, setRevision. E03683 → H03854. */ onRefresh={handleRefresh}
        /* xét busyRef.current || !hasMore || !nextCursor || moreError. E03684 → H03855. */ onEndReached={handleLoadMore}
        /* onEndReachedThreshold của FlatList chuyển tới 0.35. E03685. */ onEndReachedThreshold={0.35}
        ListEmptyComponent={
          loading || queryInput.trim() !== keyword ? (
            <CommunityFeedSkeleton />
          ) : error ? (
            <View style={s.emptyBox}>
              <View style={s.emptyIcon}>
                <Feather name="wifi-off" size={26} color={c.primary} />
              </View>
              <Text style={s.emptyTitle}>Không thể tải bảng tin cộng đồng</Text>
              <Text style={s.emptySub}>{error}</Text>
              <AnimatedPressable
                style={s.primaryActionBtn}
                /* hiển thị phụ thuộc nhánh của error · cập nhật qua setRevision. E03686. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setRevision(v => v + 1)}
              >
                <Text style={s.primaryActionText}>Thử lại</Text>
              </AnimatedPressable>
            </View>
          ) : (
            <View style={s.emptyBox}>
              <View style={s.emptyIcon}>
                <Feather name="message-square" size={26} color={c.primary} />
              </View>
              <Text style={s.emptyTitle}>
                {keyword || activeFilterCount > 0
                  ? 'Không tìm thấy bài viết phù hợp'
                  : 'Chưa có bài viết nào được công khai'}
              </Text>
              <Text style={s.emptySub}>
                {keyword || activeFilterCount > 0
                  ? 'Hãy thử đổi từ khóa, chọn lại khu vực hoặc xóa bộ lọc hiện tại.'
                  : 'Hãy là người đầu tiên chia sẻ tin nhượng phòng, tìm bạn ở ghép hoặc đồ cũ sinh viên!'}
              </Text>
              <View style={s.emptyBtnRow}>
                {(keyword || activeFilterCount > 0) && (
                  <AnimatedPressable
                    style={s.secondaryActionBtn}
                    /* hiển thị phụ thuộc keyword || activeFilterCount > 0 · cập nhật qua setQueryInput, setKeyword, setFilters. E03687. */ onPress={() => {
                      setQueryInput('');
                      setKeyword('');
                      setFilters({ category: 'ALL', location: 'all', sort: 'newest' });
                    }}
                  >
                    <Text style={s.secondaryActionText}>Xóa bộ lọc</Text>
                  </AnimatedPressable>
                )}
                <AnimatedPressable style={s.primaryActionBtn} /* hiển thị phụ thuộc nhánh của error · xét !user. E03688 → H03856. */ onPress={handleOpenCreate}>
                  <Text style={s.primaryActionText}>Đăng bài viết mới</Text>
                </AnimatedPressable>
              </View>
            </View>
          )
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator style={{ padding: 18 }} color={c.primary} />
          ) : moreError ? (
            <View style={s.footerError}>
              <Text style={s.emptySub}>{moreError}</Text>
              <AnimatedPressable /* hiển thị phụ thuộc nhánh của moreError · xét busyRef.current || !hasMore || !nextCursor || moreError. E03689 → H03855. */ onPress={handleLoadMore}>
                <Text style={s.retryLink}>Thử tải thêm</Text>
              </AnimatedPressable>
            </View>
          ) : !hasMore && items.length > 0 && !loading ? (
            <Text style={s.endNote}>Bạn đã xem hết các bài viết hiện có</Text>
          ) : undefined
        }
      />

      {/* Sheets */}
      {filterOpen && (
        <CommunityFilterSheet
          visible
          value={filters}
          /* hiển thị phụ thuộc filterOpen · cập nhật qua setFilterOpen. E03690. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setFilterOpen(false)}
          /* hiển thị phụ thuộc filterOpen · cập nhật qua setFilters. E03691. Setter cục bộ, xem effect khi giá trị đổi. */ onApply={setFilters}
        />
      )}

      <CommunityGuidelinesSheet
        visible={guidelinesOpen}
        /* cập nhật qua setGuidelinesOpen. E03692. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setGuidelinesOpen(false)}
        /* cập nhật qua setFilters. E03693. Setter cục bộ, xem effect khi giá trị đổi. */ onSelectZone={zone => setFilters(prev => ({ ...prev, location: zone }))}
      />

      <CommunityPostMenuSheet
        post={menuPost}
        currentUserId={user?.userId}
        /* cập nhật qua setMenuPost. E03694. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setMenuPost(null)}
        /* gọi tiếp router.push, String. E03695 → H03859. */ onOpenDetail={handleOpenDetail}
        /* gọi tiếp Share.share, formatCommunityPrice. E03696 → H03860. */ onShare={handleSharePost}
        /* cập nhật qua setReportError, setReportTarget. E03697. */ onReport={post => {
          if (!user) {
            router.push('/login');
            return;
          }
          setReportError(null);
          setReportTarget(post);
        }}
        /* onEdit của CommunityPostMenuSheet chuyển tới router.push, String. E03698. */ onEdit={post =>
          router.push({
            pathname: '/community/create',
            params: { editPostId: String(post.id) },
          })
        }
        /* cập nhật qua setDeleteError, setDeleteTarget. E03699. */ onDelete={post => {
          setDeleteError(null);
          setDeleteTarget(post);
        }}
      />

      <CommunityContactSheet
        post={contactPost}
        /* cập nhật qua setContactPost. E03700. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setContactPost(null)}
      />

      <CommunityDeleteConfirmSheet
        post={deleteTarget}
        busy={deleteBusy}
        error={deleteError}
        /* cập nhật qua setDeleteTarget. E03701. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDeleteTarget(null)}
        /* xét deleteBusy · cập nhật qua setDeleteError, setDeleteBusy, setItems. E03702 → H03861. */ onConfirm={handleConfirmDelete}
      />

      <ReportCommunityPostSheet
        post={reportTarget}
        busy={reportBusy}
        error={reportError}
        /* cập nhật qua setReportTarget. E03703. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setReportTarget(null)}
        /* xét reportBusy · cập nhật qua setReportTarget, setReportError, setReportBusy. E03704 → H03862. */ onSubmit={handleSubmitReport}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: c.background,
  },
  topChrome: {
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderColor: c.border,
    paddingBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '800',
    color: c.forestInk,
  },
  headerSub: {
    fontSize: 12,
    color: c.textSecondary,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  countBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  countBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  postBtn: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    borderRadius: 13,
    backgroundColor: c.primary,
  },
  postBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  categoryRow: {
    paddingHorizontal: 16,
    paddingTop: 4,
    gap: 8,
  },
  catChip: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    borderRadius: authRadius.round,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  catChipActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  catChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  catChipTextActive: {
    color: '#FFFFFF',
  },
  listHeaderWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 8,
  },
  quickComposer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
  },
  composerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerAvatarText: {
    fontSize: 13,
    fontWeight: '800',
    color: c.primary,
  },
  composerPrompt: {
    flex: 1,
    fontSize: 14,
    color: c.textSecondary,
  },
  composerPhotoBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeFiltersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: authRadius.round,
    backgroundColor: c.softMint,
  },
  activePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
  },
  skeletonWrap: {
    paddingHorizontal: 16,
    gap: 12,
  },
  skeletonCard: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    padding: 14,
    gap: 10,
  },
  skeletonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  skeletonAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E7EFEA',
  },
  skeletonLine: {
    borderRadius: 6,
    backgroundColor: '#E7EFEA',
  },
  skeletonMedia: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    backgroundColor: '#EEF4F1',
  },
  emptyBox: {
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: c.forestInk,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    textAlign: 'center',
  },
  emptyBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  primaryActionBtn: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: c.primary,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  secondaryActionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  secondaryActionText: {
    color: c.primary,
    fontSize: 13.5,
    fontWeight: '700',
  },
  footerError: {
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  retryLink: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  endNote: {
    paddingVertical: 18,
    textAlign: 'center',
    fontSize: 12,
    color: c.textSecondary,
  },
});
