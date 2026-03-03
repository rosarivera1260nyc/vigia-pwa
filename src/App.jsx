import { useState, useEffect } from 'react';
import { DEMO_SIGHTINGS } from './lib/data';
import { isActive, isExpired, distanceKm, kmToMiles, getCurrentPosition } from './lib/utils';
import { initFirebase, isFirebaseConfigured, subscribeSightings, addSighting, verifySighting as fbVerify, flagSighting as fbFlag, deleteSighting as fbDelete, getCreatorToken } from './lib/firebase';
import LiveMap from './components/LiveMap';
import SightingCard from './components/SightingCard';
import SightingDetail from './components/SightingDetail';
import ReportForm from './components/ReportForm';
import RightsSection from './components/RightsSection';
import CommunityBoard from './components/CommunityBoard';

// ── SVG Tab Icons ──────────────────────────
const TabIcon = ({ name, active, theme }) => {
  const color = active ? '#FBBF24' : (theme === 'dark' ? '#94A3B8' : '#64748B');
  const size = 22;
  const icons = {
    map: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
        <circle cx="12" cy="9" r="2.5" fill={color}/>
      </svg>
    ),
    alerts: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill={active ? `${color}33` : 'none'}/>
      </svg>
    ),
    rights: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22c-4.97 0-9-2.69-9-6v-1l9-11 9 11v1c0 3.31-4.03 6-9 6z" fill={active ? `${color}33` : 'none'}/>
        <path d="M12 5v17"/>
        <path d="M3 15h18"/>
      </svg>
    ),
    community: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" fill={active ? `${color}33` : 'none'}/>
      </svg>
    ),
  };
  return icons[name] || null;
};

