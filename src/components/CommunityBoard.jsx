import { useState, useEffect } from 'react';
import { DEMO_POSTS, CATEGORY_COLORS } from '../lib/data';
import { timeAgo } from '../lib/utils';
import {
  isFirebaseConfigured,
  getCreatorToken,
  addPost as fbAddPost,
  subscribePosts,
  likePost as fbLikePost,
  deletePost as fbDeletePost,
} from '../lib/firebase';

export default function CommunityBoard({ lang }) {
  const [posts, setPosts] = useState(isFirebaseConfigured() ? [] : DEMO_POSTS);
  const [newPost, setNewPost] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const myToken = getCreatorToken();

  // Real-time listener
  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    const unsub = subscribePosts((live) => setPosts(live));
    return () => unsub();
  }, []);

  const send = async () => {
    if (!newPost.trim()) return;
    const text = newPost.trim();
    setNewPost('');
    if (isFirebaseConfigured()) {
      await fbAddPost(text, 'general');
    } else {
      setPosts([
        { id: `p${Date.now()}`, text, time: Date.now(), likes: 0, category: 'general', creatorToken: myToken },
        ...posts,
      ]);
    }
  };

  const handleLike = async (id) => {
    if (isFirebaseConfigured()) {
      await fbLikePost(id);
    } else {
      setPosts(posts.map(x => x.id === id ? { ...x, likes: x.likes + 1 } : x));
    }
  };

  const handleDelete = async (id) => {
    if (isFirebaseConfigured()) {
      await fbDeletePost(id);
    } else {
      setPosts(posts.filter(x => x.id !== id));
    }
    setConfirmDelete(null);
  };

  const isMine = (post) => post.creatorToken === myToken;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px 16px 8px' }}>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px' }}>
          {lang === 'es' ? 'Comunidad' : 'Community Board'}
        </h3>
        <p style={{ fontSize: 13, color: 'var(--text-faint)', margin: '0 0 8px' }}>
          {lang === 'es' ? 'Comparta recursos, actualizaciones y apoyo' : 'Share resources, updates, and mutual support'}
        </p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px' }}>
        {posts.length === 0 && (
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 14, padding: '24px 16px', textAlign: 'center',
          }}>
            <p style={{ fontSize: 28, margin: '0 0 8px' }}>💬</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 4px' }}>
              {lang === 'es' ? 'Sin publicaciones aún' : 'No posts yet'}
            </p>
            <p style={{ fontSize: 12, color: 'var(--text-dim)', margin: 0 }}>
              {lang === 'es' ? 'Sea el primero en compartir con la comunidad.' : 'Be the first to share with the community.'}
            </p>
          </div>
        )}

        {posts.map((p) => (
          <div key={p.id} className="animate-fade-in" style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 14, padding: '14px 16px', marginBottom: 8,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>Anonymous</span>
                <span style={{
                  fontSize: 9, color: CATEGORY_COLORS[p.category] || CATEGORY_COLORS.general,
                  fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1,
                }}>{p.category}</span>
              </div>
              <span style={{
                fontSize: 11, color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)',
              }}>{timeAgo(p.time)}</span>
            </div>
            <p style={{
              fontSize: 14, color: 'var(--text-primary)', margin: '0 0 8px', lineHeight: 1.6,
            }}>{p.text}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button onClick={() => handleLike(p.id)} style={{
                background: 'none', border: 'none', color: 'var(--text-dim)',
                fontSize: 12, cursor: 'pointer', padding: 0,
              }}>♥ {p.likes}</button>

              {isMine(p) && (
                confirmDelete === p.id ? (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: 'var(--danger-light)' }}>
                      {lang === 'es' ? '¿Eliminar?' : 'Delete?'}
                    </span>
                    <button onClick={() => handleDelete(p.id)} style={{
                      background: '#EF444422', border: '1px solid #EF444444', color: '#F87171',
                      borderRadius: 6, padding: '3px 10px', fontSize: 11, cursor: 'pointer', fontWeight: 600,
                    }}>{lang === 'es' ? 'Sí' : 'Yes'}</button>
                    <button onClick={() => setConfirmDelete(null)} style={{
                      background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                      color: 'var(--text-dim)', borderRadius: 6, padding: '3px 10px',
                      fontSize: 11, cursor: 'pointer',
                    }}>{lang === 'es' ? 'No' : 'No'}</button>
                  </div>
                ) : (
                  <button onClick={() => setConfirmDelete(p.id)} style={{
                    background: 'none', border: 'none', color: 'var(--text-ghost)',
                    fontSize: 11, cursor: 'pointer', padding: 0,
                  }}>🗑</button>
                )
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        padding: '10px 14px', borderTop: '1px solid var(--border)',
        display: 'flex', gap: 8,
      }}>
        <input
          value={newPost} onChange={(e) => setNewPost(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder={lang === 'es' ? 'Compartir con la comunidad...' : 'Share with the community...'}
          style={{
            flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '10px 12px', color: 'var(--text-primary)',
            fontSize: 13, outline: 'none',
          }}
        />
        <button onClick={send} style={{
          background: 'var(--accent)', border: 'none', borderRadius: 10,
          padding: '10px 18px', color: 'var(--bg-primary)', fontWeight: 700,
          fontSize: 13, cursor: 'pointer',
        }}>Post</button>
      </div>
    </div>
  );
}
