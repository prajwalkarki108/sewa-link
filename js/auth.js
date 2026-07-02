import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
  doc, setDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ---------- REGISTER ----------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fullName = document.getElementById("fullName").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const ward = document.getElementById("ward").value;
    const message = document.getElementById("message");

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Save extra info (role, ward) in Firestore
      await setDoc(doc(db, "users", user.uid), {
        fullName: fullName,
        email: email,
        role: "citizen",
        ward: ward,
        createdAt: new Date()
      });

      message.textContent = "Registration successful! Redirecting to login...";
      setTimeout(() => { window.location.href = "index.html"; }, 1500);
    } catch (error) {
      message.textContent = "Error: " + error.message;
    }
  });
}

// ---------- LOGIN ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("message");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      message.textContent = "Login successful! Redirecting...";
      setTimeout(() => { window.location.href = "report.html"; }, 1000);
    } catch (error) {
      message.textContent = "Error: " + error.message;
    }
  });
}