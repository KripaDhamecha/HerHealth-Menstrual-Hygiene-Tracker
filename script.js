// HerHealth - single-page app style (localStorage demo)
// Data model in localStorage:
// "hh_users" -> [ {name, email, pass, history: [ {start, end, cycleLength, flow, mood, pain, notes, createdAt} ] } ]
// "hh_current" -> email of signed-in user

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const openAuthBtn = document.getElementById('openAuthBtn');
  const ctaSignupBtn = document.getElementById('ctaSignupBtn');
  const openSignupCta = document.getElementById('openSignupCta');
  const openLoginCta = document.getElementById('openLoginCta');

  const authModalEl = document.getElementById('authModal');
  const authModal = new bootstrap.Modal(authModalEl);
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const switchToSignup = document.getElementById('switchToSignup');
  const switchToLogin = document.getElementById('switchToLogin');
  const authTitle = document.getElementById('authTitle');

  const userPage = document.getElementById('userPage');
  const mainContent = document.getElementById('mainContent');

  const userGreeting = document.getElementById('userGreeting');
  const userQuote = document.getElementById('userQuote');
  const backToHomeBtn = document.getElementById('backToHomeBtn');
  const signOutBtn = document.getElementById('signOutBtn');

  const userTrackerForm = document.getElementById('userTrackerForm');
  const u_start = document.getElementById('u_start');
  const u_end = document.getElementById('u_end');
  const u_cycle = document.getElementById('u_cycle');
  const u_flow = document.getElementById('u_flow');
  const u_mood = document.getElementById('u_mood');
  const u_pain = document.getElementById('u_pain');
  const u_notes = document.getElementById('u_notes');

  const userPrediction = document.getElementById('userPrediction');
  const userHistoryList = document.getElementById('userHistoryList');
  const viewHistoryBtn = document.getElementById('viewHistoryBtn');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');

  const userAlerts = document.getElementById('userAlerts');
  const pcosInfo = document.getElementById('pcosInfo');

  // Helpers: localStorage
  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem('hh_users') || '[]');
    } catch (e) {
      return [];
    }
  }
  function saveUsers(users) {
    localStorage.setItem('hh_users', JSON.stringify(users));
  }
  function getCurrent() {
    return localStorage.getItem('hh_current') || null;
  }
  function setCurrent(email) {
    if (email) localStorage.setItem('hh_current', email);
    else localStorage.removeItem('hh_current');
  }
  function getUserByEmail(email) {
    return getUsers().find(u => u.email === email);
  }
  function updateUser(email, newObj) {
    const users = getUsers();
    const i = users.findIndex(u => u.email === email);
    if (i === -1) return;
    users[i] = { ...users[i], ...newObj };
    saveUsers(users);
  }

  // UI toggles
  function showUserPage() {
    mainContent.style.display = 'none';
    userPage.style.display = 'block';
  }
  function showMainPage() {
    userPage.style.display = 'none';
    mainContent.style.display = 'block';
  }

  // Auth modal controls
  openAuthBtn.addEventListener('click', () => {
    showLogin();
    authModal.show();
  });
  ctaSignupBtn.addEventListener('click', () => {
    showSignup();
    authModal.show();
  });
  if (openSignupCta) openSignupCta.addEventListener('click', () => { showSignup(); authModal.show(); });
  if (openLoginCta) openLoginCta.addEventListener('click', () => { showLogin(); authModal.show(); });

  function showLogin() {
    loginForm.style.display = 'block';
    signupForm.style.display = 'none';
    authTitle.textContent = 'Login';
  }
  function showSignup() {
    loginForm.style.display = 'none';
    signupForm.style.display = 'block';
    authTitle.textContent = 'Create Account';
  }

  switchToSignup.addEventListener('click', (e) => { e.preventDefault(); showSignup(); });
  switchToLogin.addEventListener('click', (e) => { e.preventDefault(); showLogin(); });

  // Signup
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const pass = document.getElementById('signupPass').value;

    if (!name || !email || !pass) {
      alert('Please fill required fields.');
      return;
    }
    let users = getUsers();
    if (users.some(u => u.email === email)) {
      alert('Account already exists. Please login.');
      return;
    }
    const newUser = { name, email, pass, history: [] };
    users.push(newUser);
    saveUsers(users);
    setCurrent(email);
    authModal.hide();
    setupUserView();
    showUserPage();
  });

  // Login
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const pass = document.getElementById('loginPass').value;
    const user = getUsers().find(u => u.email === email && u.pass === pass);
    if (!user) {
      alert('Invalid credentials.');
      return;
    }
    setCurrent(email);
    authModal.hide();
    setupUserView();
    showUserPage();
  });

  // Setup user view
  function setupUserView() {
    const email = getCurrent();
    if (!email) return;
    const user = getUserByEmail(email);
    userGreeting.textContent = `Hi, ${user.name} 👋`;
    // rotate a few friendly quotes + stickers
    const quotes = [
      '“Small self-care today helps big tomorrow.” 🌿',
      '“Tracking is caring — know your pattern.” 💫',
      '“You’re doing great. Notice the little wins.” 🌸'
    ];
    userQuote.textContent = quotes[Math.floor(Math.random() * quotes.length)];
    renderHistory();
    // Prefill form with last record if present
    if (user.history && user.history.length) {
      const last = user.history[user.history.length - 1];
      if (last.start) u_start.value = last.start;
      if (last.end) u_end.value = last.end;
      if (last.cycleLength) u_cycle.value = last.cycleLength;
      if (last.flow) u_flow.value = last.flow;
      if (last.mood) u_mood.value = last.mood;
      if (last.pain) u_pain.value = last.pain;
      if (last.notes) u_notes.value = last.notes;
      // show last prediction
      showPrediction(last);
    } else {
      userPrediction.innerHTML = '<p class="text-muted">No logs yet — add your first period record.</p>';
      userAlerts.innerHTML = '';
      pcosInfo.style.display = 'none';
    }
  }

  // Back & sign out
  backToHomeBtn.addEventListener('click', () => {
    showMainPage();
  });
  signOutBtn.addEventListener('click', () => {
    setCurrent(null);
    showMainPage();
  });

  // Tracker submit
  userTrackerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = getCurrent();
    if (!email) { alert('Please login first.'); return; }

    const start = document.getElementById('u_start').value;
    const end = document.getElementById('u_end').value;
    const cycleLength = parseInt(document.getElementById('u_cycle').value, 10) || 28;
    const flow = document.getElementById('u_flow').value;
    const mood = document.getElementById('u_mood').value;
    const pain = document.getElementById('u_pain').value;
    const notes = document.getElementById('u_notes').value;

    if (!start || !end) { alert('Please enter start and end dates.'); return; }

    const record = {
      start,
      end,
      cycleLength,
      flow,
      mood,
      pain,
      notes,
      createdAt: new Date().toISOString()
    };

    const users = getUsers();
    const idx = users.findIndex(u => u.email === email);
    if (idx === -1) return;
    users[idx].history = users[idx].history || [];
    users[idx].history.push(record);
    saveUsers(users);

    renderHistory();
    showPrediction(record);
    alert('Saved — prediction updated.');

    // clear notes field (optional)
    u_notes.value = '';
  });

  // Render history list
  function renderHistory() {
    const email = getCurrent();
    if (!email) return;
    const user = getUserByEmail(email);
    userHistoryList.innerHTML = '';
    if (!user.history || user.history.length === 0) {
      userHistoryList.innerHTML = '<li class="list-group-item text-muted">No records yet.</li>';
      return;
    }
    // Show latest first
    user.history.slice().reverse().forEach((rec, index) => {
      const li = document.createElement('li');
      li.className = 'list-group-item';
      const left = document.createElement('div');
      left.innerHTML = `<strong>${new Date(rec.start).toLocaleDateString()}</strong>
                        <div class="small text-muted">Cycle ${rec.cycleLength}d • ${rec.flow} • Mood: ${rec.mood}</div>`;
      const right = document.createElement('div');
      right.innerHTML = `<button class="btn btn-sm btn-outline-secondary me-2 view-entry" data-index="${user.history.length - 1 - index}">View</button>
                         <button class="btn btn-sm btn-outline-danger delete-entry" data-index="${user.history.length - 1 - index}">Delete</button>`;
      li.appendChild(left);
      li.appendChild(right);
      userHistoryList.appendChild(li);
    });

    // attach listeners
    userHistoryList.querySelectorAll('.view-entry').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        loadHistoryEntry(idx);
      });
    });
    userHistoryList.querySelectorAll('.delete-entry').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        deleteHistoryEntry(idx);
      });
    });
  }

  function loadHistoryEntry(index) {
    const email = getCurrent();
    const user = getUserByEmail(email);
    const rec = user.history[index];
    if (!rec) return;
    // set form to this record
    u_start.value = rec.start;
    u_end.value = rec.end;
    u_cycle.value = rec.cycleLength;
    u_flow.value = rec.flow;
    u_mood.value = rec.mood;
    u_pain.value = rec.pain;
    u_notes.value = rec.notes || '';
    showPrediction(rec);
  }

  function deleteHistoryEntry(index) {
    if (!confirm('Delete this record?')) return;
    const email = getCurrent();
    const users = getUsers();
    const idx = users.findIndex(u => u.email === email);
    if (idx === -1) return;
    users[idx].history.splice(index, 1);
    saveUsers(users);
    renderHistory();
    alert('Deleted.');
  }

  clearHistoryBtn.addEventListener('click', () => {
    if (!confirm('Clear all history?')) return;
    const email = getCurrent();
    const users = getUsers();
    const idx = users.findIndex(u => u.email === email);
    if (idx === -1) return;
    users[idx].history = [];
    saveUsers(users);
    renderHistory();
    userPrediction.innerHTML = '<p class="text-muted">No logs yet.</p>';
    pcosInfo.style.display = 'none';
  });

  viewHistoryBtn.addEventListener('click', () => {
    // scroll to history
    userHistoryList.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // Prediction logic and PCOS check
  function showPrediction(record) {
    // Parse dates carefully
    const lastStart = new Date(record.start + 'T00:00:00');
    const cycle = Number(record.cycleLength) || 28;

    // next start = lastStart + cycle days
    const nextStart = new Date(lastStart);
    nextStart.setDate(nextStart.getDate() + cycle);

    // ovulation approx = nextStart - 14d
    const ovulation = new Date(nextStart);
    ovulation.setDate(ovulation.getDate() - 14);

    // fertile window = ovulation -5 to ovulation +1
    const fertileStart = new Date(ovulation);
    fertileStart.setDate(fertileStart.getDate() - 5);
    const fertileEnd = new Date(ovulation);
    fertileEnd.setDate(fertileEnd.getDate() + 1);

    // compute delay: days between today and expected nextStart (positive means period overdue)
    const today = new Date();
    // normalize to dates
    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const expected = new Date(nextStart.getFullYear(), nextStart.getMonth(), nextStart.getDate());
    const msPerDay = 24 * 60 * 60 * 1000;
    const delayDays = Math.round((todayOnly - expected) / msPerDay);

    // Build UI
    let html = `
      <p><strong>Next estimated period start:</strong> ${nextStart.toLocaleDateString()}</p>
      <p><strong>Estimated ovulation day:</strong> ${ovulation.toLocaleDateString()}</p>
      <p><strong>Estimated fertile window:</strong> ${fertileStart.toLocaleDateString()} — ${fertileEnd.toLocaleDateString()}</p>
      <p><strong>Cycle used for estimate:</strong> ${cycle} days</p>
      <p><strong>Symptoms recorded:</strong> Flow ${record.flow}, Pain ${record.pain}, Mood ${record.mood}</p>
    `;

    if (delayDays > 0) {
      html += `<div class="alert alert-info mt-2">Your period is approximately <strong>${delayDays} day(s)</strong> late compared to this estimate.</div>`;
    } else {
      html += `<div class="text-success mt-2">On track — next period ~ ${Math.abs(delayDays)} day(s) ${delayDays === 0 ? 'from today' : 'from expected date'}.</div>`;
    }

    // Show PCOS/PCOD notice if delay or cycle length is very large
    let showPCOS = false;
    if (delayDays >= 40 || cycle >= 40) showPCOS = true;

    if (showPCOS) {
      html += `<div class="alert alert-warning mt-3"><strong>Notice:</strong> Your cycle length or delay is longer than typical (≥ 40 days). This may be due to hormonal conditions such as PCOS/PCOD. Please read the guidance below and consider seeing a doctor.</div>`;
      pcosInfo.style.display = 'block';
    } else {
      pcosInfo.style.display = 'none';
    }

    userPrediction.innerHTML = html;

    // show a quick action: save prediction snapshot to alerts area
    userAlerts.innerHTML = `
      <div class="alert alert-light">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <strong>Saved:</strong> Prediction generated for ${new Date(record.start).toLocaleDateString()}.
            <div class="small text-muted">You can view this under History.</div>
          </div>
          <div>
            <button class="btn btn-sm btn-outline-secondary" id="downloadLogBtn"><i class="bi bi-download"></i> Export</button>
          </div>
        </div>
      </div>
    `;

    // export/download handler (simple JSON export)
    document.getElementById('downloadLogBtn').addEventListener('click', () => {
      const payload = { record, prediction: { nextStart: nextStart.toISOString(), ovulation: ovulation.toISOString(), fertileStart: fertileStart.toISOString(), fertileEnd: fertileEnd.toISOString() } };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `herhealth_log_${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }

  // load existing session if any
  if (getCurrent()) {
    setupUserView();
    showUserPage();
  }

  // small UX: navigate home link to show main page if clicked while in user page
  document.getElementById('homeLink').addEventListener('click', (e) => {
    e.preventDefault();
    showMainPage();
  });

  // Quick "learn more" button scroll
  const learnMoreBtn = document.getElementById('learnMoreBtn');
  if (learnMoreBtn) {
    learnMoreBtn.addEventListener('click', () => {
      document.getElementById('when-to-see').scrollIntoView({ behavior: 'smooth' });
    });
  }

});
