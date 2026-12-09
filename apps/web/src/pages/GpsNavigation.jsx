import React, { useState, useEffect, useRef, useMemo } from 'react';
import L from 'leaflet';
import {
  Navigation,
  MapPin,
  Search,
  LocateFixed,
  Car,
  Footprints,
  ExternalLink,
  Share2,
  Compass,
  Star,
  Clock,
  Trash2,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import {
  searchDestinations,
  fetchOsrmRoute,
  haversineDistanceKm,
  calculateBearingDegrees,
  bearingToCardinal,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsLocationShareUrl,
  formatDuration,
} from '@travix/shared';
import { useTravix } from '../context/TravixContext';

export function GpsNavigation() {
  const { places, savePlace, removePlace, addHistory } = useTravix();

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const currentMarkerRef = useRef(null);
  const destMarkerRef = useRef(null);
  const routeLineRef = useRef(null);

  const [currentLoc, setCurrentLoc] = useState(null); // { lat, lng, accuracy }
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [destination, setDestination] = useState(null); // { name, lat, lng }
  const [travelMode, setTravelMode] = useState('driving'); // 'driving' | 'walking'
  const [routeData, setRouteData] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState('');

  const [compassHeading, setCompassHeading] = useState(null);
  const [compassSupported, setCompassSupported] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Initialize Leaflet interactive map without forcing GPS permission
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [20.5937, 78.9629], // Neutral world/India center until user locates or picks destination
      zoom: 5,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      setDestination({
        name: `Pinned Point (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        shortName: `Pin (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
        lat,
        lng,
      });
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update markers and route polyline on map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (currentMarkerRef.current) {
      currentMarkerRef.current.remove();
      currentMarkerRef.current = null;
    }
    if (currentLoc) {
      currentMarkerRef.current = L.circleMarker([currentLoc.lat, currentLoc.lng], {
        radius: 9,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: '#00D4FF',
        fillOpacity: 1,
      })
        .bindPopup('Your Detected Location')
        .addTo(map);
    }

    if (destMarkerRef.current) {
      destMarkerRef.current.remove();
      destMarkerRef.current = null;
    }
    if (destination) {
      destMarkerRef.current = L.circleMarker([destination.lat, destination.lng], {
        radius: 9,
        color: '#020024',
        weight: 2.5,
        fillColor: '#F59E0B',
        fillOpacity: 1,
      })
        .bindPopup(destination.shortName || destination.name)
        .addTo(map);
    }

    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }
    if (routeData?.coordinates?.length) {
      routeLineRef.current = L.polyline(routeData.coordinates, {
        color: '#00D4FF',
        weight: 5,
        opacity: 0.9,
      }).addTo(map);
      map.fitBounds(routeLineRef.current.getBounds(), { padding: [40, 40] });
    } else if (currentLoc && destination) {
      map.fitBounds(
        [
          [currentLoc.lat, currentLoc.lng],
          [destination.lat, destination.lng],
        ],
        { padding: [50, 50] }
      );
    } else if (destination) {
      map.setView([destination.lat, destination.lng], 13);
    } else if (currentLoc) {
      map.setView([currentLoc.lat, currentLoc.lng], 14);
    }
  }, [currentLoc, destination, routeData]);

  // Listen to device orientation compass if user activates or browser provides
  useEffect(() => {
    const handler = (event) => {
      if (typeof event.webkitCompassHeading === 'number') {
        setCompassSupported(true);
        setCompassHeading(event.webkitCompassHeading);
      } else if (typeof event.alpha === 'number') {
        setCompassSupported(true);
        setCompassHeading((360 - event.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientationabsolute', handler, true);
    window.addEventListener('deviceorientation', handler, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handler, true);
      window.removeEventListener('deviceorientation', handler, true);
    };
  }, []);

  // Request route from OSRM whenever both currentLoc and destination exist
  useEffect(() => {
    if (!currentLoc || !destination) {
      setRouteData(null);
      return;
    }
    let active = true;
    async function computeRoute() {
      setRouteLoading(true);
      setRouteError('');
      try {
        const res = await fetchOsrmRoute(currentLoc, destination, travelMode);
        if (!active) return;
        setRouteData(res);
      } catch (err) {
        if (!active) return;
        setRouteData(null);
        setRouteError(err?.message || 'Unable to compute route from routing service.');
      } finally {
        if (active) setRouteLoading(false);
      }
    }
    computeRoute();
    return () => {
      active = false;
    };
  }, [currentLoc, destination, travelMode]);

  const handleRequestLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocError('Geolocation is not supported by this browser.');
      return;
    }
    setLocLoading(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCurrentLoc({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        });
        setLocLoading(false);
      },
      (err) => {
        setLocError(err.message || 'Location permission denied or unavailable.');
        setLocLoading(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 }
    );
  };

  const handleSearchDestination = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchError('');
    try {
      const hits = await searchDestinations(searchQuery);
      setSearchResults(hits);
      if (hits.length === 0) setSearchError('No matching destinations found.');
    } catch (err) {
      setSearchError(err?.message || 'Destination search failed.');
    } finally {
      setSearching(false);
    }
  };

  const selectDestination = async (place, isFavouriteFlag = false) => {
    setDestination(place);
    setSearchResults([]);
    await savePlace({
      id: place.id || `place-${place.lat.toFixed(4)}-${place.lng.toFixed(4)}`,
      name: place.shortName || place.name,
      fullName: place.name,
      lat: place.lat,
      lng: place.lng,
      isFavourite: isFavouriteFlag || places.some((p) => p.id === place.id && p.isFavourite),
    });
    await addHistory({
      type: 'navigation',
      category: 'GPS Destination',
      summary: place.shortName || place.name,
      result: `${place.lat.toFixed(5)}, ${place.lng.toFixed(5)}`,
    });
  };

  const togglePlaceFavourite = async (place) => {
    const existing = places.find((p) => p.lat === place.lat && p.lng === place.lng);
    await savePlace({
      id: existing?.id || place.id || `place-${place.lat.toFixed(4)}-${place.lng.toFixed(4)}`,
      name: place.shortName || place.name,
      fullName: place.name,
      lat: place.lat,
      lng: place.lng,
      isFavourite: !(existing?.isFavourite),
    });
  };

  const directDistanceKm = useMemo(() => {
    if (!currentLoc || !destination) return null;
    return haversineDistanceKm(currentLoc.lat, currentLoc.lng, destination.lat, destination.lng);
  }, [currentLoc, destination]);

  const bearingDeg = useMemo(() => {
    if (!currentLoc || !destination) return null;
    return calculateBearingDegrees(currentLoc.lat, currentLoc.lng, destination.lat, destination.lng);
  }, [currentLoc, destination]);

  const handleShareLocation = async () => {
    const target = currentLoc || destination;
    if (!target) return;
    const url = buildGoogleMapsLocationShareUrl(target.lat, target.lng);
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'TRAVIX Location',
          text: `Shared coordinates: ${target.lat.toFixed(5)}, ${target.lng.toFixed(5)}`,
          url,
        });
        return;
      } catch {
        // User cancelled or unsupported; fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // Ignore
    }
  };

  const favouritePlaces = useMemo(() => places.filter((p) => p.isFavourite), [places]);
  const recentDestinations = useMemo(() => places.slice(0, 8), [places]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
              <Navigation className="h-5 w-5" />
            </span>
            GPS Navigation
          </h1>
          <p className="text-sm text-[var(--travix-muted)] mt-1">
            On-demand GPS location, destination search, OSRM routing &amp; Google Maps launch.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRequestLocation}
            disabled={locLoading}
            className="travix-btn-glow px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-2"
          >
            <LocateFixed className={`h-4 w-4 ${locLoading ? 'animate-pulse' : ''}`} />
            {locLoading ? 'Detecting GPS...' : 'Detect Current Location'}
          </button>

          {(currentLoc || destination) && (
            <button
              type="button"
              onClick={handleShareLocation}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-[#00D4FF]/40 bg-[#00D4FF]/10 text-[#00D4FF] hover:bg-[#00D4FF]/20 transition inline-flex items-center gap-2"
            >
              {copiedShare ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              {copiedShare ? 'Link Copied' : 'Share Location'}
            </button>
          )}
        </div>
      </div>

      {locError && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-950/30 px-4 py-3 text-xs text-amber-200 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>{locError}</span>
        </div>
      )}

      {/* Coordinates & Compass Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="travix-glass rounded-2xl p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
            <MapPin className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[var(--travix-muted)]">Current Coordinates</div>
            <div className="font-mono-num text-sm font-bold truncate">
              {currentLoc ? `${currentLoc.lat.toFixed(5)}, ${currentLoc.lng.toFixed(5)}` : 'Tap "Detect Current Location"'}
            </div>
            {currentLoc?.accuracy && (
              <div className="text-[11px] text-[#00D4FF]">Accuracy ±{currentLoc.accuracy} m</div>
            )}
          </div>
        </div>

        <div className="travix-glass rounded-2xl p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
            <Compass
              className="h-5 w-5 transition-transform"
              style={{
                transform: `rotate(${compassHeading ?? bearingDeg ?? 0}deg)`,
              }}
            />
          </div>
          <div>
            <div className="text-xs text-[var(--travix-muted)]">Compass &amp; Bearing</div>
            <div className="font-mono-num text-sm font-bold">
              {compassSupported && compassHeading !== null
                ? `Heading ${Math.round(compassHeading)}° (${bearingToCardinal(compassHeading)})`
                : bearingDeg !== null
                ? `Target Bearing ${Math.round(bearingDeg)}° (${bearingToCardinal(bearingDeg)})`
                : 'Awaiting sensor / route'}
            </div>
          </div>
        </div>

        <div className="travix-glass rounded-2xl p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[var(--travix-muted)]">Travel Mode</div>
            <div className="flex gap-2 mt-1.5">
              <button
                type="button"
                onClick={() => setTravelMode('driving')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                  travelMode === 'driving'
                    ? 'travix-btn-glow'
                    : 'border border-white/15 text-[var(--travix-muted)]'
                }`}
              >
                <Car className="h-3.5 w-3.5" /> Driving
              </button>
              <button
                type="button"
                onClick={() => setTravelMode('walking')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                  travelMode === 'walking'
                    ? 'travix-btn-glow'
                    : 'border border-white/15 text-[var(--travix-muted)]'
                }`}
              >
                <Footprints className="h-3.5 w-3.5" /> Walking
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search + Map + Route */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          {/* Search Destinations */}
          <section className="travix-glass rounded-2xl p-4 space-y-3">
            <h2 className="font-display font-semibold text-base">Search Destination</h2>
            <form onSubmit={handleSearchDestination} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#00D4FF]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="City, landmark, address..."
                  aria-label="Search destination"
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-sm travix-input"
                />
              </div>
              <button type="submit" disabled={searching} className="travix-btn-glow px-4 py-2 rounded-xl text-xs">
                {searching ? '...' : 'Go'}
              </button>
            </form>
            <p className="text-[11px] text-[var(--travix-muted)]">
              Tip: You can also click anywhere on the map to set a destination pin.
            </p>
            {searchError && <p className="text-xs text-amber-300">{searchError}</p>}

            {searchResults.length > 0 && (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {searchResults.map((hit) => (
                  <button
                    key={hit.id}
                    type="button"
                    onClick={() => selectDestination(hit)}
                    className="w-full text-left travix-card-gradient rounded-xl p-2.5 hover:border-[#00D4FF] transition"
                  >
                    <div className="text-xs font-semibold truncate">{hit.shortName}</div>
                    <div className="text-[11px] text-[var(--travix-muted)] truncate">{hit.name}</div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Route Summary & Google Maps Launch */}
          {destination && (
            <section className="travix-glass rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                    Destination
                  </span>
                  <h3 className="font-display font-semibold text-sm">{destination.shortName || destination.name}</h3>
                  <p className="font-mono-num text-[11px] text-[var(--travix-muted)]">
                    {destination.lat.toFixed(5)}, {destination.lng.toFixed(5)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => togglePlaceFavourite(destination)}
                  className="p-2 rounded-xl border border-[#00D4FF]/30 text-[#00D4FF] hover:bg-[#00D4FF]/15"
                  aria-label="Toggle favourite place"
                >
                  <Star
                    className={`h-4 w-4 ${
                      places.some((p) => p.lat === destination.lat && p.lng === destination.lng && p.isFavourite)
                        ? 'fill-[#00D4FF]'
                        : ''
                    }`}
                  />
                </button>
              </div>

              {routeLoading ? (
                <p className="text-xs text-[var(--travix-muted)]">Calculating {travelMode} route via OSRM...</p>
              ) : routeData ? (
                <div className="grid grid-cols-2 gap-2">
                  <div className="travix-card-gradient rounded-xl p-3">
                    <div className="text-[11px] text-[var(--travix-muted)]">Route Distance</div>
                    <div className="font-mono-num text-base font-bold text-[#00D4FF]">
                      {routeData.distanceKm.toFixed(2)} km
                    </div>
                  </div>
                  <div className="travix-card-gradient rounded-xl p-3">
                    <div className="text-[11px] text-[var(--travix-muted)]">Estimated Time</div>
                    <div className="font-mono-num text-base font-bold text-[#00D4FF]">
                      {formatDuration(routeData.durationMinutes)}
                    </div>
                  </div>
                </div>
              ) : directDistanceKm !== null ? (
                <div className="travix-card-gradient rounded-xl p-3 text-xs">
                  Straight-line distance: <strong className="text-[#00D4FF]">{directDistanceKm.toFixed(2)} km</strong>
                  {routeError && <div className="text-amber-300 mt-1">{routeError}</div>}
                </div>
              ) : (
                <p className="text-xs text-[var(--travix-muted)]">
                  Detect your current location to compute route distance and travel time.
                </p>
              )}

              <a
                href={buildGoogleMapsDirectionsUrl(currentLoc, destination, travelMode)}
                target="_blank"
                rel="noopener noreferrer"
                className="travix-btn-glow w-full py-2.5 rounded-xl text-xs flex items-center justify-center gap-2"
              >
                <ExternalLink className="h-4 w-4" /> Open Navigation in Google Maps
              </a>
            </section>
          )}

          {/* Saved Favourites & Recent Destinations */}
          <section className="travix-glass rounded-2xl p-4 space-y-3">
            <h2 className="font-display font-semibold text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#00D4FF]" /> Favourites &amp; Recent Places
            </h2>
            {recentDestinations.length === 0 ? (
              <p className="text-xs text-[var(--travix-muted)]">
                Searched or pinned destinations appear here for one-tap routing.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-52 overflow-y-auto">
                {favouritePlaces.map((p) => (
                  <div
                    key={`fav-${p.id}`}
                    className="travix-card-gradient rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setDestination(p)}
                      className="text-left flex-1 truncate font-semibold text-[#00D4FF]"
                    >
                      ★ {p.name}
                    </button>
                    <button type="button" onClick={() => removePlace(p.id)} className="text-rose-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {recentDestinations
                  .filter((p) => !p.isFavourite)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="travix-card-gradient rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <button type="button" onClick={() => setDestination(p)} className="text-left flex-1 truncate">
                        {p.name}
                      </button>
                      <button type="button" onClick={() => removePlace(p.id)} className="text-rose-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </section>
        </div>

        {/* Interactive Map + Turn-by-turn Steps */}
        <div className="lg:col-span-8 space-y-4">
          <div className="travix-glass rounded-2xl p-2 overflow-hidden">
            <div ref={mapContainerRef} className="w-full h-[420px] sm:h-[480px] rounded-xl z-10" />
          </div>

          {routeData?.steps?.length > 0 && (
            <section className="travix-glass rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-sm">
                  {travelMode === 'walking' ? 'Walking' : 'Driving'} Directions ({routeData.steps.length} steps)
                </h3>
                <span className="text-[11px] text-[var(--travix-muted)]">{routeData.provider}</span>
              </div>
              <div className="max-h-52 overflow-y-auto space-y-1.5">
                {routeData.steps.map((st, idx) => (
                  <div
                    key={idx}
                    className="travix-card-gradient rounded-xl px-3.5 py-2 flex items-center justify-between text-xs gap-3"
                  >
                    <span className="capitalize">
                      {idx + 1}. {st.instruction}
                    </span>
                    <span className="font-mono-num text-[#00D4FF] shrink-0">
                      {st.distanceMeters >= 1000
                        ? `${(st.distanceMeters / 1000).toFixed(2)} km`
                        : `${Math.round(st.distanceMeters)} m`}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
