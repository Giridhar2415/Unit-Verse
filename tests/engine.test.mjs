/**
 * UnitVerse Automated Test Suite
 * Compatible with Node.js native test runner (`node --test`) and Jest
 * Verifies mathematical precision, dimensional consistency, Kelvin bridges, and edge cases.
 */

import { test, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { ConversionEngine, DOMAINS, engine } = require('../src/js/engine.js');

describe('UnitVerse Dimensional Conversion Engine Test Suite', () => {

  describe('1. Length Domain Conversions & Metric Consistency', () => {
    it('should correctly convert 1 mile to kilometers (exact 1.609344 km)', () => {
      const result = engine.convert('length', 1, 'mi', 'km');
      assert.strictEqual(engine.roundPrecision(result, 6), 1.609344);
    });

    it('should correctly convert 100 meters to feet (approx 328.084 ft)', () => {
      const result = engine.convert('length', 100, 'm', 'ft');
      assert.ok(Math.abs(result - 328.0839895) < 1e-4);
    });

    it('should correctly convert 12 inches to centimeters (exact 30.48 cm)', () => {
      const result = engine.convert('length', 12, 'in', 'cm');
      assert.strictEqual(engine.roundPrecision(result, 4), 30.48);
    });

    it('should correctly convert 1 nautical mile to meters (exact 1852 m)', () => {
      const result = engine.convert('length', 1, 'nmi', 'm');
      assert.strictEqual(result, 1852);
    });
  });

  describe('2. Weight & Mass Domain Conversions', () => {
    it('should correctly convert 50 kg to avoirdupois pounds', () => {
      const result = engine.convert('mass', 50, 'kg', 'lb');
      assert.strictEqual(engine.roundPrecision(result, 4), 110.2311);
    });

    it('should correctly convert 16 ounces to 1 pound exactly', () => {
      const result = engine.convert('mass', 16, 'oz', 'lb');
      assert.strictEqual(engine.roundPrecision(result, 6), 1);
    });

    it('should correctly convert 1 metric tonne to grams (1,000,000 g)', () => {
      const result = engine.convert('mass', 1, 't', 'g');
      assert.strictEqual(result, 1000000);
    });
  });

  describe('3. Non-Linear Thermodynamic Temperature (Kelvin Bridge)', () => {
    it('should correctly convert water freezing point (0 °C = 32 °F = 273.15 K)', () => {
      const fahrenheit = engine.convert('temperature', 0, 'C', 'F');
      const kelvin = engine.convert('temperature', 0, 'C', 'K');
      assert.strictEqual(fahrenheit, 32);
      assert.strictEqual(kelvin, 273.15);
    });

    it('should correctly convert human body temperature (98.6 °F = 37 °C = 310.15 K)', () => {
      const celsius = engine.convert('temperature', 98.6, 'F', 'C');
      const kelvin = engine.convert('temperature', 98.6, 'F', 'K');
      assert.strictEqual(engine.roundPrecision(celsius, 4), 37);
      assert.strictEqual(engine.roundPrecision(kelvin, 4), 310.15);
    });

    it('should correctly convert water boiling point (100 °C = 212 °F = 373.15 K)', () => {
      const fahrenheit = engine.convert('temperature', 100, 'C', 'F');
      const kelvin = engine.convert('temperature', 100, 'C', 'K');
      assert.strictEqual(fahrenheit, 212);
      assert.strictEqual(kelvin, 373.15);
    });

    it('should validate absolute zero (-273.15 °C = 0 K = -459.67 °F)', () => {
      const kelvin = engine.convert('temperature', -273.15, 'C', 'K');
      const rankine = engine.convert('temperature', 0, 'K', 'R');
      assert.strictEqual(engine.roundPrecision(kelvin, 4), 0);
      assert.strictEqual(engine.roundPrecision(rankine, 4), 0);
    });

    it('should flag temperatures below absolute zero as physical boundary warnings', () => {
      const check = engine.validatePhysicalBoundaries('temperature', 'C', -300);
      assert.strictEqual(check.valid, false);
      assert.strictEqual(check.warning, true);
    });
  });

  describe('4. Pressure Domain Conversions (Industrial Standards)', () => {
    it('should correctly convert standard atmospheric pressure (14.6959 psi ≈ 1.01325 bar ≈ 101,325 Pa)', () => {
      const bar = engine.convert('pressure', 1, 'atm', 'bar');
      const pa = engine.convert('pressure', 1, 'atm', 'Pa');
      assert.strictEqual(bar, 1.01325);
      assert.strictEqual(pa, 101325);
    });

    it('should match hackathon sample demo: 14.7 psi -> 1.0135 bar', () => {
      const bar = engine.convert('pressure', 14.7, 'psi', 'bar');
      assert.strictEqual(engine.roundPrecision(bar, 4), 1.0135);
    });

    it('should convert 760 mmHg to 1 atm', () => {
      const atm = engine.convert('pressure', 760, 'mmHg', 'atm');
      assert.ok(Math.abs(atm - 1) < 1e-4);
    });
  });

  describe('5. Energy Domain & Utility Billing', () => {
    it('should convert 1 kWh to exactly 3.6 MJ (3,600,000 J)', () => {
      const mj = engine.convert('energy', 1, 'kWh', 'MJ');
      const j = engine.convert('energy', 1, 'kWh', 'J');
      assert.strictEqual(mj, 3.6);
      assert.strictEqual(j, 3600000);
    });

    it('should convert thermochemical calorie to Joules (1 cal = 4.184 J)', () => {
      const j = engine.convert('energy', 1, 'cal', 'J');
      assert.strictEqual(j, 4.184);
    });

    it('should convert 1 BTU to Joules (approx 1055.06 J)', () => {
      const j = engine.convert('energy', 1, 'BTU', 'J');
      assert.strictEqual(engine.roundPrecision(j, 2), 1055.06);
    });
  });

  describe('6. Floating-Point Precision Mitigation (IEEE-754 Epsilon)', () => {
    it('should eliminate classical floating-point artifact (0.1 + 0.2 = 0.3)', () => {
      const raw = 0.1 + 0.2;
      assert.notStrictEqual(raw, 0.3); // Raw IEEE-754 fails
      const cleaned = engine.roundPrecision(raw, 4);
      assert.strictEqual(cleaned, 0.3);
    });

    it('should handle roundPrecision correctly without exponential distortion on standard numbers', () => {
      assert.strictEqual(engine.roundPrecision(14.6959487, 4), 14.6959);
      assert.strictEqual(engine.roundPrecision(0.00001, 4), 0);
      assert.strictEqual(engine.roundPrecision(1e-9, 4), 1e-9);
    });
  });

  describe('7. Custom Formula Builder & Dimensional Scaling', () => {
    it('should evaluate linear custom formula y = m*x + b correctly', () => {
      const formula = { slope: 0.06, offset: 0 };
      const output = engine.evaluateCustomFormula(formula, 25);
      assert.strictEqual(output, 1.5);
    });

    it('should handle gauge to absolute pressure formula y = 1*x + 1.01325', () => {
      const formula = { slope: 1, offset: 1.01325 };
      const output = engine.evaluateCustomFormula(formula, 2.5);
      assert.strictEqual(engine.roundPrecision(output, 5), 3.51325);
    });
  });

  describe('8. Edge Cases, Null Handling & Input Robustness', () => {
    it('should return NaN for non-numeric or non-finite inputs', () => {
      assert.ok(Number.isNaN(engine.convert('length', NaN, 'm', 'ft')));
      assert.ok(Number.isNaN(engine.convert('length', Infinity, 'm', 'ft')));
    });

    it('should return identical value when converting identical units', () => {
      assert.strictEqual(engine.convert('pressure', 42.5, 'bar', 'bar'), 42.5);
    });

    it('should generate valid shareable equation snippets', () => {
      const snippet = engine.buildShareSnippet('pressure', 14.7, 'psi', 'bar');
      assert.ok(snippet.includes('psi'));
      assert.ok(snippet.includes('bar'));
      assert.ok(snippet.includes('Pa'));
    });
  });
});
