import { useState } from 'react';
import { RIGHTS_EN, RIGHTS_ES, EMERGENCY_SCRIPT_EN, EMERGENCY_SCRIPT_ES, RESOURCES } from '../lib/data';

export default function RightsSection({ lang }) {
  const [expandedIdx, setExpandedIdx] = useState(null);
  const rights = lang === 'es' ? RIGHTS_ES : RIGHTS_EN;
  const script = lang === 'es' ? EMERGENCY_SCRIPT_ES : EMERGENCY_SCRIPT_EN;

  return (
    <div style={{ padding: 16 }}>
      <h3 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px' }}>
        {lang === 'es' ? 'Conozca Sus Derechos' : 'Know Your Rights'}
      </h3>
      <p style={{ fontSize: 13, color: 'var(--text-faint)', margin: '0 0 16px' }}>
        {lang === 'es' ? 'Información esencial si es detenido o visitado por ICE' : 'Essential information if stopped or visited by ICE'}
      </p>

      {/* Emergency Script Card */}
      <div style={{
        background: 'linear-gradient(135deg, #FBBF2411, #F8717111)',
        border: '1px solid #FBBF2433', borderRadius: 14, padding: '16px 18px', marginBottom: 16,
      }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)', margin: '0 0 10px' }}>
          📋 {lang === 'es' ? 'GUIÓN DE EMERGENCIA' : 'EMERGENCY SCRIPT'}
        </p>
        <pre style={{
          fontSize: 12, color: 'var(--text-primary)', margin: 0, lineHeight: 1.8,
          fontFamily: 'var(--font-mono)', whiteSpace: 'pre-wrap',
        }}>{script}</pre>
      </div>

      {/* Rights Cards */}
      {rights.map((r, i) => (
        <div key={i} onClick={() => setExpandedIdx(expandedIdx === i ? null : i)}
          className="animate-fade-in"
          style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderLeft: '3px solid #60A5FA44',
            borderRadius: 14, padding: '14px 16px', marginBottom: 8, cursor: 'pointer',
          }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
              {r.title}
            </p>
            <span style={{
              color: 'var(--text-faint)', fontSize: 14,
              transition: 'transform 0.2s', transform: expandedIdx === i ? 'rotate(180deg)' : '',
            }}>▾</span>
          </div>
          {expandedIdx === i && (
            <p style={{
              fontSize: 13, color: 'var(--text-muted)', margin: '10px 0 0', lineHeight: 1.6,
              animation: 'fadeIn 0.2s ease-out',
            }}>{r.body}</p>
          )}
        </div>
      ))}

      {/* Emergency Resources */}
      <p style={{
        fontSize: 11, fontWeight: 600, color: 'var(--text-dim)',
        textTransform: 'uppercase', letterSpacing: '1.5px', margin: '24px 0 12px',
      }}>
        {lang === 'es' ? 'Recursos de Emergencia' : 'Emergency Resources'}
      </p>

      {RESOURCES.map((r, i) => (
        <div key={i} style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, padding: '14px 16px', marginBottom: 8,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div style={{ flex: 1, marginRight: 12 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
              {r.name}
            </p>
            <span style={{
              fontSize: 10, fontWeight: 600, textTransform: 'uppercase',
              color: r.type === 'legal' ? 'var(--info)' : 'var(--accent)',
            }}>{r.type}</span>
          </div>
          <a href={`tel:${r.phone.replace(/[^0-9+]/g, '')}`} style={{
            background: '#22C55E22', border: '1px solid #22C55E44',
            color: 'var(--success-light)', padding: '8px 12px', borderRadius: 8,
            fontSize: 12, fontWeight: 600, fontFamily: 'var(--font-mono)',
            textDecoration: 'none', whiteSpace: 'nowrap',
          }}>{r.phone}</a>
        </div>
      ))}

      {/* Disclaimer */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 14, padding: '14px 16px', marginTop: 16,
      }}>
        <p style={{ fontSize: 11, color: 'var(--text-faint)', margin: 0, lineHeight: 1.6 }}>
          {lang === 'es'
            ? 'Esta información es solo para fines educativos y no constituye asesoría legal. Consulte con un abogado para orientación específica sobre su caso.'
            : 'This information is for educational purposes only and does not constitute legal advice. Consult with an attorney for guidance specific to your situation.'}
        </p>
      </div>

      {/* Contact */}
      <div style={{ textAlign: 'center', marginTop: 20, paddingBottom: 16 }}>
        <p style={{ fontSize: 11, color: 'var(--text-dim)', margin: '0 0 6px' }}>
          {lang === 'es' ? '¿Preguntas? ¿Quiere colaborar?' : 'Questions? Want to collaborate?'}
        </p>
        <a href="mailto:vigia.community@proton.me" style={{
          fontSize: 13, fontWeight: 600, color: 'var(--accent)',
          textDecoration: 'none',
        }}>vigia.community@proton.me</a>
      </div>
    </div>
  );
}
