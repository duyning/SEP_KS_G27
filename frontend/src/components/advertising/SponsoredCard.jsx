/*
 * Module Quảng cáo · Khung Card dùng chung trong lưới 3 cột cho mọi cấp độ (Cao cấp phụ, Nổi bật, Cơ bản, Thường).
 */
export default function SponsoredCard({
  ad,
  children,
  cardRef,
  className = '',
  id,
  dataId,
  tabIndex,
  onClick,
}) {
  const tier = ad?.tier || 'NORMAL';
  const style = ad?.style || 'DEFAULT';
  const tierClass = ad?.cardClass || 'nh-adcard--normal';

  return (
    <article
      ref={cardRef}
      id={id}
      data-id={dataId}
      tabIndex={tabIndex}
      data-ad-style={style}
      data-ad-tier={tier}
      className={`nh-adcard ${tierClass}${className ? ` ${className}` : ''}`}
      onClick={onClick}
    >
      {children}
    </article>
  );
}
