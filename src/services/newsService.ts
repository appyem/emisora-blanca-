import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  query, 
  orderBy,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../firebase';

export interface NewsItem {
  id?: string;
  title: string;
  content: string;
  image: string; // Base64
  scheduledDate: Timestamp; // Fecha de publicación
  durationDays: number; // Días que se mostrará
  createdAt: Timestamp;
}

const NEWS_COLLECTION = 'news';

// Crear noticia
export const createNews = async (news: Omit<NewsItem, 'id' | 'createdAt'>) => {
  const docRef = await addDoc(collection(db, NEWS_COLLECTION), {
    ...news,
    createdAt: Timestamp.now()
  });
  return docRef.id;
};

// Actualizar noticia
export const updateNews = async (id: string, news: Partial<NewsItem>) => {
  const docRef = doc(db, NEWS_COLLECTION, id);
  await updateDoc(docRef, news);
};

// Eliminar noticia
export const deleteNews = async (id: string) => {
  const docRef = doc(db, NEWS_COLLECTION, id);
  await deleteDoc(docRef);
};

// Obtener todas las noticias ordenadas por fecha
export const getAllNews = async (): Promise<NewsItem[]> => {
  const q = query(collection(db, NEWS_COLLECTION), orderBy('scheduledDate', 'desc'));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as NewsItem));
};

// Obtener noticias activas (para el slider público)
export const getActiveNews = async (): Promise<NewsItem[]> => {
  const allNews = await getAllNews();
  const now = Timestamp.now();
  
  return allNews.filter(news => {
    const startDate = news.scheduledDate.toMillis();
    const endDate = startDate + (news.durationDays * 24 * 60 * 60 * 1000);
    const currentTime = now.toMillis();
    
    return currentTime >= startDate && currentTime <= endDate;
  });
};
