import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { ROUTE_POLYLINE } from '../data/mockData';

export default function MarathonMap({ closures = [], cheerPoints = [], selectedItem, onMapClick }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current).setView([44.8125, 20.448], 13);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO'
    }).addTo(map);

    L.polyline(ROUTE_POLYLINE, {
      color: '#0047AB',
      weight: 4,
      opacity: 0.85,
      dashArray: '8, 6'
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const handler = (e) => {
      if (onMapClick) {
        onMapClick({ lat: Number(e.latlng.lat.toFixed(5)), lng: Number(e.latlng.lng.toFixed(5)) });
      }
    };
    map.on('click', handler);
    return () => {
      map.off('click', handler);
    };
  }, [onMapClick]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    const map = mapInstanceRef.current;
    if (!layer || !map) return;

    layer.clearLayers();

    closures.forEach((c) => {
      const marker = L.circleMarker([Number(c.lat), Number(c.lng)], {
        radius: 9,
        fillColor: '#E03C1F',
        color: '#141413',
        weight: 2,
        fillOpacity: 0.9
      });
      const popup = L.DomUtil.create('div');
      const title = L.DomUtil.create('strong', '', popup);
      title.textContent = c.streetName;
      const details = L.DomUtil.create('div', '', popup);
      details.textContent = `Zatvoreno: ${c.closedFrom}–${c.closedTo}`;
      const deadline = L.DomUtil.create('small', '', popup);
      deadline.textContent = c.towDeadline || '';
      marker.bindPopup(popup);
      marker.addTo(layer);
    });

    cheerPoints.forEach((p) => {
      const marker = L.circleMarker([Number(p.lat), Number(p.lng)], {
        radius: 9,
        fillColor: '#0047AB',
        color: '#FFFFFF',
        weight: 2,
        fillOpacity: 0.95
      });
      const popup = L.DomUtil.create('div');
      const title = L.DomUtil.create('strong', '', popup);
      title.textContent = `${p.title} (${p.kmMark} km)`;
      const description = L.DomUtil.create('div', '', popup);
      description.textContent = p.description || '';
      const count = L.DomUtil.create('small', '', popup);
      count.textContent = `Prijavljeno navijača: ${p.rsvpCount}`;
      marker.bindPopup(popup);
      marker.addTo(layer);
    });

    if (selectedItem && selectedItem.lat && selectedItem.lng) {
      map.setView([selectedItem.lat, selectedItem.lng], 15);
    }
  }, [closures, cheerPoints, selectedItem]);

  return (
    <div
      ref={mapContainerRef}
      style={{ width: '100%', height: '380px', border: '1.5px solid #141413', background: '#EFECE6' }}
    />
  );
}
