import { useEffect } from 'react';
import { AdItem } from '../services/adsService';

interface AdModalProps {
  ad: AdItem;
  onClose: () => void;
}

export default function AdModal({ ad, onClose }: AdModalProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div className="ad-modal-overlay" onClick={onClose}>
      <div className="ad-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ad-modal-close" onClick={onClose} aria-label="Cerrar">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="ad-modal-image-wrapper">
          <img src={ad.image} alt={ad.clientName} className="ad-modal-image" />
          <span className="ad-modal-sponsor-label">Patrocinado</span>
        </div>

        <div className="ad-modal-content">
          <h2 className="ad-modal-title">{ad.clientName}</h2>
          
          {ad.description && (
            <p className="ad-modal-description">{ad.description}</p>
          )}

          {ad.link && (
            <a 
              href={ad.link} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="ad-modal-cta"
            >
              Visitar sitio web
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
