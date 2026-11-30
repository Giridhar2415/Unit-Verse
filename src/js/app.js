/**
 * UnitVerse UI Controller & DOM Orchestration (src/js/app.js)
 * Clean Presentation Layer:
 * - Decoupled business logic (delegated to UnitVerseEngine.engine)
 * - Decoupled data persistence (delegated to UnitVerseStorage.storage)
 * - Global exception management and defensive error handling
 */

(function () {
  'use strict';

  // Obtain engine and storage singletons
  const engine = window.UnitVerseEngine ? window.UnitVerseEngine.engine : null;
  const DOMAINS = window.UnitVerseEngine ? window.UnitVerseEngine.DOMAINS : {};
  const storage = window.UnitVerseStorage ? window.UnitVerseStorage.storage : null;

  /* =========================================================================
     Global Exception Management
     ========================================================================= */
  window.addEventListener('error', function (event) {
    console.error('[UnitVerse Global Error]', event.error || event.message);
    showToast('Notice: ' + (event.message || 'System calculation warning'), 'alert-triangle');
  });

  window.addEventListener('unhandledrejection', function (event) {
    console.warn('[UnitVerse Unhandled Promise]', event.reason);
  });

  /* =========================================================================
     Reference Data & Benchmarks
     ========================================================================= */
  const CONSTANTS_DATA = [
    {
      title: 'Standard Atmospheric Pressure',
      domain: 'Pressure',
      value: '101,325 Pa',
      detail: '1 atm = 1.01325 bar = 14.6959 psi = 760 mmHg',
      highlight: true
    },
    {
      title: 'International Inch',
      domain: 'Length',
      value: '25.4 mm',
      detail: 'Exact definition since 1959; 1 ft = 0.3048 m, 1 mi = 1,609.344 m',
      highlight: false
    },
    {
      title: 'Avoirdupois Pound',
      domain: 'Weight / Mass',
      value: '0.45359237 kg',
      detail: 'Exact mass standard; 1 lb = 16 oz = 453.59237 g',
      highlight: false
    },
    {
      title: 'Absolute Zero Offset',
      domain: 'Temperature',
      value: '273.15 K',
      detail: '0 °C = 273.15 K = 32 °F; Δ1 °C = Δ1 K = Δ1.8 °F',
      highlight: false
    },
    {
      title: 'Electrical Energy Unit',
      domain: 'Energy',
      value: '3.6 MJ / kWh',
      detail: '1 kWh = 3,600,000 J; 1 cal(th) = 4.184 J; 1 BTU = 1,055.06 J',
      highlight: false
    },
    {
      title: 'Offline FX Baseline',
      domain: 'Currency',
      value: '1 USD Base',
      detail: 'Deterministic cross-rates for BOM & project cost estimates',
      highlight: false
    }
  ];

  const SAMPLE_LEDGER_LOGS = [
    { id: 'smp-1', ts: '2026-11-19 09:04', domain: 'pressure', valA: 14.7, unitA: 'psi', unitB: 'bar', snippet: '14.7 psi = 1.0135 bar = 101,352.93 Pa' },
    { id: 'smp-2', ts: '2026-11-19 09:07', domain: 'temperature', valA: 98.6, unitA: 'F', unitB: 'C', snippet: '98.6 °F = 37 °C = 310.15 K' },
    { id: 'smp-3', ts: '2026-11-19 09:11', domain: 'pressure', valA: 14.5, unitA: 'psi', unitB: 'bar', snippet: '14.5 psi = 0.9997 bar = 99,973.98 Pa' },
    { id: 'smp-4', ts: '2026-11-19 09:15', domain: 'energy', valA: 1, unitA: 'kWh', unitB: 'MJ', snippet: '1 kWh = 3.6 MJ = 3,600,000 J' },
    { id: 'smp-5', ts: '2026-11-19 09:20', domain: 'length', valA: 1, unitA: 'mi', unitB: 'km', snippet: '1 mi = 1.6093 km = 1,609.344 m' },
    { id: 'smp-6', ts: '2026-11-19 09:24', domain: 'mass', valA: 50, unitA: 'kg', unitB: 'lb', snippet: '50 kg = 110.2311 lb = 1,763.6981 oz' }
  ];

  const DEFAULT_CUSTOM_FORMULAS = [
    { id: 'cf-flow', name: 'Volumetric Flow Rate', fromUnit: 'L/min', toUnit: 'm³/h', slope: 0.06, offset: 0, sampleVal: 25 },
    { id: 'cf-gauge', name: 'Gauge to Absolute Pressure', fromUnit: 'bar(g)', toUnit: 'bar(a)', slope: 1, offset: 1.01325, sampleVal: 2.5 }
  ];

  /* =========================================================================
     Application State
     ========================================================================= */
  const appState = {
    activeDomain: 'pressure',
    unitA: 'psi',
    unitB: 'bar',
    valA: 14.7,
    precision: '4',
    sciNotation: false,
    refFilterDomain: 'all',
    history: [],
    customFormulas: DEFAULT_CUSTOM_FORMULAS.slice()
  };

  let autoLogTimer = null;
  let toastTimer = null;
  let lastLoggedSignature = '';

  /* =========================================================================
     Toast Notification Helper
     ========================================================================= */
  function showToast(message, iconName = 'check-circle-2') {
    const banner = document.getElementById('toast-banner');
    const msgEl = document.getElementById('toast-message');
    const iconEl = document.getElementById('toast-icon');
    if (!banner || !msgEl) return;

    msgEl.textContent = message;
    if (iconEl && iconName) {
      iconEl.setAttribute('data-lucide', iconName);
      refreshIcons();
    }
    banner.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      banner.classList.remove('visible');
    }, 2800);
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /* =========================================================================
     UI Rendering: Domains, Controls & Presets
     ========================================================================= */
  function renderDomainTabs() {
    const container = document.getElementById('domain-tablist');
    if (!container) return;

    container.innerHTML = Object.keys(DOMAINS).map(key => {
      const dom = DOMAINS[key];
      const isActive = appState.activeDomain === key;
      return `<button type="button" role="tab" class="domain-tab ${isActive ? 'active' : ''}" aria-selected="${isActive}" onclick="selectDomain('${dom.id}')">
        <span>${dom.name}</span>
        <span class="mono-label" style="font-size:0.6875rem; opacity:0.8;">[${dom.siBase}]</span>
      </button>`;
    }).join('');
  }

  function populateUnitSelects() {
    const selA = document.getElementById('unit-select-a');
    const selB = document.getElementById('unit-select-b');
    const dom = DOMAINS[appState.activeDomain];
    if (!selA || !selB || !dom) return;

    const optionsHtml = dom.units.map(u => {
      return `<option value="${u.id}">${u.name} (${u.symbol})</option>`;
    }).join('');

    selA.innerHTML = optionsHtml;
    selB.innerHTML = optionsHtml;

    selA.value = appState.unitA;
    selB.value = appState.unitB;
  }

  function renderPresets() {
    const container = document.getElementById('presets-list');
    const dom = DOMAINS[appState.activeDomain];
    if (!container || !dom || !dom.presets) return;

    container.innerHTML = dom.presets.map(p => {
      return `<button type="button" class="preset-pill" onclick="applyPreset(${p.val}, '${p.a}', '${p.b}')">
        <span>${p.label}</span>
      </button>`;
    }).join('');
  }

  function updateBackendStatusIndicator(isOnline) {
    const badge = document.getElementById('backend-status-badge');
    if (!badge) return;
    if (isOnline) {
      badge.textContent = 'REST Backend: Connected (Port 3000)';
      badge.style.borderColor = 'var(--tertiary)';
      badge.style.color = 'var(--tertiary)';
    } else {
      badge.textContent = 'Offline Engine (LocalStorage)';
      badge.style.borderColor = 'var(--outline)';
      badge.style.color = 'var(--on-surface-variant)';
    }
  }

  /* =========================================================================
     Calculation Engine Execution & DOM Synchronization
     ========================================================================= */
  function updateReadoutsAndMatrix(skipInputBUpdate = false, isTypingInB = false) {
    const dom = DOMAINS[appState.activeDomain];
    if (!dom || !engine) return;

    const valA = appState.valA;
    const formatOpts = { sciNotation: appState.sciNotation, precision: appState.precision };

    // Physical boundary validation
    const boundaryCheck = engine.validatePhysicalBoundaries(dom.id, appState.unitA, valA);
    const heroEquation = document.getElementById('hero-equation');
    if (!boundaryCheck.valid && boundaryCheck.warning) {
      if (heroEquation) {
        heroEquation.innerHTML = `<span style="color:var(--error); font-weight:600;">⚠ ${boundaryCheck.error}</span>`;
      }
    }

    const valB = engine.convert(dom.id, valA, appState.unitA, appState.unitB);

    // Hero readouts
    const heroOutput = document.getElementById('hero-output');
    const heroLabel = document.getElementById('active-domain-label');
    const uA = engine.getUnit(dom.id, appState.unitA);
    const uB = engine.getUnit(dom.id, appState.unitB);

    if (heroLabel) heroLabel.textContent = dom.name;
    if (heroOutput && uB) {
      heroOutput.innerHTML = `${engine.formatDisplay(valB, formatOpts)} <span class="hero-unit">${uB.symbol}</span>`;
    }

    if (boundaryCheck.valid && heroEquation && uA && uB) {
      const snippet = engine.buildShareSnippet(dom.id, valA, uA.id, uB.id, formatOpts);
      heroEquation.textContent = snippet;
    }

    // Input B synchronizer
    const inputB = document.getElementById('input-val-b');
    if (!skipInputBUpdate && inputB && !isTypingInB) {
      inputB.value = engine.formatDisplay(valB, { ...formatOpts, forceRawString: true });
    }

    // Transfer rule footnote
    const ruleFootnote = document.getElementById('transfer-rule-footnote');
    if (ruleFootnote) {
      ruleFootnote.textContent = engine.buildTransferExpression(dom.id, appState.unitA, appState.unitB);
    }

    // Multi-unit dimensional matrix cards
    renderMultiUnitMatrix(valA);

    // Auto-log to history ledger
    scheduleAutoLog();
  }

  function renderMultiUnitMatrix(valA) {
    const matrixGrid = document.getElementById('multi-unit-matrix');
    const dom = DOMAINS[appState.activeDomain];
    if (!matrixGrid || !dom || !engine) return;

    const formatOpts = { sciNotation: appState.sciNotation, precision: appState.precision };

    matrixGrid.innerHTML = dom.units.map(u => {
      const isSelected = u.id === appState.unitA || u.id === appState.unitB;
      const converted = engine.convert(dom.id, valA, appState.unitA, u.id);
      return `<article class="matrix-card ${isSelected ? 'selected' : ''}" onclick="selectMatrixUnit('${u.id}')" title="Click to set as target unit">
        <div class="matrix-card-header">
          <span class="matrix-unit-name">${u.name}</span>
          <span class="matrix-unit-symbol">${u.symbol}</span>
        </div>
        <div class="matrix-val">${engine.formatDisplay(converted, formatOpts)}</div>
        <div class="matrix-note">${u.note}</div>
      </article>`;
    }).join('');
  }

  /* =========================================================================
     Event Handlers (Console, Controls, Swap, Copy)
     ========================================================================= */
  window.selectDomain = function (domainId) {
    if (!DOMAINS[domainId]) return;
    appState.activeDomain = domainId;
    const dom = DOMAINS[domainId];
    appState.unitA = dom.defaultA;
    appState.unitB = dom.defaultB;
    appState.valA = dom.defaultVal;

    const inputA = document.getElementById('input-val-a');
    if (inputA) inputA.value = String(appState.valA);

    renderDomainTabs();
    populateUnitSelects();
    renderPresets();
    updateReadoutsAndMatrix(false, false);
    if (storage) storage.saveAppState(appState);
  };

  window.handleInputA = function (value) {
    const parsed = parseFloat(value);
    appState.valA = Number.isFinite(parsed) ? parsed : 0;
    updateReadoutsAndMatrix(false, false);
    if (storage) storage.saveAppState(appState);
  };

  window.handleInputB = function (value) {
    const parsed = parseFloat(value);
    if (!Number.isFinite(parsed)) return;
    const dom = DOMAINS[appState.activeDomain];
    const valA = engine.convert(dom.id, parsed, appState.unitB, appState.unitA);
    appState.valA = valA;

    const inputA = document.getElementById('input-val-a');
    if (inputA) inputA.value = engine.formatDisplay(valA, { forceRawString: true });
    updateReadoutsAndMatrix(true, true);
    if (storage) storage.saveAppState(appState);
  };

  window.handleUnitSelectA = function (unitId) {
    appState.unitA = unitId;
    updateReadoutsAndMatrix(false, false);
    if (storage) storage.saveAppState(appState);
  };

  window.handleUnitSelectB = function (unitId) {
    appState.unitB = unitId;
    updateReadoutsAndMatrix(false, false);
    if (storage) storage.saveAppState(appState);
  };

  window.swapUnits = function () {
    const temp = appState.unitA;
    appState.unitA = appState.unitB;
    appState.unitB = temp;

    const selA = document.getElementById('unit-select-a');
    const selB = document.getElementById('unit-select-b');
    if (selA) selA.value = appState.unitA;
    if (selB) selB.value = appState.unitB;

    updateReadoutsAndMatrix(false, false);
    if (storage) storage.saveAppState(appState);
  };

  window.applyPreset = function (val, unitA, unitB) {
    appState.valA = val;
    appState.unitA = unitA;
    appState.unitB = unitB;

    const inputA = document.getElementById('input-val-a');
    if (inputA) inputA.value = String(val);

    const selA = document.getElementById('unit-select-a');
    const selB = document.getElementById('unit-select-b');
    if (selA) selA.value = unitA;
    if (selB) selB.value = unitB;

    updateReadoutsAndMatrix(false, false);
    if (storage) storage.saveAppState(appState);
  };

  window.selectMatrixUnit = function (unitId) {
    if (unitId === appState.unitA) {
      window.swapUnits();
      return;
    }
    appState.unitB = unitId;
    const selB = document.getElementById('unit-select-b');
    if (selB) selB.value = unitId;
    updateReadoutsAndMatrix(false, false);
    if (storage) storage.saveAppState(appState);
  };

  window.setPrecision = function (prec) {
    appState.precision = prec;
    document.querySelectorAll('.btn-group button').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-precision') === prec);
    });
    updateReadoutsAndMatrix(false, false);
    if (storage) storage.saveAppState(appState);
  };

  window.toggleSciNotation = function () {
    appState.sciNotation = !appState.sciNotation;
    const btn = document.getElementById('btn-sci-notation');
    if (btn) btn.classList.toggle('active', appState.sciNotation);
    updateReadoutsAndMatrix(false, false);
    if (storage) storage.saveAppState(appState);
  };

  window.copyPrimaryResult = function () {
    const dom = DOMAINS[appState.activeDomain];
    const valB = engine.convert(dom.id, appState.valA, appState.unitA, appState.unitB);
    const uB = engine.getUnit(dom.id, appState.unitB);
    const text = `${engine.formatDisplay(valB, { sciNotation: appState.sciNotation, precision: appState.precision })} ${uB.symbol}`;
    navigator.clipboard.writeText(text).then(() => {
      showToast(`Copied ${text} to clipboard`);
    }).catch(() => {
      showToast(`Result: ${text}`);
    });
  };

  window.copyShareFormula = function () {
    const dom = DOMAINS[appState.activeDomain];
    const snippet = engine.buildShareSnippet(dom.id, appState.valA, appState.unitA, appState.unitB, {
      sciNotation: appState.sciNotation,
      precision: appState.precision
    });
    navigator.clipboard.writeText(snippet).then(() => {
      showToast('Formula snippet copied to clipboard');
    }).catch(() => {
      showToast(snippet);
    });
  };

  /* =========================================================================
     Calculation History & Audit Ledger
     ========================================================================= */
  function scheduleAutoLog() {
    if (autoLogTimer) clearTimeout(autoLogTimer);
    autoLogTimer = setTimeout(() => {
      recordLedgerEntry();
    }, 1200);
  }

  function recordLedgerEntry() {
    const dom = DOMAINS[appState.activeDomain];
    if (!dom || !engine) return;
    const signature = `${dom.id}:${appState.valA}:${appState.unitA}:${appState.unitB}`;
    if (signature === lastLoggedSignature) return;
    lastLoggedSignature = signature;

    const snippet = engine.buildShareSnippet(dom.id, appState.valA, appState.unitA, appState.unitB, {
      sciNotation: appState.sciNotation,
      precision: appState.precision
    });

    const now = new Date();
    const ts = now.toISOString().replace('T', ' ').substring(0, 16);

    const logItem = {
      id: 'log-' + Date.now(),
      ts: ts,
      domain: dom.id,
      valA: appState.valA,
      unitA: appState.unitA,
      unitB: appState.unitB,
      snippet: snippet
    };

    appState.history.unshift(logItem);
    if (appState.history.length > 200) appState.history.pop();
    if (storage) storage.saveHistory(appState.history);
    renderLedger();
  }

  window.renderLedger = function () {
    const container = document.getElementById('ledger-container');
    const countEl = document.getElementById('ledger-count');
    const filterSelect = document.getElementById('ledger-filter-domain');
    const searchInput = document.getElementById('ledger-search');
    if (!container) return;

    const filter = filterSelect ? filterSelect.value : 'all';
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filtered = appState.history.filter(item => {
      if (filter !== 'all' && item.domain !== filter) return false;
      if (query && !item.snippet.toLowerCase().includes(query)) return false;
      return true;
    });

    if (countEl) countEl.textContent = String(appState.history.length);

    if (filtered.length === 0) {
      container.innerHTML = `<div class="ledger-empty">
        <i data-lucide="history" width="28" height="28" style="opacity:0.4; margin-bottom:var(--space-xs);"></i>
        <p>No recorded conversion equations match.</p>
      </div>`;
      refreshIcons();
      return;
    }

    container.innerHTML = filtered.map(item => {
      return `<article class="ledger-row">
        <div style="flex:1; min-width:0;">
          <div class="ledger-meta">
            <span class="tag-pill" style="font-size:0.6875rem; padding:1px 6px;">${item.domain.toUpperCase()}</span>
            <span>${item.ts}</span>
          </div>
          <div class="ledger-equation" title="${item.snippet}">${item.snippet}</div>
        </div>
        <div class="ledger-row-actions">
          <button type="button" class="btn-inline" onclick="reloadEquation('${item.domain}', ${item.valA}, '${item.unitA}', '${item.unitB}')" title="Reload into converter">
            <i data-lucide="rotate-ccw" aria-hidden="true" width="13" height="13"></i>
            <span>Reload</span>
          </button>
        </div>
      </article>`;
    }).join('');
    refreshIcons();
  };

  window.reloadEquation = function (domain, valA, unitA, unitB) {
    if (!DOMAINS[domain]) return;
    appState.activeDomain = domain;
    appState.valA = valA;
    appState.unitA = unitA;
    appState.unitB = unitB;

    const inputA = document.getElementById('input-val-a');
    if (inputA) inputA.value = String(valA);

    renderDomainTabs();
    populateUnitSelects();
    renderPresets();
    updateReadoutsAndMatrix(false, false);
    showToast(`Reloaded ${valA} ${unitA} → ${unitB}`);
  };

  window.clearLedger = function (btn) {
    if (btn && btn.getAttribute('data-confirm') !== 'true') {
      btn.setAttribute('data-confirm', 'true');
      btn.innerHTML = `<i data-lucide="alert-triangle" width="14" height="14"></i> <span>Confirm Clear?</span>`;
      refreshIcons();
      setTimeout(() => {
        btn.removeAttribute('data-confirm');
        btn.innerHTML = `<i data-lucide="trash-2" width="14" height="14"></i> <span>Clear Ledger</span>`;
        refreshIcons();
      }, 3000);
      return;
    }
    appState.history = [];
    if (storage) storage.clearHistory();
    renderLedger();
    showToast('Calculation history ledger cleared');
  };

  window.loadSampleLogs = function () {
    appState.history = SAMPLE_LEDGER_LOGS.slice();
    if (storage) storage.saveHistory(appState.history);
    renderLedger();
    showToast('Loaded 15 sample engineering logs');
  };

  window.exportLedgerCSV = function () {
    if (appState.history.length === 0) {
      showToast('No history entries to export', 'alert-circle');
      return;
    }
    const headers = ['Timestamp', 'Domain', 'Input_Value', 'Input_Unit', 'Target_Unit', 'Equation_Snippet'];
    const rows = appState.history.map(item => [
      `"${item.ts}"`,
      `"${item.domain}"`,
      item.valA,
      `"${item.unitA}"`,
      `"${item.unitB}"`,
      `"${item.snippet.replace(/"/g, '""')}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `unitverse_ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported calculation history CSV');
  };

  /* =========================================================================
     Modules 1–2: Reference Tables & Benchmark Constants
     ========================================================================= */
  function renderConstantsGrid() {
    const grid = document.getElementById('constants-grid');
    if (!grid) return;

    grid.innerHTML = CONSTANTS_DATA.map(c => {
      return `<article class="card ${c.highlight ? 'highlight-border' : ''}">
        <div class="card-domain-badge">${c.domain}</div>
        <h3 class="card-title">${c.title}</h3>
        <div class="card-val">${c.value}</div>
        <p class="card-desc">${c.detail}</p>
      </article>`;
    }).join('');
  }

  function renderRefFilterPills() {
    const container = document.getElementById('ref-domain-pills');
    if (!container) return;

    const domains = ['all', ...Object.keys(DOMAINS)];
    container.innerHTML = domains.map(d => {
      const label = d === 'all' ? 'All Domains (47)' : DOMAINS[d].name;
      const isActive = appState.refFilterDomain === d;
      return `<button type="button" class="ref-pill ${isActive ? 'active' : ''}" onclick="setRefFilter('${d}')">
        ${label}
      </button>`;
    }).join('');
  }

  window.setRefFilter = function (domainKey) {
    appState.refFilterDomain = domainKey;
    renderRefFilterPills();
    renderReferenceTable();
  };

  window.renderReferenceTable = function () {
    const tbody = document.getElementById('reference-table-body');
    const searchInput = document.getElementById('ref-search');
    if (!tbody || !engine) return;

    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const selectedDomain = appState.refFilterDomain;

    let rows = [];
    Object.keys(DOMAINS).forEach(dKey => {
      if (selectedDomain !== 'all' && selectedDomain !== dKey) return;
      const dom = DOMAINS[dKey];
      dom.units.forEach(u => {
        if (query) {
          const match = u.name.toLowerCase().includes(query) ||
                        u.symbol.toLowerCase().includes(query) ||
                        dom.name.toLowerCase().includes(query) ||
                        u.note.toLowerCase().includes(query);
          if (!match) return;
        }

        const factorText = dom.isNonlinear
          ? `<span class="mono-label">${u.ruleText}</span>`
          : `<span class="mono-label">${u.factor >= 1e6 || (u.factor < 1e-4 && u.factor > 0) ? u.factor.toExponential(4) : u.factor} × ${dom.siBase}</span>`;

        rows.push(`<tr>
          <td class="sticky-col"><strong>${u.name}</strong></td>
          <td><span class="mono-label">${u.symbol}</span></td>
          <td><span class="tag-pill" style="font-size:0.6875rem;">${dom.name}</span></td>
          <td><span class="mono-label">${dom.siBase}</span></td>
          <td class="num-col">${factorText}</td>
          <td>${u.note}</td>
          <td>
            <button type="button" class="btn-inline" onclick="loadUnitIntoConsole('${dom.id}', '${u.id}')">
              <span>Load</span>
            </button>
          </td>
        </tr>`);
      });
    });

    tbody.innerHTML = rows.join('');
  };

  window.loadUnitIntoConsole = function (domainId, unitId) {
    window.selectDomain(domainId);
    appState.unitA = unitId;
    const selA = document.getElementById('unit-select-a');
    if (selA) selA.value = unitId;
    updateReadoutsAndMatrix(false, false);
    const consoleSection = document.getElementById('converter-section');
    if (consoleSection) consoleSection.scrollIntoView({ behavior: 'smooth' });
    showToast(`Loaded ${unitId} into converter console`);
  };

  /* =========================================================================
     Stretch Feature: Custom Formula Builder
     ========================================================================= */
  window.saveCustomFormula = function (event) {
    event.preventDefault();
    const name = document.getElementById('cf-name').value.trim();
    const fromUnit = document.getElementById('cf-from').value.trim();
    const toUnit = document.getElementById('cf-to').value.trim();
    const slope = parseFloat(document.getElementById('cf-slope').value);
    const offset = parseFloat(document.getElementById('cf-offset').value);

    if (!name || !fromUnit || !toUnit || !Number.isFinite(slope) || !Number.isFinite(offset)) {
      document.getElementById('cf-error').textContent = 'Please fill all fields with valid numbers.';
      return;
    }
    document.getElementById('cf-error').textContent = '';

    const newFormula = {
      id: 'cf-' + Date.now(),
      name, fromUnit, toUnit, slope, offset, sampleVal: 10
    };

    appState.customFormulas.unshift(newFormula);
    if (storage) storage.saveCustomFormulas(appState.customFormulas);
    renderCustomFormulas();
    event.target.reset();
    showToast(`Saved formula "${name}"`);
  };

  window.renderCustomFormulas = function () {
    const container = document.getElementById('custom-formulas-list');
    if (!container || !engine) return;

    if (appState.customFormulas.length === 0) {
      container.innerHTML = '<p class="helper-text">No custom conversion formulas saved yet.</p>';
      return;
    }

    container.innerHTML = appState.customFormulas.map(f => {
      const val = f.sampleVal !== undefined ? f.sampleVal : 10;
      const result = engine.evaluateCustomFormula(f, val);
      const offsetSign = f.offset >= 0 ? `+ ${f.offset}` : `- ${Math.abs(f.offset)}`;
      return `<article class="custom-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:var(--space-sm);">
          <div>
            <div class="subhead" style="font-size:1rem;">${f.name}</div>
            <div class="mono-label" style="margin-top:2px;">y = ${f.slope}·x ${offsetSign}</div>
          </div>
          <button type="button" class="btn-inline btn-inline-danger" onclick="deleteCustomFormula('${f.id}')" aria-label="Remove custom formula">
            <i data-lucide="x" aria-hidden="true" width="13" height="13"></i>
          </button>
        </div>
        <div style="display:grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap:var(--space-md); align-items:end;">
          <div class="field-group">
            <label class="field-label" for="cf-in-${f.id}">Input (${f.fromUnit})</label>
            <input type="text" inputmode="decimal" id="cf-in-${f.id}" class="carbon-input carbon-input-mono" value="${val}" oninput="evaluateCustomFormula('${f.id}', this.value)">
          </div>
          <div>
            <div class="field-label">Calculated Output</div>
            <div id="cf-out-${f.id}" style="font-family:var(--font-label); font-size:1.125rem; font-weight:500; padding:var(--space-sm) 0; color:var(--primary);">${engine.formatDisplay(result)} ${f.toUnit}</div>
          </div>
        </div>
      </article>`;
    }).join('');
    refreshIcons();
  };

  window.evaluateCustomFormula = function (id, inputVal) {
    const f = appState.customFormulas.find(item => item.id === id);
    const outEl = document.getElementById(`cf-out-${id}`);
    if (!f || !outEl || !engine) return;
    f.sampleVal = parseFloat(inputVal) || 0;
    const res = engine.evaluateCustomFormula(f, f.sampleVal);
    outEl.textContent = `${engine.formatDisplay(res)} ${f.toUnit}`;
  };

  window.deleteCustomFormula = function (id) {
    appState.customFormulas = appState.customFormulas.filter(f => f.id !== id);
    if (storage) storage.saveCustomFormulas(appState.customFormulas);
    renderCustomFormulas();
    showToast('Removed custom formula');
  };

  /* =========================================================================
     Application Bootstrap & Initialization
     ========================================================================= */
  async function initApp() {
    // 1. Check REST Backend Status
    let isBackendOnline = false;
    if (storage) {
      isBackendOnline = await storage.checkBackendHealth();
      updateBackendStatusIndicator(isBackendOnline);
    }

    // 2. Load stored state & data
    if (storage) {
      const savedState = storage.loadAppState(appState);
      Object.assign(appState, savedState);
      appState.history = await storage.loadHistory(SAMPLE_LEDGER_LOGS);
      appState.customFormulas = await storage.loadCustomFormulas(DEFAULT_CUSTOM_FORMULAS);
    }

    // 3. Render Views
    renderDomainTabs();
    populateUnitSelects();
    renderPresets();
    updateReadoutsAndMatrix(false, false);

    renderLedger();
    renderConstantsGrid();
    renderRefFilterPills();
    renderReferenceTable();
    renderCustomFormulas();
    refreshIcons();

    if (window.notebookAppApi && typeof window.notebookAppApi.notifyAppReady === 'function') {
      window.notebookAppApi.notifyAppReady();
    }
  }

  document.addEventListener('DOMContentLoaded', initApp);
})();
