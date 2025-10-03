// src/firebase/firebase.js
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBTyUQaBM4_exX496nDjS72YIsmM3l5I0Y",
  authDomain: "menu-admin-76356.firebaseapp.com",
  projectId: "menu-admin-76356",
  storageBucket: "menu-admin-76356.appspot.com",
  messagingSenderId: "882758954881",
  appId: "1:882758954881:web:67a13abd6e6d0748670280",
  measurementId: "G-5MFB75J8GZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firebase services
const auth = getAuth(app);           // For authentication
const db = getFirestore(app);        // For Firestore
const storage = getStorage(app);     // For Storage

// Export them to use in your app
export { app, analytics, auth, db, storage };
