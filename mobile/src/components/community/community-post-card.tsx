/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý cộng đồng · bài đăng.
 * Phụ thuộc nội bộ gồm «tokens.ts», «community-media.tsx», «community-rich-text.tsx», «animated-pressable.tsx», «community.ts».
 * Được tham chiếu từ «community.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityPostCardProps», «CommunityPostCardInner», «media».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * community-post-card.tsx · F01021 · docs/modules/M08.md.
 */
import { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import {
  authorInitials,
  categoryMeta,
  formatCommunityPrice,
  formatRelativeTimeVi,
  type CommunityPost,
} from '@/services/community';
import { buildServerMediaDisplay, CommunityMediaGallery } from './community-media';
import { CommunityRichText } from './community-rich-text';

/* Khai báo cấu trúc dữ liệu dùng cho cộng đồng · bài đăng. */
export interface CommunityPostCardProps {
  post: CommunityPost;
  authToken?: string | null;
  onPressDetail: (post: CommunityPost) => void;
  onPressMenu: (post: CommunityPost) => void;
  onPressContact: (post: CommunityPost) => void;
  onPressShare: (post: CommunityPost) => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «post.commentCount > 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [authToken, post.id, post.images, post.videos]».
 * Điểm gọi chính gồm «categoryMeta», «formatCommunityPrice», «buildServerMediaDisplay», «post.content.trim», «post.content.includes», «authorInitials».
 * Trả về cây giao diện cho React render.
 */
function CommunityPostCardInner({
  post,
  authToken,
  onPressDetail,
  onPressMenu,
  onPressContact,
  onPressShare,
}: CommunityPostCardProps) {
  const cat = categoryMeta(post.type);
  const priceLabel = formatCommunityPrice(post.price, post.type);
  /* Tính lại «media» khi phụ thuộc thay đổi, gồm «authToken», «post.id», «post.images», «post.videos». */
  /* Điểm gọi chính gồm «buildServerMediaDisplay». */
  const media = useMemo(
    () => buildServerMediaDisplay(post.id, post.images, post.videos, authToken),
    [authToken, post.id, post.images, post.videos]
  );
  const isLongContent = post.content.trim().length > 135 || post.content.includes('\n');

  return (
    <View style={s.card}>
      {/* Author Header */}
      <View style={s.authorRow}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{authorInitials(post.authorName)}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.authorName} numberOfLines={1}>
            {post.authorName}
          </Text>
          <View style={s.metaLine}>
            <Text style={s.metaText}>{formatRelativeTimeVi(post.createdAt)}</Text>
            {!!post.location && (
              <>
                <Text style={s.metaDot}>·</Text>
                <Feather name="map-pin" size={11} color={c.textSecondary} />
                <Text style={s.metaText} numberOfLines={1}>
                  {post.location}
                </Text>
              </>
            )}
          </View>
        </View>
        <AnimatedPressable
          style={s.menuBtn}
          accessibilityLabel={`Tùy chọn cho bài viết ${post.title}`}
          /* onPress của AnimatedPressable chuyển tới onPressMenu. E04654. */ onPress={() => onPressMenu(post)}
        >
          <Feather name="more-horizontal" size={20} color={c.textSecondary} />
        </AnimatedPressable>
      </View>

      {/* Content Tap Area */}
      <AnimatedPressable
        scaleTo={0.992}
        accessibilityRole="button"
        accessibilityLabel={`Xem bài viết: ${post.title}`}
        /* onPress của AnimatedPressable chuyển tới onPressDetail. E04655. */ onPress={() => onPressDetail(post)}
        style={s.contentArea}
      >
        {/* Category Pill & Price */}
        <View style={s.badgePriceRow}>
          <View style={s.categoryPill}>
            <Feather name={cat.icon} size={11.5} color={c.primary} />
            <Text style={s.categoryText}>{cat.shortLabel}</Text>
          </View>
          <Text style={s.priceText} numberOfLines={1}>
            {priceLabel}
          </Text>
        </View>

        <Text style={s.title} numberOfLines={2}>
          {post.title}
        </Text>

        <CommunityRichText
          content={post.content}
          contentFormat={post.contentFormat}
          previewLines={3}
        />

        {isLongContent && <Text style={s.seeMore}>Xem thêm</Text>}
      </AnimatedPressable>

      {/* Media Gallery (omitted completely when post has no photos or video) */}
      {(media.photos.length > 0 || media.video) && (
        <View style={s.mediaWrap}>
          <CommunityMediaGallery compact photos={media.photos} video={media.video} />
        </View>
      )}

      {/* Action Footer */}
      <View style={s.footer}>
        <AnimatedPressable
          style={s.footerBtn}
          accessibilityLabel={`Xem chi tiết và ${post.commentCount} bình luận`}
          /* onPress của AnimatedPressable chuyển tới onPressDetail. E04656. */ onPress={() => onPressDetail(post)}
        >
          <Feather name="message-circle" size={15} color={c.textSecondary} />
          <Text style={s.footerText}>
            {post.commentCount > 0 ? `${post.commentCount} bình luận` : 'Chi tiết'}
          </Text>
        </AnimatedPressable>

        <AnimatedPressable
          style={s.footerBtn}
          accessibilityLabel="Chia sẻ bài viết"
          /* onPress của AnimatedPressable chuyển tới onPressShare. E04657. */ onPress={() => onPressShare(post)}
        >
          <Feather name="share-2" size={15} color={c.textSecondary} />
          <Text style={s.footerText}>Chia sẻ</Text>
        </AnimatedPressable>

        <AnimatedPressable
          style={s.contactPill}
          accessibilityLabel={`Liên hệ ${post.authorName}`}
          /* onPress của AnimatedPressable chuyển tới onPressContact. E04658. */ onPress={() => onPressContact(post)}
        >
          <Feather name="phone" size={13.5} color="#FFFFFF" />
          <Text style={s.contactPillText}>Liên hệ</Text>
        </AnimatedPressable>
      </View>
    </View>
  );
}

export const CommunityPostCard = memo(CommunityPostCardInner);

const s = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    overflow: 'hidden',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: c.primary,
  },
  authorName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  metaText: {
    fontSize: 12,
    color: c.textSecondary,
    flexShrink: 1,
  },
  metaDot: {
    fontSize: 12,
    color: c.textMuted,
  },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentArea: {
    paddingHorizontal: 14,
    paddingBottom: 10,
    gap: 6,
  },
  badgePriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: c.softMint,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: authRadius.round,
  },
  categoryText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: c.primary,
  },
  priceText: {
    fontSize: 15,
    fontWeight: '800',
    color: c.primary,
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '800',
    color: c.forestInk,
  },
  seeMore: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  mediaWrap: {
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#EDF2EF',
    backgroundColor: '#FCFDFC',
  },
  footerBtn: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  footerText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.textSecondary,
  },
  contactPill: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: 11,
    backgroundColor: c.primary,
  },
  contactPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
