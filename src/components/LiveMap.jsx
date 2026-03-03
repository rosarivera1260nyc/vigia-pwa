import { useEffect, useRef, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import { TYPES } from '../lib/data';
import { timeAgo, isActive, getConfidence, getCurrentPosition } from '../lib/utils';

// ── Custom marker icons ────────────────────
function createIcon(type, active) {
  const cfg = TYPES[type];
  const size = active ? 42 : 36;
  const glow = active ? `box-shadow: 0 0 16px ${cfg.color}66, 0 0 32px ${cfg.color}22;` : '';
  const pulse = active ? `<div style="position:absolute;top:-3px;right:-3px;width:10px;height:10px;border-radius:50%;background:#EF4444;border:2px solid #0B0E14;animation:pulse 2s infinite;"></div>` : '';

  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        width:${size}px; height:${size}px; border-radius:50%;
        background:${active ? `${cfg.color}44` : `${cfg.color}18`};
        border:2px solid ${cfg.color};
        display:flex; align-items:center; justify-content:center;
        font-size:${active ? 18 : 16}px; position:relative;
        ${glow}
      ">
        ${cfg.icon}
        ${pulse}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
  });
}

// ── Recenter button component ──────────────
function RecenterButton({ center }) {
  const map = useMap();
  return (
    <button
      onClick={() => map.flyTo(center, 13, { duration: 0.8 })}
      style={{
        position: 'absolute', top: 10, right: 10, zIndex: 1000,
        background: '#111520', border: '1px solid #1E2536', borderRadius: 10,
        color: '#94A3B8', padding: '8px 12px', cursor: 'pointer',
        fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 600,
        display: 'flex', alignItems: 'center', gap: 5,
      }}
    >
      ◎ Recenter
    </button>
  );
}

// ── Popup Content ──────────────────────────
function PopupContent({ sighting, onSelect }) {
  const cfg = TYPES[sighting.type];
  const conf = getConfidence(sighting);
  const active = isActive(sighting.time);

  return (
    <div style={{ padding: '12px 14px', minWidth: 220, maxWidth: 280 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <span style={{
          background: `${cfg.color}22`, color: cfg.color,
          padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          {cfg.icon} {cfg.label}
        </span>
        {active && (
          <span style={{
            background: '#EF444422', color: '#F87171',
            padding: '2px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700,
            fontFamily: 'var(--font-mono)',
          }}>ACTIVE</span>
        )}
        <span style={{
          color: conf.color, fontSize: 10, fontWeight: 600,
          fontFamily: 'var(--font-mono)', marginLeft: 'auto',
        }}>● {conf.label}</span>
      </div>

      <p style={{
        fontSize: 14, fontWeight: 600, color: '#F1F5F9', margin: '0 0 4px',
      }}>{sighting.location}</p>

      <p style={{
        fontSize: 12, color: '#94A3B8', margin: '0 0 10px', lineHeight: 1.5,
        display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
      }}>{sighting.description}</p>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <span style={{ fontSize: 11, color: '#4ADE80' }}>✓ {sighting.verified}</span>
          <span style={{ fontSize: 11, color: '#64748B' }}>💬 {sighting.comments.length}</span>
        </div>
        <button
          onClick={() => onSelect(sighting.id)}
          style={{
            background: '#FBBF24', color: '#0B0E14', border: 'none', borderRadius: 6,
            padding: '5px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
          }}
        >Details →</button>
      </div>
    </div>
  );
}

// ── Main Map Component ─────────────────────
export default function LiveMap({ sightings, onSelect }) {
  const [userPos, setUserPos] = useState(null);
  const defaultCenter = [33.875, -84.31]; // Atlanta metro

  useEffect(() => {
    getCurrentPosition()
      .then((pos) => setUserPos([pos.lat, pos.lng]))
      .catch(() => {}); // Silent fail — user location is optional
  }, []);

  const center = userPos || defaultCenter;

  return (
    <div style={{
      width: '100%', height: '100%', borderRadius: 14, overflow: 'hidden',
      border: '1px solid #1E2536',
    }}>
      <MapContainer
        center={center}
        zoom={13}
        style={{ width: '100%', height: '100%' }}
        zoomControl={true}
        attributionControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <RecenterButton center={center} />

        {/* User location circle */}
        {userPos && (
          <Circle
            center={userPos}
            radius={200}
            pathOptions={{
              color: '#60A5FA',
              fillColor: '#60A5FA',
              fillOpacity: 0.15,
              weight: 2,
            }}
          />
        )}

        {/* Sighting markers */}
        {sightings.map((s) => (
          <Marker
            key={s.id}
            position={[s.lat, s.lng]}
            icon={createIcon(s.type, isActive(s.time))}
          >
            <Popup closeButton={true} autoPan={true}>
              <PopupContent sighting={s} onSelect={onSelect} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
