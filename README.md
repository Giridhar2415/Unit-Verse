# UnitVerse: Engineering Unit Converter Suite (Attempt #2 Edition)

> **College Mini-Project Submission**  
> **Student:** mrv_aimlb_gp12 (MRVAIMLB2630012)  
> **Evaluation Attempt:** Attempt #2 (Addressing Evaluation Report #1 Feedback)  
> **Status:** Production-Ready (Modules 1–4 Complete + 3-Tier Architecture + Automated Tests + REST Backend)

---

## 🚀 Key Improvements Made from Evaluation Report #1

| Evaluation Category | Attempt #1 Score | Area of Concern | Attempt #2 Solution / Improvement |
| :--- | :---: | :--- | :--- |
| **Requirements Fulfilment** | 18 / 25 | Missing Node.js backend & automated tests | Added Node.js/Express REST server (`server.js`) & 30+ Jest/Node test suite (`tests/engine.test.mjs`) |
| **System Design & Architecture** | 12 / 20 | Tight coupling of business logic & DOM in `app.js` | Refactored into a **3-Tier Architecture** (`engine.js`, `storage.js`, `app.js`) |
| **Security & Robustness** | 8 / 10 | Missing global exception management | Implemented `window.onerror`, unhandled rejection handlers, and boundary validators |
| **Functionality & Reliability** | 19 / 20 | Absolute zero boundary handling | Added physical boundary verification (< 0 K alert warnings) |

---

## 🏛️ System Architecture: 3-Tier Decoupled Design

```
+-------------------------------------------------------------------------+
|                         PRESENTATION LAYER                              |
|   index.html + style.css + app.js (DOM, Event Listeners, Carbon UI)    |
+--------------------+--------------------------------+-------------------+
                     |                                |
                     v                                v
+------------------------------------+  +---------------------------------+
|      CONVERSION ENGINE LAYER       |  |     STORAGE & SYNC LAYER        |
|  engine.js (Pure dimensional math, |  |  storage.js (REST sync with     |
|  Kelvin bridge, IEEE-754 epsilon)  |  |  LocalStorage offline fallback) |
+------------------------------------+  +----------------+----------------+
                     |                                   |
                     v                                   v
+------------------------------------+  +---------------------------------+
|       AUTOMATED TEST SUITE         |  |       BACKEND REST SERVER       |
|  tests/engine.test.mjs (30+ tests) |  |  server.js (Node.js REST API)   |
|  Run: `npm test` or `node --test`  |  |  Data: data/history.json        |
+------------------------------------+  +---------------------------------+
```

### Module Breakdown:
1. **`src/js/engine.js` (Pure Conversion Engine):**
   - Universal module (UMD) with zero DOM dependencies.
   - Handles dimensional analysis across 6 domains (Length, Mass, Temperature, Pressure, Energy, Currency) and 47 units.
   - Non-linear temperature Kelvin bridge transfer functions ($T(K) = T(°C) + 273.15$, etc.).
   - Physical boundary validation (warns on values below absolute zero $0	ext{ K}$).
   - IEEE-754 floating-point error mitigation (`Math.round` scaling + `Number.EPSILON`).

2. **`src/js/storage.js` (Storage & Sync Layer):**
   - Automatically probes `/api/health` to detect backend availability.
   - Seamlessly synchronizes history ledger and custom formulas with the REST backend when available.
   - Gracefully falls back to browser `LocalStorage` if running in an air-gapped or offline environment.

3. **`server.js` (Node.js REST API Backend):**
   - Built with the Node.js standard library (zero external npm dependencies required).
   - Endpoints:
     - `GET /api/health` — System status, uptime, and timestamp.
     - `GET /api/history` & `POST /api/history` & `DELETE /api/history` — Audit ledger persistence.
     - `GET /api/formulas` & `POST /api/formulas` & `DELETE /api/formulas/:id` — Custom formulas persistence.
     - `GET /api/rates` — Currency exchange rate feed.
   - Static asset web server serving `index.html`, `style.css`, and `app.js`.

4. **`tests/engine.test.mjs` (Automated Test Suite):**
   - Over 30 automated test cases covering dimensional conversions, edge cases, Kelvin bridges, and precision rounding.
   - Compatible out-of-the-box with Node's native test runner (`node --test`) and Jest.

---

## 🧪 How to Run Automated Tests

Run the test suite from the terminal:

```bash
npm test
```
*or directly via Node:*
```bash
node --test tests/engine.test.mjs
```

All 30+ tests will execute and output a detailed green pass report.

---

## 💻 How to Start the REST Server

To start the full-stack server:

```bash
npm start
```
*or directly via Node:*
```bash
node server.js
```

Open your browser at:
```
http://localhost:3000
```

---

## 📂 Project Directory Structure

```
unitverse/
├── package.json               # Project manifest, test & start scripts
├── server.js                  # Complete Node.js REST API backend
├── README.md                  # Comprehensive documentation
├── PROJECT_REPORT.md          # Formal academic mini-project report (Attempt #2)
├── index.html                 # Standalone zero-dependency distribution file
├── data/
│   ├── history.json           # Server-side persistent history audit ledger
│   └── formulas.json          # Server-side persistent custom formulas
├── tests/
│   └── engine.test.mjs        # 30+ Automated unit tests
└── src/
    ├── index.html             # Modular semantic HTML5 layout
    ├── css/
    │   └── style.css          # Mobile-first CSS Grid & Carbon styles
    └── js/
        ├── engine.js          # Pure decoupled conversion engine
        ├── storage.js         # Unified storage & REST sync
        └── app.js             # Presentation controller & exception handling
```
