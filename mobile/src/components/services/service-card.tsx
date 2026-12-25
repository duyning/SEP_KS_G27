/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «service-category-grid.tsx», «accommodations.ts», «services-marketplace.ts».
 * Được tham chiếu từ «services.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceCardProps», «ServiceCard», «ServicePartnerBanner».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * service-card.tsx · F01104 · docs/modules/M04.md.
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { resolveImageUrl } from '@/services/accommodations';
import {
  formatServiceAreasDisplay,
  formatServicePrice,
  serviceCategoryKind,
  type ServiceListing,
} from '@/services/services-marketplace';
import { getCategoryVisual } from './service-category-grid';

const SVC_TEAL = '#08786D';
const SVC_MINT = '#E4F2E9';
const SVC_INK = '#173B33';
const SVC_MUTED = '#71857B';
const SVC_BORDER = '#DFE7E0';

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ. */
export interface ServiceCardProps {
  item: ServiceListing;
  onPressDetail: (item: ServiceListing) => void;
  onPressContact: (item: ServiceListing) => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «uri && !imgErr».
 * Nhận «{ item, onPressDetail, onPressContact, }: ServiceCardProps» từ bên gọi.
 * Điểm gọi chính gồm «useState», «resolveImageUrl», «serviceCategoryKind», «getCategoryVisual», «formatServicePrice», «formatServiceAreasDisplay».
 * Trả về cây giao diện cho React render.
 */
export function ServiceCard({
  item,
  onPressDetail,
  onPressContact,
}: ServiceCardProps) {
  /* Trạng thái «imgErr» được cập nhật qua «setImgErr». */
  const [imgErr, setImgErr] = useState(false);
  const uri = resolveImageUrl(item.imageUrl || item.imageUrls?.[0]);
  const kind = serviceCategoryKind(item.categoryName);
  const visual = getCategoryVisual(kind);
  const priceText = formatServicePrice(item);
  const areaText = formatServiceAreasDisplay(item);

  return (
    <AnimatedPressable
      scaleTo={0.985}
      style={s.card}
      accessibilityRole="button"
      accessibilityLabel={`Dịch vụ ${item.serviceName}, ${item.categoryName}, ${priceText}`}
      /* onPress của AnimatedPressable chuyển tới onPressDetail. E05854. Tra nơi truyền E03747. */ onPress={() => onPressDetail(item)}
    >
      <View style={s.topRow}>
        {/* 96x96 thumbnail or honest category pastel placeholder */}
        <View style={[s.thumbWrap, { backgroundColor: visual.pastelBg }]}>
          {uri && !imgErr ? (
            <Image
              source={{ uri }}
              style={s.thumbImg}
              contentFit="cover"
              recyclingKey={`svc-${item.serviceId}`}
              /* hiển thị phụ thuộc nhánh của uri && !imgErr · cập nhật qua setImgErr. E05855. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setImgErr(true)}
            />
          ) : (
            <Feather name={visual.icon} size={30} color={visual.iconColor} />
          )}
        </View>

        <View style={s.info}>
          <View style={s.catRow}>
            <View style={[s.catPill, { backgroundColor: visual.pastelBg }]}>
              <Text style={[s.catPillText, { color: visual.iconColor }]} numberOfLines={1}>
                {item.categoryName}
              </Text>
            </View>
            {item.publicEligible && (
              <View style={s.verifiedBadge}>
                <Feather name="check-circle" size={11} color={SVC_TEAL} />
                <Text style={s.verifiedText}>Đã duyệt</Text>
              </View>
            )}
          </View>

          <Text style={s.title} numberOfLines={2}>
            {item.serviceName}
          </Text>

          <View style={s.metaRow}>
            <Feather name="map-pin" size={11.5} color={SVC_MUTED} />
            <Text style={s.metaText} numberOfLines={1}>
              {areaText}
            </Text>
          </View>

          <Text style={s.providerText} numberOfLines={1}>
            Nhà cung cấp: <Text style={s.providerStrong}>{item.providerName}</Text>
          </Text>

          {Boolean(item.description) && (
            <Text style={s.desc} numberOfLines={2}>
              {item.description}
            </Text>
          )}
        </View>
      </View>

      {/* Price + 2 actions */}
      <View style={s.footerRow}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.price} numberOfLines={1}>
            {priceText}
          </Text>
        </View>

        <View style={s.btnGroup}>
          <AnimatedPressable
            scaleTo={0.96}
            style={s.outlineBtn}
            accessibilityRole="button"
            accessibilityLabel={`Xem chi tiết ${item.serviceName}`}
            /* onPress của AnimatedPressable chuyển tới event.stopPropagation, onPressDetail. E05856. Tra nơi truyền E03747. */ onPress={event => {
              /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
              event.stopPropagation();
              onPressDetail(item);
            }}
          >
            <Text style={s.outlineBtnText}>Xem chi tiết</Text>
          </AnimatedPressable>

          <AnimatedPressable
            scaleTo={0.96}
            style={s.primaryBtn}
            accessibilityRole="button"
            accessibilityLabel={`Liên hệ ${item.providerName}`}
            /* onPress của AnimatedPressable chuyển tới event.stopPropagation, onPressContact. E05857. Tra nơi truyền E03748. */ onPress={event => {
              /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
              event.stopPropagation();
              onPressContact(item);
            }}
          >
            <Feather name="phone" size={13} color="#FFFFFF" />
            <Text style={s.primaryBtnText}>Liên hệ</Text>
          </AnimatedPressable>
        </View>
      </View>
    </AnimatedPressable>
  );
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ onPress }: { onPress: () => void }» từ bên gọi.
 */
export function ServicePartnerBanner({ onPress }: { onPress: () => void }) {
  return (
    <AnimatedPressable
      scaleTo={0.985}
      style={s.partnerCard}
      accessibilityRole="button"
      accessibilityLabel="Đăng ký trở thành đối tác dịch vụ NestHub"
      /* onPress của AnimatedPressable chuyển tới onPress. E05858. Tra nơi truyền E03737. */ onPress={onPress}
    >
      <View style={s.partnerIconWrap}>
        <Feather name="shopping-bag" size={20} color={SVC_TEAL} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text style={s.partnerTitle}>Trở thành đối tác NestHub</Text>
        <Text style={s.partnerSub} numberOfLines={2}>
          Giới thiệu dịch vụ của bạn đến cộng đồng sinh viên và người thuê trọ tại Hòa Lạc.
        </Text>
      </View>
      <View style={s.partnerBtn}>
        <Text style={s.partnerBtnText}>Đăng ký</Text>
        <Feather name="arrow-right" size={13} color="#FFFFFF" />
      </View>
    </AnimatedPressable>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    padding: 12,
    gap: 11,
    shadowColor: '#103A2B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    gap: 12,
  },
  thumbWrap: {
    width: 96,
    height: 96,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  catPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: authRadius.round,
    maxWidth: '72%',
  },
  catPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '700',
    color: SVC_TEAL,
  },
  title: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
    color: SVC_INK,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    flex: 1,
    fontSize: 12,
    color: SVC_MUTED,
  },
  providerText: {
    fontSize: 12,
    color: SVC_MUTED,
  },
  providerStrong: {
    fontWeight: '700',
    color: SVC_INK,
  },
  desc: {
    fontSize: 12.5,
    lineHeight: 17.5,
    color: SVC_MUTED,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: '#EFF4F1',
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: SVC_TEAL,
  },
  btnGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  outlineBtn: {
    minHeight: 38,
    paddingHorizontal: 11,
    borderRadius: 10,
    backgroundColor: '#F3F7F5',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: SVC_INK,
  },
  primaryBtn: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: 10,
    backgroundColor: SVC_TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  primaryBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  partnerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: SVC_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    borderRadius: 16,
    padding: 13,
  },
  partnerIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: SVC_INK,
  },
  partnerSub: {
    fontSize: 12,
    lineHeight: 17,
    color: '#3B5C52',
  },
  partnerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: SVC_TEAL,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
  },
  partnerBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
