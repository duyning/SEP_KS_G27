/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý phòng · loại.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «tokens.ts», «animated-pressable.tsx», «motion.ts», «host-room-type-editor.ts», «host-room-types.ts», «host.ts».
 * Được tham chiếu từ «room-type-detail.tsx», «room-type.tsx», «room-type-photo-editor.tsx», «room-types-screen.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypeActionSheet», «RoomTypeDeleteSheet», «handleClose», «RoomTypeAmenitiesSheet», «RoomTypeAmenitiesSheetContent», «groups», «selectedSet».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * room-type-editor-sheets.tsx · F01078 · docs/modules/M05.md.
 */
import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { InlineError } from '@/components/auth/inline-error';
import { authColors as c, authRadius, authSpacing } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import { hostPrice, type HostRoomType } from '@/services/host';
import {
  ROOM_AMENITY_LABELS,
  roomAmenityLabel,
  type RoomTypeInventory,
} from '@/services/host-room-types';
import {
  evaluateRoomTypeDeletion,
  filterAmenityGroups,
} from '@/services/host-room-type-editor';

/* -------------------------------------------------------------------------- */
/* 1. Room Type Overflow Action Sheet (Menu `⋯`)                               */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!target», «inventory?.total != null», «reduced».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «join», «filter», «hostPrice».
 * Trả về cây giao diện cho React render.
 */
export function RoomTypeActionSheet({
  target,
  propertyName,
  inventory,
  canEdit,
  canDelete,
  showViewDetail = true,
  showEdit = true,
  onClose,
  onViewDetail,
  onManageRooms,
  onEdit,
  onDelete,
}: {
  target: HostRoomType | null;
  propertyName?: string;
  inventory: RoomTypeInventory | null;
  canEdit: boolean;
  canDelete: boolean;
  showViewDetail?: boolean;
  showEdit?: boolean;
  onClose: () => void;
  onViewDetail?: () => void;
  onManageRooms: () => void;
  onEdit?: () => void;
  onDelete: () => void;
}) {
  const reduced = useReducedMotionPreference();
  if (!target) return null;

  const roomsLabel =
    inventory?.total != null ? `${inventory.total} phòng` : undefined;

  return (
    <Modal
      transparent
      animationType={reduced ? 'none' : 'fade'}
      /* onRequestClose của Modal chuyển tới onClose. E05463. Tra nơi truyền E04242, E04276. */ onRequestClose={onClose}
    >
      <View style={s.backdrop}>
        <Pressable style={s.backdropTap} /* onPress của Pressable chuyển tới onClose. E05464. Tra nơi truyền E04242, E04276. */ onPress={onClose} />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={s.sheet}>
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.sheetTitle} numberOfLines={2}>
                {target.roomType}
              </Text>
              <Text style={s.sheetSub} numberOfLines={1}>
                {[propertyName, hostPrice(target.price)].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <AnimatedPressable
              accessibilityLabel="Đóng menu thao tác"
              style={s.closeBtn}
              /* onPress của AnimatedPressable chuyển tới onClose. E05465. Tra nơi truyền E04242, E04276. */ onPress={onClose}
            >
              <Feather name="x" size={20} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          <View style={s.actionList}>
            {showViewDetail && onViewDetail && (
              <AnimatedPressable
                scaleTo={0.99}
                accessibilityRole="button"
                accessibilityLabel="Xem chi tiết loại phòng"
                style={s.actionItem}
                /* hiển thị phụ thuộc showViewDetail && onViewDetail. E05466. Tra nơi truyền E04242, E04276. */ onPress={() => {
                  onClose();
                  onViewDetail();
                }}
              >
                <View style={s.actionIconBox}>
                  <Feather name="eye" size={17} color={c.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.actionLabel}>Xem chi tiết</Text>
                  <Text style={s.actionHint}>Hình ảnh, tiện nghi, phí dịch vụ và phòng</Text>
                </View>
                <Feather name="chevron-right" size={16} color={c.textMuted} />
              </AnimatedPressable>
            )}

            <AnimatedPressable
              scaleTo={0.99}
              accessibilityRole="button"
              accessibilityLabel="Quản lý phòng thuộc loại này"
              style={s.actionItem}
              /* onPress của AnimatedPressable chuyển tới onClose, onManageRooms. E05467. Tra nơi truyền E04242, E04276. */ onPress={() => {
                onClose();
                onManageRooms();
              }}
            >
              <View style={s.actionIconBox}>
                <Feather name="key" size={17} color={c.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.actionLabel}>Quản lý phòng</Text>
                <Text style={s.actionHint}>
                  Xem và cập nhật danh sách phòng thuộc loại này
                </Text>
              </View>
              {roomsLabel ? (
                <View style={s.countPill}>
                  <Text style={s.countPillText}>{roomsLabel}</Text>
                </View>
              ) : null}
              <Feather name="chevron-right" size={16} color={c.textMuted} />
            </AnimatedPressable>

            {showEdit && onEdit && (
              <AnimatedPressable
                scaleTo={0.99}
                disabled={!canEdit}
                accessibilityRole="button"
                accessibilityState={{ disabled: !canEdit }}
                accessibilityLabel="Chỉnh sửa loại phòng"
                style={[s.actionItem, !canEdit && { opacity: 0.48 }]}
                /* khóa khi !canEdit · hiển thị phụ thuộc showEdit && onEdit. E05468. Tra nơi truyền E04242, E04276. */ onPress={() => {
                  if (!canEdit) return;
                  onClose();
                  onEdit();
                }}
              >
                <View style={s.actionIconBox}>
                  <Feather name="edit-2" size={17} color={c.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.actionLabel}>Chỉnh sửa loại phòng</Text>
                  <Text style={s.actionHint}>
                    {canEdit
                      ? 'Giá thuê, tiền cọc, hình ảnh, tiện nghi và chi phí'
                      : 'Nhà trọ cần đang hoạt động để chỉnh sửa loại phòng'}
                  </Text>
                </View>
                <Feather name="chevron-right" size={16} color={c.textMuted} />
              </AnimatedPressable>
            )}

            <View style={s.menuDivider} />

            <AnimatedPressable
              scaleTo={0.99}
              disabled={!canDelete}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canDelete }}
              accessibilityLabel="Xóa loại phòng"
              style={[s.actionItemDanger, !canDelete && { opacity: 0.48 }]}
              /* khóa khi !canDelete. E05469 → H04970. Tra nơi truyền E04242, E04276. */ onPress={() => {
                if (!canDelete) return;
                triggerHaptic('medium');
                onClose();
                onDelete();
              }}
            >
              <View style={s.actionIconDanger}>
                <Feather name="trash-2" size={17} color={c.error} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.actionLabelDanger}>Xóa loại phòng</Text>
                <Text style={s.actionHint}>
                  {inventory?.total && inventory.total > 0
                    ? `Đang có ${inventory.total} phòng liên kết — cần xử lý trước khi xóa`
                    : 'Kiểm tra ràng buộc và xác nhận trước khi xóa'}
                </Text>
              </View>
              <Feather name="chevron-right" size={16} color={c.error} />
            </AnimatedPressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Safe Delete Room Type Bottom Sheet (Case 1 Blocked & Case 2 Confirm)     */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!target», «reduced», «evaluation.status === 'ELIGIBLE'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «evaluateRoomTypeDeletion».
 * Trả về cây giao diện cho React render.
 */
