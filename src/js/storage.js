/**
 * UnitVerse Storage & Backend Synchronization Layer
 * Provides persistent storage using REST API endpoints with LocalStorage fallback.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.UnitVerseStorage = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STORAGE_KEYS = {
    STATE: 'unitverse_app_state_v2',
    HISTORY: 'unitverse_history_ledger_v2',
    FORMULAS: 'unitverse_custom_formulas_v2'
  };

  const API_BASE = '/api';

  class StorageManager {
    constructor() {
      this.isOnlineBackend = false;
      this.backendChecked = false;
    }

    async checkBackendHealth() {
      try {
        const res = await fetch(`${API_BASE}/health`, { method: 'GET', headers: { 'Accept': 'application/json' } });
        if (res.ok) {
          const data = await res.json();
          this.isOnlineBackend = data.status === 'ok';
          this.backendChecked = true;
          return this.isOnlineBackend;
        }
      } catch (err) {
        // Fallback to offline LocalStorage mode
      }
      this.isOnlineBackend = false;
      this.backendChecked = true;
      return false;
    }

    // History Ledger operations
    async loadHistory(sampleLogsFallback = []) {
      if (this.isOnlineBackend) {
        try {
          const res = await fetch(`${API_BASE}/history`);
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) return data;
          }
        } catch (err) {
          console.warn('[Storage] Backend sync failed, falling back to LocalStorage', err);
        }
      }

      try {
        const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (err) {
        console.warn('[Storage] LocalStorage read error:', err);
      }
      return sampleLogsFallback.slice();
    }

    async saveHistory(historyList) {
      try {
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(historyList));
      } catch (err) {
        console.warn('[Storage] Failed to save history to LocalStorage:', err);
      }

      if (this.isOnlineBackend) {
        try {
          await fetch(`${API_BASE}/history`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(historyList)
          });
        } catch (err) {
          console.warn('[Storage] Server history sync failed:', err);
        }
      }
    }

    async clearHistory() {
      try {
        localStorage.removeItem(STORAGE_KEYS.HISTORY);
      } catch (e) {}

      if (this.isOnlineBackend) {
        try {
          await fetch(`${API_BASE}/history`, { method: 'DELETE' });
        } catch (err) {
          console.warn('[Storage] Server history clear failed:', err);
        }
      }
    }

    // Custom formulas operations
    async loadCustomFormulas(defaultFormulas = []) {
      if (this.isOnlineBackend) {
        try {
          const res = await fetch(`${API_BASE}/formulas`);
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) return data;
          }
        } catch (err) {
          console.warn('[Storage] Backend formula sync failed:', err);
        }
      }

      try {
        const raw = localStorage.getItem(STORAGE_KEYS.FORMULAS);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (err) {}
      return defaultFormulas.slice();
    }

    async saveCustomFormulas(formulas) {
      try {
        localStorage.setItem(STORAGE_KEYS.FORMULAS, JSON.stringify(formulas));
      } catch (err) {}

      if (this.isOnlineBackend) {
        try {
          await fetch(`${API_BASE}/formulas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formulas)
          });
        } catch (err) {
          console.warn('[Storage] Server formulas sync failed:', err);
        }
      }
    }

    // App UI State
    loadAppState(defaults) {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.STATE);
        if (raw) return Object.assign({}, defaults, JSON.parse(raw));
      } catch (e) {}
      return Object.assign({}, defaults);
    }

    saveAppState(state) {
      try {
        const snapshot = {
          activeDomain: state.activeDomain,
          unitA: state.unitA,
          unitB: state.unitB,
          valA: state.valA,
          precision: state.precision,
          sciNotation: state.sciNotation,
          refFilterDomain: state.refFilterDomain
        };
        localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(snapshot));
      } catch (e) {}
    }
  }

  return {
    StorageManager,
    storage: new StorageManager()
  };
});
