import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Configuração fornecida pelo usuário
const firebaseConfig = {
  apiKey: "AIzaSyDZ1WLdvVOg81Fvc2fELegmVKm7ZP1jztc",
  authDomain: "jv-smartsheets.firebaseapp.com",
  projectId: "jv-smartsheets",
  storageBucket: "jv-smartsheets.firebasestorage.app",
  messagingSenderId: "160783658933",
  appId: "1:160783658933:web:cb92bbebfa1d19d248b3fc",
  measurementId: "G-DDQ99KGL83"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const analytics = getAnalytics(app);

export { auth, googleProvider };