import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC_AYTrGIqBnTQt5mEiyhxG8TBMmeBLKeI",
  authDomain: "devmarketer-pro.firebaseapp.com",
  projectId: "devmarketer-pro",
  storageBucket: "devmarketer-pro.firebasestorage.app",
  messagingSenderId: "122264404242",
  appId: "1:122264404242:web:d3a9a3e28cc08388c473cb"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Check if config is still placeholder
export const isDemoMode = firebaseConfig.apiKey === "YOUR_API_KEY";

