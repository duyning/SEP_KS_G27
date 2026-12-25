/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «community-prototype.js», «retry-read.js».
 * Được tham chiếu từ «CommunityPrototype.jsx», «useCommunityFeed.js», «community-feed.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «readFeedFilters», «appendFeedPosts».
 * community-feed.js · F00554 · docs/modules/M08.md.
 */
import { communityCategories, communitySorts, communityZones } from './community-prototype.js';

export {retryRead as retryFeedRead} from './retry-read.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «communityCategories.some(([key]) => key === params.get('category'))», «communityZones.some(([key]) => key === params.get('location'))», «communitySorts.some(([key]) => key === params.get('sort'))».
 * Nhận «params» từ bên gọi.
 * Điểm gọi chính gồm «communityCategories.some», «params.get», «slice», «communityZones.some», «communitySorts.some».
 * H02694 được tham chiếu từ CommunityPrototype, useCommunityFeed.
 */
export function readFeedFilters(params) {
  return {
    category: communityCategories.some(([key]) => key === params.get('category')) ? params.get('category') : 'ALL',
    q: (params.get('q') || '').slice(0, 200),
    location: communityZones.some(([key]) => key === params.get('location')) ? params.get('location') : 'all',
    sort: communitySorts.some(([key]) => key === params.get('sort')) ? params.get('sort') : 'newest',
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «ids.has(post.id)».
 * Nhận «existing», «incoming» từ bên gọi.
 * Điểm gọi chính gồm «existing.map», «incoming.filter», «ids.has», «ids.add».
 * H02695 được tham chiếu từ useCommunityFeed, refreshFromLive.
 */
export function appendFeedPosts(existing, incoming) {
  const ids = new Set(existing.map(post => post.id));
  return [...existing, ...incoming.filter(post => {
    if (ids.has(post.id)) return false;
    ids.add(post.id);
    return true;
  })];
}
