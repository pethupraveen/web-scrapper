/**
 * Web Scraper Pro — Redesigned Application JavaScript
 * Handles tab switching, file uploads, SSE streaming, progress updates,
 * results rendering, export, and log streaming.
 */

(function() {
  'use strict';

  // ==========================================================================
  // State Management
  // ==========================================================================
  const state = {
    activeTab: 'amazon',
    kind: 'amazon',
    cancelled: false,
    isRunning: false,
    results: [],
    logs: []
  };

  // ==========================================================================
  // DOM Element References
  // ==========================================================================
  const elements = {};

  function cacheElements() {
    // Navigation
    elements.skipLink = document.querySelector('.skip-link');
    elements.demoTabs = document.querySelectorAll('.demo-tab');
    elements.demoPanels = document.querySelectorAll('.demo-panel');

    // Amazon Tab
    elements.amazonTextarea = document.getElementById('amazon-asins');
    elements.amazonFileInput = document.getElementById('amazon-file');
    elements.amazonFileName = document.getElementById('amazon-file-name');
    elements.amazonRunBtn = document.getElementById('amazon-run');
    elements.amazonPreviewBtn = document.getElementById('amazon-preview');
    elements.amazonClearBtn = document.getElementById('amazon-clear');

    // Flipkart Tab
    elements.flipkartTextarea = document.getElementById('flipkart-pids');
    elements.flipkartFileInput = document.getElementById('flipkart-file');
    elements.flipkartFileName = document.getElementById('flipkart-file-name');
    elements.flipkartRunBtn = document.getElementById('flipkart-run');
    elements.flipkartPreviewBtn = document.getElementById('flipkart-preview');
    elements.flipkartClearBtn = document.getElementById('flipkart-clear');

    // Progress
    elements.progressSection = document.getElementById('demo-progress');
    elements.progressBar = document.getElementById('progress-fill');
    elements.progressCount = document.getElementById('progress-count');
    elements.progressRate = document.getElementById('progress-rate');
    elements.progressETA = document.getElementById('progress-eta');
    elements.cancelBtn = document.getElementById('cancel-run');
    elements.progressTitle = document.querySelector('.progress-title');

    // Results
    elements.resultsSection = document.getElementById('demo-results');
    elements.resultsTableBody = document.getElementById('results-body');
    elements.exportCsvBtn = document.getElementById('download-csv');
    elements.exportExcelBtn = document.getElementById('download-xlsx');
    elements.clearResultsBtn = document.getElementById('clear-results');

    // Logs
    elements.logsSection = document.getElementById('demo-logs');
    elements.logOutput = document.getElementById('log-output');
    elements.clearLogsBtn = document.getElementById('clear-logs');

    // Upload triggers
    elements.amazonUploadBtn = document.getElementById('upload-amazon-csv');
    elements.flipkartUploadBtn = document.getElementById('upload-flipkart-csv');
  }

  // ==========================================================================
  // Utility Functions
  // ==========================================================================
  function $(selector, context = document) {
    return context.querySelector(selector);
  }

  function $$(selector, context = document) {
    return Array.from(context.querySelectorAll(selector));
  }

  function createElement(tag, attributes = {}, children = []) {
    const el = document.createElement(tag);
    Object.entries(attributes).forEach(([key, value]) => {
      if (key === 'class') el.className = value;
      else if (key === 'dataset') Object.entries(value).forEach(([k, v]) => el.dataset[k] = v);
      else if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), value);
      else el.setAttribute(key, value);
    });
    const list = Array.isArray(children) ? children : [children];
    list.forEach(child => {
      if (typeof child === 'string') el.appendChild(document.createTextNode(child));
      else if (child instanceof Node) el.appendChild(child);
    });
    return el;
  }

  function formatNumber(num) {
    return new Intl.NumberFormat().format(num);
  }

  function formatDuration(ms) {
    if (ms < 1000) return `${ms}ms`;
    const s = Math.floor(ms / 1000);
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
  }

  function formatRelativeTime(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function debounce(fn, delay) {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  }

  // ==========================================================================
  // Tab Switching
  // ==========================================================================
  function initTabs() {
    elements.demoTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;
        switchTab(targetTab);
      });

      tab.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tab.click();
        }
      });
    });
  }

  function switchTab(tabName) {
    state.activeTab = tabName;

    elements.demoTabs.forEach(tab => {
      const isActive = tab.dataset.tab === tabName;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive);
      tab.setAttribute('tabindex', isActive ? '0' : '-1');
    });

    elements.demoPanels.forEach(panel => {
      const isActive = panel.id === `${tabName}-panel`;
      panel.classList.toggle('active', isActive);
      panel.hidden = !isActive;
    });

    // Reset progress/results when switching tabs if not running
    if (!state.isRunning) {
      resetProgress();
      hideResults();
      hideLogs();
    }

    // Focus the textarea for the active tab
    const textarea = tabName === 'amazon' ? elements.amazonTextarea : elements.flipkartTextarea;
    if (textarea) textarea.focus();
  }

  // ==========================================================================
  // File Input Handling
  // ==========================================================================
  function initFileInputs() {
    const fileInputs = [
      { input: elements.amazonFileInput, nameEl: elements.amazonFileName, textarea: elements.amazonTextarea,
        kind: 'amazon', trigger: elements.amazonUploadBtn },
      { input: elements.flipkartFileInput, nameEl: elements.flipkartFileName, textarea: elements.flipkartTextarea,
        kind: 'flipkart_pid', trigger: elements.flipkartUploadBtn }
    ];

    fileInputs.forEach(({ input, nameEl, textarea, kind, trigger }) => {
      trigger?.addEventListener('click', () => input?.click());
      if (!input || !nameEl) return;

      input.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        nameEl.textContent = file.name;
        nameEl.style.display = 'inline-flex';

        try {
          const body = new FormData();
          body.set('file', file);
          body.set('kind', kind);
          const data = await apiJson(await fetch('/api/preview', { method: 'POST', body }));
          textarea.value = data.ids.join('\n');
          showLogs();
          log(`Loaded ${data.count} items from ${file.name}`, 'info');
        } catch (err) {
          log(`Failed to read file: ${err.message}`, 'error');
          showToast('Failed to read file', 'error');
        }
      });

      // Drag and drop on textarea
      if (textarea) {
        ['dragenter', 'dragover'].forEach(event => {
          textarea.addEventListener(event, (e) => {
            e.preventDefault();
            e.stopPropagation();
            textarea.style.borderColor = 'var(--color-primary)';
            textarea.style.backgroundColor = 'color-mix(in srgb, var(--color-primary) 5%, var(--color-card))';
          });
        });

        ['dragleave', 'drop'].forEach(event => {
          textarea.addEventListener(event, (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (event === 'drop') {
              const file = e.dataTransfer.files[0];
              if (file) {
                input.files = e.dataTransfer.files;
                input.dispatchEvent(new Event('change'));
              }
            }
            textarea.style.borderColor = '';
            textarea.style.backgroundColor = '';
          });
        });
      }
    });
  }

  function parseInputText(text) {
    return text
      .split(/[\n,;]+/)
      .map(line => line.trim())
      .filter(line => line.length > 0);
  }

  // ==========================================================================
  // Input Validation & Preview
  // ==========================================================================
  function initPreviewButtons() {
    elements.amazonPreviewBtn?.addEventListener('click', () => previewInput('amazon'));
    elements.flipkartPreviewBtn?.addEventListener('click', () => previewInput('flipkart'));
  }

  function previewInput(tabName) {
    const textarea = tabName === 'amazon' ? elements.amazonTextarea : elements.flipkartTextarea;
    const lines = parseInputText(textarea.value);

    if (lines.length === 0) {
      showToast('No valid items to preview', 'warning');
      return;
    }

    const preview = lines.slice(0, 10).join(', ') + (lines.length > 10 ? ` ... (+${lines.length - 10} more)` : '');
    showToast(`Ready to scrape ${lines.length} ${tabName === 'amazon' ? 'ASINs' : 'PIDs'}: ${preview}`, 'info');
  }

  function validateInput(tabName) {
    const textarea = tabName === 'amazon' ? elements.amazonTextarea : elements.flipkartTextarea;
    const lines = parseInputText(textarea.value);

    if (lines.length === 0) {
      showToast(`Please enter ${tabName === 'amazon' ? 'ASINs' : 'PIDs'} or upload a file`, 'error');
      textarea.focus();
      return null;
    }

    if (lines.length > 5000) {
      showToast('Maximum 5000 items per run', 'error');
      return null;
    }

    // Basic format validation
    const invalid = lines.filter(line => {
      if (tabName === 'amazon') {
        return !/^B[A-Z0-9]{9}$/i.test(line);
      } else {
        return !/^[A-Z0-9]{16}$/i.test(line);
      }
    });

    if (invalid.length > 0) {
      const proceed = confirm(`${invalid.length} items appear to have invalid format. Continue anyway?`);
      if (!proceed) return null;
    }

    return lines;
  }

  // ==========================================================================
  // Clear Buttons
  // ==========================================================================
  function initClearButtons() {
    elements.amazonClearBtn?.addEventListener('click', () => clearInput('amazon'));
    elements.flipkartClearBtn?.addEventListener('click', () => clearInput('flipkart'));
  }

  function clearInput(tabName) {
    const textarea = tabName === 'amazon' ? elements.amazonTextarea : elements.flipkartTextarea;
    const fileInput = tabName === 'amazon' ? elements.amazonFileInput : elements.flipkartFileInput;
    const fileName = tabName === 'amazon' ? elements.amazonFileName : elements.flipkartFileName;

    textarea.value = '';
    fileInput.value = '';
    fileName.textContent = '';
    fileName.style.display = 'none';
    textarea.focus();
    log(`Cleared ${tabName} input`, 'info');
  }

  // ==========================================================================
  // Run / Scrape Logic
  // ==========================================================================
  const KINDS = { amazon: 'amazon', flipkart: 'flipkart_pid' };

  function initRunButtons() {
    elements.amazonRunBtn?.addEventListener('click', () => startScrape('amazon'));
    elements.flipkartRunBtn?.addEventListener('click', () => startScrape('flipkart'));
    elements.cancelBtn?.addEventListener('click', cancelRun);
  }

  async function apiJson(response) {
    let data;
    try { data = await response.json(); }
    catch { throw new Error(`The server returned HTTP ${response.status}.`); }
    if (!response.ok) throw new Error(data.error || data.detail || `HTTP ${response.status}`);
    return data;
  }

  async function startScrape(tabName) {
    const items = validateInput(tabName);
    if (!items) return;

    const kind = KINDS[tabName];
    state.kind = kind;
    state.cancelled = false;

    setRunningState(true);
    hideResults();
    resetProgress();
    showProgress();
    clearLogs();
    showLogs();
    log(`Starting scrape for ${items.length} ${tabName === 'amazon' ? 'ASINs' : 'PIDs'}`, 'info');

    let values;
    try {
      const body = new FormData();
      body.set('kind', kind);
      body.set(kind === 'amazon' ? 'asins' : 'pids', items.join('\n'));
      values = (await apiJson(await fetch('/api/cloud/prepare', { method: 'POST', body }))).values;
    } catch (err) {
      log(`Failed to start scrape: ${err.message}`, 'error');
      showToast(`Failed to start: ${err.message}`, 'error');
      setRunningState(false);
      hideProgress();
      return;
    }

    updateProgress(0, values.length);
    showResults();

    const startedAt = Date.now();
    let preferBrowser = false;

    for (const [index, value] of values.entries()) {
      if (state.cancelled) break;
      log(`[${index + 1}/${values.length}] ${value}`, 'info');

      let data;
      try {
        data = await requestProduct(kind, value, preferBrowser);
      } catch (err) {
        log(`Could not fetch ${value}: ${err.message}`, 'error');
        data = { rows: [{ [kind === 'amazon' ? 'ASIN' : 'PID']: value,
                          Status: 'Error: request failed; retry this product.' }], logs: [] };
      }

      (data.logs || []).forEach(message => log(message, 'info'));
      // One Amazon page answering only to the browser means the rest will too.
      if (kind === 'amazon' && data.method === 'browser') {
        preferBrowser = data.rows.some(row => row.Status === 'Success');
      }

      data.rows.forEach(row => {
        state.results.push(row);
        renderResultRow(row);
      });
      updateProgress(index + 1, values.length, startedAt);
      setExportsEnabled(true);
    }

    const ok = state.results.filter(row => row.Status === 'Success').length;
    const verb = state.cancelled ? 'Cancelled' : 'Completed';
    log(`${verb}: ${ok}/${state.results.length} successful`, ok ? 'success' : 'warning');
    showToast(`${verb}: ${ok}/${state.results.length} successful`, ok ? 'success' : 'warning');
    setRunningState(false);
  }

  async function requestProduct(kind, value, preferBrowser) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch('/api/cloud/scrape', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind, value, prefer_browser: preferBrowser })
        });
        if (attempt === 0 && [429, 502, 503, 504].includes(response.status)) {
          log(`Temporary server error for ${value}; retrying.`, 'warning');
        } else {
          return await apiJson(response);
        }
      } catch (err) {
        if (attempt || !(err instanceof TypeError)) throw err;
        log(`Connection interrupted for ${value}; retrying.`, 'warning');
      }
      await new Promise(resolve => setTimeout(resolve, 2500));
    }
  }

  // ==========================================================================
  // Progress UI
  // ==========================================================================
  function showProgress() {
    elements.progressSection.hidden = false;
    elements.progressSection.style.display = 'block';
  }

  function hideProgress() {
    elements.progressSection.hidden = true;
    elements.progressSection.style.display = 'none';
  }

  function updateProgress(done, total, startedAt) {
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    elements.progressBar.style.width = `${percent}%`;
    elements.progressCount.textContent = `${formatNumber(done)} / ${formatNumber(total)}`;

    if (startedAt && done > 0) {
      const perItem = (Date.now() - startedAt) / done;
      elements.progressRate.textContent = `${(60000 / perItem).toFixed(1)}/min`;
      elements.progressETA.textContent = done < total ? formatDuration(perItem * (total - done)) : '—';
    }
  }

  function resetProgress() {
    elements.progressBar.style.width = '0%';
    elements.progressCount.textContent = '0 / 0';
    elements.progressRate.textContent = '—';
    elements.progressETA.textContent = '—';
  }

  // ==========================================================================
  // Results Rendering
  // ==========================================================================
  function money(value) {
    const amount = Number(String(value ?? '').replace(/[^0-9.]/g, ''));
    return Number.isFinite(amount) && amount > 0 ? amount : null;
  }

  function discountOf(row) {
    const price = money(row.Price);
    const mrp = money(row.MRP);
    return price && mrp && mrp > price ? `${Math.round((1 - price / mrp) * 100)}%` : null;
  }

  function renderResultRow(result) {
    const ok = result.Status === 'Success';
    const cells = [result.ASIN || result.PID, result.Title || result.Name, result.Price, result.MRP,
                   discountOf(result), result.Rating, result.ReviewCount || result.RatingCount,
                   result.Stock || (ok ? 'In Stock' : null)]
      .map(value => createElement('td', {}, [value == null || value === '' ? '—' : String(value)]));

    const row = createElement('tr', {}, [
      createElement('td', { class: 'cell-status' }, [
        createElement('span', { class: `status-badge ${ok ? 'status-success' : 'status-error'}` },
                      [result.Status || '—'])
      ]),
      ...cells
    ]);

    elements.resultsTableBody.appendChild(row);
  }

  function showResults() {
    elements.resultsSection.hidden = false;
    elements.resultsSection.style.display = 'block';
  }

  function hideResults() {
    elements.resultsSection.hidden = true;
    elements.resultsSection.style.display = 'none';
    elements.resultsTableBody.innerHTML = '';
    state.results = [];
    setExportsEnabled(false);
  }

  // ==========================================================================
  // Export Functionality
  // ==========================================================================
  function initExportButtons() {
    elements.exportCsvBtn?.addEventListener('click', () => exportData('csv'));
    elements.exportExcelBtn?.addEventListener('click', () => exportData('xlsx'));
    elements.clearResultsBtn?.addEventListener('click', () => {
      hideResults();
      resetProgress();
      hideProgress();
    });
  }

  function setExportsEnabled(enabled) {
    if (elements.exportCsvBtn) elements.exportCsvBtn.disabled = !enabled;
    if (elements.exportExcelBtn) elements.exportExcelBtn.disabled = !enabled;
  }

  async function exportData(format) {
    if (state.results.length === 0) {
      showToast('No data to export', 'warning');
      return;
    }

    try {
      const response = await fetch(`/api/cloud/export/${format}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: state.kind, rows: state.results })
      });
      if (!response.ok) {
        await apiJson(response);
        return;
      }

      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = `${state.kind}_results.${format}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      log(`Exported ${state.results.length} results as ${format.toUpperCase()}`, 'success');
      showToast(`Exported as ${format.toUpperCase()}`, 'success');
    } catch (err) {
      log(`Export failed: ${err.message}`, 'error');
      showToast('Export failed', 'error');
    }
  }

  // ==========================================================================
  // Logs
  // ==========================================================================
  function initLogControls() {
    elements.clearLogsBtn?.addEventListener('click', clearLogs);
  }

  function log(message, level = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const prefix = level === 'error' ? '✗' : level === 'success' ? '✓' : level === 'warning' ? '⚠' : '→';
    const colorClass = level === 'error' ? 'log-error' : level === 'success' ? 'log-success' : level === 'warning' ? 'log-warning' : 'log-info';

    const line = createElement('div', { class: `log-line ${colorClass}` }, [
      createElement('span', { class: 'log-time' }, `[${timestamp}]`),
      createElement('span', { class: 'log-prefix' }, prefix),
      createElement('span', { class: 'log-message' }, message)
    ]);

    elements.logOutput.appendChild(line);
    elements.logOutput.scrollTop = elements.logOutput.scrollHeight;

    state.logs.push({ timestamp, level, message });
  }

  function clearLogs() {
    elements.logOutput.innerHTML = '';
    state.logs = [];
    log('Logs cleared', 'info');
  }

  function showLogs() {
    elements.logsSection.hidden = false;
    elements.logsSection.style.display = 'block';
  }

  function hideLogs() {
    elements.logsSection.hidden = true;
    elements.logsSection.style.display = 'none';
  }

  // ==========================================================================
  // Running State
  // ==========================================================================
  function setRunningState(running) {
    state.isRunning = running;

    const runBtn = state.activeTab === 'amazon' ? elements.amazonRunBtn : elements.flipkartRunBtn;
    const clearBtn = state.activeTab === 'amazon' ? elements.amazonClearBtn : elements.flipkartClearBtn;

    if (runBtn) {
      runBtn.disabled = running;
      runBtn.setAttribute('aria-busy', running);
      runBtn.innerHTML = running
        ? `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/></path></svg> Running...`
        : `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 3l9 9-9 9"/></svg> Start Scrape`;
    }

    if (clearBtn) clearBtn.disabled = running;

    if (elements.cancelBtn) elements.cancelBtn.hidden = !running;
    if (elements.progressTitle) {
      elements.progressTitle.textContent = running ? 'Scraping in progress…'
        : state.cancelled ? 'Scrape cancelled' : 'Scrape finished';
    }

    // Disable other tab's run button too
    const otherRunBtn = state.activeTab === 'amazon' ? elements.flipkartRunBtn : elements.amazonRunBtn;
    if (otherRunBtn) otherRunBtn.disabled = running;
  }

  // ==========================================================================
  // Toast Notifications
  // ==========================================================================
  let toastContainer = null;

  function ensureToastContainer() {
    if (!toastContainer) {
      toastContainer = createElement('div', { id: 'toast-container', class: 'toast-container' });
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  }

  function showToast(message, type = 'info') {
    const container = ensureToastContainer();

    const toast = createElement('div', { class: `toast toast-${type}` }, [
      createElement('span', { class: 'toast-icon' }, getToastIcon(type)),
      createElement('span', { class: 'toast-message' }, message),
      createElement('button', { class: 'toast-close', 'aria-label': 'Dismiss' }, [
        createElement('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', width: '16', height: '16' }, [
          createElement('path', { d: 'M18 6L6 18M6 6l12 12' })
        ])
      ])
    ]);

    toast.querySelector('.toast-close').addEventListener('click', () => dismissToast(toast));
    container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => toast.classList.add('toast-visible'));

    // Auto dismiss
    setTimeout(() => dismissToast(toast), type === 'error' ? 8000 : 5000);
  }

  function getToastIcon(type) {
    const icons = {
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };
    return icons[type] || icons.info;
  }

  function dismissToast(toast) {
    toast.classList.remove('toast-visible');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  }

  // ==========================================================================
  // Keyboard Shortcuts
  // ==========================================================================
  function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + Enter to run
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (!state.isRunning) {
          const runBtn = state.activeTab === 'amazon' ? elements.amazonRunBtn : elements.flipkartRunBtn;
          if (runBtn && !runBtn.disabled) runBtn.click();
        }
        e.preventDefault();
      }

      // Escape to cancel
      if (e.key === 'Escape' && state.isRunning) {
        cancelRun();
      }

      // Tab switching with numbers
      if (e.altKey && (e.key === '1' || e.key === '2')) {
        e.preventDefault();
        switchTab(e.key === '1' ? 'amazon' : 'flipkart');
      }
    });
  }

  function cancelRun() {
    if (!state.isRunning) return;
    state.cancelled = true;
    log('Stop requested — finishing the current product.', 'warning');
  }

  // ==========================================================================
  // Service Worker Registration (for offline support)
  // ==========================================================================
  async function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('SW registered:', registration.scope);
      } catch (err) {
        console.log('SW registration failed:', err);
      }
    }
  }

  // ==========================================================================
  // Initialization
  // ==========================================================================
  function init() {
    cacheElements();
    initTabs();
    initFileInputs();
    initPreviewButtons();
    initClearButtons();
    initRunButtons();
    initExportButtons();
    initLogControls();
    initKeyboardShortcuts();

    // Load initial state
    switchTab('amazon');
    log('Web Scraper Pro initialized', 'info');


    // Register SW for offline support
    // registerServiceWorker(); // Uncomment when sw.js exists
  }

  // ==========================================================================
  // Public API (for debugging)
  // ==========================================================================
  window.ScraperApp = {
    state: () => state,
    log,
    showToast,
    switchTab,
    exportData,
    cancelRun
  };

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();