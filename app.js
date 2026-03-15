/**
 * Hostel Smart Management System
 * Main application script
 */

const appState = {
  currentUser: null,
  role: "student",
  students: [
    { id: "STU-01", name: "Rahul Kumar", email: "student@hostel.com", room: "B-204", block: "B", year: "II", branch: "CSE", status: "Active" },
    { id: "STU-02", name: "Priya Sharma", email: "priya@hostel.com", room: "C-108", block: "C", year: "III", branch: "ECE", status: "Active" },
    { id: "STU-03", name: "Aditya Verma", email: "aditya@hostel.com", room: "A-102", block: "A", year: "I", branch: "ME", status: "Active" }
  ],
  outings: [
    { id: 1, studentId: "STU-01", date: "2026-03-12", fromTime: "16:00", toTime: "19:00", reason: "Doctor appointment", status: "Approved", code: "OUT-1-XYZ92" },
    { id: 2, studentId: "STU-01", date: "2026-03-10", fromTime: "10:00", toTime: "13:00", reason: "Bank work", status: "Rejected", code: null },
    { id: 3, studentId: "STU-02", date: "2026-03-11", fromTime: "14:30", toTime: "18:30", reason: "Coaching class", status: "Pending", code: null }
  ],
  messOptions: [
    { id: 1, day: "Monday", name: "Paneer Butter Masala + Roti", votes: 28 },
    { id: 2, day: "Monday", name: "Veg Biryani + Raita", votes: 35 },
    { id: 3, day: "Monday", name: "Curd Rice + Fryums", votes: 17 }
  ],
  messVotesByStudentAndDay: {},
  complaints: [
    { id: 1, studentId: "STU-01", room: "B-204", type: "Washroom", description: "Water leakage in common washroom near B-block.", status: "Pending", createdAt: "2026-03-11" },
    { id: 2, studentId: "STU-02", room: "C-108", type: "WiFi", description: "Wi‑Fi keeps disconnecting after 11 PM.", status: "In Progress", createdAt: "2026-03-09" },
    { id: 3, studentId: "STU-01", room: "B-204", type: "Room", description: "Ceiling fan makes noise at night.", status: "Resolved", createdAt: "2026-03-05" }
  ],
  lostItems: [
    { id: 1, title: "Blue Water Bottle", description: "500ml bottle with 'PUMA' sticker on it.", location: "Mess hall", postedBy: "STU-02", status: "Open", createdAt: "2026-03-13" }
  ],
  announcements: [
    { id: 1, title: "Hostel Meeting at 6 PM", category: "General", message: "All students must assemble in the common hall at 6 PM for the monthly hostel meeting.", createdAt: "2026-03-13" },
    { id: 2, title: "Mess Feedback Form", category: "Mess", message: "Please share your feedback using the form kept at the mess counter.", createdAt: "2026-03-12" }
  ],
  outingCounter: 4,
  complaintCounter: 4,
  lostCounter: 2,
  announcementCounter: 3
};

const $ = (id) => document.getElementById(id);

function formatDate(d) {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function generateRandomCode(prefix) {
  return prefix + "-" + Math.random().toString(36).substr(2, 4).toUpperCase() + "-" + Math.random().toString(36).substr(2, 3).toUpperCase();
}

function showToast(message, type = "success") {
  const container = $("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";

  const typeSpan = document.createElement("div");
  typeSpan.className = "toast-type " + (type === "error" ? "error" : type === "info" ? "info" : "");
  typeSpan.textContent = type === "error" ? "ERROR" : type === "info" ? "INFO" : "UPDATED";

  const msgSpan = document.createElement("div");
  msgSpan.className = "toast-message";
  msgSpan.textContent = message;

  const closeSpan = document.createElement("div");
  closeSpan.className = "toast-close";
  closeSpan.textContent = "×";
  closeSpan.onclick = () => container.removeChild(toast);

  toast.appendChild(typeSpan);
  toast.appendChild(msgSpan);
  toast.appendChild(closeSpan);
  container.appendChild(toast);

  setTimeout(() => { if (container.contains(toast)) container.removeChild(toast); }, 3800);
}

function getStudentById(id) {
  return appState.students.find((s) => s.id === id) || null;
}

function getCurrentStudent() {
  if (appState.currentUser && appState.role === "student") return appState.currentUser;
  return appState.students[0];
}

function setText(id, text) { const el = $(id); if (el) el.textContent = text; }

/* ==================== LOGIN ==================== */
(function initLogin() {
  const loginView = $("loginView");
  const appView = $("appView");
  const roleToggle = $("roleToggle");
  const roleOptions = roleToggle.querySelectorAll(".role-option");
  let selectedRole = "student";

  roleOptions.forEach((btn) => {
    btn.addEventListener("click", () => {
      roleOptions.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedRole = btn.dataset.role;
      if (selectedRole === "admin") roleToggle.classList.add("admin-active");
      else roleToggle.classList.remove("admin-active");
    });
  });

  document.querySelectorAll(".pill[data-demo]").forEach((pill) => {
    pill.addEventListener("click", () => {
      const mode = pill.dataset.demo;
      const emailEl = $("loginEmail");
      const passEl = $("loginPassword");
      if (mode === "student") {
        selectedRole = "student";
        emailEl.value = "student@hostel.com";
        passEl.value = "123456";
        roleToggle.classList.remove("admin-active");
        roleOptions.forEach((b) => b.dataset.role === "student" ? b.classList.add("active") : b.classList.remove("active"));
      } else {
        selectedRole = "admin";
        emailEl.value = "admin@hostel.com";
        passEl.value = "admin123";
        roleToggle.classList.add("admin-active");
        roleOptions.forEach((b) => b.dataset.role === "admin" ? b.classList.add("active") : b.classList.remove("active"));
      }
    });
  });

  const loginBtn = $("loginButton");
  const loginError = $("loginError");

  loginBtn.addEventListener("click", () => {
    const email = $("loginEmail").value.trim();
    const pass = $("loginPassword").value.trim();
    loginError.textContent = "";

    if (selectedRole === "student") {
      if (email === "student@hostel.com" && pass === "123456") {
        appState.role = "student";
        appState.currentUser = appState.students[0];
      } else {
        loginError.textContent = "Invalid credentials. Use student@hostel.com / 123456.";
        return;
      }
    } else {
      if (email === "admin@hostel.com" && pass === "admin123") {
        appState.role = "admin";
        appState.currentUser = { id: "ADM-01", name: "Hostel Admin", email: "admin@hostel.com" };
      } else {
        loginError.textContent = "Invalid credentials. Use admin@hostel.com / admin123.";
        return;
      }
    }

    loginView.style.display = "none";
    appView.style.display = "flex";
    updateShellForRole();
    renderAll();
    showToast("Logged in successfully.", "success");
  });

  $("sidebarBackToLogin").addEventListener("click", () => {
    appState.currentUser = null;
    appState.role = "student";
    loginView.style.display = "flex";
    appView.style.display = "none";
    $("loginPassword").value = "";
  });

  $("studentLogoutItem").addEventListener("click", () => $("sidebarBackToLogin").click());
  $("adminLogoutItem").addEventListener("click", () => $("sidebarBackToLogin").click());
})();

/* ==================== FEATURE CAROUSEL ==================== */
(function initFeatureCarousel() {
  const cards = document.querySelectorAll(".feature-card[data-feature-index]");
  const dots = document.querySelectorAll(".indicator-dot[data-feature-dot]");
  if (!cards.length || !dots.length) return;

  let currentIndex = 0;
  const total = cards.length;
  let timer = null;

  function showFeature(index) {
    currentIndex = index;
    cards.forEach((c, i) => c.classList.toggle("active", i === index));
    dots.forEach((d, i) => d.classList.toggle("active", i === index));
  }

  function nextFeature() {
    showFeature((currentIndex + 1) % total);
  }

  function startAuto() {
    if (timer) clearInterval(timer);
    timer = setInterval(nextFeature, 4000);
  }

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = parseInt(dot.dataset.featureDot, 10);
      showFeature(idx);
      startAuto();
    });
  });

  showFeature(0);
  startAuto();
})();

