// ===== Expense Data =====
const STORAGE_KEY = 'expense_tracker_data';

function loadExpenses() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      expenses = JSON.parse(stored);
    } else {
      expenses = [];
    }
  } catch {
    expenses = [];
  }
}

function saveExpenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

let expenses = [];
loadExpenses();

// ===== Category Config =====
const CATEGORIES = {
  groceries:  { icon: '🛒', colorClass: 'cat-green',  desc: 'Bought food items from the market' },
  transport:  { icon: '🚌', colorClass: 'cat-blue',   desc: 'Bus fare to work' },
  lunch:      { icon: '🍽️', colorClass: 'cat-blue',   desc: 'Ate lunch at a restaurant' },
  food:       { icon: '🍔', colorClass: 'cat-orange',  desc: 'Food purchase' },
  airtime:    { icon: '📱', colorClass: 'cat-purple',  desc: 'MTN airtime top up' },
  movie:      { icon: '🎬', colorClass: 'cat-red',     desc: 'Watched a movie' },
  shopping:   { icon: '🛍️', colorClass: 'cat-orange',  desc: 'Shopping trip' },
  rent:       { icon: '🏠', colorClass: 'cat-purple',  desc: 'Monthly rent payment' },
  bills:      { icon: '💡', colorClass: 'cat-yellow',  desc: 'Utility bill payment' },
  health:     { icon: '🏥', colorClass: 'cat-red',     desc: 'Medical or health expense' },
  education:  { icon: '📚', colorClass: 'cat-blue',    desc: 'Education expense' },
  data:       { icon: '📶', colorClass: 'cat-green',   desc: 'Data subscription' },
  fuel:       { icon: '⛽', colorClass: 'cat-orange',  desc: 'Fuel purchase' },
  default:    { icon: '💳', colorClass: 'cat-blue',    desc: '' }
};

function getCategory(name) {
  const lower = name.toLowerCase();
  for (const [key, value] of Object.entries(CATEGORIES)) {
    if (key !== 'default' && lower.includes(key)) {
      return value;
    }
  }
  return CATEGORIES.default;
}

// ===== Format Date =====
function formatDate(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

// ===== Format Currency =====
function formatCurrency(amount) {
  return '₦' + amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// ===== DOM Elements =====
const expenseNameInput = document.getElementById('expense-name');
const expenseAmountInput = document.getElementById('expense-amount');
const addBtn = document.getElementById('add-btn');
const expenseList = document.getElementById('expense-list');
const totalAmount = document.getElementById('total-amount');
const headerTotal = document.getElementById('header-total');
const headerCount = document.getElementById('header-count');
const expenseCount = document.getElementById('expense-count');
const summaryDesc = document.getElementById('summary-desc');
const completedCount = document.getElementById('completed-count');
const historyBtn = document.getElementById('history-btn');
const historyModal = document.getElementById('history-modal');
const modalClose = document.getElementById('modal-close');
const modalBody = document.getElementById('modal-body');

// ===== Add Expense =====
function addExpense() {
  const name = expenseNameInput.value.trim();
  const amount = expenseAmountInput.value.trim();

  if (!name) {
    shakeElement(expenseNameInput.closest('.input-wrap'));
    return;
  }
  if (!amount || isNaN(amount) || Number(amount) <= 0) {
    shakeElement(expenseAmountInput.closest('.input-wrap'));
    return;
  }

  const expense = {
    id: Date.now(),
    name: name,
    amount: Number(amount),
    date: Date.now(),
    done: false
  };
  expenses.push(expense);
  saveExpenses();

  // Clear inputs
  expenseNameInput.value = '';
  expenseAmountInput.value = '';
  expenseNameInput.focus();

  // Update UI
  renderExpenses();
  updateSummary();
}

// ===== Delete Expense =====
function deleteExpense(id) {
  const item = document.querySelector(`.expense-item[data-id="${id}"]`);
  if (item) {
    item.style.animation = 'slideOut 0.25s ease forwards';
    setTimeout(() => {
      expenses = expenses.filter(e => e.id !== id);
      saveExpenses();
      renderExpenses();
      updateSummary();
    }, 250);
  } else {
    expenses = expenses.filter(e => e.id !== id);
    saveExpenses();
    renderExpenses();
    updateSummary();
  }
}

// ===== Toggle Done =====
function toggleDone(id) {
  const expense = expenses.find(e => e.id === id);
  if (expense) {
    expense.done = !expense.done;
    saveExpenses();
    renderExpenses();
    updateSummary();
  }
}

// ===== Render Expenses =====
function renderExpenses() {
  if (expenses.length === 0) {
    expenseList.innerHTML = '<p class="empty-msg">No expenses added yet. Start tracking!</p>';
    return;
  }

  let html = '';
  for (const expense of expenses) {
    const cat = getCategory(expense.name);
    const desc = cat.desc || 'Personal expense';
    const doneClass = expense.done ? 'expense-done' : '';
    html += `
      <div class="expense-item ${doneClass}" data-id="${expense.id}">
        <button class="done-toggle${expense.done ? ' is-done' : ''}" data-id="${expense.id}" title="Mark as done">${expense.done ? '✓' : '○'}</button>
        <div class="category-icon ${cat.colorClass}">${cat.icon}</div>
        <div class="expense-info">
          <span class="expense-name">${escapeHtml(expense.name)}</span>
          <span class="expense-desc">${expense.done ? 'Completed' : desc}</span>
        </div>
        <span class="expense-date">${formatDate(expense.date)}</span>
        <span class="expense-amount">${formatCurrency(expense.amount)}</span>
        <button class="delete-btn" data-id="${expense.id}" title="Delete">🗑️</button>
      </div>
    `;
  }
  expenseList.innerHTML = html;

  // Attach done toggle listeners
  document.querySelectorAll('.done-toggle').forEach(btn => {
    btn.addEventListener('click', function () {
      toggleDone(Number(this.dataset.id));
    });
  });

  // Attach delete listeners
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      deleteExpense(Number(this.dataset.id));
    });
  });
}

