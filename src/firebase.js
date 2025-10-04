import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { getFirestore, initializeFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAnPkMTsoReUZ-4kTBWSU6XpaZO_DJtwOo',
  authDomain: 'redija-b36b4.firebaseapp.com',
  projectId: 'redija-b36b4',
  storageBucket: 'redija-b36b4.firebasestorage.app',
  messagingSenderId: '812271055429',
  appId: '1:812271055429:web:17ed7b54dee94abb2d292c',
  measurementId: 'G-LWF7DVHY8E',
};

const app = initializeApp(firebaseConfig);
let analytics;

if (typeof window !== 'undefined') {
  try {
    analytics = getAnalytics(app);
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Analytics indisponível neste ambiente.', error);
    }
  }
}
const db = (() => {
  if (typeof window === 'undefined') {
    return getFirestore(app);
  }

  try {
    return initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
      useFetchStreams: false,
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Fallback para getFirestore padrão.', error);
    }

    return getFirestore(app);
  }
})();

export { app, analytics, db };