/* ==================== SHELL & NAVIGATION ==================== */
function updateShellForRole() {
  const isAdmin = appState.role === "admin";
  const profile = appState.currentUser || {};
  const sidebarRoleText = $("sidebarRoleText");
  const studentNav = $("sidebarStudentNav");
  const adminNav = $("sidebarAdminNav");
  const sidebarUserLabel = $("sidebarUserLabel");
  const sidebarUserId = $("sidebarUserId");

  studentNav.style.display = isAdmin ? "none" : "block";
  adminNav.style.display = isAdmin ? "block" : "none";

  sidebarRoleText.textContent = isAdmin ? "Admin Panel" : "Student Portal";
  sidebarUserLabel.textContent = isAdmin ? "Admin" : "Student";

  if (isAdmin) {
    sidebarUserId.textContent = "ID: ADM-01";
    setText("topbarTitle", "Admin Dashboard");
    setText("topbarSubtitle", "Monitor hostel operations including outings, complaints, mess and more.");
  } else {
    const s = getCurrentStudent();
    sidebarUserId.textContent = "ID: " + s.id;
    setText("topbarTitle", "Student Dashboard");
    setText("topbarSubtitle", "Track your outings, mess choices, complaints and updates in one place.");
  }

  const initials = (profile.name || (isAdmin ? "Hostel Admin" : "Student User"))
    .split(" ")
    .map((p) => p.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  setText("profileName", profile.name || (isAdmin ? "Hostel Admin" : "Student User"));
  setText("profileEmail", profile.email || (isAdmin ? "admin@hostel.com" : "student@hostel.com"));
  $("profileAvatar").textContent = initials || "HU";

  document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
  if (isAdmin) {
    document.querySelector('.nav-item[data-panel="admin-dashboard"]').classList.add("active");
    showPanel("admin-dashboard");
  } else {
    document.querySelector('.nav-item[data-panel="student-dashboard"]').classList.add("active");
    showPanel("student-dashboard");
  }
}

(function initNavigation() {
  document.querySelectorAll(".nav-item[data-panel]").forEach((item) => {
    item.addEventListener("click", () => {
      const panelId = item.dataset.panel;
      document.querySelectorAll(".nav-item").forEach((i) => i.classList.remove("active"));
      item.classList.add("active");
      showPanel(panelId);
    });
  });
})();

function showPanel(panelId) {
  document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
  const panel = $("panel-" + panelId);
  if (panel) panel.classList.add("active");

  if (appState.role === "student") {
    const titles = {
      "student-dashboard": ["Student Dashboard", "Track your outings, mess choices, complaints and updates in one place."],
      "student-outing": ["Apply for Outing", "Submit outing requests and access your QR passes."],
      "student-mess": ["Mess Voting", "Vote once per day for your preferred meal."],
      "student-lostfound": ["Lost & Found", "Post or search for lost items inside your hostel."],
      "student-complaint": ["Submit Complaint", "Raise room, washroom, Wi‑Fi or mess related issues."],
      "student-complaint-status": ["Complaint Status", "Track each complaint's journey from pending to resolved."],
      "student-announcements": ["Hostel Announcements", "Stay informed about hostel meetings, events and important notices."],
      "student-profile": ["Profile", "View your hostel details and basic student information."]
    };
    const t = titles[panelId];
    if (t) { setText("topbarTitle", t[0]); setText("topbarSubtitle", t[1]); }
  } else {
    const titles = {
      "admin-dashboard": ["Admin Dashboard", "Monitor hostel operations including outings, complaints, mess and more."],
      "admin-outing": ["Outing Requests", "Review student requests and generate QR passes on approval."],
      "admin-qr": ["QR Generator", "Generate QR passes manually for students."],
      "admin-mess": ["Mess Voting Results", "Visualise student food preferences across menu options."],
      "admin-lostfound": ["Lost & Found Management", "Review lost & found posts and mark items as claimed."],
      "admin-complaints": ["Complaint Management", "Update complaint statuses from pending to resolved."],
      "admin-announcements": ["Announcements", "Post important communication that students see immediately."],
      "admin-students": ["Student Records", "Review hostel student information and search specific records."],
      "admin-analytics": ["Analytics", "Understand trends across key hostel operational metrics."]
    };
    const t = titles[panelId];
    if (t) { setText("topbarTitle", t[0]); setText("topbarSubtitle", t[1]); }
  }

  renderAll();
}

/* ==================== STUDENT RENDERERS ==================== */
function renderStudentDashboard() {
  const s = getCurrentStudent();
  const studentOutings = appState.outings.filter((o) => o.studentId === s.id).sort((a, b) => b.id - a.id);

  const latestOuting = studentOutings[0];
  const dashOutingStatusEl = $("studentDashOutingStatus");
  const dashOutingBodyEl = $("studentDashOutingBody");
  const dashOutingHistoryEl = $("studentDashOutingHistory");

  if (!latestOuting) {
    dashOutingStatusEl.textContent = "No request";
    dashOutingBodyEl.innerHTML = "You have not submitted any outing request yet. Use the <strong>Apply Outing</strong> page to request permission.";
    dashOutingHistoryEl.innerHTML = '<div class="empty-state">No outing records found. New requests will appear here.</div>';
  } else {
    dashOutingStatusEl.textContent = latestOuting.status;
    dashOutingBodyEl.innerHTML =
      "Your latest outing request for <strong>" +
      formatDate(latestOuting.date) +
      "</strong> from <strong>" +
      latestOuting.fromTime +
      "</strong> to <strong>" +
      latestOuting.toTime +
      "</strong> is currently <strong>" +
      latestOuting.status +
      "</strong>.";

    let html = '<div class="table-wrapper"><table><thead><tr><th>#</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th></tr></thead><tbody>';
    studentOutings.slice(0, 3).forEach((o, i) => {
      html += "<tr><td>" + (i + 1) + "</td><td>" + formatDate(o.date) + "</td><td>" + o.fromTime + " - " + o.toTime + "</td><td>" + o.reason + "</td><td>" + o.status + "</td></tr>";
    });
    html += "</tbody></table></div>";
    dashOutingHistoryEl.innerHTML = html;
  }

  const totalVotes = appState.messOptions.reduce((sum, o) => sum + o.votes, 0);
  const leading = appState.messOptions.reduce((acc, cur) => (cur.votes > acc.votes ? cur : acc), appState.messOptions[0]);
  $("studentDashMessStatus").textContent = totalVotes ? "Votes today: " + totalVotes : "Not yet voted";
  $("studentDashMessBody").innerHTML =
    "Total of <strong>" + totalVotes + "</strong> votes recorded today. Leading dish: <strong>" + leading.name + "</strong>.";

  const complaintsForStudent = appState.complaints.filter((c) => c.studentId === s.id);
  const openComplaints = complaintsForStudent.filter((c) => c.status === "Pending" || c.status === "In Progress");
  $("studentDashComplaintStatus").textContent = openComplaints.length + " open";
  $("studentComplaintBadge").textContent = openComplaints.length;

  const complaintBody = $("studentDashComplaintBody");
  if (!complaintsForStudent.length) {
    complaintBody.textContent = "No complaints submitted. If you face any issues, you can submit a complaint anytime.";
  } else if (!openComplaints.length) {
    complaintBody.textContent = "Great! All your complaints have been resolved. If a new issue appears, raise it again.";
  } else {
    complaintBody.innerHTML = "You have <strong>" + openComplaints.length + "</strong> open complaints. Track them in the <strong>Complaint Status</strong> page.";
  }

  $("studentDashAnnouncementStatus").textContent = appState.announcements.length + " notices";
  $("studentDashAnnouncementBody").textContent = appState.announcements.length + " announcements have been posted. Visit the Announcements page for full details.";

  const timelineContainer = $("studentDashComplaintTimeline");
  if (!complaintsForStudent.length) {
    timelineContainer.innerHTML = '<div class="empty-state">No complaints raised by you yet.</div>';
  } else {
    const latestComplaint = complaintsForStudent.slice().sort((a, b) => b.id - a.id)[0];
    const steps = ["Pending", "In Progress", "Resolved"];
    const activeIndex = steps.indexOf(latestComplaint.status);
    let html =
      '<div><strong>Latest Complaint:</strong> ' + latestComplaint.type + " in room " + latestComplaint.room + "</div>" +
      '<div class="complaint-timeline"><div class="timeline-track"><div class="timeline-dot"></div><div class="timeline-line"></div></div><div class="timeline-labels">';
    steps.forEach((step, idx) => {
      const bold = idx === activeIndex ? " style='font-weight:600;color:#111827;'" : "";
      html += "<div" + bold + ">" + (idx + 1) + ". " + step + "</div>";
    });
    html += "</div></div>";
    timelineContainer.innerHTML = html;
  }
}

function renderStudentOutingPanel() {
  const s = getCurrentStudent();
  const outings = appState.outings.filter((o) => o.studentId === s.id).sort((a, b) => b.id - a.id);
  const wrapper = $("studentOutingTableWrapper");
  const qrWrapper = $("studentOutingQrWrapper");

  if (!outings.length) {
    wrapper.innerHTML = '<div class="empty-state">No outing requests yet. Submit your first request using the form above.</div>';
    qrWrapper.innerHTML = "";
    return;
  }

  let html = "<table><thead><tr><th>#</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th><th>Code</th></tr></thead><tbody>";
  outings.forEach((o, i) => {
    html += "<tr><td>" + (i + 1) + "</td><td>" + formatDate(o.date) + "</td><td>" + o.fromTime + " - " + o.toTime + "</td><td>" + o.reason + "</td><td>" + o.status + "</td><td>" + (o.code || "-") + "</td></tr>";
  });
  html += "</tbody></table>";
  wrapper.innerHTML = html;

  const latestApproved = outings.find((o) => o.status === "Approved" && o.code);
  if (latestApproved) {
    qrWrapper.innerHTML =
      '<div class="qr-card"><div class="qr-square"></div><div class="qr-info"><div class="qr-info-title">Outing QR Pass</div><div>Student: <strong>' +
      s.name +
      "</strong></div><div>Date: <strong>" +
      formatDate(latestApproved.date) +
      '</strong></div><div>Code: <span class="qr-info-code">' +
      latestApproved.code +
      '</span></div><div style="margin-top:2px;font-size:10px;color:#4B5563;">Show this at the main gate. Timings: ' +
      latestApproved.fromTime +
      " - " +
      latestApproved.toTime +
      ".</div></div></div>";
  } else {
    qrWrapper.innerHTML = '<div class="empty-state">You have no approved request with QR at the moment.</div>';
  }
}

function renderStudentMessPanel() {
  const options = appState.messOptions;
  const optionsContainer = $("studentMessOptions");
  const summaryContainer = $("studentMessSummary");

  const today = new Date().toISOString().slice(0, 10);
  const s = getCurrentStudent();
  const voteKey = s.id + ":" + today;
  const hasVotedToday = !!appState.messVotesByStudentAndDay[voteKey];

  let html = "";
  options.forEach((opt) => {
    html +=
      '<div class="progress-row"><div class="progress-label">' +
      opt.name +
      '</div><div class="progress-track"><div class="progress-fill" data-mess-bar="' +
      opt.id +
      '"></div></div><div class="progress-value">' +
      opt.votes +
      " votes</div></div>";
  });
  html +=
    '<div style="margin-top:6px;font-size:11px;color:#64748B;">' +
    (hasVotedToday ? "You have already voted today. Thank you for your feedback." : "You have not voted today. Please select one of the options below.") +
    "</div><div style=\"margin-top:6px;\">";
  options.forEach((opt) => {
    html +=
      '<button class="btn ' +
      (hasVotedToday ? "btn-outline-sm" : "btn-primary-sm") +
      '" style="margin-right:4px;margin-bottom:4px;" data-mess-vote="' +
      opt.id +
      '">' +
      opt.name +
      "</button>";
  });
  html += "</div>";
  optionsContainer.innerHTML = html;

  if (!hasVotedToday) {
    optionsContainer.querySelectorAll("[data-mess-vote]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.dataset.messVote, 10);
        if (appState.messVotesByStudentAndDay[voteKey]) {
          showToast("You have already voted today.", "info");
          return;
        }
        const opt = appState.messOptions.find((o) => o.id === id);
        if (!opt) return;
        opt.votes += 1;
        appState.messVotesByStudentAndDay[voteKey] = id;
        showToast("Your food preference has been recorded.", "success");
        renderAll();
      });
    });
  }

  const totalVotes = options.reduce((sum, o) => sum + o.votes, 0) || 1;
  options.forEach((opt) => {
    const bar = optionsContainer.querySelector('[data-mess-bar="' + opt.id + '"]');
    if (bar) bar.style.width = Math.round((opt.votes / totalVotes) * 100) + "%";
  });

  const leading = options.reduce((acc, cur) => (cur.votes > acc.votes ? cur : acc), options[0]);
  summaryContainer.innerHTML =
    "Total votes today: <strong>" +
    totalVotes +
    "</strong><br>Leading dish: <strong>" +
    leading.name +
    "</strong> with <strong>" +
    leading.votes +
    "</strong> votes.";
}

