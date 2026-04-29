import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCSmfdRJaUsFHr6t6epo-RqSCMctZjYbSo",
  authDomain: "qweqweqwe-db40e.firebaseapp.com",
  projectId: "qweqweqwe-db40e",
  storageBucket: "qweqweqwe-db40e.firebasestorage.app",
  messagingSenderId: "540759041352",
  appId: "1:540759041352:web:857fddfbaa424c64993f7d",
  measurementId: "G-60MP0W50FV"
};

const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
