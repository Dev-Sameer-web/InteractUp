
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyB2v3tg_jvz741KZI2CcdtZ7x7gxW2DzW0",
  authDomain: 'interactup-5a66c.firebaseapp.com',
  databaseURL:
    'https://interactup-5a66c-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'interactup-5a66c',
  storageBucket: 'interactup-5a66c.firebasestorage.app',
  messagingSenderId: '1067158226396',
  appId: '1:1067158226396:web:4b5e368cd37166069f3b19',
  measurementId: 'G-RHC3E2NJHW',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);

export default app;