function renderStudentLostFoundPanel() {
  const container = $("studentLostFoundList");
  const items = appState.lostItems.slice().sort((a, b) => b.id - a.id);
  if (!items.length) {
    container.innerHTML = '<div class="empty-state">No lost &amp; found posts yet. Be the first to post a missing item.</div>';
    return;
  }
  let html = '<div class="lost-grid">';
  items.forEach((item) => {
    const student = getStudentById(item.postedBy);
    html +=
      '<div class="lost-card"><div class="lost-image-sim"></div><div><strong>' +
      item.title +
      "</strong></div><div class=\"lost-meta\">Status: " +
      (item.status === "Claimed"
        ? '<span class="status-pill status-resolved"><span class="status-dot"></span>Claimed</span>'
        : '<span class="status-pill status-progress"><span class="status-dot"></span>Open</span>') +
      '</div><div class="lost-meta">Location: <strong>' +
      item.location +
      '</strong></div><div class="lost-meta">Posted by: <strong>' +
      (student ? student.name : item.postedBy) +
      "</strong></div><div class=\"lost-meta\">Date: " +
      formatDate(item.createdAt) +
      '</div><div style="margin-top:3px;font-size:11px;color:#4B5563;">' +
      item.description +
      "</div></div>";
  });
  html += "</div>";
  container.innerHTML = html;
}

