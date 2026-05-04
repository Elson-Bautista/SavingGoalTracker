// ── AUTH GUARD ──
const token = localStorage.getItem('sgt_token');
if (!token) { location.href = 'login.html'; }

const user = (() => { try { return JSON.parse(localStorage.getItem('sgt_user')); } catch { return null; } })();
if (!user) { location.href = 'login.html'; }

// ── STATE ──
let allGoals = [];
let currentFilter = 'all';
let editingGoalId = null;
let deletingGoalId = null;
let depositGoalId = null;

// ── API HELPER ──
async function api(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch('/api' + path, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

// ── MODAL HELPERS ──
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

// ── SIDEBAR ──
const sidebar = document.getElementById('sidebar');
const mainContent = document.getElementById('main-content');
document.getElementById('sidebar-toggle').addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');
  mainContent.classList.toggle('expanded');
});

// ── NAVIGATION ──
const pageTitles = { overview: 'Overview', goals: 'My Goals', transactions: 'Transactions' };
document.querySelectorAll('.nav-item[data-page]').forEach(btn => {
  btn.addEventListener('click', () => {
    const page = btn.dataset.page;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + page).classList.add('active');
    document.getElementById('page-title').textContent = pageTitles[page];
    if (page === 'transactions') loadTransactions();
  });
});

// ── LOGOUT ──
document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('sgt_token');
  localStorage.removeItem('sgt_user');
  location.href = 'login.html';
});

// ── USER INFO ──
document.getElementById('user-name').textContent = user.name;
document.getElementById('user-email').textContent = user.email;
document.getElementById('user-avatar').textContent = user.name.charAt(0).toUpperCase();
document.getElementById('page-subtitle').textContent = `Welcome back, ${user.name}!`;

// ── FORMAT HELPERS ──
function fmt(n) { return '₱' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtDate(d) { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
function isOverdue(deadline) { return new Date(deadline) < new Date() && true; }

// ── SKELETON ──
function renderSkeletons(containerId, count = 3) {
  const container = document.getElementById(containerId);
  container.innerHTML = Array.from({ length: count }, () => `
    <div class="skeleton-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;">
        <div class="skeleton sk-title"></div>
        <div class="skeleton sk-badge"></div>
      </div>
      <div class="skeleton sk-line" style="width:80%"></div>
      <div class="skeleton sk-amount"></div>
      <div class="skeleton sk-progress"></div>
      <div class="sk-footer">
        <div class="skeleton sk-footer-l"></div>
        <div class="skeleton sk-footer-r"></div>
      </div>
    </div>
  `).join('');
}

// ── GOAL CARD ──
function goalCard(goal) {
  const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
  const done = goal.status === 'completed';
  const overdue = !done && isOverdue(goal.deadline);
  return `
    <div class="goal-card" id="goal-card-${goal.id}">
      <div class="goal-card-header">
        <div style="flex:1;min-width:0;">
          <div class="goal-card-title">${escHtml(goal.title)}</div>
          ${goal.description ? `<div class="goal-card-desc">${escHtml(goal.description)}</div>` : ''}
        </div>
        <span class="badge ${done ? 'badge-completed' : 'badge-active'}" style="flex-shrink:0;">${done ? '✅ Done' : '🎯 Active'}</span>
      </div>
      <div class="goal-amounts">
        <span class="goal-saved">${fmt(goal.savedAmount)}</span>
        <span class="goal-target">of ${fmt(goal.targetAmount)}</span>
      </div>
      <div>
        <div class="goal-progress-info">
          <span class="goal-pct ${done ? 'completed' : ''}">${pct}%</span>
          <span style="font-size:14px;color:var(--text-muted);font-weight:600;">${fmt(goal.targetAmount - goal.savedAmount)} left</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-bar ${done ? 'completed' : ''}" style="width:0%" data-width="${pct}%"></div>
        </div>
      </div>
      <div class="goal-footer">
        <span class="goal-deadline ${overdue ? 'overdue' : ''}">
          📅 ${overdue ? '⚠️ Overdue · ' : ''}${fmtDate(goal.deadline)}
        </span>
      </div>
      ${!done ? `
      <button class="btn btn-success btn-add-money" onclick="openDeposit('${goal.id}')">
        💵 Add Money to This Goal
      </button>` : `
      <div class="goal-completed-banner">🎉 Goal Achieved! Well done!</div>`}
      <div class="goal-card-actions">
        <button class="btn btn-edit" onclick="openEditGoal('${goal.id}')">✏️ Edit Goal</button>
        <button class="btn btn-delete" onclick="openDelete('${goal.id}')">🗑️ Delete</button>
      </div>
    </div>
  `;
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function animateProgressBars() {
  setTimeout(() => {
    document.querySelectorAll('.progress-bar[data-width]').forEach(bar => {
      bar.style.width = bar.dataset.width;
    });
  }, 100);
}

// ── LOAD GOALS ──
async function loadGoals() {
  renderSkeletons('goals-list', 4);
  renderSkeletons('overview-goals', 3);
  try {
    allGoals = await api('GET', '/goals');
    renderGoals();
    renderOverview();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderGoals() {
  const filtered = currentFilter === 'all' ? allGoals : allGoals.filter(g => g.status === currentFilter);
  const container = document.getElementById('goals-list');
  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-state-icon">🎯</div>
      <h3>${currentFilter === 'completed' ? 'No completed goals yet' : 'No goals yet'}</h3>
      <p>${currentFilter === 'all' ? 'Create your first saving goal to get started!' : 'Keep saving to complete your goals!'}</p>
      ${currentFilter !== 'completed' ? '<button class="btn btn-primary" onclick="openAddGoal()">+ Add Goal</button>' : ''}
    </div>`;
    return;
  }
  container.innerHTML = filtered.map(goalCard).join('');
  animateProgressBars();
}

function renderOverview() {
  const total = allGoals.reduce((s, g) => s + g.savedAmount, 0);
  const active = allGoals.filter(g => g.status === 'active').length;
  const completed = allGoals.filter(g => g.status === 'completed').length;

  document.getElementById('stat-total').textContent = fmt(total);
  document.getElementById('stat-active').textContent = active;
  document.getElementById('stat-completed').textContent = completed;

  const recent = [...allGoals].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);
  const container = document.getElementById('overview-goals');
  if (!recent.length) {
    container.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-state-icon">💡</div>
      <h3>No goals yet</h3>
      <p>Start by creating your first saving goal!</p>
      <button class="btn btn-primary" onclick="openAddGoal()">+ Add Goal</button>
    </div>`;
    return;
  }
  container.innerHTML = recent.map(goalCard).join('');
  animateProgressBars();
}

// ── FILTER TABS ──
document.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.filter;
    renderGoals();
  });
});

