import { useState } from 'react';
import { TYPES } from '../lib/data';
import { getCurrentPosition } from '../lib/utils';

export default function ReportForm({ onSubmit, onCancel, lang }) {
  const [type, setType] = useState('vehicle');
  const [location, setLocation] = useState('');
  const [desc, setDesc] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [gettingLoc, setGettingLoc] = useState(false);
  const [coords, setCoords] = useState(null);

  const handleGeolocate = async () => {
    setGettingLoc(true);
    try {
      const pos = await getCurrentPosition();
      setCoords(pos);
      setLocation(prev => prev || `${pos.lat.toFixed(4)}, ${pos.lng.toFixed(4)}`);
    } catch {
      // Silent — location is optional
    }
    setGettingLoc(false);
  };

  const handleSubmit = () => {
    if (!location.trim() || !desc.trim()) return;
    onSubmit({
      type,
      location: location.trim(),
      description: desc.trim(),
      lat: coords?.lat || 33.85 + (Math.random() - 0.5) * 0.08,
      lng: coords?.lng || -84.31 + (Math.random() - 0.5) * 0.08,
    });
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); onCancel(); }, 1500);
  };

  if (submitted) {
    return (
      <div style={{
        height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: 12,
      }}>
        <div style={{ fontSize: 48, animation: 'fadeIn 0.3s ease-out' }}>✓</div>
        <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--success-light)' }}>
          {lang === 'es' ? 'Reporte Enviado' : 'Report Submitted'}
        </p>
        <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>
          Anonymous · No data stored
        </p>
      </div>
    );
  }

  const valid = location.trim() && desc.trim();

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '16px 16px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
          {lang === 'es' ? 'Reportar Avistamiento' : 'Report Sighting'}
        </h3>
        <button onClick={onCancel} style={{
          background: 'var(--bg-elevated)', border: '1px solid var(--border-hover)',
          borderRadius: 8, color: 'var(--text-muted)', cursor: 'pointer',
          width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
        }}>✕</button>
      </div>

      {/* Safety Warning */}
      <div style={{
        background: '#EF444411', border: '1px solid #EF444433', borderRadius: 12,
        padding: '12px 14px', marginBottom: 20,
      }}>
        <p style={{ fontSize: 12, color: '#F87171', margin: 0, lineHeight: 1.5, fontWeight: 500 }}>
          {lang === 'es'
            ? '⚠️ Su seguridad es lo primero. Solo reporte lo que pueda observar de forma segura desde la distancia. No se acerque. No se recopilan datos personales.'
            : '⚠️ Your safety comes first. Only report what you can safely observe from a distance. Do not approach agents. No personal data is collected.'}
        </p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16, paddingBottom: 16 }}>
        {/* Type Selector */}
        <div>
          <label style={{
            fontSize: 11, fontWeight: 600, color: 'var(--text-dim)',
            textTransform: 'uppercase', letterSpacing: '1.5px', display: 'block', marginBottom: 8,
          }}>{lang === 'es' ? 'Tipo de Actividad' : 'Activity Type'}</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {Object.entries(TYPES).map(([k, v]) => (
              <button key={k} onClick={() => setType(k)} style={{
                background: type === k ? `${v.color}22` : 'var(--bg-primary)',
                border: `1px solid ${type === k ? v.color : 'var(--border)'}`,
                borderRadius: 10, padding: '11px 12px',
                color: type === k ? v.color : 'var(--text-dim)',
                fontSize: 13, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
                fontWeight: type === k ? 600 : 400, transition: 'all 0.15s',
              }}>
                {v.icon} {lang === 'es' ? v.labelEs : v.label}
              </button>
            ))}
          </div>
        </div>

        {/* Location */}
        <div>
          <label style={{
            fontSize: 11, fontWeight: 600, color: 'var(--text-dim)',
            textTransform: 'uppercase', letterSpacing: '1.5px', display: 'block', marginBottom: 8,
          }}>{lang === 'es' ? 'Ubicación' : 'Location'}</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={location} onChange={(e) => setLocation(e.target.value)}
              placeholder={lang === 'es' ? 'ej. Buford Hwy cerca de Plaza Fiesta' : 'e.g. Buford Hwy near Plaza Fiesta'}
              style={{
                flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '12px 14px', color: 'var(--text-primary)',
                fontSize: 14, outline: 'none',
              }} />
            <button onClick={handleGeolocate} disabled={gettingLoc} style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '12px', cursor: 'pointer',
              color: coords ? 'var(--success-light)' : 'var(--text-muted)',
              fontSize: 16,
            }}>
              {gettingLoc ? '...' : coords ? '✓' : '📍'}
            </button>
          </div>
          {coords && (
            <p style={{ fontSize: 11, color: 'var(--success-light)', marginTop: 4 }}>
              GPS coordinates captured
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label style={{
            fontSize: 11, fontWeight: 600, color: 'var(--text-dim)',
            textTransform: 'uppercase', letterSpacing: '1.5px', display: 'block', marginBottom: 8,
          }}>{lang === 'es' ? 'Descripción' : 'Description'}</label>
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)}
            placeholder={lang === 'es'
              ? '¿Qué observó? Número de agentes, vehículos, actividad...'
              : 'What did you observe? Number of agents, vehicles, activity...'}
            style={{
              width: '100%', boxSizing: 'border-box',
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '12px 14px', color: 'var(--text-primary)',
              fontSize: 14, outline: 'none', height: 110, resize: 'none', lineHeight: 1.5,
            }} />
        </div>
      </div>

      <div style={{ padding: '8px 0 16px' }}>
        <button onClick={handleSubmit} disabled={!valid} style={{
          width: '100%', padding: '14px', background: valid ? 'var(--accent)' : 'var(--border)',
          color: valid ? 'var(--bg-primary)' : 'var(--text-dim)',
          border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 700,
          cursor: valid ? 'pointer' : 'default', transition: 'all 0.15s',
        }}>
          {lang === 'es' ? 'Enviar Reporte Anónimo' : 'Submit Anonymous Report'}
        </button>
        <p style={{ fontSize: 11, color: 'var(--text-ghost)', textAlign: 'center', marginTop: 8 }}>
          {lang === 'es' ? 'Sin registro · Sin rastreo · Totalmente anónimo' : 'No login · No tracking · Fully anonymous'}
        </p>
      </div>
    </div>
  );
}