function renderStudentComplaintPanel() {
  const s = getCurrentStudent();
  const container = $("studentComplaintTable");
  const rows = appState.complaints.filter((c) => c.studentId === s.id).sort((a, b) => b.id - a.id);
  if (!rows.length) {
    container.innerHTML = '<div class="empty-state">You have not submitted any complaints yet.</div>';
    return;
  }
  let html =
    '<div class="table-wrapper"><table><thead><tr><th>#</th><th>Date</th><th>Room</th><th>Type</th><th>Description</th><th>Status</th></tr></thead><tbody>';
  rows.forEach((c, i) => {
    let statusHtml = "";
    if (c.status === "Pending") statusHtml = '<span class="status-pill status-pending"><span class="status-dot"></span>Pending</span>';
    else if (c.status === "In Progress") statusHtml = '<span class="status-pill status-progress"><span class="status-dot"></span>In Progress</span>';
    else statusHtml = '<span class="status-pill status-resolved"><span class="status-dot"></span>Resolved</span>';
    html +=
      "<tr><td>" +
      (i + 1) +
      "</td><td>" +
      formatDate(c.createdAt) +
      "</td><td>" +
      c.room +
      "</td><td>" +
      c.type +
      "</td><td>" +
      c.description +
      "</td><td>" +
      statusHtml +
      "</td></tr>";
  });
  html += "</tbody></table></div>";
  container.innerHTML = html;
}

