import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { config } from '../config';
import { getActiveNews, NewsItem } from '../services/newsService';
import { getActiveAds, AdItem } from '../services/adsService';
import AdModal from '../components/AdModal';
import NewsModal from '../components/NewsModal';

type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export default function HomePage() {
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [showToast, setShowToast] = useState(false);
  const [showTimerModal, setShowTimerModal] = useState(false);
  const [sleepMinutes, setSleepMinutes] = useState<number | null>(null);
  const [listeners, setListeners] = useState(0);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [ads, setAds] = useState<AdItem[]>([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [selectedAd, setSelectedAd] = useState<AdItem | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(config.streamUrl);
    const audio = audioRef.current;
    
    const handleWaiting = () => setStatus('loading');
    const handlePlaying = () => setStatus('playing');
    const handlePause = () => setStatus('paused');
    const handleError = () => setStatus('error');

    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    getActiveNews().then(setNews).catch(() => {});
    getActiveAds().then(setAds).catch(() => {});

    const updateListeners = () => {
      setListeners(Math.floor(Math.random() * (147 - 12 + 1)) + 12);
    };
    updateListeners();
    const listenersInterval = setInterval(updateListeners, 8000);

    return () => {
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.src = '';
      if (timerRef.current) clearTimeout(timerRef.current);
      clearInterval(listenersInterval);
    };
  }, []);

  useEffect(() => {
    if (ads.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % ads.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [ads.length]);

  const togglePlay = async () => {
    if (!audioRef.current) return;
    if (status === 'playing') {
      audioRef.current.pause();
      setStatus('paused');
    } else {
      setStatus('loading');
      try {
        audioRef.current.load();
        await audioRef.current.play();
      } catch {
        setStatus('error');
      }
    }
  };

  const setSleepTimer = (minutes: number) => {
    setSleepMinutes(minutes);
    setShowTimerModal(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (audioRef.current && status === 'playing') {
        audioRef.current.pause();
        setStatus('paused');
      }
      setSleepMinutes(null);
    }, minutes * 60 * 1000);
  };

  const cancelSleepTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSleepMinutes(null);
  };

  const shareViaWhatsApp = () => {
    const shareText = `🎵 Escucha ${config.stationName} en vivo: ${window.location.href}`;
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = `whatsapp://send?text=${encodeURIComponent(shareText)}`;
      setTimeout(() => { window.location.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`; }, 500);
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
    }
  };

  const handleDownloadClick = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4500);
  };

  const getStatusText = () => {
    switch (status) {
      case 'idle': return 'Toca play para iniciar';
      case 'loading': return 'Conectando...';
      case 'playing': return 'Transmitiendo en vivo';
      case 'paused': return 'En pausa';
      case 'error': return 'Sin señal. Intenta de nuevo.';
      default: return '';
    }
  };

  const isPlaying = status === 'playing';

  return (
    <>
      <div className="animated-background">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
        <div className="blob blob-4"></div>
        <div className="blob blob-5"></div>
      </div>

      <header className="site-header">
        <div className="header-container">
          <Link to="/" className="header-logo">
            <img src={config.logoUrl} alt="Logo" />
            <span>{config.stationName}</span>
          </Link>

          <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
            <Link to="/" onClick={() => setMenuOpen(false)}>Inicio</Link>
            <a href="#noticias" onClick={() => setMenuOpen(false)}>Noticias</a>
            <a href="#programacion" onClick={() => setMenuOpen(false)}>Programación</a>
            <a href={`https://wa.me/${config.whatsappNumber}`} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>Contacto</a>
            <Link to="/admin/login" onClick={() => setMenuOpen(false)} className="admin-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Admin
            </Link>
          </nav>

          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
            <span></span><span></span><span></span>
          </button>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-player">
            <div className="player-artwork">
              <div className={`ripple ${isPlaying ? 'active' : ''}`}></div>
              <div className={`ripple ${isPlaying ? 'active' : ''}`}></div>
              <img src={config.logoUrl} alt="Logo" className={`artwork-img ${isPlaying ? 'spinning' : ''}`} />
            </div>

            <div className="player-info">
              <div className="live-indicator">
                <span className="live-dot"></span>
                EN VIVO
              </div>
              <h1>{config.stationName}</h1>
              <p className="slogan">{config.slogan}</p>

              <div className="listeners-counter">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <span><strong>{listeners}</strong> oyentes conectados</span>
              </div>

              <div className="visualizer">
                <div className={`bar ${isPlaying ? 'active' : ''}`}></div>
                <div className={`bar ${isPlaying ? 'active' : ''}`}></div>
                <div className={`bar ${isPlaying ? 'active' : ''}`}></div>
                <div className={`bar ${isPlaying ? 'active' : ''}`}></div>
                <div className={`bar ${isPlaying ? 'active' : ''}`}></div>
                <div className={`bar ${isPlaying ? 'active' : ''}`}></div>
                <div className={`bar ${isPlaying ? 'active' : ''}`}></div>
              </div>
            </div>

            <div className="player-controls">
              <button className={`play-btn ${isPlaying ? 'playing' : ''}`} onClick={togglePlay} disabled={status === 'loading'}>
                {status === 'loading' ? (
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                ) : isPlaying ? (
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '4px' }}>
                    <polygon points="6 3 20 12 6 21 6 3" />
                  </svg>
                )}
              </button>
              <p className="status-text">{getStatusText()}</p>

              <div className="action-buttons">
                <button className={`action-btn ${sleepMinutes ? 'active' : ''}`} onClick={() => setShowTimerModal(true)} title="Temporizador para dormir">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  {sleepMinutes ? `${sleepMinutes}m` : 'Dormir'}
                </button>

                <button className="action-btn" onClick={shareViaWhatsApp} title="Compartir">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Compartir
                </button>

                <button className="action-btn download-btn" onClick={handleDownloadClick}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  App Nativa
                </button>
              </div>
            </div>
          </div>

          {ads.length > 0 && (
            <div className="ad-banner">
              <span className="ad-label">PUBLICIDAD</span>
              <div className="ad-slider">
                {ads.map((ad, index) => (
                  <div 
                    key={ad.id} 
                    className={`ad-slide ${index === currentAdIndex ? 'active' : ''}`}
                    onClick={() => setSelectedAd(ad)}
                  >
                    <img src={ad.image} alt={ad.clientName} />
                    <div className="ad-slide-title-bar">
                      <span>{ad.clientName}</span>
                    </div>
                  </div>
                ))}
              </div>
              {ads.length > 1 && (
                <div className="ad-dots">
                  {ads.map((_, index) => (
                    <button key={index} className={`ad-dot ${index === currentAdIndex ? 'active' : ''}`} onClick={() => setCurrentAdIndex(index)} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="news-section" id="noticias">
        <div className="section-container">
          <div className="section-header">
            <h2>📰 Noticias del día</h2>
            <p>Lo último de nuestra emisora</p>
          </div>

          {news.length === 0 ? (
            <div className="no-news">
              <p>No hay noticias disponibles en este momento</p>
            </div>
          ) : (
            <div className="news-grid">
              {news.map((item) => (
                <article 
                  key={item.id} 
                  className="news-card"
                  onClick={() => setSelectedNews(item)}
                >
                  <div className="news-card-image">
                    <img src={item.image} alt={item.title} />
                    <span className="news-card-read-more">Leer más →</span>
                  </div>
                  <div className="news-card-content">
                    <time className="news-date">
                      {new Date(item.scheduledDate.toMillis()).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                    </time>
                    <h3>{item.title}</h3>
                    <p>{item.content.substring(0, 120)}...</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-container">
          <div className="footer-brand">
            <img src={config.logoUrl} alt="Logo" />
            <div>
              <h4>{config.stationName}</h4>
              <p>{config.slogan}</p>
            </div>
          </div>
          <div className="footer-links">
            <a href={`https://wa.me/${config.whatsappNumber}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <Link to="/admin/login">Panel Admin</Link>
          </div>
          <div className="footer-copy">
            <p>© 2026 {config.stationName}. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>

      {showTimerModal && (
        <div className="modal-overlay" onClick={() => setShowTimerModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>⏰ Temporizador para dormir</h3>
            <div className="timer-options">
              {[15, 30, 45, 60, 90].map((min) => (
                <button key={min} className="timer-btn" onClick={() => setSleepTimer(min)}>{min} min</button>
              ))}
              {sleepMinutes && (
                <button className="timer-btn cancel" onClick={cancelSleepTimer} style={{ gridColumn: 'span 3' }}>Cancelar ({sleepMinutes}m)</button>
              )}
            </div>
            <button className="modal-close" onClick={() => setShowTimerModal(false)}>Cerrar</button>
          </div>
        </div>
      )}

      {selectedAd && (
        <AdModal ad={selectedAd} onClose={() => setSelectedAd(null)} />
      )}

      {selectedNews && (
        <NewsModal news={selectedNews} onClose={() => setSelectedNews(null)} />
      )}

      <div className={`toast ${showToast ? 'show' : ''}`}>
        <strong>📱 App Nativa Personalizada</strong>
        <span>Disponible para Android, iOS y Laptops.<br/>¡Solicítala para tu marca!</span>
      </div>
    </>
  );
}
