import { useState, useEffect, FormEvent, ChangeEvent, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { 
  createNews, 
  updateNews, 
  deleteNews, 
  getAllNews, 
  NewsItem 
} from '../services/newsService';
import {
  createAd,
  updateAd,
  deleteAd,
  getAllAds,
  AdItem
} from '../services/adsService';
import { compressImage } from '../utils/imageCompressor';
import { Timestamp } from 'firebase/firestore';

type TabType = 'news' | 'ads';

export default function AdminPanel() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState<TabType>('news');
  
  // News state
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImage, setNewsImage] = useState('');
  const [newsDate, setNewsDate] = useState('');
  const [newsDuration, setNewsDuration] = useState(7);
  
  // Ads state
  const [adsList, setAdsList] = useState<AdItem[]>([]);
  const [showAdForm, setShowAdForm] = useState(false);
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [adClientName, setAdClientName] = useState('');
  const [adDescription, setAdDescription] = useState('');
  const [adImage, setAdImage] = useState('');
  const [adLink, setAdLink] = useState('');
  const [adDate, setAdDate] = useState('');
  const [adDuration, setAdDuration] = useState(30);
  
  // Common state
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      if (activeTab === 'news') {
        const news = await getAllNews();
        setNewsList(news);
      } else {
        const ads = await getAllAds();
        setAdsList(ads);
      }
    } catch {
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/admin/login');
    } catch {
      setError('Error al cerrar sesión');
    }
  };

  // ===== NEWS HANDLERS =====
  const handleNewsImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setError('');
      const compressed = await compressImage(file, 800, 600, 0.7);
      setNewsImage(compressed);
    } catch {
      setError('Error al procesar la imagen');
    }
  };

  const handleNewsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFormLoading(true);

    try {
      const newsData = {
        title: newsTitle,
        content: newsContent,
        image: newsImage,
        scheduledDate: Timestamp.fromDate(new Date(newsDate)),
        durationDays: newsDuration
      };

      if (editingNewsId) {
        await updateNews(editingNewsId, newsData);
      } else {
        await createNews(newsData);
      }

      setNewsTitle('');
      setNewsContent('');
      setNewsImage('');
      setNewsDate('');
      setNewsDuration(7);
      setEditingNewsId(null);
      setShowNewsForm(false);
      
      await loadData();
    } catch {
      setError('Error al guardar la noticia');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditNews = (news: NewsItem) => {
    setEditingNewsId(news.id || null);
    setNewsTitle(news.title);
    setNewsContent(news.content);
    setNewsImage(news.image);
    setNewsDate(news.scheduledDate.toDate().toISOString().split('T')[0]);
    setNewsDuration(news.durationDays);
    setShowNewsForm(true);
  };

  const handleDeleteNews = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta noticia?')) return;
    try {
      await deleteNews(id);
      await loadData();
    } catch {
      setError('Error al eliminar la noticia');
    }
  };

  // ===== ADS HANDLERS =====
  const handleAdImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setError('');
      const compressed = await compressImage(file, 1200, 400, 0.8);
      setAdImage(compressed);
    } catch {
      setError('Error al procesar la imagen');
    }
  };

  const handleAdSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFormLoading(true);

    try {
      const adData = {
        clientName: adClientName,
        description: adDescription,
        image: adImage,
        link: adLink,
        scheduledDate: Timestamp.fromDate(new Date(adDate)),
        durationDays: adDuration
      };

      if (editingAdId) {
        await updateAd(editingAdId, adData);
      } else {
        await createAd(adData);
      }

      setAdClientName('');
      setAdDescription('');
      setAdImage('');
      setAdLink('');
      setAdDate('');
      setAdDuration(30);
      setEditingAdId(null);
      setShowAdForm(false);
      
      await loadData();
    } catch {
      setError('Error al guardar el anuncio');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditAd = (ad: AdItem) => {
    setEditingAdId(ad.id || null);
    setAdClientName(ad.clientName);
    setAdDescription(ad.description || '');
    setAdImage(ad.image);
    setAdLink(ad.link);
    setAdDate(ad.scheduledDate.toDate().toISOString().split('T')[0]);
    setAdDuration(ad.durationDays);
    setShowAdForm(true);
  };

  const handleDeleteAd = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este anuncio?')) return;
    try {
      await deleteAd(id);
      await loadData();
    } catch {
      setError('Error al eliminar el anuncio');
    }
  };

  const formatDate = (timestamp: Timestamp) => {
    return new Date(timestamp.toMillis()).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isActive = (item: { scheduledDate: Timestamp; durationDays: number }) => {
    const now = Date.now();
    const start = item.scheduledDate.toMillis();
    const end = start + (item.durationDays * 24 * 60 * 60 * 1000);
    return now >= start && now <= end;
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.8rem',
    background: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    color: 'white',
    fontSize: '1rem',
    boxSizing: 'border-box'
  };

  const labelStyle: React.CSSProperties = {
    color: '#b0b0b0',
    fontSize: '0.9rem',
    display: 'block',
    marginBottom: '0.5rem'
  };

  return (
    <div style={{ minHeight: '100vh', background: '#050508', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ color: 'white', fontSize: '1.8rem', marginBottom: '0.5rem' }}>Panel Administrativo</h1>
            <p style={{ color: '#b0b0b0', fontSize: '0.9rem' }}>{currentUser?.email}</p>
          </div>
          <button onClick={handleLogout} style={{ background: 'rgba(255, 77, 77, 0.2)', border: '1px solid rgba(255, 77, 77, 0.4)', color: '#ff4d4d', padding: '0.8rem 1.5rem', borderRadius: '12px', cursor: 'pointer', fontWeight: '600' }}>
            Cerrar Sesión
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', background: 'rgba(255, 255, 255, 0.05)', padding: '0.5rem', borderRadius: '16px' }}>
          <button onClick={() => setActiveTab('news')} style={{ flex: 1, padding: '1rem', background: activeTab === 'news' ? 'rgba(29, 185, 84, 0.2)' : 'transparent', border: activeTab === 'news' ? '1px solid rgba(29, 185, 84, 0.4)' : '1px solid transparent', borderRadius: '12px', color: activeTab === 'news' ? '#1db954' : '#b0b0b0', cursor: 'pointer', fontWeight: '600', fontSize: '1rem', transition: 'all 0.2s' }}>
            📰 Noticias
          </button>
          <button onClick={() => setActiveTab('ads')} style={{ flex: 1, padding: '1rem', background: activeTab === 'ads' ? 'rgba(29, 185, 84, 0.2)' : 'transparent', border: activeTab === 'ads' ? '1px solid rgba(29, 185, 84, 0.4)' : '1px solid transparent', borderRadius: '12px', color: activeTab === 'ads' ? '#1db954' : '#b0b0b0', cursor: 'pointer', fontWeight: '600', fontSize: '1rem', transition: 'all 0.2s' }}>
            📢 Publicidad
          </button>
        </div>

        {error && (
          <div style={{ background: 'rgba(255, 77, 77, 0.2)', border: '1px solid rgba(255, 77, 77, 0.4)', color: '#ff4d4d', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
            {error}
          </div>
        )}

        {/* ===== NEWS SECTION ===== */}
        {activeTab === 'news' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'white', fontSize: '1.3rem' }}>Noticias ({newsList.length})</h2>
              <button onClick={() => { setShowNewsForm(true); setEditingNewsId(null); setNewsTitle(''); setNewsContent(''); setNewsImage(''); setNewsDate(''); setNewsDuration(7); }} style={{ background: 'linear-gradient(135deg, #1db954, #169c46)', border: 'none', color: 'white', padding: '0.8rem 1.5rem', borderRadius: '12px', cursor: 'pointer', fontWeight: '600' }}>
                + Nueva Noticia
              </button>
            </div>

            {showNewsForm && (
              <div style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '24px', padding: '2rem', marginBottom: '2rem' }}>
                <h3 style={{ color: 'white', marginBottom: '1.5rem' }}>{editingNewsId ? 'Editar Noticia' : 'Crear Nueva Noticia'}</h3>
                <form onSubmit={handleNewsSubmit}>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={labelStyle}>Título *</label>
                    <input type="text" value={newsTitle} onChange={(e) => setNewsTitle(e.target.value)} required style={inputStyle} />
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={labelStyle}>Contenido *</label>
                    <textarea value={newsContent} onChange={(e) => setNewsContent(e.target.value)} required rows={5} style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }} />
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={labelStyle}>Imagen *</label>
                    <input type="file" accept="image/*" onChange={handleNewsImageUpload} required={!editingNewsId} style={inputStyle} />
                    {newsImage && <img src={newsImage} alt="Preview" style={{ marginTop: '1rem', maxWidth: '200px', borderRadius: '12px' }} />}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label style={labelStyle}>Fecha de publicación *</label>
                      <input type="date" value={newsDate} onChange={(e) => setNewsDate(e.target.value)} required style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Días de duración *</label>
                      <input type="number" value={newsDuration} onChange={(e) => setNewsDuration(parseInt(e.target.value))} required min="1" max="365" style={inputStyle} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                    <button type="submit" disabled={formLoading} style={{ flex: 1, padding: '1rem', background: 'linear-gradient(135deg, #1db954, #169c46)', border: 'none', borderRadius: '12px', color: 'white', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', opacity: formLoading ? 0.7 : 1 }}>
                      {formLoading ? 'Guardando...' : (editingNewsId ? 'Actualizar' : 'Crear')}
                    </button>
                    <button type="button" onClick={() => setShowNewsForm(false)} style={{ padding: '1rem 2rem', background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', borderRadius: '12px', color: 'white', fontSize: '1rem', fontWeight: '600', cursor: 'pointer' }}>
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            )}

            {loading ? (
              <div style={{ color: '#b0b0b0', textAlign: 'center', padding: '3rem' }}>Cargando...</div>
            ) : newsList.length === 0 ? (
              <div style={{ color: '#b0b0b0', textAlign: 'center', padding: '3rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '24px' }}>No hay noticias creadas</div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {newsList.map((news) => (
                  <div key={news.id} style={{ background: 'rgba(255, 255, 255, 0.05)', border: `1px solid ${isActive(news) ? 'rgba(29, 185, 84, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`, borderRadius: '16px', padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <img src={news.image} alt={news.title} style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '12px' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <h3 style={{ color: 'white', fontSize: '1.1rem', margin: 0 }}>{news.title}</h3>
                        {isActive(news) && <span style={{ background: 'rgba(29, 185, 84, 0.2)', color: '#1db954', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' }}>ACTIVA</span>}
                      </div>
                      <p style={{ color: '#b0b0b0', fontSize: '0.85rem', margin: '0.3rem 0' }}>{formatDate(news.scheduledDate)} • {news.durationDays} días</p>
                      <p style={{ color: '#b0b0b0', fontSize: '0.9rem', margin: '0.5rem 0 0 0' }}>{news.content.substring(0, 100)}...</p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleEditNews(news)} style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', color: 'white', padding: '0.6rem 1rem', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem' }}>Editar</button>
                      <button onClick={() => handleDeleteNews(news.id!)} style={{ background: 'rgba(255, 77, 77, 0.2)', border: '1px solid rgba(255, 77, 77, 0.4)', color: '#ff4d4d', padding: '0.6rem 1rem', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem' }}>Eliminar</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===== ADS SECTION ===== */}
        {activeTab === 'ads' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ color: 'white', fontSize: '1.3rem' }}>Anuncios ({adsList.length})</h2>
              <button onClick={() => { setShowAdForm(true); setEditingAdId(null); setAdClientName(''); setAdDescription(''); setAdImage(''); setAdLink(''); setAdDate(''); setAdDuration(30); }} style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)', border: 'none', color: 'white', padding: '0.8rem 1.5rem', borderRadius: '12px', cursor: 'pointer', fontWeight: '600' }}>
                + Nuevo Anuncio
              </button>
            </div>

            {showAdForm && (
              <div style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '24px', padding: '2rem', marginBottom: '2rem' }}>
                <h3 style={{ color: 'white', marginBottom: '1.5rem' }}>{editingAdId ? 'Editar Anuncio' : 'Crear Nuevo Anuncio'}</h3>
                <form onSubmit={handleAdSubmit}>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={labelStyle}>Nombre del cliente/empresa *</label>
                    <input type="text" value={adClientName} onChange={(e) => setAdClientName(e.target.value)} required placeholder="Ej: Restaurante El Buen Sabor" style={inputStyle} />
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={labelStyle}>Descripción del patrocinador</label>
                    <textarea value={adDescription} onChange={(e) => setAdDescription(e.target.value)} placeholder="Ej: El mejor restaurante de la ciudad con 20 años de experiencia..." rows={3} style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }} />
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={labelStyle}>Imagen del anuncio *</label>
                    <input type="file" accept="image/*" onChange={handleAdImageUpload} required={!editingAdId} style={inputStyle} />
                    {adImage && <img src={adImage} alt="Preview" style={{ marginTop: '1rem', maxWidth: '300px', borderRadius: '12px' }} />}
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={labelStyle}>Enlace (opcional)</label>
                    <input type="url" value={adLink} onChange={(e) => setAdLink(e.target.value)} placeholder="https://ejemplo.com" style={inputStyle} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label style={labelStyle}>Fecha de inicio *</label>
                      <input type="date" value={adDate} onChange={(e) => setAdDate(e.target.value)} required style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Días de duración *</label>
                      <input type="number" value={adDuration} onChange={(e) => setAdDuration(parseInt(e.target.value))} required min="1" max="365" style={inputStyle} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                    <button type="submit" disabled={formLoading} style={{ flex: 1, padding: '1rem', background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)', border: 'none', borderRadius: '12px', color: 'white', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', opacity: formLoading ? 0.7 : 1 }}>
                      {formLoading ? 'Guardando...' : (editingAdId ? 'Actualizar' : 'Crear')}
                    </button>
                    <button type="button" onClick={() => setShowAdForm(false)} style={{ padding: '1rem 2rem', background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', borderRadius: '12px', color: 'white', fontSize: '1rem', fontWeight: '600', cursor: 'pointer' }}>
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            )}

            {loading ? (
              <div style={{ color: '#b0b0b0', textAlign: 'center', padding: '3rem' }}>Cargando...</div>
            ) : adsList.length === 0 ? (
              <div style={{ color: '#b0b0b0', textAlign: 'center', padding: '3rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '24px' }}>No hay anuncios creados</div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {adsList.map((ad) => (
                  <div key={ad.id} style={{ background: 'rgba(255, 255, 255, 0.05)', border: `1px solid ${isActive(ad) ? 'rgba(139, 92, 246, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`, borderRadius: '16px', padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <img src={ad.image} alt={ad.clientName} style={{ width: '150px', height: '80px', objectFit: 'cover', borderRadius: '12px' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <h3 style={{ color: 'white', fontSize: '1.1rem', margin: 0 }}>{ad.clientName}</h3>
                        {isActive(ad) && <span style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' }}>ACTIVO</span>}
                      </div>
                      <p style={{ color: '#b0b0b0', fontSize: '0.85rem', margin: '0.3rem 0' }}>{formatDate(ad.scheduledDate)} • {ad.durationDays} días</p>
                      {ad.description && <p style={{ color: '#d0d0d0', fontSize: '0.85rem', margin: '0.3rem 0', fontStyle: 'italic' }}>"{ad.description.substring(0, 80)}{ad.description.length > 80 ? '...' : ''}"</p>}
                      {ad.link && <p style={{ color: '#8b5cf6', fontSize: '0.85rem', margin: '0.3rem 0' }}>🔗 {ad.link}</p>}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleEditAd(ad)} style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', color: 'white', padding: '0.6rem 1rem', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem' }}>Editar</button>
                      <button onClick={() => handleDeleteAd(ad.id!)} style={{ background: 'rgba(255, 77, 77, 0.2)', border: '1px solid rgba(255, 77, 77, 0.4)', color: '#ff4d4d', padding: '0.6rem 1rem', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem' }}>Eliminar</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