function renderStudentAnnouncementsPanel() {
  const container = $("studentAnnouncementList");
  const items = appState.announcements.slice().sort((a, b) => b.id - a.id);
  if (!items.length) {
    container.innerHTML = '<div class="empty-state">No announcements at the moment.</div>';
    setText("topbarAnnouncementText", "No new announcements");
    return;
  }
  let html = "";
  items.forEach((a) => {
    html +=
      '<div class="announcement-banner"><strong>' +
      a.title +
      "</strong> • " +
      a.message +
      " (" +
      formatDate(a.createdAt) +
      ", " +
      a.category +
      ")</div>";
  });
  container.innerHTML = html;
  const latest = items[0];
  setText("topbarAnnouncementText", latest.title + " • " + formatDate(latest.createdAt));
}

function renderStudentProfilePanel() {
  const s = getCurrentStudent();
  $("studentProfileInfo").innerHTML =
    "<div><strong>Name:</strong> " +
    s.name +
    "</div><div><strong>Email:</strong> " +
    s.email +
    "</div><div><strong>Room:</strong> " +
    s.room +
    " (" +
    s.block +
    " Block)</div><div><strong>Year &amp; Branch:</strong> " +
    s.year +
    " year, " +
    s.branch +
    "</div><div><strong>Status:</strong> " +
    s.status +
    "</div>";

  const outingCount = appState.outings.filter((o) => o.studentId === s.id).length;
  const complaintCount = appState.complaints.filter((c) => c.studentId === s.id).length;
  const openComplaints = appState.complaints.filter((c) => c.studentId === s.id && c.status !== "Resolved").length;
  $("studentProfileActivity").innerHTML =
    "<div><strong>Total outing requests:</strong> " +
    outingCount +
    "</div><div><strong>Total complaints raised:</strong> " +
    complaintCount +
    "</div><div><strong>Open complaints:</strong> " +
    openComplaints +
    "</div><div><strong>Mess voting participation:</strong> Regular (simulated)</div>";
}

/* ==================== ADMIN RENDERERS ==================== */
function renderAdminDashboardPanel() {
  const totalStudents = appState.students.length;
  const pendingComplaints = appState.complaints.filter((c) => c.status === "Pending" || c.status === "In Progress").length;
  const activeOutings = appState.outings.filter((o) => o.status === "Pending" || o.status === "Approved").length;
  const totalVotes = appState.messOptions.reduce((sum, o) => sum + o.votes, 0);

  setText("adminStatTotalStudents", totalStudents.toString());
  setText("adminStatPendingComplaints", pendingComplaints.toString());
  setText("adminStatActiveOutings", activeOutings.toString());
  setText("adminStatMessVotes", totalVotes.toString());

  const container = $("adminDashOutingTable");
  const latestOutings = appState.outings.slice().sort((a, b) => b.id - a.id).slice(0, 5);
  if (!latestOutings.length) {
    container.innerHTML = '<div class="empty-state">No outing records found.</div>';
  } else {
    let html = '<div class="table-wrapper"><table><thead><tr><th>#</th><th>Student</th><th>Date</th><th>Time</th><th>Status</th></tr></thead><tbody>';
    latestOutings.forEach((o, i) => {
      const student = getStudentById(o.studentId);
      html +=
        "<tr><td>" +
        (i + 1) +
        "</td><td>" +
        (student ? student.name : o.studentId) +
        "</td><td>" +
        formatDate(o.date) +
        "</td><td>" +
        o.fromTime +
        " - " +
        o.toTime +
        "</td><td>" +
        o.status +
        "</td></tr>";
    });
    html += "</tbody></table></div>";
    container.innerHTML = html;
  }

  const compSummary = $("adminDashComplaintSummary");
  const totalComplaints = appState.complaints.length;
  const resolvedComplaints = appState.complaints.filter((c) => c.status === "Resolved").length;
  compSummary.innerHTML =
    "<div><strong>Total complaints:</strong> " +
    totalComplaints +
    "</div><div><strong>Resolved:</strong> " +
    resolvedComplaints +
    "</div><div><strong>Open / In progress:</strong> " +
    pendingComplaints +
    "</div>";
}