// ── ADD GOAL ──
function openAddGoal() {
  editingGoalId = null;
  document.getElementById('goal-modal-title').textContent = '🎯 New Goal';
  document.getElementById('gm-title').value = '';
  document.getElementById('gm-desc').value = '';
  document.getElementById('gm-target').value = '';
  document.getElementById('gm-deadline').value = '';
  clearErrors(['gm-title-err', 'gm-target-err', 'gm-deadline-err']);
  openModal('goal-modal');
}

function openEditGoal(id) {
  const goal = allGoals.find(g => g.id == id);
  if (!goal) return;
  editingGoalId = id;
  document.getElementById('goal-modal-title').textContent = '✏️ Edit Goal';
  document.getElementById('gm-title').value = goal.title;
  document.getElementById('gm-desc').value = goal.description || '';
  document.getElementById('gm-target').value = goal.targetAmount;
  document.getElementById('gm-deadline').value = goal.deadline;
  clearErrors(['gm-title-err', 'gm-target-err', 'gm-deadline-err']);
  openModal('goal-modal');
}

document.getElementById('overview-add-btn').addEventListener('click', openAddGoal);
document.getElementById('goals-add-btn').addEventListener('click', openAddGoal);

document.getElementById('goal-modal-save').addEventListener('click', async () => {
  const title = document.getElementById('gm-title').value.trim();
  const desc = document.getElementById('gm-desc').value.trim();
  const target = document.getElementById('gm-target').value;
  const deadline = document.getElementById('gm-deadline').value;
  let valid = true;

  clearErrors(['gm-title-err', 'gm-target-err', 'gm-deadline-err']);
  if (!title) { showError('gm-title-err', 'Title is required'); valid = false; }
  if (!target || Number(target) <= 0) { showError('gm-target-err', 'Enter a valid amount'); valid = false; }
  if (!deadline) { showError('gm-deadline-err', 'Deadline is required'); valid = false; }
  if (!valid) return;

  const btn = document.getElementById('goal-modal-save');
  btn.disabled = true; btn.textContent = 'Saving…';

  try {
    if (editingGoalId) {
      await api('PUT', `/goals/${editingGoalId}`, { title, description: desc, targetAmount: target, deadline });
      showToast('Goal updated! ✏️', 'success');
    } else {
      await api('POST', '/goals', { title, description: desc, targetAmount: target, deadline });
      showToast('Goal created! 🎯', 'success');
    }
    closeModal('goal-modal');
    await loadGoals();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false; btn.textContent = 'Save Goal';
  }
});

