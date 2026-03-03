import { useState, useEffect } from 'react';
import { TYPES } from '../lib/data';
import { timeAgo, isActive, getConfidence, shareToWhatsApp, copyAlertText } from '../lib/utils';
import { isFirebaseConfigured, addComment as fbAddComment, subscribeComments, getCreatorToken } from '../lib/firebase';

export default function SightingDetail({ sighting, onBack, onVerify, onFlag, onDelete, myToken, lang }) {
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState(sighting.comments || []);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const cfg = TYPES[sighting.type];
  const conf = getConfidence(sighting);
  const isMine = sighting.creatorToken === myToken;

  // Subscribe to real-time comments from Firebase
  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    const unsub = subscribeComments(sighting.id, (live) => setComments(live));
    return () => unsub();
  }, [sighting.id]);

  const addCommentHandler = async () => {
    if (!newComment.trim()) return;
    const text = newComment.trim();
    setNewComment('');
    if (isFirebaseConfigured()) {
      await fbAddComment(sighting.id, text);
    } else {
      setComments([...comments, { id: `c${Date.now()}`, text, time: Date.now(), creatorToken: getCreatorToken() }]);
    }
  };

  const handleCopy = async () => {
    const ok = await copyAlertText(sighting);
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 2000); }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        padding: '14px 16px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <button onClick={onBack} style={{
          background: 'var(--bg-elevated)', border: '1px solid var(--border-hover)',
          borderRadius: 8, color: 'var(--text-muted)', cursor: 'pointer',
          width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
        }}>←</button>
        <span style={{
          background: `${cfg.color}22`, color: cfg.color, padding: '4px 10px',
          borderRadius: 8, fontSize: 12, fontWeight: 600,
        }}>{cfg.icon} {lang === 'es' ? cfg.labelEs : cfg.label}</span>
        <span style={{
          color: conf.color, fontSize: 11, fontWeight: 600, fontFamily: 'var(--font-mono)',
        }}>● {conf.label}</span>
        <span style={{
          marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-faint)',
        }}>{timeAgo(sighting.time)}</span>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 8px' }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px' }}>
          {sighting.location}
        </h3>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65, margin: '0 0 16px' }}>
          {sighting.description}
        </p>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          <button onClick={onVerify} style={{
            background: '#22C55E18', border: '1px solid #22C55E44', color: '#4ADE80',
            padding: '9px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
          }}>✓ {lang === 'es' ? 'Verificar' : 'Verify'} ({sighting.verified})</button>

          <button onClick={onFlag} style={{
            background: '#EF444418', border: '1px solid #EF444444', color: '#F87171',
            padding: '9px 14px', borderRadius: 10, fontSize: 13, cursor: 'pointer',
          }}>⚑ {lang === 'es' ? 'Falso' : 'Flag False'}</button>

          <a href={shareToWhatsApp(sighting)} target="_blank" rel="noopener noreferrer" style={{
            background: '#25D36618', border: '1px solid #25D36644', color: '#25D366',
            padding: '9px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600,
            cursor: 'pointer', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5,
          }}>↗ WhatsApp</a>

          <button onClick={handleCopy} style={{
            background: '#60A5FA18', border: '1px solid #60A5FA44',
            color: copied ? '#4ADE80' : '#60A5FA',
            padding: '9px 14px', borderRadius: 10, fontSize: 13, cursor: 'pointer',
          }}>{copied ? '✓ Copied' : '📋 Copy'}</button>
        </div>

        {/* Delete (only if you created it) */}
        {isMine && (
          <div style={{ marginBottom: 16 }}>
            {confirmDelete ? (
              <div style={{
                background: '#EF444411', border: '1px solid #EF444433', borderRadius: 12,
                padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <p style={{ fontSize: 13, color: '#F87171', margin: 0, flex: 1 }}>
                  {lang === 'es' ? '¿Eliminar este reporte?' : 'Delete this report?'}
                </p>
                <button onClick={onDelete} style={{
                  background: '#EF4444', border: 'none', color: '#fff',
                  borderRadius: 8, padding: '7px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                }}>{lang === 'es' ? 'Eliminar' : 'Delete'}</button>
                <button onClick={() => setConfirmDelete(false)} style={{
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  color: 'var(--text-muted)', borderRadius: 8, padding: '7px 14px',
                  fontSize: 12, cursor: 'pointer',
                }}>{lang === 'es' ? 'Cancelar' : 'Cancel'}</button>
              </div>
            ) : (
              <button onClick={() => setConfirmDelete(true)} style={{
                background: 'none', border: '1px solid #EF444433', color: '#F87171',
                borderRadius: 10, padding: '8px 14px', fontSize: 12, cursor: 'pointer',
                width: '100%',
              }}>🗑 {lang === 'es' ? 'Eliminar mi reporte' : 'Delete my report'}</button>
            )}
          </div>
        )}

        {/* Auto-expire notice */}
        {!isActive(sighting.time) && (
          <div style={{
            background: '#F59E0B11', border: '1px solid #F59E0B33', borderRadius: 10,
            padding: '10px 14px', marginBottom: 16,
          }}>
            <p style={{ fontSize: 12, color: '#FBBF24', margin: 0, lineHeight: 1.5 }}>
              ⏱ {lang === 'es'
                ? `Este reporte tiene ${timeAgo(sighting.time)}. Los avistamientos expiran después de 4 horas a menos que se re-verifiquen.`
                : `This report is ${timeAgo(sighting.time)} old. Sightings expire after 4 hours unless re-verified.`}
            </p>
          </div>
        )}

        {/* Comments */}
        <div>
          <p style={{
            fontSize: 11, fontWeight: 600, color: 'var(--text-dim)',
            textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 12,
          }}>
            {lang === 'es' ? 'Actualizaciones' : 'Community Updates'} ({comments.length})
          </p>

          {comments.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--text-faint)', fontStyle: 'italic' }}>
              {lang === 'es' ? 'Sin actualizaciones aún.' : 'No updates yet. Be the first to share what you know.'}
            </p>
          )}

          {comments.map((c) => (
            <div key={c.id} className="animate-fade-in" style={{
              background: 'var(--bg-primary)', border: '1px solid var(--bg-elevated)',
              borderRadius: 10, padding: '11px 14px', marginBottom: 6,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>Anonymous</span>
                <span style={{ fontSize: 11, color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)' }}>
                  {timeAgo(c.time)}
                </span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                {c.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Comment Input */}
      <div style={{
        padding: '10px 14px', borderTop: '1px solid var(--border)',
        display: 'flex', gap: 8,
      }}>
        <input
          value={newComment} onChange={(e) => setNewComment(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCommentHandler()}
          placeholder={lang === 'es' ? 'Agregar actualización...' : 'Add an update...'}
          style={{
            flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '10px 12px', color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)', fontSize: 13, outline: 'none',
          }}
        />
        <button onClick={addCommentHandler} style={{
          background: 'var(--accent)', border: 'none', borderRadius: 10,
          padding: '10px 18px', color: 'var(--bg-primary)', fontWeight: 700,
          fontSize: 13, cursor: 'pointer',
        }}>Send</button>
      </div>
    </div>
  );
}