function renderAdminOutingPanel() {
  const pendingContainer = $("adminOutingPending");
  const allContainer = $("adminOutingAll");
  const pending = appState.outings.filter((o) => o.status === "Pending");
  if (!pending.length) {
    pendingContainer.innerHTML = '<div class="empty-state">No pending outing requests right now.</div>';
  } else {
    let html = "";
    pending.forEach((o) => {
      const student = getStudentById(o.studentId);
      html +=
        '<div class="announcement-banner" style="margin-bottom:4px;"><div style="flex:1;"><strong>' +
        (student ? student.name : o.studentId) +
        "</strong> • " +
        formatDate(o.date) +
        "<br>Time: " +
        o.fromTime +
        " - " +
        o.toTime +
        " • Room: " +
        (student ? student.room : "-") +
        "<br>Reason: " +
        o.reason +
        '</div><div style="display:flex;flex-direction:column;gap:4px;"><button class="btn btn-success-sm" data-approve-outing="' +
        o.id +
        '">Approve</button><button class="btn btn-danger-sm" data-reject-outing="' +
        o.id +
        '">Reject</button></div></div>';
    });
    pendingContainer.innerHTML = html;

    pendingContainer.querySelectorAll("[data-approve-outing]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.dataset.approveOuting, 10);
        const outing = appState.outings.find((o) => o.id === id);
        if (!outing) return;
        outing.status = "Approved";
        outing.code = generateRandomCode("OUT");
        showToast("Outing approved and QR generated.", "success");
        renderAll();
      });
    });
    pendingContainer.querySelectorAll("[data-reject-outing]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.dataset.rejectOuting, 10);
        const outing = appState.outings.find((o) => o.id === id);
        if (!outing) return;
        outing.status = "Rejected";
        outing.code = null;
        showToast("Outing request rejected.", "info");
        renderAll();
      });
    });
  }

  if (!appState.outings.length) {
    allContainer.innerHTML = '<div class="empty-state">No outing records yet.</div>';
    $("adminOutingBadge").textContent = "0";
    return;
  }

  $("adminOutingBadge").textContent = pending.length.toString();

  let html =
    '<div class="table-wrapper"><table><thead><tr><th>#</th><th>Student</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th><th>Code</th></tr></thead><tbody>';
  appState.outings
    .slice()
    .sort((a, b) => b.id - a.id)
    .forEach((o, i) => {
      const student = getStudentById(o.studentId);
      html +=
        "<tr><td>" +
        (i + 1) +
        "</td><td>" +
        (student ? student.name : o.studentId) +
        "</td><td>" +
        formatDate(o.date) +
        "</td><td>" +
        o.fromTime +
        " - " +
        o.toTime +
        "</td><td>" +
        o.reason +
        "</td><td>" +
        o.status +
        "</td><td>" +
        (o.code || "-") +
        "</td></tr>";
    });
  html += "</tbody></table></div>";
  allContainer.innerHTML = html;
}

function renderAdminQrPanel() {
  const preview = $("adminQrPreview");
  if (!preview.innerHTML.trim()) preview.innerHTML = '<div class="empty-state">Generate a QR card to see a preview here.</div>';
}

function renderAdminMessPanel() {
  const options = appState.messOptions;
  const container = $("adminMessResults");
  if (!options.length) {
    container.innerHTML = '<div class="empty-state">No mess voting data.</div>';
    return;
  }
  const totalVotes = options.reduce((sum, o) => sum + o.votes, 0) || 1;
  let html = "";
  options.forEach((opt) => {
    const pct = Math.round((opt.votes / totalVotes) * 100);
    html +=
      '<div class="progress-row"><div class="progress-label">' +
      opt.name +
      '</div><div class="progress-track"><div class="progress-fill" style="width:' +
      pct +
      '%"></div></div><div class="progress-value">' +
      pct +
      "%</div></div>";
  });
  html +=
    '<div style="margin-top:6px;font-size:11px;color:#64748B;">Total votes: <strong>' +
    totalVotes +
    "</strong></div>";
  container.innerHTML = html;
  $("adminStatMessVotes").textContent = totalVotes.toString();
  $("adminMessWeekly").innerHTML = "Example weekly menu can be built from the highest voted dishes over the last few days. (Static text for demo.)";
}

function renderAdminLostFoundPanel() {
  const container = $("adminLostFoundList");
  const items = appState.lostItems.slice().sort((a, b) => b.id - a.id);
  if (!items.length) {
    container.innerHTML = '<div class="empty-state">No lost &amp; found posts yet.</div>';
    return;
  }
  let html = "";
  items.forEach((item) => {
    const s = getStudentById(item.postedBy);
    html +=
      '<div class="announcement-banner" style="margin-bottom:4px;background:#ECFEFF;border-color:#67E8F9;color:#0F766E;"><div style="flex:1;"><strong>' +
      item.title +
      "</strong> (" +
      item.location +
      ")<br>" +
      item.description +
      "<br>Posted by: " +
      (s ? s.name : item.postedBy) +
      " • " +
      formatDate(item.createdAt) +
      '</div><div style="display:flex;flex-direction:column;gap:4px;">' +
      (item.status === "Open" ? '<button class="btn btn-success-sm" data-claim-lost="' + item.id + '">Mark Claimed</button>' : "") +
      '<button class="btn btn-outline-sm" data-delete-lost="' +
      item.id +
      '">Delete</button></div></div>';
  });
  container.innerHTML = html;

  container.querySelectorAll("[data-claim-lost]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.claimLost, 10);
      const item = appState.lostItems.find((x) => x.id === id);
      if (!item) return;
      item.status = "Claimed";
      showToast("Marked item as claimed.", "success");
      renderAll();
    });
  });

  container.querySelectorAll("[data-delete-lost]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.deleteLost, 10);
      appState.lostItems = appState.lostItems.filter((x) => x.id !== id);
      showToast("Deleted lost & found post.", "info");
      renderAll();
    });
  });
}

