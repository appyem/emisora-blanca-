import { useEffect } from 'react';
import { NewsItem } from '../services/newsService';

interface NewsModalProps {
  news: NewsItem;
  onClose: () => void;
}

export default function NewsModal({ news, onClose }: NewsModalProps) {
  // Cerrar con tecla Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const formattedDate = new Date(news.scheduledDate.toMillis()).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="news-modal-overlay" onClick={onClose}>
      <div className="news-modal" onClick={(e) => e.stopPropagation()}>
        <button className="news-modal-close" onClick={onClose} aria-label="Cerrar">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <img 
          src={news.image} 
          alt={news.title}
          className="news-modal-image"
        />

        <div className="news-modal-content">
          <p className="news-modal-date">{formattedDate}</p>
          <h2 className="news-modal-title">{news.title}</h2>
          <p className="news-modal-text">{news.content}</p>
        </div>
      </div>
    </div>
  );
}
