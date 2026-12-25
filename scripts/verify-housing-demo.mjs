// Read-only smoke test for the local NestHub housing fixtures.
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:5173';
async function data(path) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  return (await response.json()).data;
}
function required(obj, fields) {
  for (const field of fields.split(' ')) {
    const value = obj[field];
    assert(value != null && String(value).trim(), 'Missing ' + field + ' for ' + JSON.stringify(obj).slice(0, 110));
  }
}
const homes = (await data('/api/public/properties')).filter(h => h.name.endsWith(' (mẫu)'));
assert.equal(homes.length, 12);
assert.equal(new Set(homes.map(h => h.commune)).size, 6);
assert.equal(new Set(homes.map(h => h.propertyType)).size, 4);
const available = new Set();
for (let page = 0; ; page++) {
  const result = await data('/api/properties/search?size=6&availableOnly=true&page=' + page);
  result.items.forEach(item => available.add(item.roomTypeId));
  if (page + 1 >= result.totalPages) break;
}
const assets = new Set(), gallery = new Set(), modes = new Set();
let types = 0, rooms = 0, vacant = 0;
for (const h of homes) {
  required(h, 'propertyId name address commune propertyType description photos amenities rules minPrice totalRooms vacantRooms distanceToFptMeters');
  assert.equal(h.roomTypes.length, 2);
  assert.equal(h.vacantRooms, h.roomTypes.reduce((sum,t) => sum+t.vacantRooms,0));
  assert.equal(h.totalRooms, h.roomTypes.reduce((sum,t) => sum+t.totalRooms,0));
  rooms += h.totalRooms;
  vacant += h.vacantRooms;
  h.photos.forEach(url => assets.add(url));
  for (const t of h.roomTypes) {
    assert(available.has(t.roomTypeId), 'Missing in search: ' + t.name);
    const detail = await data('/api/properties/' + h.propertyId + '/room-types/' + t.roomTypeId + '/details');
    required(detail, 'summary gallery capacity deposit electricityPrice waterPrice internetPrice servicePrice description propertyDescription amenities propertyAmenities selectedRules rules publishedAt mapUrl nearby reviews similar publicContact propertyGallery roomTypes');
    required(detail.publicContact, 'phone zaloPhone hostName');
    required(detail.summary, 'propertyName roomTypeName address imageUrl price areaSqm latitude longitude availabilityConfirmedAt waterCalculationMethod');
    assert.equal(detail.summary.availabilityConfirmationStatus, 'CURRENT');
    assert.equal(detail.summary.price, t.price);
    assert.equal(detail.summary.availableRooms, t.vacantRooms);
    assert.equal(detail.summary.waterCalculationMethod, t.waterCalculationMethod);
    assert.equal(detail.roomTypes.length, 2);
    assert.equal(detail.propertyGallery.length, 3);
    assert(detail.gallery.length >= 3 && detail.gallery.length <= 5);
    assert.equal(detail.summary.imageUrl, detail.gallery[0].url);
    assert(detail.reviews.totalReviews >= 1);
    assert(t.vacantRooms > 0);
    modes.add(t.waterCalculationMethod);
    [...detail.gallery, ...detail.propertyGallery].forEach(photo => {
      gallery.add(photo.url);
      assets.add(photo.url);
    });
    types++;
  }
}
assert.equal(modes.size, 3);
for (const url of assets) {
  assert.match(url, /^\/api\//);
  const res = await fetch(base + url);
  assert.equal(res.status, 200, url);
  assert.match(res.headers.get('content-type'), /^image\/jpeg/, url);
  const image = new Uint8Array(await res.arrayBuffer());
  assert(image.length >= 1024 && image[0] === 255 && image[1] === 216, url);
}
console.log({homes:homes.length, types, rooms, vacant, gallery:gallery.size, imageRoutes:assets.size});
