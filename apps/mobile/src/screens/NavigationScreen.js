import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Share, Linking } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import {
  searchDestinations,
  fetchOsrmRoute,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsLocationShareUrl,
  formatDuration,
  bearingToCardinal,
} from '@travix/shared';
import { useMobile } from '../context/MobileContext';

export function NavigationScreen() {
  const { theme, places, addPlace } = useMobile();
  const [currentLoc, setCurrentLoc] = useState(null);
  const [locStatus, setLocStatus] = useState('Tap Detect Location to request GPS permission.');
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState([]);
  const [destination, setDestination] = useState(null);
  const [travelMode, setTravelMode] = useState('driving');
  const [route, setRoute] = useState(null);
  const [compassDeg, setCompassDeg] = useState(null);

  useEffect(() => {
    const sub = Magnetometer.addListener((data) => {
      const angle = (Math.atan2(data.y, data.x) * 180) / Math.PI;
      setCompassDeg((angle + 360) % 360);
    });
    Magnetometer.setUpdateInterval(300);
    return () => sub && sub.remove();
  }, []);

  const detectLocation = async () => {
    setLocStatus('Requesting GPS permission...');
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setLocStatus('Location permission denied.');
      return;
    }
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    setCurrentLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    setLocStatus(`Detected: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    try {
      const res = await searchDestinations(query);
      setHits(res);
    } catch {
      setLocStatus('Destination search failed.');
    }
  };

  useEffect(() => {
    if (!currentLoc || !destination) {
      setRoute(null);
      return;
    }
    fetchOsrmRoute(currentLoc, destination, travelMode)
      .then(setRoute)
      .catch(() => setRoute(null));
  }, [currentLoc, destination, travelMode]);

  return (
    <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
      <Text className="text-xl font-bold text-white mb-2">GPS Navigation</Text>

      <View className="flex-row gap-2 mb-2">
        <TouchableOpacity onPress={detectLocation} className="flex-1 py-2.5 rounded-xl items-center" style={{ backgroundColor: theme.primary }}>
          <Text className="text-xs font-bold text-[#020024]">Detect Location</Text>
        </TouchableOpacity>
        {(currentLoc || destination) && (
          <TouchableOpacity
            onPress={() => {
              const t = currentLoc || destination;
              Share.share({ message: buildGoogleMapsLocationShareUrl(t.lat, t.lng) });
            }}
            className="px-4 py-2.5 rounded-xl border border-[#00D4FF]/40"
          >
            <Text className="text-xs font-bold text-white">Share</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text className="text-xs text-[#94B8D0] mb-3">
        {locStatus} {compassDeg !== null ? `• Compass: ${Math.round(compassDeg)}° ${bearingToCardinal(compassDeg)}` : ''}
      </Text>

      <View className="flex-row gap-2 mb-3">
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search destination..."
          placeholderTextColor="#94B8D0"
          className="flex-1 px-3.5 py-2 rounded-xl text-white border border-[#00D4FF]/30 bg-[#071B36]"
        />
        <TouchableOpacity onPress={handleSearch} className="px-4 py-2 rounded-xl justify-center" style={{ backgroundColor: theme.primary }}>
          <Text className="text-xs font-bold text-[#020024]">Search</Text>
        </TouchableOpacity>
      </View>

      {hits.map((h) => (
        <TouchableOpacity
          key={h.id}
          onPress={() => {
            setDestination(h);
            setHits([]);
            addPlace({ id: h.id, name: h.shortName, lat: h.lat, lng: h.lng, isFavourite: false });
          }}
          className="rounded-xl p-3 mb-2 border border-[#00D4FF]/25 bg-[#071B36]"
        >
          <Text className="text-xs font-bold text-white">{h.shortName}</Text>
          <Text className="text-[11px] text-[#94B8D0]" numberOfLines={1}>{h.name}</Text>
        </TouchableOpacity>
      ))}

      <View className="flex-row gap-2 mb-3">
        {['driving', 'walking'].map((mode) => (
          <TouchableOpacity
            key={mode}
            onPress={() => setTravelMode(mode)}
            className="px-4 py-2 rounded-xl border"
            style={{
              backgroundColor: travelMode === mode ? theme.primary : theme.cardBg,
              borderColor: 'rgba(0,212,255,0.3)',
            }}
          >
            <Text className={`text-xs font-bold capitalize ${travelMode === mode ? 'text-[#020024]' : 'text-white'}`}>
              {mode}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View className="h-64 rounded-2xl overflow-hidden border border-[#00D4FF]/30 mb-3">
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude: currentLoc?.lat || destination?.lat || 20.5937,
            longitude: currentLoc?.lng || destination?.lng || 78.9629,
            latitudeDelta: 0.2,
            longitudeDelta: 0.2,
          }}
        >
          {currentLoc && (
            <Marker coordinate={{ latitude: currentLoc.lat, longitude: currentLoc.lng }} title="Your Location" pinColor="#00D4FF" />
          )}
          {destination && (
            <Marker coordinate={{ latitude: destination.lat, longitude: destination.lng }} title={destination.shortName} />
          )}
          {route?.coordinates?.length > 0 && (
            <Polyline
              coordinates={route.coordinates.map(([lat, lng]) => ({ latitude: lat, longitude: lng }))}
              strokeColor="#00D4FF"
              strokeWidth={4}
            />
          )}
        </MapView>
      </View>

      {destination && (
        <View className="rounded-2xl p-4 border mb-3" style={{ backgroundColor: theme.cardBg, borderColor: 'rgba(0,212,255,0.3)' }}>
          <Text className="text-sm font-bold text-white">{destination.shortName}</Text>
          {route && (
            <Text className="text-xs text-[#00D4FF] mt-1">
              {route.distanceKm.toFixed(2)} km • {formatDuration(route.durationMinutes)}
            </Text>
          )}
          <TouchableOpacity
            onPress={() => Linking.openURL(buildGoogleMapsDirectionsUrl(currentLoc, destination, travelMode))}
            className="mt-3 py-2.5 rounded-xl items-center"
            style={{ backgroundColor: theme.primary }}
          >
            <Text className="text-xs font-bold text-[#020024]">Open in Google Maps</Text>
          </TouchableOpacity>
        </View>
      )}

      {places.length > 0 && (
        <View className="rounded-2xl p-3 border border-[#00D4FF]/20 bg-[#071B36]">
          <Text className="text-xs font-bold text-white mb-2">Recent Destinations</Text>
          {places.slice(0, 5).map((p) => (
            <TouchableOpacity key={p.id} onPress={() => setDestination(p)} className="py-1.5">
              <Text className="text-xs text-[#00D4FF]">{p.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
