import { BriefcaseBusiness, House, UsersRound } from 'lucide-react';
import { AD_PACKAGE_CATEGORY_META } from '../../../services/ad-packages-view.js';

const TYPE_ICONS = {
  House,
  BriefcaseBusiness,
  Users: UsersRound,
  UsersRound,
};

export default function AdvertisingTypeTabs({
  selectedType,
  onSelectType,
  categoryStats,
  loading = false,
}) {
  function handleTabKey(event, index) {
    const count = AD_PACKAGE_CATEGORY_META.length;
    const next = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index + count - 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next == null) return;
    event.preventDefault();
    onSelectType(AD_PACKAGE_CATEGORY_META[next].targetType);
    event.currentTarget.parentElement.children[next].focus();
  }

  return (
    <div
      className="nh-adpkg-segmented"
      role="tablist"
      aria-label="Phân loại gói quảng cáo theo đối tượng"
    >
      {AD_PACKAGE_CATEGORY_META.map((category, index) => {
        const Icon = TYPE_ICONS[category.iconKey] || House;
        const selected = category.targetType === selectedType;
        const stats = categoryStats?.[category.targetType] || { total: 0, active: 0 };

        return (
          <button
            key={category.targetType}
            type="button"
            role="tab"
            id={`nh-adpkg-tab-${category.targetType}`}
            aria-selected={selected}
            aria-label={loading ? category.label : `${category.label}, ${stats.total} gói`}
            tabIndex={selected ? 0 : -1}
            onKeyDown={event => handleTabKey(event, index)}
            aria-controls="nh-adpkg-panel"
            className={`nh-adpkg-seg-item${selected ? ' is-active' : ''}`}
            onClick={() => onSelectType(category.targetType)}
          >
            <span className="nh-adpkg-seg-icon" aria-hidden="true">
              <Icon size={17} strokeWidth={1.9} />
            </span>
            <span className="nh-adpkg-seg-title">{category.label}</span>
            <span className="nh-adpkg-seg-short">{category.shortLabel}</span>
            <span className="nh-adpkg-seg-count">{loading ? '—' : stats.total}</span>
          </button>
        );
      })}
    </div>
  );
}
