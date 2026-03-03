import { TYPES } from '../lib/data';
import { timeAgo, isActive, getConfidence } from '../lib/utils';

export default function SightingCard({ sighting, onSelect, compact }) {
  const cfg = TYPES[sighting.type];
  const active = isActive(sighting.time);
  const conf = getConfidence(sighting);

  return (
    <div onClick={() => onSelect(sighting.id)} className="animate-fade-in" style={{
      background: active ? cfg.bg : 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderLeft: `3px solid ${cfg.color}`,
      borderRadius: 14, padding: '14px 16px', marginBottom: 8, cursor: 'pointer',
      transition: 'background 0.15s',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{
            background: `${cfg.color}22`, color: cfg.color, padding: '3px 8px',
            borderRadius: 6, fontSize: 11, fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: 4,
          }}>
            {cfg.icon} {cfg.label}
          </span>
          {active && (
            <span style={{
              background: '#EF444422', color: '#F87171', padding: '3px 8px',
              borderRadius: 6, fontSize: 10, fontWeight: 700,
              fontFamily: 'var(--font-mono)',
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              <span className="pulse-dot" style={{
                width: 5, height: 5, borderRadius: '50%', background: '#EF4444',
                display: 'inline-block',
              }} />
              ACTIVE
            </span>
          )}
          <span style={{
            color: conf.color, fontSize: 10, fontWeight: 600,
            fontFamily: 'var(--font-mono)',
          }}>● {conf.label}</span>
        </div>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-faint)', whiteSpace: 'nowrap' }}>
          {timeAgo(sighting.time)}
        </span>
      </div>

      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: '10px 0 4px' }}>
        {sighting.location}
      </p>

      {!compact && (
        <p style={{
          fontSize: 13, color: 'var(--text-muted)', margin: 0, lineHeight: 1.5,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {sighting.description}
        </p>
      )}

      <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
        <span style={{ fontSize: 12, color: 'var(--success-light)' }}>✓ {sighting.verified} verified</span>
        <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>💬 {sighting.comments.length}</span>
        {sighting.flagged > 0 && (
          <span style={{ fontSize: 12, color: 'var(--danger-light)' }}>⚑ {sighting.flagged}</span>
        )}
      </div>
    </div>
  );
}
