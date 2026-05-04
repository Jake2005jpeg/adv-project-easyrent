import { initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  setPersistence
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCfZxJ6d86vRMWVWYs6y5Mt_mTeErnDEj4",
  authDomain: "easy-rent-app-c310e.firebaseapp.com",
  projectId: "easy-rent-app-c310e",
  storageBucket: "easy-rent-app-c310e.firebasestorage.app",
  messagingSenderId: "460648175251",
  appId: "1:460648175251:web:ce986fdfa7d85d6c415f66",
  measurementId: "G-Z8R7C9BBDM"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence)
    .then(() => {
      console.log("Firebase persistence enabled for Web");
    })
    .catch((error) => {
      console.warn('Failed to set Firebase auth persistence:', error);
    });
}