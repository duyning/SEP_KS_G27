import L from 'leaflet';

export function bindMobileSearchMap(map, { center, zoom, send, setLayer }) {
  const markerLayer = L.layerGroup().addTo(map);
  const originLayer = L.layerGroup().addTo(map);
  const userLayer = L.layerGroup().addTo(map);
  let programmatic = false;
  let latestGroups = [];
  let latestSelectedId = null;
  let latestOrigin = null;

  function escapeHtml(text) {
    return String(text || '').replace(/[&<>"']/g, function(ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function clusterGroups(groups, zoom) {
    if (!groups || !groups.length) return [];
    if (zoom >= 16 || groups.length <= 2) {
      return groups.map(function(g) { return { kind: 'pin', id: g.id, point: g.point, group: g }; });
    }
    var z = Math.max(3, Math.min(16, zoom));
    var threshold = 0.00055 * Math.pow(2, 16 - z);
    var thresholdSq = threshold * threshold;
    var buckets = [];
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      var match = null;
      for (var j = 0; j < buckets.length; j++) {
        var b = buckets[j];
        var dLat = g.point.latitude - b.lat;
        var dLng = g.point.longitude - b.lng;
        if (dLat * dLat + dLng * dLng <= thresholdSq) { match = b; break; }
      }
      if (match) {
        match.members.push(g);
        var n = match.members.length;
        match.lat = match.members.reduce(function(s, x) { return s + x.point.latitude; }, 0) / n;
        match.lng = match.members.reduce(function(s, x) { return s + x.point.longitude; }, 0) / n;
      } else {
        buckets.push({ lat: g.point.latitude, lng: g.point.longitude, members: [g] });
      }
    }
    return buckets.map(function(b, idx) {
      if (b.members.length === 1) {
        var single = b.members[0];
        return { kind: 'pin', id: single.id, point: single.point, group: single };
      }
      var prices = b.members.map(function(m) { return m.minPrice; }).filter(function(p) { return p > 0; });
      var minPrice = prices.length ? Math.min.apply(null, prices) : 0;
      var propCount = b.members.reduce(function(s, m) { return s + (m.propertyCount || 1); }, 0);
      var tr = minPrice > 0 ? (minPrice / 1000000).toFixed(minPrice % 1000000 === 0 ? 0 : 1).replace('.', ',') + ' tr' : '';
      return {
        kind: 'cluster',
        id: 'c-' + idx,
        point: { latitude: b.lat, longitude: b.lng },
        members: b.members,
        propertyCount: propCount,
        priceLabel: tr ? 'Từ ' + tr : propCount + ' nhà trọ'
      };
    });
  }

  // Vẽ lại các ghim kết quả trên bản đồ nhúng khi dữ liệu hoặc mức thu phóng thay đổi.
  function renderMarkers() {
    markerLayer.clearLayers();
    var zoom = map.getZoom();
    var items = clusterGroups(latestGroups, zoom);
    items.forEach(function(item) {
      if (item.kind === 'cluster') {
        var icon = L.divIcon({
          className: 'nh-pin-wrap',
          html: '<div class="nh-cluster"><span class="nh-cluster-count">' + item.propertyCount + '</span><span>' + escapeHtml(item.priceLabel) + '</span></div>',
          iconSize: [0, 0]
        });
        var cm = L.marker([item.point.latitude, item.point.longitude], { icon: icon, zIndexOffset: 200 });
        cm.on('click', function() {
          programmatic = true;
          var bounds = L.latLngBounds(item.members.map(function(m) { return [m.point.latitude, m.point.longitude]; }));
          map.fitBounds(bounds, { padding: [56, 56], maxZoom: Math.min(17, zoom + 2), animate: true });
          setTimeout(function() { programmatic = false; }, 400);
        });
        markerLayer.addLayer(cm);
      } else {
        var g = item.group;
        var selected = latestSelectedId === g.id;
        var countHtml = g.roomTypeCount > 1 ? '<span class="nh-pin-badge">' + g.roomTypeCount + '</span>' : '';
        var cls = 'nh-pin' + (selected ? ' is-selected' : '') + (g.availableRoomsTotal <= 0 ? ' is-empty' : '');
        var pIcon = L.divIcon({
          className: 'nh-pin-wrap',
          html: '<div class="' + cls + '"><span class="nh-pin-dot"></span><span>' + escapeHtml(g.priceLabel) + '</span>' + countHtml + '</div>',
          iconSize: [0, 0]
        });
        var pm = L.marker([g.point.latitude, g.point.longitude], {
          icon: pIcon,
          zIndexOffset: selected ? 1000 : 100
        });
        pm.on('click', function() {
          latestSelectedId = g.id;
          renderMarkers();
          send({ type: 'select-group', groupId: g.id });
        });
        markerLayer.addLayer(pm);
      }
    });
  }

  function renderOrigin() {
    originLayer.clearLayers();
    if (!latestOrigin) return;
    var latLng = [latestOrigin.originLat, latestOrigin.originLng];
    L.circleMarker(latLng, {
      radius: 7, color: '#FFFFFF', weight: 2.5, fillColor: '#086B62', fillOpacity: 1
    }).addTo(originLayer);
    if (latestOrigin.radiusKm && latestOrigin.radiusKm > 0) {
      L.circle(latLng, {
        radius: latestOrigin.radiusKm * 1000,
        color: '#086B62', weight: 1.5, dashArray: '6 4',
        fillColor: '#086B62', fillOpacity: 0.08
      }).addTo(originLayer);
    }
  }

  function emitBounds(userInitiated) {
    var b = map.getBounds();
    send({
      type: 'viewport-moved',
      userInitiated: Boolean(userInitiated),
      zoom: map.getZoom(),
      bounds: {
        north: b.getNorth(),
        south: b.getSouth(),
        east: b.getEast(),
        west: b.getWest()
      }
    });
  }

  map.on('zoomend', function() {
    renderMarkers();
    if (!programmatic) emitBounds(true);
  });
  map.on('dragend', function() {
    programmatic = false;
    emitBounds(true);
  });
  map.on('click', function() {
    if (latestSelectedId) {
      latestSelectedId = null;
      renderMarkers();
      send({ type: 'select-group', groupId: null });
    }
  });

  const bridge = {
    updateData: function(payload) {
      latestGroups = Array.isArray(payload.groups) ? payload.groups : [];
      latestSelectedId = payload.selectedGroupId || null;
      latestOrigin = payload.origin || null;
      renderOrigin();
      renderMarkers();
      if (payload.fitToData) {
        bridge.fitAll(false);
      }
    },
    selectGroup: function(groupId, panTo) {
      latestSelectedId = groupId || null;
      renderMarkers();
      if (panTo && groupId) {
        var target = latestGroups.find(function(g) { return g.id === groupId; });
        if (target) {
          programmatic = true;
          map.setView([target.point.latitude, target.point.longitude], Math.max(map.getZoom(), 16), { animate: true });
          setTimeout(function() { programmatic = false; }, 380);
        }
      }
    },
    fitAll: function(animate) {
      programmatic = true;
      var pts = latestGroups.map(function(g) { return [g.point.latitude, g.point.longitude]; });
      if (latestOrigin) pts.push([latestOrigin.originLat, latestOrigin.originLng]);
      if (pts.length === 1) {
        map.setView(pts[0], 16, { animate: Boolean(animate) });
      } else if (pts.length > 1) {
        map.fitBounds(pts, { paddingTopLeft: [44, 72], paddingBottomRight: [44, 180], maxZoom: 16, animate: Boolean(animate) });
      } else {
        map.setView(center, zoom, { animate: Boolean(animate) });
      }
      setTimeout(function() { programmatic = false; renderMarkers(); }, 420);
    },
    zoomIn: function() { programmatic = true; map.zoomIn(1); setTimeout(function() { programmatic = false; }, 320); },
    zoomOut: function() { programmatic = true; map.zoomOut(1); setTimeout(function() { programmatic = false; }, 320); },
    setLayer,
    locateUser: function() {
      if (!window.isSecureContext) {
        send({ type: 'locate-error', message: 'Định vị cần trang bản đồ HTTPS. Bạn vẫn có thể kéo bản đồ để chọn khu vực.' });
        return;
      }
      if (!navigator.geolocation) {
        send({ type: 'locate-error', code: 'unsupported', message: 'Thiết bị không hỗ trợ định vị trên bản đồ.' });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        function(pos) {
          var lat = pos.coords.latitude;
          var lng = pos.coords.longitude;
          userLayer.clearLayers();
          L.circleMarker([lat, lng], {
            radius: 8, color: '#FFFFFF', weight: 3, fillColor: '#2563EB', fillOpacity: 1
          }).addTo(userLayer);
          programmatic = true;
          map.setView([lat, lng], 15, { animate: true });
          setTimeout(function() { programmatic = false; }, 400);
          send({ type: 'locate-result', latitude: lat, longitude: lng });
        },
        function(err) {
          var denied = err && err.code === 1;
          send({
            type: 'locate-error',
            code: denied ? 'denied' : 'unavailable',
            message: denied
              ? 'Bạn đã từ chối quyền vị trí. Bạn vẫn có thể chọn khu vực hoặc tìm theo địa chỉ thủ công.'
              : 'Chưa xác định được vị trí hiện tại. Vui lòng thử lại hoặc chọn khu vực thủ công.'
          });
        },
        { enableHighAccuracy: false, timeout: 9000, maximumAge: 60000 }
      );
    }
  };

  return bridge;
}
