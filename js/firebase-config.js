import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyBFVHWrmuZnGtwMp1BXC62y9j9rbN2Luaw",
  authDomain: "sewa-link.firebaseapp.com",
  projectId: "sewa-link",
  storageBucket: "sewa-link.firebasestorage.app",
  messagingSenderId: "64180266202",
  appId: "1:64180266202:web:952c178c82101183f471e3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);