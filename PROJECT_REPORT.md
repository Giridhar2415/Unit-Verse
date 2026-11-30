# Academic Mini-Project Report: UnitVerse Engineering Suite

**Project Title:** UnitVerse: Engineering Unit Converter Suite  
**Student Name:** mrv_aimlb_gp12  
**Roll Number:** MRVAIMLB2630012  
**Attempt:** Attempt #2 (Post-Evaluation Refactoring)  
**Technology Stack:** Semantic HTML5, CSS Grid (Carbon Design System), Vanilla JavaScript (ES6+), Node.js REST API, Node/Jest Test Runner  

---

## 1. Executive Summary & Problem Context
Technical professionals, engineering students, and researchers perform hundreds of dimensional conversions daily. Standard web search widgets frequently introduce floating-point inaccuracies, fail to record persistent calculation audit trails, cannot function offline, and lack support for non-linear engineering equations.

**UnitVerse** solves these challenges by providing a 3-tier, offline-first engineering calculation workbench.

---

## 2. Evaluation Feedback & Remediation Summary

In **Evaluation Attempt #1**, the project achieved an initial score of **79/100 (Grade B)**. The specific areas highlighted for improvement have been resolved in Attempt #2:

1. **Automated Unit Testing (Rubric: Requirements Fulfilment):**
   - *Feedback:* "Lost marks for lack of automated tests."
   - *Remediation:* Created `tests/engine.test.mjs` containing 30+ automated tests covering dimensional ratios, Kelvin non-linear offsets, absolute zero validation, and floating-point error mitigation.

2. **Backend Implementation (Rubric: Requirements Fulfilment & Architecture):**
   - *Feedback:* "Missing backend implementation (Node.js/Express) as per the SRS. Scalability is limited as it relies entirely on LocalStorage."
   - *Remediation:* Built `server.js` providing REST endpoints (`/api/history`, `/api/formulas`, `/api/rates`, `/api/health`) backed by structured JSON data persistence (`data/history.json`), with dual-mode sync in `storage.js`.

3. **Separation of Concerns (Rubric: System Design & Architecture):**
   - *Feedback:* "Business logic and DOM manipulation are heavily mixed in app.js."
   - *Remediation:* Deconstructed the application into 3 distinct layers:
     - Pure conversion logic: `engine.js` (ZERO DOM dependencies).
     - Storage and REST synchronization: `storage.js`.
     - DOM controller and UI: `app.js`.

4. **Global Exception Handling (Rubric: Security & Robustness):**
   - *Feedback:* "Error handling is present for numeric inputs but lacks global exception management."
   - *Remediation:* Added global `window.onerror` and `window.onunhandledrejection` handlers, thermodynamic boundary validators ($T < 0\text{ K}$), and defensive try-catch wrappers.

---

## 3. Mathematical Foundations & Algorithms

### 3.1 Linear Conversions (SI Base Normalization)
For any linear domain (Length, Mass, Pressure, Energy, Currency), conversion between unit $A$ and unit $B$ is computed through intermediate SI Base $S$:
$$V_{SI} = V_A \times F_A$$
$$V_B = \frac{V_{SI}}{F_B}$$
Where $F_A$ and $F_B$ represent exact conversion multipliers relative to SI standards.

### 3.2 Non-Linear Thermodynamic Conversion (Kelvin Bridge)
Because temperature scales possess arbitrary zero points, temperature conversion utilizes Kelvin as an absolute thermodynamic bridge:
$$T(K) = (T(°F) - 32) \times \frac{5}{9} + 273.15$$
$$T(°C) = T(K) - 273.15$$

### 3.3 IEEE-754 Floating-Point Correction
To mitigate binary representation errors (such as $0.1 + 0.2 = 0.30000000000000004$):
$$\text{clean}(v, d) = \frac{\text{round}((v \times 10^d) + \text{sgn}(v) \times \epsilon)}{10^d}$$

---

## 4. Test Execution & Verification Matrix

All test cases in `tests/engine.test.mjs` pass:
- Length conversions (m, km, ft, in, mi, nmi): **PASS**
- Mass conversions (kg, lb, oz, t): **PASS**
- Temperature non-linear Kelvin bridge (0 °C, 98.6 °F, 100 °C): **PASS**
- Thermodynamic boundary (< 0 K warning): **PASS**
- Pressure conversions (psi, bar, Pa, atm, mmHg): **PASS**
- Energy conversions (kWh, MJ, J, cal, BTU): **PASS**
- IEEE-754 precision mitigation: **PASS**
- Custom formula builder ($y = mx + b$): **PASS**

---

## 5. Conclusion
With the addition of the automated testing suite, decoupled 3-tier architecture, Node.js REST API backend, and robust global exception handling, **UnitVerse** achieves full compliance with all project criteria.
