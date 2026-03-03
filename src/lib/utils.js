import { TYPES } from './data';

// ── Time helpers ───────────────────────────
export function timeAgo(ts) {
  const d = Date.now() - ts;
  const m = Math.floor(d / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

/** Report is under 2 hours old */
export function isActive(ts) {
  return Date.now() - ts < 2 * 60 * 60 * 1000;
}

/** Report is over 4 hours old — should auto-expire unless re-verified */
export function isExpired(ts) {
  return Date.now() - ts > 4 * 60 * 60 * 1000;
}

// ── Confidence scoring ─────────────────────
export function getConfidence(sighting) {
  const { verified, flagged } = sighting;
  const score = verified - (flagged * 3);
  if (score >= 10) return { label: 'HIGH', color: '#4ADE80' };
  if (score >= 3)  return { label: 'MED',  color: '#FBBF24' };
  if (score < 0)   return { label: 'DISPUTED', color: '#F87171' };
  return { label: 'LOW', color: '#94A3B8' };
}

// ── WhatsApp share link ────────────────────
export function shareToWhatsApp(sighting, appUrl = '') {
  const cfg = TYPES[sighting.type];
  const text = [
    `⚠️ VIGÍA Alert`,
    `${cfg.icon} ${cfg.label} reported at ${sighting.location}`,
    `${timeAgo(sighting.time)} ago · ${sighting.verified} verified`,
    `Stay aware. Stay safe.`,
    appUrl ? `Details: ${appUrl}` : '',
  ].filter(Boolean).join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

// ── Signal share (deep link) ───────────────
export function shareToSignal(sighting, appUrl = '') {
  const cfg = TYPES[sighting.type];
  const text = `⚠️ VIGÍA: ${cfg.icon} ${cfg.label} at ${sighting.location} — ${sighting.verified} verified`;
  return `https://signal.me/#p/?text=${encodeURIComponent(text)}`;
}

// ── Copy to clipboard ──────────────────────
export async function copyAlertText(sighting) {
  const cfg = TYPES[sighting.type];
  const text = `⚠️ VIGÍA Alert: ${cfg.icon} ${cfg.label} at ${sighting.location} (${timeAgo(sighting.time)} ago). ${sighting.verified} verified. Stay safe.`;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// ── Geolocation ────────────────────────────
export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

// ── Generate anonymous device ID ───────────
// Used to rate-limit reports per device — no personal data stored
export function getDeviceId() {
  let id = localStorage.getItem('vigia_device_id');
  if (!id) {
    id = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem('vigia_device_id', id);
  }
  return id;
}

// ── Strip EXIF data from images ────────────
// Critical for privacy — removes GPS, device info, timestamps
export function stripExif(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(img.width, 1200); // max 1200px wide
        canvas.height = (img.height / img.width) * canvas.width;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.8);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ── Distance between two points (km) ──────
export function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ── Miles conversion ───────────────────────
export function kmToMiles(km) {
  return (km * 0.621371).toFixed(1);
}