// ===== Update Summary =====
function updateSummary() {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const count = expenses.length;
  const doneCount = expenses.filter(e => e.done).length;
  const formatted = formatCurrency(total);

  totalAmount.textContent = formatted;
  headerTotal.textContent = formatted;
  headerCount.textContent = count;
  expenseCount.textContent = count + ' expense' + (count !== 1 ? 's' : '');
  if (completedCount) {
    completedCount.textContent = doneCount + ' completed';
  }
  summaryDesc.innerHTML = `You have added <strong>${count}</strong> expense${count !== 1 ? 's' : ''}.<br>Completed: <strong>${doneCount}</strong> of ${count}. Keep tracking and save more!`;
}

// ===== Shake Animation =====
function shakeElement(el) {
  el.style.animation = 'shake 0.4s ease';
  el.style.borderColor = '#ef4444';
  setTimeout(() => {
    el.style.animation = '';
    el.style.borderColor = '';
  }, 500);
}

// ===== Escape HTML =====
function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

// ===== History Modal =====
function openHistory() {
  // Build a set of months that have expenses
  const monthSet = new Set();
  const grouped = {};

  for (const exp of expenses) {
    const d = new Date(exp.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthSet.add(monthKey);

    if (!grouped[key]) {
      grouped[key] = { date: new Date(d.getFullYear(), d.getMonth(), d.getDate()), items: [] };
    }
    grouped[key].items.push(exp);
  }

  // Sort days descending
  const sortedDays = Object.values(grouped).sort((a, b) => b.date - a.date);

  // Sort items within each day descending
  for (const day of sortedDays) {
    day.items.sort((a, b) => b.date - a.date);
  }

  // Build month filter
  const sortedMonths = [...monthSet].sort().reverse();
  let filterHtml = '';
  if (sortedMonths.length > 1) {
    filterHtml = '<div class="history-controls">';
    filterHtml += '<select id="month-filter" class="history-filter-select">';
    filterHtml += '<option value="all">All Months</option>';
    for (const m of sortedMonths) {
      const [y, mo] = m.split('-');
      const label = new Date(Number(y), Number(mo) - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      filterHtml += `<option value="${m}">${label}</option>`;
    }
    filterHtml += '</select></div>';
  }

  // Render days
  let bodyHtml = '';
  let grandTotal = 0;

  for (const day of sortedDays) {
    const dayLabel = day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
    const today = new Date();
    const isToday = day.date.toDateString() === today.toDateString();
    const displayLabel = isToday ? 'Today — ' + dayLabel : dayLabel;

    let dayTotal = 0;
    let itemsHtml = '';
    for (const exp of day.items) {
      dayTotal += exp.amount;
      const cat = getCategory(exp.name);
      itemsHtml += `
        <div class="history-item">
          <div class="history-item-left">
            <span class="history-item-icon">${cat.icon}</span>
            <span class="history-item-name">${escapeHtml(exp.name)}</span>
          </div>
          <span class="history-item-amount">${formatCurrency(exp.amount)}</span>
        </div>`;
    }

    grandTotal += dayTotal;

    bodyHtml += `
      <div class="history-day" data-month="${day.date.getFullYear()}-${String(day.date.getMonth() + 1).padStart(2, '0')}">
        <div class="history-day-header">
          <span class="history-day-label">${displayLabel}</span>
          <span class="history-day-total">${formatCurrency(dayTotal)}</span>
        </div>
        ${itemsHtml}
      </div>`;
  }

  const totalHtml = `
    <div class="history-grand">
      <span class="history-grand-label">Grand Total</span>
      <span class="history-grand-amount">${formatCurrency(grandTotal)}</span>
    </div>`;

  modalBody.innerHTML = filterHtml + (sortedDays.length === 0
    ? '<p class="history-empty">No expenses recorded yet.</p>'
    : bodyHtml + totalHtml);

  // Attach month filter listener
  const filter = document.getElementById('month-filter');
  if (filter) {
    filter.addEventListener('change', function () {
      const val = this.value;
      document.querySelectorAll('.history-day').forEach(el => {
        el.style.display = (val === 'all' || el.dataset.month === val) ? '' : 'none';
      });
      // Recalculate visible grand total
      let visibleTotal = 0;
      document.querySelectorAll('.history-day:not([style*="display: none"]) .history-item-amount').forEach(el => {
        visibleTotal += Number(el.textContent.replace(/[₦,]/g, ''));
      });
      const grand = document.querySelector('.history-grand');
      if (grand) {
        grand.querySelector('.history-grand-amount').textContent = formatCurrency(visibleTotal);
      }
    });
  }

  historyModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeHistory() {
  historyModal.classList.remove('active');
  document.body.style.overflow = '';
}

// ===== Inject Extra Keyframes =====
const style = document.createElement('style');
style.textContent = `
  @keyframes slideOut {
    to {
      opacity: 0;
      transform: translateX(30px);
      height: 0;
      margin: 0;
      padding: 0;
      overflow: hidden;
    }
  }
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-6px); }
    40% { transform: translateX(6px); }
    60% { transform: translateX(-4px); }
    80% { transform: translateX(4px); }
  }
`;
document.head.appendChild(style);

// ===== Event Listeners =====
addBtn.addEventListener('click', addExpense);

expenseNameInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    expenseAmountInput.focus();
  }
});

expenseAmountInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    addExpense();
  }
});

// ===== Share =====
function shareExpenses() {
  const count = expenses.length;
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const done = expenses.filter(e => e.done).length;
  const text = `📊 My Expense Tracker Summary\n\nTotal Expenses: ${count}\nCompleted: ${done}\nTotal Spent: ${formatCurrency(total)}\n\nTrack your own expenses at Expense Tracker!`;

  if (navigator.share) {
    navigator.share({ title: 'Expense Tracker Summary', text }).catch(() => {});
  } else {
    navigator.clipboard.writeText(text).then(() => {
      shareBtn.textContent = '✅ Copied!';
      setTimeout(() => { shareBtn.textContent = '📤 Share'; }, 2000);
    }).catch(() => {
      shareBtn.textContent = '❌ Failed';
      setTimeout(() => { shareBtn.textContent = '📤 Share'; }, 2000);
    });
  }
}

// ===== History Modal Listeners =====
historyBtn.addEventListener('click', openHistory);
const shareBtn = document.getElementById('share-btn');
if (shareBtn) shareBtn.addEventListener('click', shareExpenses);

modalClose.addEventListener('click', closeHistory);

historyModal.addEventListener('click', function (e) {
  if (e.target === this) closeHistory();
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && historyModal.classList.contains('active')) {
    closeHistory();
  }
});

// ===== Init =====
renderExpenses();
updateSummary();
