import { useState, useEffect } from 'react';
import { getActiveNews, NewsItem } from '../services/newsService';
import NewsModal from './NewsModal';

export default function NewsSlider() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNews = async () => {
      try {
        const activeNews = await getActiveNews();
        setNews(activeNews);
      } catch (err) {
        console.error('Error al cargar noticias:', err);
      } finally {
        setLoading(false);
      }
    };

    loadNews();
  }, []);

  // Cambio automático cada 5 segundos
  useEffect(() => {
    if (news.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % news.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [news.length, isPaused]);

  // Si no hay noticias activas, no mostrar el slider
  if (loading) {
    return (
      <div className="news-slider-loading">
        <div className="loading-shimmer"></div>
      </div>
    );
  }

  if (news.length === 0) {
    return null;
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  return (
    <>
      <div 
        className="news-slider"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div 
          className="news-slider-track"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {news.map((item, index) => (
            <div
              key={item.id}
              className="news-slide"
              onClick={() => setSelectedNews(item)}
            >
              <img 
                src={item.image} 
                alt={item.title}
                className="news-slide-image"
              />
              <div className="news-slide-overlay">
                <h3 className="news-slide-title">{item.title}</h3>
                <p className="news-slide-date">
                  {new Date(item.scheduledDate.toMillis()).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'short'
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Indicadores de puntos */}
        {news.length > 1 && (
          <div className="news-slider-dots">
            {news.map((_, index) => (
              <button
                key={index}
                className={`news-dot ${index === currentIndex ? 'active' : ''}`}
                onClick={() => goToSlide(index)}
                aria-label={`Ir a noticia ${index + 1}`}
              />
            ))}
          </div>
        )}

        {/* Badge de pausa */}
        {isPaused && news.length > 1 && (
          <div className="news-pause-indicator">⏸ Pausado</div>
        )}
      </div>

      {/* Modal de detalle */}
      {selectedNews && (
        <NewsModal 
          news={selectedNews} 
          onClose={() => setSelectedNews(null)} 
        />
      )}
    </>
  );
}