// ── DELETE ──
function openDelete(id) {
  deletingGoalId = id;
  openModal('delete-modal');
}

document.getElementById('delete-confirm-btn').addEventListener('click', async () => {
  if (!deletingGoalId) return;
  const btn = document.getElementById('delete-confirm-btn');
  btn.disabled = true; btn.textContent = 'Deleting…';
  try {
    await api('DELETE', `/goals/${deletingGoalId}`);
    showToast('Goal deleted', 'success');
    closeModal('delete-modal');
    await loadGoals();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false; btn.textContent = 'Delete';
    deletingGoalId = null;
  }
});

// ── DEPOSIT ──
function openDeposit(id) {
  const goal = allGoals.find(g => g.id == id);
  if (!goal) return;
  depositGoalId = id;
  document.getElementById('deposit-goal-name').textContent = goal.title;
  const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
  document.getElementById('deposit-goal-progress').textContent = `${fmt(goal.savedAmount)} / ${fmt(goal.targetAmount)} (${pct}%)`;
  document.getElementById('dm-amount').value = '';
  document.getElementById('dm-note').value = '';
  clearErrors(['dm-amount-err']);
  openModal('deposit-modal');
}

document.getElementById('deposit-save').addEventListener('click', async () => {
  const amount = document.getElementById('dm-amount').value;
  const note = document.getElementById('dm-note').value.trim();
  clearErrors(['dm-amount-err']);
  if (!amount || Number(amount) <= 0) { showError('dm-amount-err', 'Enter a valid amount'); return; }

  const btn = document.getElementById('deposit-save');
  btn.disabled = true; btn.textContent = 'Depositing…';

  try {
    const result = await api('POST', `/goals/${depositGoalId}/deposit`, { amount, note });
    closeModal('deposit-modal');
    showToast(`Deposited ${fmt(amount)} successfully! 💰`, 'success');
    if (result.completed) {
      setTimeout(() => {
        showToast('🎉 Goal completed! Congratulations!', 'success');
        launchConfetti();
      }, 500);
    }
    await loadGoals();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false; btn.textContent = 'Deposit';
    depositGoalId = null;
  }
});

// ── TRANSACTIONS ──
async function loadTransactions() {
  const container = document.getElementById('tx-list');
  container.innerHTML = `<div style="display:flex;flex-direction:column;gap:10px;">${Array.from({length:5},()=>`
    <div style="display:flex;align-items:center;gap:14px;background:var(--bg-card);border-radius:10px;padding:14px 18px;border:1px solid var(--border);">
      <div class="skeleton" style="width:38px;height:38px;border-radius:10px;flex-shrink:0;"></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
        <div class="skeleton" style="width:50%;height:14px;"></div>
        <div class="skeleton" style="width:30%;height:11px;"></div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
        <div class="skeleton" style="width:70px;height:14px;"></div>
        <div class="skeleton" style="width:50px;height:11px;"></div>
      </div>
    </div>`).join('')}</div>`;

  try {
    // Collect all transactions for user's goals
    const txPromises = allGoals.map(g => api('GET', `/goals/${g.id}/transactions`));
    const txArrays = await Promise.all(txPromises);
    const allTx = txArrays.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (!allTx.length) {
      container.innerHTML = `<div class="empty-state">
        <div class="empty-state-icon">💳</div>
        <h3>No transactions yet</h3>
        <p>Make your first deposit to see transactions here.</p>
      </div>`;
      return;
    }

    const goalMap = Object.fromEntries(allGoals.map(g => [g.id, g.title]));
    container.innerHTML = allTx.map(tx => `
      <div class="tx-item">
        <div class="tx-icon">💵</div>
        <div class="tx-info">
          <div class="tx-goal">${escHtml(goalMap[tx.goalId] || 'Unknown Goal')}</div>
          <div class="tx-note">${tx.note ? escHtml(tx.note) : 'Deposit'}</div>
        </div>
        <div class="tx-meta">
          <div class="tx-amount">+${fmt(tx.amount)}</div>
          <div class="tx-date">${fmtDate(tx.createdAt)}</div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ── INIT ──
loadGoals();
