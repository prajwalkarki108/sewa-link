import { auth, db } from "./firebase-config.js";
import {
  collection, getDocs, doc, updateDoc, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

let allReports = [];

async function loadReports() {
  const listDiv = document.getElementById("adminList");
  listDiv.innerHTML = "Loading...";

  const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  allReports = [];
  snapshot.forEach((docSnap) => {
    allReports.push({ id: docSnap.id, ...docSnap.data() });
  });

  renderReports();
}

function renderReports() {
  const listDiv = document.getElementById("adminList");
  const wardFilter = document.getElementById("filterWard").value;
  const statusFilter = document.getElementById("filterStatus").value;

  let filtered = allReports;
  if (wardFilter) filtered = filtered.filter(r => r.ward === wardFilter);
  if (statusFilter) filtered = filtered.filter(r => r.status === statusFilter);

  if (filtered.length === 0) {
    listDiv.innerHTML = "<p>No reports found.</p>";
    return;
  }

  listDiv.innerHTML = "";
  filtered.forEach((r) => {
    const date = r.createdAt?.toDate ? r.createdAt.toDate().toLocaleDateString() : "";
    const card = document.createElement("div");
    card.className = "report-card";
    card.innerHTML = `
      <img src="${r.photoUrl}" alt="issue photo">
      <div class="report-info">
        <strong>${r.category}</strong> - Ward: ${r.ward}
        <p>${r.description}</p>
        <small>${date}</small><br>
        <select data-id="${r.id}" class="statusSelect">
          <option value="Pending" ${r.status === "Pending" ? "selected" : ""}>Pending</option>
          <option value="In Progress" ${r.status === "In Progress" ? "selected" : ""}>In Progress</option>
          <option value="Resolved" ${r.status === "Resolved" ? "selected" : ""}>Resolved</option>
        </select>
      </div>
    `;
    listDiv.appendChild(card);
  });

  document.querySelectorAll(".statusSelect").forEach((sel) => {
    sel.addEventListener("change", async (e) => {
      const reportId = e.target.getAttribute("data-id");
      const newStatus = e.target.value;
      await updateDoc(doc(db, "reports", reportId), {
        status: newStatus,
        updatedAt: new Date()
      });
      alert("Status updated to " + newStatus);
      loadReports();
    });
  });
}

document.getElementById("filterWard").addEventListener("change", renderReports);
document.getElementById("filterStatus").addEventListener("change", renderReports);

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }
  loadReports();
});