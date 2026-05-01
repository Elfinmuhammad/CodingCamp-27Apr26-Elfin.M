/**
 * Expense & Budget Visualizer
 * Vanilla JS — no frameworks, no build tools.
 *
 * localStorage keys:
 *   ebv_transactions  — Array<{id, name, amount, category}>
 *   ebv_categories    — Array<{name, color}>  (custom only)
 *   ebv_limit         — number | null
 *   ebv_theme         — "light" | "dark"
 */

(function () {
  'use strict';

  /* ============================================================
     Storage Keys
     ============================================================ */
  const KEY_TX         = 'ebv_transactions';
  const KEY_CATEGORIES = 'ebv_categories';
  const KEY_LIMIT      = 'ebv_limit';
  const KEY_THEME      = 'ebv_theme';

  /* ============================================================
     Built-in category colors
     ============================================================ */
  const BUILTIN_COLORS = {
    Food:      '#10b981',
    Transport: '#3b82f6',
    Fun:       '#f59e0b',
  };

  /* Palette for auto-assigning colors to custom categories */
  const CUSTOM_PALETTE = [
    '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
    '#06b6d4', '#84cc16', '#a855f7', '#ef4444',
  ];

  /* ============================================================
     State
     ============================================================ */
  let transactions    = [];   // {id, name, amount, category}
  let customCategories = [];  // {name, color}
  let spendingLimit   = null; // number | null
  let pieChart        = null; // Chart.js instance

  /* ============================================================
     DOM References
     ============================================================ */
  const form              = document.getElementById('expense-form');
  const inputName         = document.getElementById('item-name');
  const inputAmount       = document.getElementById('item-amount');
  const inputCategory     = document.getElementById('item-category');
  const errorName         = document.getElementById('error-name');
  const errorAmount       = document.getElementById('error-amount');
  const errorCategory     = document.getElementById('error-category');
  const balanceEl         = document.getElementById('balance-display');
  const listEl            = document.getElementById('transaction-list');
  const listEmpty         = document.getElementById('list-empty');
  const chartCanvas       = document.getElementById('pie-chart');
  const chartEmpty        = document.getElementById('chart-empty');
  const themeToggle       = document.getElementById('theme-toggle');
  const themeIcon         = document.getElementById('theme-icon');
  const limitInput        = document.getElementById('spending-limit');
  const limitWarning      = document.getElementById('limit-warning');
  const newCategoryInput  = document.getElementById('new-category-name');
  const btnAddCategory    = document.getElementById('btn-add-category');
  const customCategoryList= document.getElementById('custom-category-list');
  const errorCustomCat    = document.getElementById('error-custom-category');

  /* ============================================================
     Persistence helpers
     ============================================================ */
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  /* ============================================================
     Theme
     ============================================================ */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');

    // Chart.js legend text color must update on theme change
    if (pieChart) {
      pieChart.options.plugins.legend.labels.color = theme === 'dark' ? '#94a3b8' : '#1e293b';
      pieChart.update();
    }
  }

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    save(KEY_THEME, next);
    applyTheme(next);
  });

  /* ============================================================
     Spending Limit
     ============================================================ */
  function applyLimit() {
    const total = transactions.reduce((s, t) => s + t.amount, 0);
    const isOver = spendingLimit !== null && spendingLimit > 0 && total > spendingLimit;

    limitWarning.hidden = !isOver;
    balanceEl.classList.toggle('over-limit', isOver);
  }

  limitInput.addEventListener('input', () => {
    const val = parseFloat(limitInput.value);
    spendingLimit = (!limitInput.value || isNaN(val) || val <= 0) ? null : val;
    save(KEY_LIMIT, spendingLimit);
    applyLimit();
    renderList(); // re-render rows to update over-limit highlights
  });

  /* ============================================================
     Category helpers
     ============================================================ */
  function allCategories() {
    const builtins = Object.keys(BUILTIN_COLORS).map(name => ({
      name,
      color: BUILTIN_COLORS[name],
      builtin: true,
    }));
    return [...builtins, ...customCategories.map(c => ({ ...c, builtin: false }))];
  }

  function colorForCategory(name) {
    if (BUILTIN_COLORS[name]) return BUILTIN_COLORS[name];
    const custom = customCategories.find(c => c.name === name);
    return custom ? custom.color : '#94a3b8';
  }

  function nextCustomColor() {
    return CUSTOM_PALETTE[customCategories.length % CUSTOM_PALETTE.length];
  }

  /* Rebuild the <select> options */
  function renderCategorySelect() {
    // Keep the placeholder option, remove the rest
    while (inputCategory.options.length > 1) {
      inputCategory.remove(1);
    }
    allCategories().forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat.name;
      opt.textContent = cat.name;
      inputCategory.appendChild(opt);
    });
  }

  /* Render custom category tags below the add-category input */
  function renderCustomCategoryList() {
    customCategoryList.innerHTML = '';
    customCategories.forEach(cat => {
      const li = document.createElement('li');
      li.className = 'custom-category-tag';
      li.innerHTML = `
        <span class="tag-dot" style="background:${cat.color}" aria-hidden="true"></span>
        ${escapeHtml(cat.name)}
        <button class="btn-remove-tag" aria-label="Remove category ${escapeHtml(cat.name)}" data-name="${escapeHtml(cat.name)}">✕</button>
      `;
      li.querySelector('.btn-remove-tag').addEventListener('click', () => removeCustomCategory(cat.name));
      customCategoryList.appendChild(li);
    });
  }

  function addCustomCategory(name) {
    const trimmed = name.trim();
    errorCustomCat.textContent = '';

    if (!trimmed) {
      errorCustomCat.textContent = 'Category name cannot be empty.';
      return;
    }
    if (trimmed.length > 30) {
      errorCustomCat.textContent = 'Max 30 characters.';
      return;
    }
    const exists = allCategories().some(c => c.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      errorCustomCat.textContent = 'Category already exists.';
      return;
    }

    customCategories.push({ name: trimmed, color: nextCustomColor() });
    save(KEY_CATEGORIES, customCategories);
    renderCategorySelect();
    renderCustomCategoryList();
    newCategoryInput.value = '';
    newCategoryInput.focus();
  }

  function removeCustomCategory(name) {
    customCategories = customCategories.filter(c => c.name !== name);
    save(KEY_CATEGORIES, customCategories);
    renderCategorySelect();
    renderCustomCategoryList();
    renderChart(); // chart may need to drop that segment
  }

  btnAddCategory.addEventListener('click', () => addCustomCategory(newCategoryInput.value));
  newCategoryInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); addCustomCategory(newCategoryInput.value); }
  });

  /* ============================================================
     Validation
     ============================================================ */
  function clearErrors() {
    [errorName, errorAmount, errorCategory].forEach(el => (el.textContent = ''));
    [inputName, inputAmount, inputCategory].forEach(el => el.classList.remove('invalid'));
  }

  function validate(name, amount, category) {
    let valid = true;

    if (!name.trim()) {
      errorName.textContent = 'Item name is required.';
      inputName.classList.add('invalid');
      valid = false;
    }

    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      errorAmount.textContent = 'Enter a positive amount.';
      inputAmount.classList.add('invalid');
      valid = false;
    }

    if (!category) {
      errorCategory.textContent = 'Select a category.';
      inputCategory.classList.add('invalid');
      valid = false;
    }

    return valid;
  }

  /* ============================================================
     Utilities
     ============================================================ */
  function formatCurrency(value) {
    return '$' + value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ============================================================
     Render: Balance
     ============================================================ */
  function renderBalance() {
    const total = transactions.reduce((sum, t) => sum + t.amount, 0);
    balanceEl.textContent = formatCurrency(total);
    applyLimit();
  }

  /* ============================================================
     Render: Transaction List
     ============================================================ */
  function renderList() {
    Array.from(listEl.querySelectorAll('.transaction-item')).forEach(el => el.remove());

    if (transactions.length === 0) {
      listEmpty.style.display = '';
      return;
    }

    listEmpty.style.display = 'none';
    const total = transactions.reduce((s, t) => s + t.amount, 0);
    const isOverAll = spendingLimit !== null && spendingLimit > 0 && total > spendingLimit;

    [...transactions].reverse().forEach(tx => {
      const isOverRow = isOverAll && tx.amount >= (total - spendingLimit);
      const color = colorForCategory(tx.category);
      const li = document.createElement('li');
      li.className = 'transaction-item' + (isOverRow ? ' over-limit-row' : '');
      li.dataset.id = tx.id;

      li.innerHTML = `
        <span class="tx-category-badge" style="background:${color}" aria-hidden="true"></span>
        <div class="tx-info">
          <div class="tx-name">${escapeHtml(tx.name)}</div>
          <div class="tx-meta">${escapeHtml(tx.category)}</div>
        </div>
        <span class="tx-amount${isOverRow ? ' over-limit-amount' : ''}">${formatCurrency(tx.amount)}</span>
        <button class="btn-delete" aria-label="Delete ${escapeHtml(tx.name)}">✕</button>
      `;

      li.querySelector('.btn-delete').addEventListener('click', () => deleteTransaction(tx.id));
      listEl.appendChild(li);
    });
  }

  /* ============================================================
     Render: Pie Chart
     ============================================================ */
  function renderChart() {
    // Aggregate totals per category
    const totalsMap = {};
    transactions.forEach(tx => {
      totalsMap[tx.category] = (totalsMap[tx.category] || 0) + tx.amount;
    });

    const labels = Object.keys(totalsMap).filter(k => totalsMap[k] > 0);
    const data   = labels.map(k => totalsMap[k]);
    const colors = labels.map(k => colorForCategory(k));
    const hasData = data.length > 0;

    chartEmpty.style.display  = hasData ? 'none' : '';
    chartCanvas.style.display = hasData ? ''     : 'none';

    if (!hasData) {
      if (pieChart) { pieChart.destroy(); pieChart = null; }
      return;
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const legendColor = isDark ? '#94a3b8' : '#1e293b';

    if (pieChart) {
      pieChart.data.labels = labels;
      pieChart.data.datasets[0].data = data;
      pieChart.data.datasets[0].backgroundColor = colors;
      pieChart.options.plugins.legend.labels.color = legendColor;
      pieChart.update();
    } else {
      pieChart = new Chart(chartCanvas, {
        type: 'pie',
        data: {
          labels,
          datasets: [{
            data,
            backgroundColor: colors,
            borderColor: 'transparent',
            borderWidth: 2,
            hoverOffset: 8,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: legendColor,
                font: { family: "'Segoe UI', system-ui, sans-serif", size: 13 },
                padding: 16,
                usePointStyle: true,
                pointStyleWidth: 10,
              },
            },
            tooltip: {
              callbacks: {
                label: ctx => ` ${ctx.label}: ${formatCurrency(ctx.parsed)}`,
              },
            },
          },
        },
      });
    }
  }

  /* ============================================================
     Render: All
     ============================================================ */
  function renderAll() {
    renderBalance();
    renderList();
    renderChart();
  }

  /* ============================================================
     Add / Delete Transaction
     ============================================================ */
  function addTransaction(name, amount, category) {
    transactions.push({
      id: generateId(),
      name: name.trim(),
      amount: parseFloat(parseFloat(amount).toFixed(2)),
      category,
    });
    save(KEY_TX, transactions);
    renderAll();
  }

  function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    save(KEY_TX, transactions);
    renderAll();
  }

  /* ============================================================
     Form Submit
     ============================================================ */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearErrors();

    const name     = inputName.value;
    const amount   = inputAmount.value;
    const category = inputCategory.value;

    if (!validate(name, amount, category)) return;

    addTransaction(name, amount, category);
    form.reset();
    inputName.focus();
  });

  /* ============================================================
     Init
     ============================================================ */
  transactions     = load(KEY_TX, []);
  customCategories = load(KEY_CATEGORIES, []);
  spendingLimit    = load(KEY_LIMIT, null);

  // Restore limit input value
  if (spendingLimit !== null) limitInput.value = spendingLimit;

  // Apply saved theme
  const savedTheme = load(KEY_THEME, 'light');
  applyTheme(savedTheme);

  // Populate category select + custom tag list
  renderCategorySelect();
  renderCustomCategoryList();

  // Render data
  renderAll();

})();