export function RoomTypeDeleteSheet({
  target,
  propertyName,
  inventory,
  canManage,
  busy,
  error,
  onClose,
  onInspectRooms,
  onConfirmDelete,
}: {
  target: HostRoomType | null;
  propertyName?: string;
  inventory: RoomTypeInventory | null;
  canManage: boolean;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onInspectRooms: () => void;
  onConfirmDelete: () => void;
}) {
  const reduced = useReducedMotionPreference();
  if (!target) return null;

  const evaluation = evaluateRoomTypeDeletion(target, inventory, { canManage });

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!busy».
   * Điểm gọi chính gồm «onClose».
   * H04688 nhận thao tác từ E05470, E05471, E05472.
   */
  const handleClose = () => {
    if (!busy) onClose();
  };

  return (
    <Modal
      transparent
      animationType={reduced ? 'none' : 'fade'}
      /* xét !busy. E05470 → H04688. Tra nơi truyền E04246, E04280. */ onRequestClose={handleClose}
    >
      <View style={s.backdrop}>
        <Pressable style={s.backdropTap} /* xét !busy. E05471 → H04688. Tra nơi truyền E04246, E04280. */ onPress={handleClose} />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={s.sheet}>
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <View style={s.deleteHeaderLeft}>
              <View
                style={[
                  s.deleteBadgeCircle,
                  evaluation.status === 'ELIGIBLE'
                    ? s.deleteBadgeDanger
                    : s.deleteBadgeWarn,
                ]}
              >
                <Feather
                  name={
                    evaluation.status === 'ELIGIBLE'
                      ? 'trash-2'
                      : evaluation.status === 'BLOCKED_ROOMS'
                      ? 'shield'
                      : 'lock'
                  }
                  size={18}
                  color={evaluation.status === 'ELIGIBLE' ? c.error : '#9A5B0A'}
                />
              </View>
              <Text style={s.sheetTitle}>{evaluation.title}</Text>
            </View>
            <AnimatedPressable
              disabled={busy}
              accessibilityLabel="Đóng hộp thoại xóa loại phòng"
              style={[s.closeBtn, busy && { opacity: 0.4 }]}
              /* khóa khi busy · xét !busy. E05472 → H04688. Tra nơi truyền E04246, E04280. */ onPress={handleClose}
            >
              <Feather name="x" size={20} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          <ScrollView
            style={s.sheetScroll}
            contentContainerStyle={{ gap: 14, paddingBottom: 8 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Room Type Context Card */}
            <View style={s.contextCard}>
              <View style={s.contextIcon}>
                <Feather name="layers" size={17} color={c.primary} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.contextTitle} numberOfLines={2}>
                  {target.roomType}
                </Text>
                {propertyName ? (
                  <Text style={s.contextSub} numberOfLines={1}>
                    {propertyName}
                  </Text>
                ) : null}
              </View>
            </View>

            {evaluation.status === 'BLOCKED_ROOMS' ? (
              <>
                <Text style={s.bodyCopy}>{evaluation.message}</Text>

                {/* Mini Room Stats */}
                <View style={s.statsRow}>
                  <View style={s.statBox}>
                    <Text style={s.statValue}>{evaluation.roomCount}</Text>
                    <Text style={s.statLabel}>Tổng phòng</Text>
                  </View>
                  <View style={s.statBox}>
                    <Text style={[s.statValue, { color: c.primary }]}>
                      {evaluation.vacantCount != null ? evaluation.vacantCount : '—'}
                    </Text>
                    <Text style={s.statLabel}>Còn trống</Text>
                  </View>
                  <View style={s.statBox}>
                    <Text style={s.statValue}>
                      {evaluation.occupiedCount != null ? evaluation.occupiedCount : '—'}
                    </Text>
                    <Text style={s.statLabel}>Đang thuê</Text>
                  </View>
                  {evaluation.otherCount != null && evaluation.otherCount > 0 ? (
                    <View style={s.statBox}>
                      <Text style={s.statValue}>{evaluation.otherCount}</Text>
                      <Text style={s.statLabel}>Khác</Text>
                    </View>
                  ) : null}
                </View>

                <View style={s.guardNotice}>
                  <Feather name="info" size={15} color={c.primary} style={{ marginTop: 2 }} />
                  <Text style={s.guardNoticeText}>
                    Hệ thống không tự xóa phòng, không tự chuyển loại phòng đang thuê và không
                    làm thay đổi hợp đồng hay lịch sử thuê đang có.
                  </Text>
                </View>
              </>
            ) : evaluation.status === 'BLOCKED_PERMISSION' ? (
              <Text style={s.bodyCopy}>{evaluation.message}</Text>
            ) : (
              <>
                <Text style={s.bodyCopy}>{evaluation.message}</Text>

                <View style={s.dangerWarningBox}>
                  <Feather name="alert-triangle" size={16} color={c.error} style={{ marginTop: 2 }} />
                  <Text style={s.dangerWarningText}>{evaluation.warning}</Text>
                </View>

                <InlineError message={error} />
              </>
            )}
          </ScrollView>

          {/* Footer Buttons */}
          {evaluation.status === 'BLOCKED_ROOMS' ? (
            <View style={s.stackedFooter}>
              <AnimatedPressable
                scaleTo={0.98}
                style={s.primaryFullBtn}
                accessibilityLabel="Xem các phòng liên quan"
                /* hiển thị phụ thuộc nhánh của evaluation.status === 'BLOCKED_ROOMS'. E05473. Tra nơi truyền E04247, E04281. */ onPress={onInspectRooms}
              >
                <Feather name="key" size={16} color="#FFFFFF" />
                <Text style={s.primaryBtnText}>Xem các phòng liên quan</Text>
              </AnimatedPressable>
              <AnimatedPressable
                scaleTo={0.98}
                style={s.secondaryFullBtn}
                accessibilityLabel="Đóng"
                /* hiển thị phụ thuộc nhánh của evaluation.status === 'BLOCKED_ROOMS' · xét !busy. E05474 → H04688. Tra nơi truyền E04246, E04280. */ onPress={handleClose}
              >
                <Text style={s.secondaryBtnText}>Đóng</Text>
              </AnimatedPressable>
            </View>
          ) : evaluation.status === 'BLOCKED_PERMISSION' ? (
            <View style={s.stackedFooter}>
              <AnimatedPressable
                scaleTo={0.98}
                style={s.secondaryFullBtn}
                accessibilityLabel="Đóng"
                /* hiển thị phụ thuộc nhánh của evaluation.status === 'BLOCKED_PERMISSION' · xét !busy. E05475 → H04688. Tra nơi truyền E04246, E04280. */ onPress={handleClose}
              >
                <Text style={s.secondaryBtnText}>Đóng</Text>
              </AnimatedPressable>
            </View>
          ) : (
            <View style={s.sheetFooter}>
              <AnimatedPressable
                scaleTo={0.98}
                disabled={busy}
                style={[s.secondaryBtn, busy && { opacity: 0.5 }]}
                accessibilityLabel="Hủy xóa loại phòng"
                /* khóa khi busy · hiển thị phụ thuộc nhánh của evaluation.status === 'BLOCKED_PERMISSION' · xét !busy. E05476 → H04688. Tra nơi truyền E04246, E04280. */ onPress={handleClose}
              >
                <Text style={s.secondaryBtnText}>Hủy</Text>
              </AnimatedPressable>
              <AnimatedPressable
                scaleTo={0.98}
                disabled={busy}
                style={[s.dangerBtn, busy && { opacity: 0.85 }]}
                accessibilityLabel="Xác nhận xóa loại phòng"
                accessibilityState={{ busy, disabled: busy }}
                /* khóa khi busy · hiển thị phụ thuộc nhánh của evaluation.status === 'BLOCKED_PERMISSION'. E05477. Tra nơi truyền E04248, E04282. */ onPress={onConfirmDelete}
              >
                {busy ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Feather name="trash-2" size={16} color="#FFFFFF" />
                )}
                <Text style={s.primaryBtnText}>
                  {busy ? 'Đang xóa…' : 'Xác nhận xóa'}
                </Text>
              </AnimatedPressable>
            </View>
          )}
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Grouped Amenities Multi-Select Sheet (Cancel vs Apply)                   */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function RoomTypeAmenitiesSheet({
  visible,
  selected,
  onClose,
  onApply,
}: {
  visible: boolean;
  selected: readonly string[];
  onClose: () => void;
  onApply: (next: string[]) => void;
}) {
  if (!visible) return null;
  return (
    <RoomTypeAmenitiesSheetContent
      initialSelected={selected}
      /* onClose của RoomTypeAmenitiesSheetContent chuyển tới onClose. E05478. Tra nơi truyền E04274. */ onClose={onClose}
      /* onApply của RoomTypeAmenitiesSheetContent chuyển tới onApply. E05479. Tra nơi truyền E04275. */ onApply={onApply}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced», «groups.length === 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [search]», «useMemo [draft]».
 * Điểm gọi chính gồm «useReducedMotionPreference», «useState», «filterAmenityGroups», «groups.map», «group.keys.filter», «selectedSet.has».
 * Trả về cây giao diện cho React render.
 */
function RoomTypeAmenitiesSheetContent({
  initialSelected,
  onClose,
  onApply,
}: {
  initialSelected: readonly string[];
  onClose: () => void;
  onApply: (next: string[]) => void;
}) {
  const reduced = useReducedMotionPreference();
  /* Trạng thái «draft» được cập nhật qua «setDraft». K04644 · Nơi đặt lại gồm toggleKey. */
  const [draft, setDraft] = useState<string[]>(() => [...initialSelected]);
  /* Trạng thái «search» được cập nhật qua «setSearch». */
  const [search, setSearch] = useState('');

  const totalCatalogCount = Object.keys(ROOM_AMENITY_LABELS).length;
  /* Tính lại «groups» khi phụ thuộc thay đổi, gồm «search». */
  /* Điểm gọi chính gồm «filterAmenityGroups». */
  const groups = useMemo(() => filterAmenityGroups(search), [search]);
  /* Tính lại «selectedSet» khi phụ thuộc thay đổi, gồm «draft». */
  /* Đọc hoặc tra cứu «selectedSet» trong phạm vi phòng · loại. */
  const selectedSet = useMemo(() => new Set(draft), [draft]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev.includes(key)».
   * Nhận «key: string» từ bên gọi.
   * Điểm gọi chính gồm «triggerHaptic», «prev.includes», «prev.filter».
   * Các lời gọi cập nhật gồm «setDraft».
   * H04693 nhận thao tác từ E05486.
   */
  const toggleKey = (key: string) => {
    triggerHaptic('selection');
    setDraft(prev => (prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]));
  };

  return (
    <Modal transparent animationType={reduced ? 'none' : 'fade'} /* onRequestClose của Modal chuyển tới onClose. E05480. */ onRequestClose={onClose}>
      <View style={s.backdrop}>
        <Pressable style={s.backdropTap} /* onPress của Pressable chuyển tới onClose. E05481. */ onPress={onClose} />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={[s.sheet, { maxHeight: '88%' }]}>
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.sheetTitle}>Tiện nghi trong phòng</Text>
              <Text style={s.sheetSub}>
                Đã chọn {draft.length}/{totalCatalogCount} tiện nghi
              </Text>
            </View>
            <AnimatedPressable
              accessibilityLabel="Đóng danh sách tiện nghi"
              style={s.closeBtn}
              /* onPress của AnimatedPressable chuyển tới onClose. E05482. */ onPress={onClose}
            >
              <Feather name="x" size={20} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          {/* Search Bar + Quick Clear */}
          <View style={s.searchRow}>
            <View style={s.searchInputBox}>
              <Feather name="search" size={16} color={c.textSecondary} />
              <TextInput
                value={search}
                /* «Tìm tiện nghi (VD: điều hòa, wifi…)» · cập nhật qua setSearch. E05483. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setSearch}
                placeholder="Tìm tiện nghi (VD: điều hòa, wifi…)"
                placeholderTextColor={c.placeholder}
                accessibilityLabel="Tìm tiện nghi"
                style={s.searchInput}
              />
              {search.length > 0 && (
                <AnimatedPressable
                  accessibilityLabel="Xóa từ khóa tìm tiện nghi"
                  style={s.searchClearBtn}
                  /* hiển thị phụ thuộc search.length > 0 · cập nhật qua setSearch. E05484. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSearch('')}
                >
                  <Feather name="x" size={14} color={c.textSecondary} />
                </AnimatedPressable>
              )}
            </View>
            {draft.length > 0 && (
              <AnimatedPressable
                scaleTo={0.97}
                accessibilityLabel="Bỏ chọn tất cả tiện nghi"
                style={s.clearAllChip}
                /* hiển thị phụ thuộc draft.length > 0 · cập nhật qua setDraft. E05485. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDraft([])}
              >
                <Text style={s.clearAllText}>Bỏ chọn</Text>
              </AnimatedPressable>
            )}
          </View>

          <ScrollView
            style={s.sheetScroll}
            contentContainerStyle={{ gap: 18, paddingBottom: 12 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {groups.length === 0 ? (
              <View style={s.emptySearch}>
                <Feather name="search" size={22} color={c.textMuted} />
                <Text style={s.emptySearchText}>Không tìm thấy tiện nghi phù hợp.</Text>
              </View>
            ) : (
              groups.map(group => {
                const groupSelectedCount = group.keys.filter(k => selectedSet.has(k)).length;
                return (
                  <View key={group.id} style={{ gap: 8 }}>
                    <View style={s.groupHeaderRow}>
                      <Text style={s.groupHeaderTitle}>{group.title}</Text>
                      <Text style={s.groupHeaderCount}>
                        {groupSelectedCount}/{group.keys.length}
                      </Text>
                    </View>
                    <View style={{ gap: 8 }}>
                      {group.keys.map(key => {
                        const checked = selectedSet.has(key);
                        const label = roomAmenityLabel(key);
                        return (
                          <AnimatedPressable
                            key={key}
                            scaleTo={0.99}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked }}
                            accessibilityLabel={label}
                            style={[s.checkRow, checked && s.checkRowActive]}
                            /* hiển thị phụ thuộc nhánh của groups.length === 0 · xét prev.includes(key) · cập nhật qua setDraft. E05486 → H04693. */ onPress={() => toggleKey(key)}
                          >
                            <View style={[s.checkBox, checked && s.checkBoxActive]}>
                              {checked && <Feather name="check" size={13} color="#FFFFFF" />}
                            </View>
                            <Text
                              style={[
                                s.checkLabel,
                                checked && { color: c.forestInk, fontWeight: '700' },
                              ]}
                            >
                              {label}
                            </Text>
                          </AnimatedPressable>
                        );
                      })}
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>

          {/* Cancel vs Apply Footer */}
          <View style={s.sheetFooter}>
            <AnimatedPressable
              scaleTo={0.98}
              style={s.secondaryBtn}
              accessibilityLabel="Hủy thay đổi tiện nghi"
              /* onPress của AnimatedPressable chuyển tới onClose. E05487. */ onPress={onClose}
            >
              <Text style={s.secondaryBtnText}>Hủy</Text>
            </AnimatedPressable>
            <AnimatedPressable
              scaleTo={0.98}
              style={s.primaryBtn}
              accessibilityLabel={`Áp dụng ${draft.length} tiện nghi`}
              /* onPress của AnimatedPressable chuyển tới onApply, onClose. E05488. */ onPress={() => {
                onApply(draft);
                onClose();
              }}
            >
              <Feather name="check" size={16} color="#FFFFFF" />
              <Text style={s.primaryBtnText}>Áp dụng ({draft.length})</Text>
            </AnimatedPressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Editor Fullscreen Lightbox Modal (Server + Local Photos)                 */