function renderAdminComplaintsPanel() {
  const openContainer = $("adminComplaintsOpen");
  const allContainer = $("adminComplaintsAll");
  const openComplaints = appState.complaints.filter((c) => c.status === "Pending" || c.status === "In Progress");
  const totalOpen = openComplaints.length;
  $("adminComplaintBadge").textContent = totalOpen.toString();
  $("adminStatPendingComplaints").textContent = totalOpen.toString();

  if (!openComplaints.length) {
    openContainer.innerHTML = '<div class="empty-state">No open complaints right now.</div>';
  } else {
    let html = "";
    openComplaints
      .slice()
      .sort((a, b) => b.id - a.id)
      .forEach((c) => {
        const s = getStudentById(c.studentId);
        html +=
          '<div class="announcement-banner" style="margin-bottom:4px;"><div style="flex:1;"><strong>' +
          c.type +
          "</strong> • Room " +
          c.room +
          "<br>" +
          c.description +
          "<br>Student: " +
          (s ? s.name : c.studentId) +
          " • " +
          formatDate(c.createdAt) +
          '</div><div style="display:flex;flex-direction:column;gap:4px;"><button class="btn btn-primary-sm" data-status-complaint="' +
          c.id +
          '" data-status="In Progress">In Progress</button><button class="btn btn-success-sm" data-status-complaint="' +
          c.id +
          '" data-status="Resolved">Resolved</button></div></div>';
      });
    openContainer.innerHTML = html;

    openContainer.querySelectorAll("[data-status-complaint]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.dataset.statusComplaint, 10);
        const status = btn.dataset.status;
        const c = appState.complaints.find((x) => x.id === id);
        if (!c) return;
        c.status = status;
        showToast("Complaint status updated to " + status + ".", "success");
        renderAll();
      });
    });
  }

  if (!appState.complaints.length) {
    allContainer.innerHTML = '<div class="empty-state">No complaints in the system.</div>';
    return;
  }

  let html =
    '<div class="table-wrapper"><table><thead><tr><th>#</th><th>Student</th><th>Date</th><th>Room</th><th>Type</th><th>Description</th><th>Status</th></tr></thead><tbody>';
  appState.complaints
    .slice()
    .sort((a, b) => b.id - a.id)
    .forEach((c, i) => {
      const s = getStudentById(c.studentId);
      html +=
        "<tr><td>" +
        (i + 1) +
        "</td><td>" +
        (s ? s.name : c.studentId) +
        "</td><td>" +
        formatDate(c.createdAt) +
        "</td><td>" +
        c.room +
        "</td><td>" +
        c.type +
        "</td><td>" +
        c.description +
        "</td><td>" +
        c.status +
        "</td></tr>";
    });
  html += "</tbody></table></div>";
  allContainer.innerHTML = html;
}

function renderAdminAnnouncementsPanel() {
  const list = $("adminAnnouncementList");
  const items = appState.announcements.slice().sort((a, b) => b.id - a.id);
  if (!items.length) {
    list.innerHTML = '<div class="empty-state">No announcements posted yet.</div>';
    setText("topbarAnnouncementText", "No new announcements");
    return;
  }
  let html = "";
  items.forEach((a) => {
    html +=
      '<div class="announcement-banner"><strong>' +
      a.title +
      "</strong> • " +
      a.message +
      " (" +
      formatDate(a.createdAt) +
      ", " +
      a.category +
      ")</div>";
  });
  list.innerHTML = html;
  const latest = items[0];
  setText("topbarAnnouncementText", latest.title + " • " + formatDate(latest.createdAt));
}

function renderAdminStudentsPanel() {
  const container = $("adminStudentTable");
  const term = ($("studentSearchInput").value || "").toLowerCase().trim();
  let students = appState.students.slice();
  if (term) {
    students = students.filter(
      (s) =>
        s.name.toLowerCase().includes(term) ||
        s.email.toLowerCase().includes(term) ||
        s.room.toLowerCase().includes(term)
    );
  }
  if (!students.length) {
    container.innerHTML = '<div class="empty-state">No students match this search.</div>';
    return;
  }
  let html =
    '<div class="table-wrapper"><table><thead><tr><th>Name</th><th>Email</th><th>Room</th><th>Block</th><th>Year</th><th>Branch</th><th>Status</th></tr></thead><tbody>';
  students.forEach((s) => {
    html +=
      "<tr><td>" +
      s.name +
      "</td><td>" +
      s.email +
      "</td><td>" +
      s.room +
      "</td><td>" +
      s.block +
      "</td><td>" +
      s.year +
      "</td><td>" +
      s.branch +
      "</td><td>" +
      s.status +
      "</td></tr>";
  });
  html += "</tbody></table></div>";
  container.innerHTML = html;
  setText("adminStatTotalStudents", appState.students.length.toString());
}

function renderAdminAnalyticsPanel() {
  const container = $("adminAnalyticsSummary");
  const totalStudents = appState.students.length;
  const totalOutings = appState.outings.length;
  const activeOutings = appState.outings.filter((o) => o.status === "Pending" || o.status === "Approved").length;
  const totalComplaints = appState.complaints.length;
  const openComplaints = appState.complaints.filter((c) => c.status !== "Resolved").length;
  const totalVotes = appState.messOptions.reduce((sum, o) => sum + o.votes, 0);
  container.innerHTML =
    "<div><strong>Students:</strong> " +
    totalStudents +
    "</div><div><strong>Total outings:</strong> " +
    totalOutings +
    " (Active: " +
    activeOutings +
    ")</div><div><strong>Total complaints:</strong> " +
    totalComplaints +
    " (Open: " +
    openComplaints +
    ")</div><div><strong>Mess votes (today):</strong> " +
    totalVotes +
    "</div>";
}

