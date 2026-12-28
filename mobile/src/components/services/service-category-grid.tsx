/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «services-marketplace.ts».
 * Được tham chiếu từ «services.tsx», «[serviceId].tsx», «register.tsx», «service-card.tsx», «service-registration-sheets.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CategoryVisual», «getCategoryVisual», «ServiceCategoryGridProps», «ServiceCategoryGrid».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * service-category-grid.tsx · F01105 · docs/modules/M04.md.
 */
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import {
  serviceCategoryKind,
  shortCategoryLabel,
  type ServiceCategory,
  type ServiceCategoryKind,
} from '@/services/services-marketplace';

const SVC_TEAL = '#08786D';
const SVC_MINT = '#E4F2E9';
const SVC_INK = '#173B33';
const SVC_BORDER = '#DFE7E0';

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
export interface CategoryVisual {
  icon: 'grid' | 'truck' | 'droplet' | 'wind' | 'tool' | 'more-horizontal';
  iconColor: string;
  pastelBg: string;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «kind».
 * Nhận «kind: ServiceCategoryKind» từ bên gọi.
 * Điểm gọi trong mã gồm «ServiceCategoryGrid».
 * H04899 được tham chiếu từ ServiceDetailScreen, ServiceRegistrationScreen.
 */
export function getCategoryVisual(kind: ServiceCategoryKind): CategoryVisual {
  switch (kind) {
    case 'all':
      return { icon: 'grid', iconColor: SVC_TEAL, pastelBg: '#E4F2E9' };
    case 'moving':
      return { icon: 'truck', iconColor: '#1D64D8', pastelBg: '#EAF2FF' };
    case 'laundry':
      return { icon: 'droplet', iconColor: '#08786D', pastelBg: '#E4F5EE' };
    case 'cleaning':
      return { icon: 'wind', iconColor: '#7C3AED', pastelBg: '#F3EBFF' };
    case 'repair':
      return { icon: 'tool', iconColor: '#D97706', pastelBg: '#FFF3E0' };
    default:
      return { icon: 'more-horizontal', iconColor: '#52645F', pastelBg: '#EFF3F0' };
  }
}

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ. */
export interface ServiceCategoryGridProps {
  categories: readonly ServiceCategory[];
  selectedId: number | 'all';
  onSelect: (categoryId: number | 'all') => void;
}

/*
 * Điểm gọi chính gồm «categories.map», «shortCategoryLabel», «serviceCategoryKind», «cards.map», «getCategoryVisual», «String».
 * Nhận «{ categories, selectedId, onSelect, }: ServiceCategoryGridProps» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function ServiceCategoryGrid({
  categories,
  selectedId,
  onSelect,
}: ServiceCategoryGridProps) {
  const cards: { id: number | 'all'; label: string; kind: ServiceCategoryKind }[] = [
    { id: 'all', label: 'Tất cả', kind: 'all' },
    ...categories.map(cat => ({
      id: cat.categoryId,
      label: shortCategoryLabel(cat.name),
      kind: serviceCategoryKind(cat.name),
    })),
  ];

  return (
    <View style={s.wrap}>
      <Text style={s.heading}>Bạn cần hỗ trợ gì?</Text>
      <View style={s.grid}>
        {cards.map(card => {
          const active = selectedId === card.id;
          const visual = getCategoryVisual(card.kind);
          return (
            <AnimatedPressable
              key={String(card.id)}
              scaleTo={0.96}
              style={[s.card, active && s.cardActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Danh mục ${card.label}`}
              /* onPress của AnimatedPressable chuyển tới triggerHaptic, onSelect. E05859 → H04970. Tra nơi truyền E03736. */ onPress={() => {
                void triggerHaptic('selection');
                onSelect(active && card.id !== 'all' ? 'all' : card.id);
              }}
            >
              <View style={[s.iconBox, { backgroundColor: visual.pastelBg }]}>
                <Feather name={visual.icon} size={22} color={visual.iconColor} />
              </View>
              <Text
                style={[s.label, active && s.labelActive]}
                numberOfLines={2}
              >
                {card.label}
              </Text>
            </AnimatedPressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  heading: {
    fontSize: 16.5,
    fontWeight: '800',
    color: SVC_INK,
    letterSpacing: -0.2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  card: {
    width: '31.2%',
    minHeight: 96,
    borderRadius: 14,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    paddingHorizontal: 8,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  cardActive: {
    backgroundColor: SVC_MINT,
    borderColor: SVC_TEAL,
    borderWidth: 1.5,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: SVC_INK,
    textAlign: 'center',
  },
  labelActive: {
    fontWeight: '800',
    color: SVC_TEAL,
  },
});
