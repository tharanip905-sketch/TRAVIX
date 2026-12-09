export function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function calculateBearingDegrees(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const lam1 = toRad(lon1);
  const lam2 = toRad(lon2);
  const y = Math.sin(lam2 - lam1) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(lam2 - lam1);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function bearingToCardinal(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

export function buildGoogleMapsDirectionsUrl(origin, destination, mode = 'driving') {
  const travelmode = mode === 'walking' ? 'walking' : 'driving';
  const destStr = `${destination.lat},${destination.lng}`;
  if (origin && typeof origin.lat === 'number' && typeof origin.lng === 'number') {
    return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destStr}&travelmode=${travelmode}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${destStr}&travelmode=${travelmode}`;
}

export function buildGoogleMapsLocationShareUrl(lat, lng) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export async function searchDestinations(query) {
  const q = String(query || '').trim();
  if (!q) return [];
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Geocoding failed (HTTP ${res.status})`);
  const items = await res.json();
  return (items || []).map((item) => ({
    id: `nom-${item.place_id}`,
    name: item.display_name,
    shortName: item.display_name.split(',')[0],
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
    type: item.type,
  }));
}

export async function fetchOsrmRoute(origin, destination, mode = 'driving') {
  const profile = mode === 'walking' ? 'foot' : 'driving';
  const url = `https://router.project-osrm.org/route/v1/${profile}/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&steps=true`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Routing service HTTP ${res.status}`);
  const data = await res.json();
  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    throw new Error('No road/path route found between these coordinates');
  }
  const route = data.routes[0];
  const steps = (route.legs?.[0]?.steps || []).map((st) => ({
    instruction: st.maneuver?.type
      ? `${st.maneuver.type.replace(/-/g, ' ')} ${st.maneuver.modifier || ''} ${st.name ? `onto ${st.name}` : ''}`.trim()
      : st.name || 'Continue',
    distanceMeters: st.distance,
    durationSeconds: st.duration,
  }));
  return {
    distanceKm: route.distance / 1000,
    durationMinutes: route.duration / 60,
    coordinates: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    steps,
    provider: 'OSRM (OpenStreetMap Routing)',
  };
}

export function formatDuration(minutes) {
  if (!Number.isFinite(minutes) || minutes < 0) return '—';
  const totalMins = Math.round(minutes);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return h > 0 ? `${h} hr ${m} min` : `${m} min`;
}