/* -------------------------------------------------------------------------- */

/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ, phòng và tìm kiếm. */
export interface EditorPreviewPhotoItem {
  key: string;
  uri: string;
  requiresAuth: boolean;
  isCover: boolean;
  isNew: boolean;
  fileName?: string;
  canMakeCover: boolean;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «items.length === 0», «reduced», «activeItem.isNew».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «useRef», «useState».
 * Trả về cây giao diện cho React render.
 */
export function RoomTypePhotoFullscreenModal({
  items,
  initialIndex,
  imageToken,
  disabled,
  onClose,
  onMakeCover,
  onReplace,
  onRemove,
}: {
  items: EditorPreviewPhotoItem[];
  initialIndex: number;
  imageToken: string | null;
  disabled: boolean;
  onClose: () => void;
  onMakeCover: (item: EditorPreviewPhotoItem) => void;
  onReplace: (item: EditorPreviewPhotoItem) => void;
  onRemove: (item: EditorPreviewPhotoItem) => void;
}) {
  const reduced = useReducedMotionPreference();
  /* Giữ «listRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const listRef = useRef<FlatList<EditorPreviewPhotoItem>>(null);
  /* Giữ «target» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const target = useRef<number | null>(null);
  const safeInit = Math.min(Math.max(initialIndex, 0), Math.max(0, items.length - 1));
  /* Trạng thái «index» được cập nhật qua «setIndex». K04651 · Nơi đặt lại gồm move. */
  const [index, setIndex] = useState(safeInit);
  /* Trạng thái «viewport» được cập nhật qua «setViewport». */
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  if (items.length === 0) return null;
  const clampedIndex = Math.min(index, items.length - 1);
  const activeItem = items[clampedIndex];

  /*
   * Điểm gọi chính gồm «listRef.current.scrollToOffset».
   * Nhận «next: number» từ bên gọi.
   * Các lời gọi cập nhật gồm «setIndex».
   * H04695 nhận thao tác từ E05494, E05495.
   */
  const move = (next: number) => {
    const clamped = Math.min(items.length - 1, Math.max(0, next));
    target.current = clamped;
    setIndex(clamped);
    listRef.current?.scrollToOffset({
      offset: clamped * viewport.width,
      animated: !reduced,
    });
  };

  return (
    <Modal animationType={reduced ? 'none' : 'fade'} /* onRequestClose của Modal chuyển tới onClose. E05489. Tra nơi truyền E05523. */ onRequestClose={onClose}>
      <SafeAreaView style={s.viewerScreen}>
        <View style={s.viewerHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={s.viewerTitle}>
              Ảnh {clampedIndex + 1}/{items.length}
            </Text>
            {activeItem.isCover && (
              <View style={s.viewerCoverPill}>
                <Text style={s.viewerCoverPillText}>Ảnh đại diện</Text>
              </View>
            )}
            <View style={s.viewerSourcePill}>
              <Text style={s.viewerSourcePillText}>
                {activeItem.isNew ? 'Ảnh mới' : 'Đã lưu'}
              </Text>
            </View>
          </View>
          <AnimatedPressable
            accessibilityLabel="Đóng xem ảnh"
            style={s.closeBtn}
            /* onPress của AnimatedPressable chuyển tới onClose. E05490. Tra nơi truyền E05523. */ onPress={onClose}
          >
            <Feather name="x" size={22} color={c.forestInk} />
          </AnimatedPressable>
        </View>

        <View
          style={{ flex: 1 }}
          /* cập nhật qua setViewport. E05491. Setter cục bộ, xem effect khi giá trị đổi. */ onLayout={e => {
            const { width, height } = e.nativeEvent.layout;
            setViewport({ width, height });
          }}
        >
          {viewport.width > 0 && viewport.height > 0 && (
            <FlatList
              ref={listRef}
              key={`${viewport.width}:${viewport.height}:${items.length}`}
              data={items}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              initialScrollIndex={safeInit}
              keyExtractor={item => item.key}
              getItemLayout={(_, i) => ({
                length: viewport.width,
                offset: viewport.width * i,
                index: i,
              })}
              /* hiển thị phụ thuộc viewport.width > 0 && viewport.height > 0. E05492. */ onScrollBeginDrag={() => {
                target.current = null;
              }}
              /* hiển thị phụ thuộc viewport.width > 0 && viewport.height > 0 · cập nhật qua setIndex. E05493. */ onScroll={e => {
                const offset = e.nativeEvent.contentOffset.x / viewport.width;
                if (target.current != null) {
                  if (Math.abs(offset - target.current) < 0.02) {
                    setIndex(target.current);
                    target.current = null;
                  }
                  return;
                }
                setIndex(Math.min(items.length - 1, Math.max(0, Math.round(offset))));
              }}
              scrollEventThrottle={32}
              renderItem={({ item }) => (
                <View style={{ width: viewport.width, height: viewport.height, padding: 16 }}>
                  <Image
                    source={
                      item.requiresAuth && imageToken
                        ? { uri: item.uri, headers: { Authorization: `Bearer ${imageToken}` } }
                        : { uri: item.uri }
                    }
                    contentFit="contain"
                    cachePolicy={item.requiresAuth ? 'none' : 'memory-disk'}
                    style={{ width: '100%', height: '100%' }}
                  />
                </View>
              )}
            />
          )}
        </View>

        {items.length > 1 && (
          <View style={s.viewerNavRow}>
            <AnimatedPressable
              accessibilityLabel="Ảnh trước"
              disabled={clampedIndex === 0}
              style={[s.viewerNavBtn, clampedIndex === 0 && { opacity: 0.35 }]}
              /* khóa khi clampedIndex === 0 · hiển thị phụ thuộc items.length > 1 · cập nhật qua setIndex. E05494 → H04695. */ onPress={() => move(clampedIndex - 1)}
            >
              <Feather name="chevron-left" size={20} color={c.primary} />
            </AnimatedPressable>
            <Text style={s.viewerCaption} numberOfLines={1}>
              {activeItem.fileName || 'Vuốt ngang để chuyển ảnh'}
            </Text>
            <AnimatedPressable
              accessibilityLabel="Ảnh tiếp theo"
              disabled={clampedIndex === items.length - 1}
              style={[s.viewerNavBtn, clampedIndex === items.length - 1 && { opacity: 0.35 }]}
              /* khóa khi clampedIndex === items.length - 1 · hiển thị phụ thuộc items.length > 1 · cập nhật qua setIndex. E05495 → H04695. */ onPress={() => move(clampedIndex + 1)}
            >
              <Feather name="chevron-right" size={20} color={c.primary} />
            </AnimatedPressable>
          </View>
        )}

        {/* Contextual Actions for Active Photo */}
        <View style={s.viewerActionBar}>
          {activeItem.canMakeCover && (
            <AnimatedPressable
              scaleTo={0.97}
              disabled={disabled}
              style={s.viewerActionBtn}
              /* khóa khi disabled · hiển thị phụ thuộc activeItem.canMakeCover · cập nhật qua setIndex. E05496. Tra nơi truyền E05524, E04268. */ onPress={() => {
                onMakeCover(activeItem);
                setIndex(0);
              }}
            >
              <Feather name="star" size={15} color={c.primary} />
              <Text style={s.viewerActionText}>Đặt làm bìa</Text>
            </AnimatedPressable>
          )}
          <AnimatedPressable
            scaleTo={0.97}
            disabled={disabled}
            style={s.viewerActionBtn}
            /* khóa khi disabled. E05497. Tra nơi truyền E05523, E05525. */ onPress={() => {
              onClose();
              onReplace(activeItem);
            }}
          >
            <Feather name="refresh-cw" size={15} color={c.forestInk} />
            <Text style={s.viewerActionText}>Thay ảnh</Text>
          </AnimatedPressable>
          <AnimatedPressable
            scaleTo={0.97}
            disabled={disabled}
            style={[s.viewerActionBtn, s.viewerActionDanger]}
            /* khóa khi disabled · cập nhật qua setIndex. E05498. Tra nơi truyền E05526, E04268. */ onPress={() => {
              onRemove(activeItem);
              if (items.length <= 1) onClose();
              else if (clampedIndex >= items.length - 1) setIndex(Math.max(0, clampedIndex - 1));
            }}
          >
            <Feather name="trash-2" size={15} color={c.error} />
            <Text style={[s.viewerActionText, { color: c.error }]}>Xóa ảnh</Text>
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                      */
/* -------------------------------------------------------------------------- */

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 45, 41, 0.48)',
    justifyContent: 'flex-end',
  },
  backdropTap: {
    flex: 1,
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: authSpacing.xl,
    paddingTop: 10,
    paddingBottom: authSpacing.lg,
    maxHeight: '84%',
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: c.border,
    alignSelf: 'center',
    marginBottom: 10,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: c.forestInk,
  },
  sheetSub: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -10,
  },
  sheetScroll: {
    flexGrow: 0,
  },
  actionList: {
    gap: 8,
    paddingBottom: 4,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 58,
    borderRadius: authRadius.lg,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  actionItemDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 58,
    borderRadius: authRadius.lg,
    backgroundColor: c.errorBackground,
    borderWidth: 1,
    borderColor: '#F5C2C0',
  },
  actionIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconDanger: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FCE5E4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: c.forestInk,
  },
  actionLabelDanger: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: c.error,
  },
  actionHint: {
    fontSize: 12,
    lineHeight: 16,
    color: c.textSecondary,
    marginTop: 1,
  },
  countPill: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: authRadius.round,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  countPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  menuDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: c.border,
    marginVertical: 4,
  },
  deleteHeaderLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  deleteBadgeCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBadgeDanger: {
    backgroundColor: c.errorBackground,
  },
  deleteBadgeWarn: {
    backgroundColor: '#FEF6E7',
  },
  contextCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: c.background,
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: c.border,
    padding: 12,
  },
  contextIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contextTitle: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
    color: c.forestInk,
  },
  contextSub: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  bodyCopy: {
    fontSize: 14,
    lineHeight: 21,
    color: c.forestInk,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: c.background,
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: c.border,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600',
    color: c.textSecondary,
  },
  guardNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#EFF7F4',
    borderRadius: authRadius.md,
    padding: 12,
  },
  guardNoticeText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: c.primaryDark,
  },
  dangerWarningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: c.errorBackground,
    borderWidth: 1,
    borderColor: '#F5C2C0',
    borderRadius: authRadius.md,
    padding: 12,
  },
  dangerWarningText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: '#8E1F1F',
  },
  stackedFooter: {
    gap: 10,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
    marginTop: 8,
  },
  primaryFullBtn: {
    minHeight: 48,
    borderRadius: authRadius.lg,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryFullBtn: {
    minHeight: 46,
    borderRadius: authRadius.lg,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetFooter: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
    marginTop: 8,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: authRadius.lg,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  primaryBtn: {
    flex: 1.4,
    minHeight: 48,
    borderRadius: authRadius.lg,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dangerBtn: {
    flex: 1.4,
    minHeight: 48,
    borderRadius: authRadius.lg,
    backgroundColor: c.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  searchInputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: c.forestInk,
    paddingVertical: 8,
  },
  searchClearBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearAllChip: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.textSecondary,
  },
  emptySearch: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  emptySearchText: {
    fontSize: 13,
    color: c.textSecondary,
  },
  groupHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  groupHeaderTitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: c.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  groupHeaderCount: {
    fontSize: 12,
    fontWeight: '700',
    color: c.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  checkRowActive: {
    backgroundColor: '#EFF7F4',
    borderColor: c.primary,
  },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: c.textMuted,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  checkLabel: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: c.forestInk,
  },
  viewerScreen: {
    flex: 1,
    backgroundColor: c.background,
  },
  viewerHeader: {
    paddingHorizontal: authSpacing.xl,
    paddingVertical: authSpacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
  },
  viewerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  viewerCoverPill: {
    backgroundColor: c.primary,
    borderRadius: authRadius.round,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  viewerCoverPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  viewerSourcePill: {
    backgroundColor: c.softMint,
    borderRadius: authRadius.round,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  viewerSourcePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: c.primaryDark,
  },
  viewerNavRow: {
    paddingHorizontal: authSpacing.xl,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  viewerNavBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerCaption: {
    flex: 1,
    fontSize: 12,
    color: c.textSecondary,
    textAlign: 'center',
  },
  viewerActionBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: authSpacing.xl,
    paddingVertical: authSpacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
    backgroundColor: c.surface,
  },
  viewerActionBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  viewerActionDanger: {
    backgroundColor: c.errorBackground,
    borderColor: '#F5C2C0',
  },
  viewerActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.forestInk,
  },
});
