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

export interface AdItem {
  id?: string;
  clientName: string;
  description?: string;
  image: string;
  link: string;
  scheduledDate: Timestamp;
  durationDays: number;
  createdAt: Timestamp;
}

const ADS_COLLECTION = 'ads';

export const createAd = async (ad: Omit<AdItem, 'id' | 'createdAt'>) => {
  const docRef = await addDoc(collection(db, ADS_COLLECTION), {
    ...ad,
    createdAt: Timestamp.now()
  });
  return docRef.id;
};

export const updateAd = async (id: string, ad: Partial<AdItem>) => {
  const docRef = doc(db, ADS_COLLECTION, id);
  await updateDoc(docRef, ad);
};

export const deleteAd = async (id: string) => {
  const docRef = doc(db, ADS_COLLECTION, id);
  await deleteDoc(docRef);
};

export const getAllAds = async (): Promise<AdItem[]> => {
  const q = query(collection(db, ADS_COLLECTION), orderBy('scheduledDate', 'desc'));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as AdItem));
};

export const getActiveAds = async (): Promise<AdItem[]> => {
  const allAds = await getAllAds();
  const now = Timestamp.now();
  
  return allAds.filter(ad => {
    const startDate = ad.scheduledDate.toMillis();
    const endDate = startDate + (ad.durationDays * 24 * 60 * 60 * 1000);
    const currentTime = now.toMillis();
    
    return currentTime >= startDate && currentTime <= endDate;
  });
};
