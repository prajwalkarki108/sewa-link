import { auth, db } from "./firebase-config.js";
import {
  collection, addDoc, doc, getDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// ---- Cloudinary settings ----
const CLOUD_NAME = "evktvdya";
const UPLOAD_PRESET = "sewa_link_preset";

let capturedLocation = null;

// ---------- GET LOCATION ----------
const locationBtn = document.getElementById("getLocationBtn");
if (locationBtn) {
  locationBtn.addEventListener("click", () => {
    const status = document.getElementById("locationStatus");
    if (!navigator.geolocation) {
      status.textContent = "Geolocation not supported by this browser.";
      return;
    }
    status.textContent = "Getting location...";
    navigator.geolocation.getCurrentPosition(
      (position) => {
        capturedLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        status.textContent = `Location captured: ${capturedLocation.lat.toFixed(5)}, ${capturedLocation.lng.toFixed(5)}`;
      },
      (error) => {
        status.textContent = "Error getting location: " + error.message;
      }
    );
  });
}

// ---------- Upload photo to Cloudinary ----------
async function uploadToCloudinary(file) {
  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const response = await fetch(url, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    throw new Error("Cloudinary upload failed");
  }

  const data = await response.json();
  return data.secure_url; // this is the photo link
}

// ---------- SUBMIT REPORT ----------
const reportForm = document.getElementById("reportForm");
if (reportForm) {
  reportForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const message = document.getElementById("message");

    const user = auth.currentUser;
    if (!user) {
      message.textContent = "Please login first.";
      setTimeout(() => { window.location.href = "index.html"; }, 1500);
      return;
    }

    if (!capturedLocation) {
      message.textContent = "Please click 'Use My Location' before submitting.";
      return;
    }

    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value;
    const photoFile = document.getElementById("photo").files[0];

    if (!photoFile) {
      message.textContent = "Please select a photo.";
      return;
    }

    message.textContent = "Submitting report, please wait...";

    try {
      // 1. Get the citizen's ward from their user profile in Firestore
      const userDocSnap = await getDoc(doc(db, "users", user.uid));
      const userData = userDocSnap.exists() ? userDocSnap.data() : {};
      const ward = userData.ward || "Unknown";

      // 2. Upload photo to Cloudinary
      const photoUrl = await uploadToCloudinary(photoFile);

      // 3. Save report data to Firestore
      await addDoc(collection(db, "reports"), {
        citizenId: user.uid,
        category: category,
        description: description,
        photoUrl: photoUrl,
        location: capturedLocation,
        ward: ward,
        status: "Pending",
        createdAt: new Date(),
        updatedAt: new Date()
      });

      message.textContent = "Report submitted successfully!";
      reportForm.reset();
      capturedLocation = null;
      document.getElementById("locationStatus").textContent = "";

    } catch (error) {
      message.textContent = "Error: " + error.message;
    }
  });
}

// ---------- Protect page (redirect if not logged in) ----------
onAuthStateChanged(auth, (user) => {
  if (!user && reportForm) {
    window.location.href = "index.html";
  }
});