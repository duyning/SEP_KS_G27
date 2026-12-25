/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý cộng đồng.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «community.ts».
 * Được tham chiếu từ «[postId].tsx», «create.tsx», «community-post-card.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «marksToTextStyle», «renderInline», «renderBlocks», «CommunityRichText», «doc», «walk», «CommunityFormatToolbar».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * community-rich-text.tsx · F01022 · docs/modules/M08.md.
 */
import { useMemo, useState } from 'react';
import { StyleSheet, Text, type TextStyle, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import {
  DEFAULT_TOOLBAR_FORMAT,
  readPostDocument,
  type RichTextMark,
  type RichTextNode,
  type RichTextSize,
  type ToolbarFormatState,
} from '@/services/community';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!marks?.length», «m.type === 'bold'», «m.type === 'italic'».
 * Nhận «marks?: RichTextMark[]» từ bên gọi.
 * Điểm gọi trong mã gồm «renderInline», «CommunityRichText».
 * H04354 được tham chiếu từ renderInline, CommunityRichText.
 */
function marksToTextStyle(marks?: RichTextMark[]): TextStyle {
  if (!marks?.length) return {};
  let bold = false;
  let italic = false;
  let underline = false;
  let fontSize: number | undefined;
  let lineHeight: number | undefined;
  for (const m of marks) {
    if (m.type === 'bold') bold = true;
    if (m.type === 'italic') italic = true;
    if (m.type === 'underline') underline = true;
    if (m.type === 'textStyle') {
      if (m.attrs?.fontSize === '13px') {
        fontSize = 13;
        lineHeight = 19;
      } else if (m.attrs?.fontSize === '18px') {
        fontSize = 17.5;
        lineHeight = 25;
      }
    }
  }
  return {
    ...(bold ? { fontWeight: '700' as const } : {}),
    ...(italic ? { fontStyle: 'italic' as const } : {}),
    ...(underline ? { textDecorationLine: 'underline' as const } : {}),
    ...(fontSize !== undefined ? { fontSize, lineHeight } : {}),
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!nodes?.length», «node.type === 'hardBreak'», «node.type === 'text'».
 * Nhận «nodes: RichTextNode[] | undefined», «keyPrefix: string» từ bên gọi.
 * Điểm gọi chính gồm «nodes.map», «marksToTextStyle».
 * Trả về cây giao diện cho React render.
 * Điểm gọi trong mã gồm «renderBlocks».
 * H04355 được tham chiếu từ renderBlocks.
 */
function renderInline(nodes: RichTextNode[] | undefined, keyPrefix: string) {
  if (!nodes?.length) return null;
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    if (node.type === 'hardBreak') return '\n';
    if (node.type === 'text') {
      return (
        <Text key={key} style={marksToTextStyle(node.marks)}>
          {node.text}
        </Text>
      );
    }
    return null;
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!nodes?.length», «node.type === 'paragraph'», «node.type === 'bulletList' || node.type === 'orderedList'».
 * Nhận «nodes: RichTextNode[] | undefined», «keyPrefix: string», «depth = 0» từ bên gọi.
 * Điểm gọi chính gồm «nodes.map», «renderInline», «map», «renderBlocks».
 * Trả về cây giao diện cho React render.
 * Điểm gọi trong mã gồm «CommunityRichText».
 * H04356 được tham chiếu từ CommunityRichText.
 */
function renderBlocks(nodes: RichTextNode[] | undefined, keyPrefix: string, depth = 0) {
  if (!nodes?.length) return null;
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    if (node.type === 'paragraph') {
      return (
        <Text key={key} style={s.paragraph}>
          {renderInline(node.content, key)}
        </Text>
      );
    }
    if (node.type === 'bulletList' || node.type === 'orderedList') {
      const ordered = node.type === 'orderedList';
      return (
        <View key={key} style={[s.listBlock, depth > 0 && { paddingLeft: 14 }]}>
          {(node.content || []).map((item, itemIdx) => (
            <View key={`${key}-li-${itemIdx}`} style={s.listItem}>
              <Text style={s.listMarker}>{ordered ? `${itemIdx + 1}.` : '•'}</Text>
              <View style={{ flex: 1, gap: 4 }}>
                {renderBlocks(item.content, `${key}-li-${itemIdx}`, depth + 1)}
              </View>
            </View>
          ))}
        </View>
      );
    }
    return null;
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «previewLines && previewLines > 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [content, contentFormat]».
 * Điểm gọi chính gồm «readPostDocument», «walk», «marksToTextStyle», «content.trim», «renderBlocks».
 * Trả về cây giao diện cho React render.
 */
/**
 * Safely renders backend CommunityPostFormatting JSON or legacy text formatting
 * using pure React Native primitives (never executes HTML or scripts).
 */
export function CommunityRichText({
  content,
  contentFormat,
  previewLines,
}: {
  content: string;
  contentFormat?: string | null;
  previewLines?: number;
}) {
  /* Tính lại «doc» khi phụ thuộc thay đổi, gồm «content», «contentFormat». */
  /* Điểm gọi chính gồm «readPostDocument». */
  const doc = useMemo(
    () => readPostDocument(content, contentFormat),
    [content, contentFormat]
  );

  if (previewLines && previewLines > 0) {
    // Compact feed preview preserving inline styles across lines without vertical bloat
    const firstMarks = (() => {
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «!node», «node.type === 'text'», «found».
       * Nhận «node?: RichTextNode» từ bên gọi.
       * Điểm gọi chính gồm «walk».
       * Điểm gọi trong mã gồm «CommunityRichText».
       * H04359 được tham chiếu từ CommunityRichText.
       */
      const walk = (node?: RichTextNode): RichTextMark[] | undefined => {
        if (!node) return undefined;
        if (node.type === 'text') return node.marks;
        for (const ch of node.content || []) {
          const found = walk(ch);
          if (found) return found;
        }
        return undefined;
      };
      return walk(doc);
    })();
    return (
      <Text
        numberOfLines={previewLines}
        style={[s.previewText, marksToTextStyle(firstMarks)]}
      >
        {content.trim()}
      </Text>
    );
  }

  return <View style={s.docWrap}>{renderBlocks(doc.content, 'doc')}</View>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value.fontSize === 'small'», «value.fontSize === 'large'», «expanded».
 * Nhận «{ value, onChange, }: { value: ToolbarFormatState onChange: (next: ToolbarFormatState) => void }» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 * Trả về cây giao diện cho React render.
 */
export function CommunityFormatToolbar({
  value,
  onChange,
}: {
  value: ToolbarFormatState;
  onChange: (next: ToolbarFormatState) => void;
}) {
  /* Trạng thái «expanded» được cập nhật qua «setExpanded». K04258 · Ban đầu false. true là mở rộng, false là thu gọn. */
  const [expanded, setExpanded] = useState(false);

  const hasActive =
    value.fontSize !== 'normal' ||
    value.bold ||
    value.italic ||
    value.underline ||
    value.listMode !== 'none';

  /* Điểm gọi chính gồm «triggerHaptic», «order.indexOf», «onChange». H04361 nhận thao tác từ E04660. */
  const cycleFontSize = () => {
    void triggerHaptic('selection');
    const order: RichTextSize[] = ['small', 'normal', 'large'];
    const next = order[(order.indexOf(value.fontSize) + 1) % order.length];
    onChange({ ...value, fontSize: next });
  };

  const sizeLabel =
    value.fontSize === 'small' ? 'Nhỏ' : value.fontSize === 'large' ? 'Lớn' : 'Thường';

  return (
    <View style={s.toolbarBox}>
      <AnimatedPressable
        style={s.toolbarToggle}
        accessibilityLabel="Mở hoặc thu gọn thanh định dạng văn bản"
        /* cập nhật qua setExpanded. E04659 → H04970. */ onPress={() => {
          void triggerHaptic('selection');
          setExpanded(v => !v);
        }}
      >
        <View style={s.toolbarToggleLeft}>
          <Feather name="type" size={14} color={c.primary} />
          <Text style={s.toolbarToggleText}>Định dạng văn bản</Text>
          {hasActive && <View style={s.activeDot} />}
        </View>
        <Feather
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={c.textSecondary}
        />
      </AnimatedPressable>

      {expanded && (
        <View style={s.toolsRow}>
          <AnimatedPressable
            style={[s.toolBtn, value.fontSize !== 'normal' && s.toolBtnActive]}
            accessibilityLabel={`Cỡ chữ: ${sizeLabel}`}
            /* hiển thị phụ thuộc expanded. E04660 → H04361. Tra nơi truyền E03854. */ onPress={cycleFontSize}
          >
            <Text style={[s.toolText, value.fontSize !== 'normal' && s.toolTextActive]}>
              Cỡ: {sizeLabel}
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={[s.toolBtn, value.bold && s.toolBtnActive]}
            accessibilityLabel="In đậm"
            accessibilityState={{ selected: value.bold }}
            /* hiển thị phụ thuộc expanded. E04661 → H04970. Tra nơi truyền E03854. */ onPress={() => {
              void triggerHaptic('selection');
              onChange({ ...value, bold: !value.bold });
            }}
          >
            <Text style={[s.toolText, { fontWeight: '800' }, value.bold && s.toolTextActive]}>
              B
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={[s.toolBtn, value.italic && s.toolBtnActive]}
            accessibilityLabel="In nghiêng"
            accessibilityState={{ selected: value.italic }}
            /* hiển thị phụ thuộc expanded. E04662 → H04970. Tra nơi truyền E03854. */ onPress={() => {
              void triggerHaptic('selection');
              onChange({ ...value, italic: !value.italic });
            }}
          >
            <Text style={[s.toolText, { fontStyle: 'italic' }, value.italic && s.toolTextActive]}>
              I
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={[s.toolBtn, value.underline && s.toolBtnActive]}
            accessibilityLabel="Gạch chân"
            accessibilityState={{ selected: value.underline }}
            /* hiển thị phụ thuộc expanded. E04663 → H04970. Tra nơi truyền E03854. */ onPress={() => {
              void triggerHaptic('selection');
              onChange({ ...value, underline: !value.underline });
            }}
          >
            <Text
              style={[
                s.toolText,
                { textDecorationLine: 'underline' },
                value.underline && s.toolTextActive,
              ]}
            >
              U
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={[s.toolBtn, value.listMode === 'bullet' && s.toolBtnActive]}
            accessibilityLabel="Danh sách gạch đầu dòng"
            accessibilityState={{ selected: value.listMode === 'bullet' }}
            /* hiển thị phụ thuộc expanded. E04664 → H04970. Tra nơi truyền E03854. */ onPress={() => {
              void triggerHaptic('selection');
              onChange({
                ...value,
                listMode: value.listMode === 'bullet' ? 'none' : 'bullet',
              });
            }}
          >
            <Feather
              name="list"
              size={14}
              color={value.listMode === 'bullet' ? '#FFFFFF' : c.forestInk}
            />
          </AnimatedPressable>

          <AnimatedPressable
            style={[s.toolBtn, value.listMode === 'ordered' && s.toolBtnActive]}
            accessibilityLabel="Danh sách đánh số"
            accessibilityState={{ selected: value.listMode === 'ordered' }}
            /* hiển thị phụ thuộc expanded. E04665 → H04970. Tra nơi truyền E03854. */ onPress={() => {
              void triggerHaptic('selection');
              onChange({
                ...value,
                listMode: value.listMode === 'ordered' ? 'none' : 'ordered',
              });
            }}
          >
            <Text
              style={[
                s.toolText,
                value.listMode === 'ordered' && s.toolTextActive,
              ]}
            >
              1.
            </Text>
          </AnimatedPressable>

          {hasActive && (
            <AnimatedPressable
              style={s.toolBtn}
              accessibilityLabel="Xóa định dạng"
              /* hiển thị phụ thuộc hasActive. E04666 → H04970. Tra nơi truyền E03854. */ onPress={() => {
                void triggerHaptic('selection');
                onChange({ ...DEFAULT_TOOLBAR_FORMAT });
              }}
            >
              <Feather name="rotate-ccw" size={13} color={c.textSecondary} />
            </AnimatedPressable>
          )}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  docWrap: {
    gap: 8,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 23,
    color: c.forestInk,
  },
  previewText: {
    fontSize: 14,
    lineHeight: 20.5,
    color: c.textSecondary,
  },
  listBlock: {
    gap: 6,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  listMarker: {
    fontSize: 14.5,
    lineHeight: 23,
    fontWeight: '700',
    color: c.primary,
    minWidth: 16,
  },
  toolbarBox: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    overflow: 'hidden',
  },
  toolbarToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  toolbarToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  toolbarToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: c.primary,
  },
  toolsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 10,
    paddingBottom: 10,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#E9EFEA',
  },
  toolBtn: {
    minWidth: 36,
    height: 34,
    paddingHorizontal: 10,
    borderRadius: authRadius.sm,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolBtnActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  toolText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
  },
  toolTextActive: {
    color: '#FFFFFF',
  },
});