export default function App() {
  const [tab, setTab] = useState('map');
  const [sightings, setSightings] = useState(DEMO_SIGHTINGS);
  const [selectedId, setSelectedId] = useState(null);
  const [showReport, setShowReport] = useState(false);
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState(() => localStorage.getItem('vigia_theme') || 'dark');
  const [showInstall, setShowInstall] = useState(true);
  const [showAlert, setShowAlert] = useState(true);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [userPos, setUserPos] = useState(null);
  const [nearbyDismissed, setNearbyDismissed] = useState(false);

  // ── Theme persistence ──────────────────
  useEffect(() => {
    localStorage.setItem('vigia_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // ── Firebase init ──────────────────────
  useEffect(() => {
    const db = initFirebase();
    if (db) {
      const unsub = subscribeSightings((live) => setSightings(live));
      return () => unsub();
    }
  }, []);

  // ── Online/offline detection ───────────
  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  // ── PWA install prompt ─────────────────
  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setDeferredPrompt(e); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // ── User location tracking ─────────────
  useEffect(() => {
    getCurrentPosition()
      .then(pos => setUserPos(pos))
      .catch(() => {});
    // Refresh location every 2 minutes
    const interval = setInterval(() => {
      getCurrentPosition()
        .then(pos => setUserPos(pos))
        .catch(() => {});
    }, 120000);
    return () => clearInterval(interval);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; setDeferredPrompt(null); }
    setShowInstall(false);
  };

  // ── Data helpers ───────────────────────
  const activeSightings = sightings.filter(s => !isExpired(s.time));
  const activeCount = sightings.filter(s => isActive(s.time)).length;
  const selected = sightings.find(s => s.id === selectedId);

  // ── Nearby alert (within 2 miles / 3.2km) ──
  const nearbySighting = userPos ? activeSightings
    .filter(s => isActive(s.time))
    .map(s => ({ ...s, dist: distanceKm(userPos.lat, userPos.lng, s.lat, s.lng) }))
    .filter(s => s.dist <= 3.2)
    .sort((a, b) => a.dist - b.dist)[0]
    : null;

  // Reset dismissed state when a different sighting becomes nearest
  useEffect(() => {
    setNearbyDismissed(false);
  }, [nearbySighting?.id]);

  const handleReport = async (report) => {
    if (isFirebaseConfigured()) {
      await addSighting(report);
    } else {
      setSightings([{ id: `s${Date.now()}`, ...report, time: Date.now(), verified: 0, flagged: 0, comments: [], creatorToken: getCreatorToken() }, ...sightings]);
    }
  };

  const handleVerify = async () => {
    if (isFirebaseConfigured()) { await fbVerify(selectedId); }
    else { setSightings(sightings.map(s => s.id === selectedId ? { ...s, verified: s.verified + 1 } : s)); }
  };

  const handleFlag = async () => {
    if (isFirebaseConfigured()) { await fbFlag(selectedId); }
    else { setSightings(sightings.map(s => s.id === selectedId ? { ...s, flagged: s.flagged + 1 } : s)); }
  };

  const handleDeleteSighting = async () => {
    if (isFirebaseConfigured()) { await fbDelete(selectedId); }
    else { setSightings(sightings.filter(s => s.id !== selectedId)); }
    setSelectedId(null);
  };

  // Only show FAB on map and feed tabs (not community/rights where it overlaps inputs)
  const showFab = !showReport && !selectedId && (tab === 'map' || tab === 'alerts');

  const tabs = [
    { id: 'map', en: 'Map', es: 'Mapa' },
    { id: 'alerts', en: 'Feed', es: 'Alertas' },
    { id: 'rights', en: 'Rights', es: 'Derechos' },
    { id: 'community', en: 'Community', es: 'Comunidad' },
  ];

  return (
    <div data-theme={theme} style={{
      width: '100%', maxWidth: 430, margin: '0 auto', height: '100vh',
      background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* ── Header ── */}
      <div className="app-header" style={{
        padding: '14px 16px 10px', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', background: 'var(--bg-primary)', zIndex: 50,
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 9,
            background: 'linear-gradient(135deg, #FBBF24, #F87171)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, boxShadow: '0 2px 8px #FBBF2433',
          }}>👁</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 700,
              color: 'var(--text-primary)', letterSpacing: -0.5,
            }}>VIGÍA</span>
            {!isFirebaseConfigured() && (
              <span style={{
                fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--accent)',
                background: '#FBBF2418', padding: '2px 6px', borderRadius: 4, fontWeight: 600,
              }}>DEMO</span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {!isOnline && (
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--warning)',
              background: '#FB923C18', padding: '4px 8px', borderRadius: 6, fontWeight: 600,
            }}>OFFLINE</span>
          )}

          {/* Theme Toggle */}
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border-hover)',
            borderRadius: 8, color: 'var(--text-muted)', padding: '5px 9px',
            cursor: 'pointer', fontSize: 14, lineHeight: 1,
          }}>{theme === 'dark' ? '☀️' : '🌙'}</button>

          {/* Language Toggle */}
          <button onClick={() => setLang(lang === 'en' ? 'es' : 'en')} style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border-hover)',
            borderRadius: 8, color: 'var(--text-muted)', padding: '5px 10px',
            cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600,
          }}>{lang === 'en' ? 'ES' : 'EN'}</button>

          {activeCount > 0 && (
            <div style={{
              background: '#EF444418', border: '1px solid #EF444433',
              borderRadius: 20, padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <div className="pulse-dot" style={{ width: 6, height: 6, borderRadius: '50%', background: '#EF4444' }} />
              <span style={{ fontSize: 11, color: '#F87171', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{activeCount}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Install Banner ── */}
      {showInstall && tab === 'map' && !showReport && !selectedId && (
        <div style={{
          margin: '0 12px 6px', background: 'var(--info-bg)', border: '1px solid var(--info-border)',
          borderRadius: 12, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <span style={{ fontSize: 22 }}>📲</span>
          <div style={{ flex: 1 }} onClick={handleInstall}>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--info)', margin: 0, cursor: 'pointer' }}>
              {lang === 'es' ? 'Agregar a Pantalla de Inicio' : 'Add to Home Screen'}
            </p>
            <p style={{ fontSize: 11, color: 'var(--text-dim)', margin: '2px 0 0' }}>
              {lang === 'es' ? 'Funciona sin internet · Sin tienda de apps' : 'Works offline · No app store needed'}
            </p>
          </div>
          <button onClick={() => setShowInstall(false)} style={{
            background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', fontSize: 14,
          }}>✕</button>
        </div>
      )}

      {/* ── Nearby Radius Alert (within 2 miles) ── */}
      {nearbySighting && !nearbyDismissed && !showReport && !selectedId && (
        <div onClick={() => setSelectedId(nearbySighting.id)} style={{
          margin: '0 12px 6px',
          background: 'linear-gradient(135deg, #EF444418, #FBBF2410)',
          border: '1px solid #EF444444', borderRadius: 12, padding: '12px 14px',
          display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
          animation: 'fadeIn 0.3s ease-out',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%', background: '#EF444422',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <span className="pulse-dot" style={{ fontSize: 18 }}>⚠️</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#F87171', margin: '0 0 2px' }}>
              {lang === 'es' ? 'ALERTA DE PROXIMIDAD' : 'NEARBY ALERT'}
            </p>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
              {lang === 'es'
                ? `Avistamiento a ${kmToMiles(nearbySighting.dist)} millas — ${nearbySighting.location}`
                : `Sighting ${kmToMiles(nearbySighting.dist)} mi away — ${nearbySighting.location}`}
            </p>
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700,
            color: '#FBBF24', flexShrink: 0,
          }}>{kmToMiles(nearbySighting.dist)}mi</div>
          <button onClick={(e) => { e.stopPropagation(); setNearbyDismissed(true); }} style={{
            background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer',
            fontSize: 13, flexShrink: 0,
          }}>✕</button>
        </div>
      )}

      {/* ── Active Alert Banner (when no nearby alert) ── */}
      {!nearbySighting && showAlert && activeCount > 0 && tab === 'map' && !showReport && !selectedId && (
        <div style={{
          margin: '0 12px 6px',
          background: 'var(--danger-bg)', border: '1px solid var(--danger-border)',
          borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 16 }}>⚠️</span>
          <p style={{ fontSize: 12, color: 'var(--accent)', margin: 0, flex: 1, lineHeight: 1.4 }}>
            <strong>{lang === 'es' ? 'Avistamiento activo' : 'Active sighting'}</strong>{' '}
            {lang === 'es' ? 'cerca de' : 'near'}{' '}
            {sightings.filter(s => isActive(s.time))[0]?.location}
          </p>
          <button onClick={() => setShowAlert(false)} style={{
            background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', fontSize: 13,
          }}>✕</button>
        </div>
      )}

      {/* ── Main Content ── */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {showReport ? (
          <ReportForm lang={lang} onSubmit={handleReport} onCancel={() => setShowReport(false)} />
        ) : selectedId && selected ? (
          <SightingDetail
            sighting={selected} lang={lang}
            onBack={() => setSelectedId(null)}
            onVerify={handleVerify}
            onFlag={handleFlag}
            onDelete={handleDeleteSighting}
            myToken={getCreatorToken()}
          />
        ) : tab === 'map' ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, padding: '0 12px 8px', minHeight: 260 }}>
              <LiveMap sightings={activeSightings} onSelect={setSelectedId} />
            </div>
            <div style={{ padding: '0 12px 6px', maxHeight: '38%', overflowY: 'auto' }}>
              <p style={{
                fontSize: 11, fontWeight: 600, color: 'var(--text-dim)',
                textTransform: 'uppercase', letterSpacing: '1.5px', margin: '4px 0 8px 4px',
              }}>
                {lang === 'es' ? 'Recientes' : 'Recent'} ({activeSightings.length})
              </p>
              {activeSightings.length === 0 ? (
                <div style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 14, padding: '20px 16px', textAlign: 'center',
                }}>
                  <p style={{ fontSize: 28, margin: '0 0 8px' }}>👁</p>
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 4px' }}>
                    {lang === 'es' ? 'Sin reportes aún' : 'No reports yet'}
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--text-dim)', margin: 0, lineHeight: 1.5 }}>
                    {lang === 'es'
                      ? 'Toca el botón + para enviar un avistamiento anónimo.'
                      : 'Tap the + button to submit an anonymous sighting.'}
                  </p>
                </div>
              ) : (
                activeSightings.sort((a, b) => b.time - a.time).slice(0, 4).map(s => (
                  <SightingCard key={s.id} sighting={s} onSelect={setSelectedId} compact />
                ))
              )}
            </div>
          </div>
        ) : tab === 'alerts' ? (
          <div style={{ padding: 16 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px' }}>
              {lang === 'es' ? 'Todas las Alertas' : 'All Alerts'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-faint)', margin: '0 0 16px' }}>
              {activeSightings.length} {lang === 'es' ? 'activos · expiran en 4h' : 'active · auto-expire after 4h'}
            </p>
            {sightings.sort((a, b) => b.time - a.time).map(s => (
              <div key={s.id} style={{ opacity: isExpired(s.time) ? 0.35 : 1 }}>
                <SightingCard sighting={s} onSelect={setSelectedId} />
              </div>
            ))}
          </div>
        ) : tab === 'rights' ? (
          <RightsSection lang={lang} />
        ) : (
          <CommunityBoard lang={lang} />
        )}
      </div>

      {/* ── Report FAB — only on map/feed tabs ── */}
      {showFab && (
        <button onClick={() => setShowReport(true)} style={{
          position: 'absolute', bottom: 90, right: 18, width: 56, height: 56,
          borderRadius: '50%', background: 'linear-gradient(135deg, #FBBF24, #F97316)',
          border: 'none', boxShadow: '0 4px 20px #FBBF2444, 0 8px 40px #F9731622',
          color: '#0B0E14', fontSize: 26, fontWeight: 700, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 40,
          transition: 'transform 0.15s',
        }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >+</button>
      )}

      {/* ── Tab Bar ── */}
      <div className="app-tabbar" style={{
        display: 'flex', justifyContent: 'space-around', padding: '8px 0 20px',
        background: 'var(--bg-primary)', borderTop: '1px solid var(--border)', zIndex: 50,
      }}>
        {tabs.map(t => {
          const isActive = tab === t.id;
          return (
            <button key={t.id}
              onClick={() => { setTab(t.id); setSelectedId(null); setShowReport(false); }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '6px 16px', transition: 'opacity 0.15s',
              }}>
              <TabIcon name={t.id} active={isActive} theme={theme} />
              <span style={{
                fontSize: 10, fontWeight: 600, letterSpacing: 0.5,
                color: isActive ? '#FBBF24' : (theme === 'dark' ? '#94A3B8' : '#64748B'),
              }}>{lang === 'es' ? t.es : t.en}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
