import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDvpEs7_nefqRDQtCjEZJW-L1cCU38-uhw",
  authDomain: "emisora-demo.firebaseapp.com",
  projectId: "emisora-demo",
  storageBucket: "emisora-demo.firebasestorage.app",
  messagingSenderId: "198068510224",
  appId: "1:198068510224:web:811ec24feffefc5caf7495"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