/* ==================== FORM HANDLERS ==================== */
(function initStudentForms() {
  $("submitOutingBtn").addEventListener("click", () => {
    const date = $("outingDateInput").value;
    const from = $("outingFromInput").value;
    const to = $("outingToInput").value;
    const reason = $("outingReasonInput").value.trim();
    if (!date || !from || !to || !reason) {
      showToast("Please fill all outing fields.", "error");
      return;
    }
    const s = getCurrentStudent();
    appState.outings.push({
      id: appState.outingCounter++,
      studentId: s.id,
      date,
      fromTime: from,
      toTime: to,
      reason,
      status: "Pending",
      code: null
    });
    $("outingReasonInput").value = "";
    showToast("Outing request submitted to admin.", "success");
    renderAll();
  });

  $("postLostItemBtn").addEventListener("click", () => {
    const name = $("lostItemNameInput").value.trim();
    const loc = $("lostItemLocationInput").value.trim();
    const desc = $("lostItemDescriptionInput").value.trim();
    if (!name || !loc || !desc) {
      showToast("Fill all lost & found fields.", "error");
      return;
    }
    const s = getCurrentStudent();
    appState.lostItems.push({
      id: appState.lostCounter++,
      title: name,
      description: desc,
      location: loc,
      postedBy: s.id,
      status: "Open",
      createdAt: new Date().toISOString().slice(0, 10)
    });
    $("lostItemNameInput").value = "";
    $("lostItemLocationInput").value = "";
    $("lostItemDescriptionInput").value = "";
    showToast("Lost item posted to board.", "success");
    renderAll();
  });

  $("submitComplaintBtn").addEventListener("click", () => {
    const room = $("complaintRoomInput").value.trim();
    const type = $("complaintTypeSelect").value;
    const desc = $("complaintDescriptionInput").value.trim();
    if (!room || !desc) {
      showToast("Room and description are required.", "error");
      return;
    }
    const s = getCurrentStudent();
    appState.complaints.push({
      id: appState.complaintCounter++,
      studentId: s.id,
      room,
      type,
      description: desc,
      status: "Pending",
      createdAt: new Date().toISOString().slice(0, 10)
    });
    $("complaintRoomInput").value = "";
    $("complaintDescriptionInput").value = "";
    showToast("Complaint submitted to hostel management.", "success");
    renderAll();
  });
})();

(function initAdminForms() {
  $("generateQrBtn").addEventListener("click", () => {
    const studentName = $("qrStudentNameInput").value.trim();
    const date = $("qrDateInput").value;
    if (!studentName || !date) {
      showToast("Student name and date are required.", "error");
      return;
    }
    const code = generateRandomCode("OUT");
    $("adminQrPreview").innerHTML =
      '<div class="qr-card"><div class="qr-square"></div><div class="qr-info"><div class="qr-info-title">Manual QR Pass</div><div>Student: <strong>' +
      studentName +
      "</strong></div><div>Date: <strong>" +
      formatDate(date) +
      '</strong></div><div>Code: <span class="qr-info-code">' +
      code +
      "</span></div></div></div>";
    showToast("QR card generated (simulated).", "success");
  });

  $("postAnnouncementBtn").addEventListener("click", () => {
    const title = $("announcementTitleInput").value.trim();
    const category = $("announcementCategorySelect").value;
    const message = $("announcementMessageInput").value.trim();
    if (!title || !message) {
      showToast("Title and message are required.", "error");
      return;
    }
    appState.announcements.push({
      id: appState.announcementCounter++,
      title,
      category,
      message,
      createdAt: new Date().toISOString().slice(0, 10)
    });
    $("announcementTitleInput").value = "";
    $("announcementMessageInput").value = "";
    showToast("Announcement posted for all students.", "success");
    renderAll();
  });

  $("studentSearchInput").addEventListener("input", () => {
    renderAdminStudentsPanel();
  });
})();

(function initAnnouncementModal() {
  const modal = $("announcementModal");
  const btn = $("topbarAnnouncementBtn");
  const body = $("announcementModalBody");
  function openModal() {
    const items = appState.announcements.slice().sort((a, b) => b.id - a.id);
    if (!items.length) {
      body.innerHTML = '<div class="empty-state">No announcements at the moment.</div>';
    } else {
      let html = "";
      items.forEach((a) => {
        html +=
          '<div class="announcement-banner"><strong>' +
          a.title +
          "</strong> • " +
          a.message +
          " (" +
          formatDate(a.createdAt) +
          ", " +
          a.category +
          ")</div>";
      });
      body.innerHTML = html;
    }
    modal.classList.add("active");
  }
  function closeModal() { modal.classList.remove("active"); }
  btn.addEventListener("click", openModal);
  $("announcementModalClose").addEventListener("click", closeModal);
  $("announcementModalOk").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
})();

/* ==================== RENDER ALL ==================== */
function renderAll() {
  if (!appState.currentUser) return;
  const isAdmin = appState.role === "admin";
  if (!isAdmin) {
    renderStudentDashboard();
    renderStudentOutingPanel();
    renderStudentMessPanel();
    renderStudentLostFoundPanel();
    renderStudentComplaintPanel();
    renderStudentAnnouncementsPanel();
    renderStudentProfilePanel();
  } else {
    renderAdminDashboardPanel();
    renderAdminOutingPanel();
    renderAdminQrPanel();
    renderAdminMessPanel();
    renderAdminLostFoundPanel();
    renderAdminComplaintsPanel();
    renderAdminAnnouncementsPanel();
    renderAdminStudentsPanel();
    renderAdminAnalyticsPanel();
  }
}

renderAll();
