import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBZ8YxFFHLnwmy52HEmqx05gMOZpvEAcuU",
  authDomain: "trademind-ai-e0e83.firebaseapp.com",
  projectId: "trademind-ai-e0e83",
  storageBucket: "trademind-ai-e0e83.firebasestorage.app",
  messagingSenderId: "670841243687",
  appId: "1:670841243687:web:57457149fc5f2251d4a602"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export default app;

