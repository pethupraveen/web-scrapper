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
    jobId: null,
    eventSource: null,
    isRunning: false,
    results: [],
    logs: [],
    history: []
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
    elements.progressText = document.getElementById('progress-text');
    elements.progressCompleted = document.getElementById('progress-completed');
    elements.progressTotal = document.getElementById('progress-total');
    elements.progressSpeed = document.getElementById('progress-speed');
    elements.progressETA = document.getElementById('progress-eta');

    // Results
    elements.resultsSection = document.getElementById('demo-results');
    elements.resultsTableBody = document.getElementById('results-tbody');
    elements.resultsCount = document.getElementById('results-count');
    elements.exportCsvBtn = document.getElementById('export-csv');
    elements.exportExcelBtn = document.getElementById('export-excel');
    elements.exportJsonBtn = document.getElementById('export-json');

    // Logs
    elements.logsSection = document.getElementById('demo-logs');
    elements.logOutput = document.getElementById('log-output');
    elements.clearLogsBtn = document.getElementById('clear-logs');
    elements.downloadLogsBtn = document.getElementById('download-logs');

    // History
    elements.historyList = document.getElementById('history-list');
    elements.clearHistoryBtn = document.getElementById('clear-history');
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
    children.forEach(child => {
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
      { input: elements.amazonFileInput, nameEl: elements.amazonFileName, textarea: elements.amazonTextarea },
      { input: elements.flipkartFileInput, nameEl: elements.flipkartFileName, textarea: elements.flipkartTextarea }
    ];

    fileInputs.forEach(({ input, nameEl, textarea }) => {
      if (!input || !nameEl) return;

      input.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        nameEl.textContent = file.name;
        nameEl.style.display = 'inline-flex';

        try {
          const text = await readFileAsText(file);
          const lines = parseInputText(text);
          textarea.value = lines.join('\n');
          log(`Loaded ${lines.length} items from ${file.name}`, 'info');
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

  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = () => reject(new Error(reader.error));
      reader.readAsText(file);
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
  function initRunButtons() {
    elements.amazonRunBtn?.addEventListener('click', () => startScrape('amazon'));
    elements.flipkartRunBtn?.addEventListener('click', () => startScrape('flipkart'));
  }

  async function startScrape(tabName) {
    const items = validateInput(tabName);
    if (!items) return;

    // Save to history before starting
    addToHistory(tabName, items.length);

    // Reset UI
    setRunningState(true);
    resetProgress();
    showProgress();
    hideResults();
    clearLogs();
    showLogs();

    log(`Starting scrape for ${items.length} ${tabName === 'amazon' ? 'ASINs' : 'PIDs'}`, 'info');
    log(`Mode: ${tabName}`, 'info');

    try {
      const endpoint = tabName === 'amazon' ? '/api/jobs/amazon' : '/api/jobs/flipkart-pids';
      const fieldName = tabName === 'amazon' ? 'asins' : 'pids';

      // Send as form-encoded data — FastAPI Form() parser cannot parse JSON bodies
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `${fieldName}=${encodeURIComponent(items.join('\n'))}`
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || `HTTP ${response.status}`);
      }

      const data = await response.json();
      state.jobId = data.id;

      // Connect to SSE stream
      connectSSE(state.jobId);

    } catch (err) {
      log(`Failed to start scrape: ${err.message}`, 'error');
      showToast(`Failed to start: ${err.message}`, 'error');
      setRunningState(false);
      hideProgress();
    }
  }

  // ==========================================================================
  // SSE Connection
  // ==========================================================================
  function connectSSE(jobId) {
    if (state.eventSource) {
      state.eventSource.close();
    }

    state.eventSource = new EventSource(`/api/jobs/${jobId}/events`);

    state.eventSource.onopen = () => {
      log('Connected to progress stream', 'info');
    };

    state.eventSource.addEventListener('log', (event) => {
      try {
        const data = JSON.parse(event.data);
        log(data.message, 'info');
      } catch (err) {
        console.error('Failed to parse log event:', err);
      }
    });

    state.eventSource.addEventListener('row', (event) => {
      try {
        const data = JSON.parse(event.data);
        // Backend sends: {"row": row, "done": len(job.rows), "total": job.total}
        // frontend uses data.row for result rendering, data.done/data.total for progress
        handleResultEvent(data.row);
        updateProgressFromRow(data);
      } catch (err) {
        console.error('Failed to parse row event:', err);
      }
    });

    state.eventSource.addEventListener('status', (event) => {
      try {
        const data = JSON.parse(event.data);
        // Backend sends: job.summary() = {id, kind, label, status, total, done, succeeded, error, ...}
        // frontend: update total/done from summary, show progress
        if (data.total > 0) {
          elements.progressTotal.textContent = formatNumber(data.total);
        }
        if (data.done >= 0) {
          elements.progressCompleted.textContent = formatNumber(data.done);
          const percent = Math.round((data.done / data.total) * 100);
          elements.progressBar.style.width = `${percent}%`;
          elements.progressText.textContent = `${percent}%`;
        }
        log(`Status: ${data.status}`, 'info');
      } catch (err) {
        console.error('Failed to parse status event:', err);
      }
    });

    state.eventSource.addEventListener('end', (event) => {
      try {
        const data = JSON.parse(event.data);
        handleCompleteEvent(data);
      } catch (err) {
        console.error('Failed to parse end event:', err);
      }
    });

    state.eventSource.onerror = (err) => {
      if (state.eventSource.readyState === EventSource.CLOSED) {
        log('Progress stream closed', 'info');
      } else {
        log('Progress stream error', 'error');
      }
    };
  }

  function handleProgressEvent(data) {
    const { completed, total, current_item, speed, eta } = data;

    // Update progress bar
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    elements.progressBar.style.width = `${percent}%`;
    elements.progressText.textContent = `${percent}%`;

    // Update meta
    elements.progressCompleted.textContent = formatNumber(completed);
    elements.progressTotal.textContent = formatNumber(total);

    if (speed) elements.progressSpeed.textContent = `${speed.toFixed(1)}/sec`;
    if (eta) elements.progressETA.textContent = formatDuration(eta * 1000);

    if (current_item) {
      log(`Processing: ${current_item}`, 'info');
    }
  }

  function handleResultEvent(data) {
    const result = data.result;
    state.results.push(result);
    renderResultRow(result);
    updateResultsCount();
    log(`Completed: ${result.id || result.asin || result.pid} - ${result.title ? 'Success' : 'Failed'}`, result.title ? 'success' : 'error');
  }

  function handleCompleteEvent(data) {
    log(`Scrape completed: ${data.successful}/${data.total} successful`, 'success');
    showToast(`Completed: ${data.successful}/${data.total} successful`, 'success');
    finalizeRun();
  }

  function handleErrorEvent(data) {
    log(`Error: ${data.message}`, 'error');
    showToast(`Error: ${data.message}`, 'error');
  }

  function finalizeRun() {
    setRunningState(false);
    state.jobId = null;

    if (state.eventSource) {
      state.eventSource.close();
      state.eventSource = null;
    }

    if (state.results.length > 0) {
      showResults();
      showExports();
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

  function resetProgress() {
    elements.progressBar.style.width = '0%';
    elements.progressText.textContent = '0%';
    elements.progressCompleted.textContent = '0';
    elements.progressTotal.textContent = '0';
    elements.progressSpeed.textContent = '—';
    elements.progressETA.textContent = '—';
  }

  // ==========================================================================
  // Results Rendering
  // ==========================================================================
  function renderResultRow(result) {
    const row = createElement('tr', {}, [
      createElement('td', { class: 'cell-id' }, [escapeHtml(result.id || result.asin || result.pid || '—')]),
      createElement('td', { class: 'cell-title' }, [escapeHtml(result.title || '—')]),
      createElement('td', { class: 'cell-price' }, [escapeHtml(result.price || '—')]),
      createElement('td', { class: 'cell-rating' }, [escapeHtml(result.rating || '—')]),
      createElement('td', { class: 'cell-reviews' }, [escapeHtml(result.reviews || '—')]),
      createElement('td', { class: 'cell-availability' }, [
        createElement('span', {
          class: `status-badge ${result.available ? 'status-success' : 'status-error'}`
        }, [result.available ? 'In Stock' : 'Out of Stock'])
      ]),
      createElement('td', { class: 'cell-url' }, [
        result.url ? createElement('a', {
          href: result.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          class: 'btn btn-ghost btn-sm'
        }, ['View']) : '—'
      ])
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
    updateResultsCount();
  }

  function updateResultsCount() {
    elements.resultsCount.textContent = `${state.results.length} result${state.results.length !== 1 ? 's' : ''}`;
  }

  // ==========================================================================
  // Export Functionality
  // ==========================================================================
  function initExportButtons() {
    elements.exportCsvBtn?.addEventListener('click', () => exportData('csv'));
    elements.exportExcelBtn?.addEventListener('click', () => exportData('excel'));
    elements.exportJsonBtn?.addEventListener('click', () => exportData('json'));
  }

  function showExports() {
    // Export buttons are always visible in the results section
  }

  async function exportData(format) {
    if (state.results.length === 0) {
      showToast('No data to export', 'warning');
      return;
    }

    try {
      let content, mimeType, filename;

      switch (format) {
        case 'csv':
          content = resultsToCSV(state.results);
          mimeType = 'text/csv';
          filename = `scraper-results-${Date.now()}.csv`;
          break;
        case 'excel':
          // For Excel, we'll generate CSV with .xlsx extension
          // In a real app, you'd use SheetJS or similar
          content = resultsToCSV(state.results);
          mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
          filename = `scraper-results-${Date.now()}.xlsx`;
          break;
        case 'json':
          content = JSON.stringify(state.results, null, 2);
          mimeType = 'application/json';
          filename = `scraper-results-${Date.now()}.json`;
          break;
      }

      downloadBlob(content, mimeType, filename);
      log(`Exported ${state.results.length} results as ${format.toUpperCase()}`, 'success');
      showToast(`Exported as ${format.toUpperCase()}`, 'success');

    } catch (err) {
      log(`Export failed: ${err.message}`, 'error');
      showToast('Export failed', 'error');
    }
  }

  function resultsToCSV(results) {
    if (results.length === 0) return '';

    const headers = ['ID', 'Title', 'Price', 'Rating', 'Reviews', 'Availability', 'URL'];
    const rows = results.map(r => [
      r.id || r.asin || r.pid || '',
      r.title || '',
      r.price || '',
      r.rating || '',
      r.reviews || '',
      r.available ? 'In Stock' : 'Out of Stock',
      r.url || ''
    ]);

    const csvRows = [headers, ...rows].map(row =>
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    );

    return csvRows.join('\n');
  }

  function downloadBlob(content, mimeType, filename) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ==========================================================================
  // Logs
  // ==========================================================================
  function initLogControls() {
    elements.clearLogsBtn?.addEventListener('click', clearLogs);
    elements.downloadLogsBtn?.addEventListener('click', downloadLogs);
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

  function downloadLogs() {
    if (state.logs.length === 0) {
      showToast('No logs to download', 'warning');
      return;
    }

    const content = state.logs.map(l => `[${l.timestamp}] ${l.level.toUpperCase()}: ${l.message}`).join('\n');
    downloadBlob(content, 'text/plain', `scraper-logs-${Date.now()}.txt`);
    showToast('Logs downloaded', 'success');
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
  // History
  // ==========================================================================
  function initHistory() {
    loadHistory();
    renderHistory();
    elements.clearHistoryBtn?.addEventListener('click', clearHistory);
  }

  function loadHistory() {
    try {
      const stored = localStorage.getItem('scraper-history');
      state.history = stored ? JSON.parse(stored) : [];
    } catch (e) {
      state.history = [];
    }
  }

  function saveHistory() {
    localStorage.setItem('scraper-history', JSON.stringify(state.history.slice(0, 50)));
  }

  function addToHistory(platform, itemCount) {
    const entry = {
      id: Date.now(),
      platform,
      itemCount,
      timestamp: new Date().toISOString()
    };
    state.history.unshift(entry);
    saveHistory();
    renderHistory();
  }

  function renderHistory() {
    elements.historyList.innerHTML = '';

    if (state.history.length === 0) {
      elements.historyList.innerHTML = `
        <div class="history-empty">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 8px; opacity: 0.5;">
            <path d="M3 3h18v18H3z"/>
            <path d="M9 9l6 6M15 9l-6 6"/>
          </svg>
          <p>No recent runs</p>
          <span>Your scrape history will appear here</span>
        </div>
      `;
      return;
    }

    state.history.slice(0, 10).forEach(entry => {
      const item = createElement('div', { class: 'history-item' }, [
        createElement('div', { class: 'history-main' }, [
          createElement('span', {
            class: `history-platform ${entry.platform}`
          }, entry.platform === 'amazon' ? 'Amazon' : 'Flipkart'),
          createElement('span', { class: 'history-count' }, `${entry.itemCount} items`)
        ]),
        createElement('span', { class: 'history-time' }, formatRelativeTime(new Date(entry.timestamp)))
      ]);

      item.addEventListener('click', () => {
        switchTab(entry.platform);
        showToast(`Loaded ${entry.platform} run from ${formatRelativeTime(new Date(entry.timestamp))}`, 'info');
      });

      elements.historyList.appendChild(item);
    });
  }

  function clearHistory() {
    if (confirm('Clear all history?')) {
      state.history = [];
      saveHistory();
      renderHistory();
      showToast('History cleared', 'info');
    }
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
    if (state.eventSource) {
      state.eventSource.close();
      state.eventSource = null;
    }

    if (state.jobId) {
      fetch(`/api/jobs/${state.jobId}/stop`, { method: 'POST' })
        .catch(() => {});
    }

    log('Run cancelled by user', 'warning');
    showToast('Run cancelled', 'warning');
    finalizeRun();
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
    initHistory();
    initKeyboardShortcuts();

    // Load initial state
    switchTab('amazon');
    log('Web Scraper Pro initialized', 'info');

    // Check for saved job in localStorage (for cloud mode persistence)
    const savedJob = localStorage.getItem('scraper-active-job');
    if (savedJob) {
      try {
        const { jobId, tab } = JSON.parse(savedJob);
        state.jobId = jobId;
        switchTab(tab);
        connectSSE(jobId);
        setRunningState(true);
        showProgress();
        showLogs();
        log('Resumed previous job', 'info');
      } catch (e) {
        localStorage.removeItem('scraper-active-job');
      }
    }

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