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

export default function CommunityFeedScreen() {
  const { user } = useAuth();
  const [queryInput, setQueryInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [filters, setFilters] = useState<CommunityFilterState>({
    category: 'ALL',
    location: 'all',
    sort: 'newest',
  });

  const [items, setItems] = useState<CommunityPost[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [myCount, setMyCount] = useState(0);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  // Active sheets
  const [filterOpen, setFilterOpen] = useState(false);
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [menuPost, setMenuPost] = useState<CommunityPost | null>(null);
  const [contactPost, setContactPost] = useState<CommunityPost | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CommunityPost | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<CommunityPost | null>(null);
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const generation = useRef(0);
  const requestRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);

  // Debounce search query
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

  const filterKey = useMemo(
    () => JSON.stringify({ ...filters, q: keyword }),
    [filters, keyword]
  );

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

  useEffect(() => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    const ver = ++generation.current;
    void loadFeed(null, false, controller, ver);
    return () => controller.abort();
  }, [loadFeed, revision]);

  const handleRefresh = () => {
    if (busyRef.current) return;
    setRefreshing(true);
    setRevision(v => v + 1);
  };

  const handleLoadMore = () => {
    if (busyRef.current || !hasMore || !nextCursor || moreError) return;
    const controller = new AbortController();
    requestRef.current = controller;
    void loadFeed(nextCursor, true, controller, generation.current);
  };

  const handleOpenCreate = () => {
    Keyboard.dismiss();
    void triggerHaptic('light');
    if (!user) {
      Alert.alert(
        'Đăng nhập để đăng bài',
        'Vui lòng đăng nhập tài khoản NestHub để đăng bài lên cộng đồng Hòa Lạc.',
        [
          { text: 'Để sau', style: 'cancel' },
          { text: 'Đăng nhập', onPress: () => router.push('/login') },
        ]
      );
      return;
    }
    router.push('/community/create');
  };

  const handleOpenMyPosts = () => {
    Keyboard.dismiss();
    if (!user) {
      router.push('/login');
      return;
    }
    router.push('/community/mine');
  };

  const handleOpenDetail = useCallback((post: CommunityPost) => {
    router.push({
      pathname: '/community/[postId]',
      params: { postId: String(post.id) },
    });
  }, []);

  const handleSharePost = useCallback(async (post: CommunityPost) => {
    try {
      await Share.share({
        message: `[NestHub Cộng đồng] ${post.title}\n${formatCommunityPrice(post.price, post.type)} · ${post.location}\nLiên hệ: ${post.authorName} (${post.authorPhone})`,
      });
    } catch {
      // User dismissed share sheet
    }
  }, []);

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

  const renderItem = useCallback(
    ({ item }: { item: CommunityPost }) => (
      <CommunityPostCard
        post={item}
        authToken={authToken}
        onPressDetail={handleOpenDetail}
        onPressMenu={setMenuPost}
        onPressContact={setContactPost}
        onPressShare={handleSharePost}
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
        onPress={handleOpenCreate}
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
              onPress={() => setFilters(p => ({ ...p, location: 'all' }))}
            >
              <Feather name="map-pin" size={11.5} color={c.primary} />
              <Text style={s.activePillText}>{zoneLabel}</Text>
              <Feather name="x" size={12.5} color={c.primary} />
            </AnimatedPressable>
          )}
          {sortLabel && (
            <AnimatedPressable
              style={s.activePill}
              onPress={() => setFilters(p => ({ ...p, sort: 'newest' }))}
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
              onPress={() => setGuidelinesOpen(true)}
            >
              <Feather name="shield" size={18} color={c.forestInk} />
            </AnimatedPressable>

            <AnimatedPressable
              style={s.iconBtn}
              accessibilityLabel="Bài viết của tôi"
              onPress={handleOpenMyPosts}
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
              onPress={handleOpenCreate}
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
          onChangeQuery={setQueryInput}
          onSubmitSearch={() => setKeyword(queryInput.trim())}
          onOpenFilter={() => {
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
                onPress={() => {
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
        onRefresh={handleRefresh}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.35}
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
                onPress={() => setRevision(v => v + 1)}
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
                    onPress={() => {
                      setQueryInput('');
                      setKeyword('');
                      setFilters({ category: 'ALL', location: 'all', sort: 'newest' });
                    }}
                  >
                    <Text style={s.secondaryActionText}>Xóa bộ lọc</Text>
                  </AnimatedPressable>
                )}
                <AnimatedPressable style={s.primaryActionBtn} onPress={handleOpenCreate}>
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
              <AnimatedPressable onPress={handleLoadMore}>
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
          onClose={() => setFilterOpen(false)}
          onApply={setFilters}
        />
      )}

      <CommunityGuidelinesSheet
        visible={guidelinesOpen}
        onClose={() => setGuidelinesOpen(false)}
        onSelectZone={zone => setFilters(prev => ({ ...prev, location: zone }))}
      />

      <CommunityPostMenuSheet
        post={menuPost}
        currentUserId={user?.userId}
        onClose={() => setMenuPost(null)}
        onOpenDetail={handleOpenDetail}
        onShare={handleSharePost}
        onReport={post => {
          if (!user) {
            router.push('/login');
            return;
          }
          setReportError(null);
          setReportTarget(post);
        }}
        onEdit={post =>
          router.push({
            pathname: '/community/create',
            params: { editPostId: String(post.id) },
          })
        }
        onDelete={post => {
          setDeleteError(null);
          setDeleteTarget(post);
        }}
      />

      <CommunityContactSheet
        post={contactPost}
        onClose={() => setContactPost(null)}
      />

      <CommunityDeleteConfirmSheet
        post={deleteTarget}
        busy={deleteBusy}
        error={deleteError}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <ReportCommunityPostSheet
        post={reportTarget}
        busy={reportBusy}
        error={reportError}
        onClose={() => setReportTarget(null)}
        onSubmit={handleSubmitReport}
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
