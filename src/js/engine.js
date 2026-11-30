/**
 * UnitVerse Core Dimensional & Conversion Engine
 * Modules 1–4 Pure Domain Logic (Decoupled from DOM & Presentation)
 * Compatible with Browser (Window), Node.js, and Test Runners
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.UnitVerseEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DOMAINS = {
    length: {
      id: 'length',
      name: 'Length',
      siBase: 'm',
      siBaseName: 'meter',
      isNonlinear: false,
      defaultA: 'mi',
      defaultB: 'km',
      defaultVal: 1,
      presets: [
        { label: '1 mi → km', val: 1, a: 'mi', b: 'km' },
        { label: '100 m → ft', val: 100, a: 'm', b: 'ft' },
        { label: '12 in → cm', val: 12, a: 'in', b: 'cm' },
        { label: '1 nmi → km', val: 1, a: 'nmi', b: 'km' }
      ],
      units: [
        { id: 'm', name: 'Meter', symbol: 'm', factor: 1, note: 'SI base unit of length (speed of light definition)' },
        { id: 'km', name: 'Kilometer', symbol: 'km', factor: 1000, note: 'Civil surveying & macro transport distance' },
        { id: 'cm', name: 'Centimeter', symbol: 'cm', factor: 0.01, note: 'Architectural detailing & CGS unit' },
        { id: 'mm', name: 'Millimeter', symbol: 'mm', factor: 0.001, note: 'ISO mechanical CAD & machining standard' },
        { id: 'um', name: 'Micrometer', symbol: 'µm', factor: 1e-6, note: 'Tolerance metrology & semiconductor feature size' },
        { id: 'in', name: 'Inch', symbol: 'in', factor: 0.0254, note: 'Exact international inch (25.4 mm)' },
        { id: 'ft', name: 'Foot', symbol: 'ft', factor: 0.3048, note: 'Exact 12 international inches' },
        { id: 'yd', name: 'Yard', symbol: 'yd', factor: 0.9144, note: 'Exact 3 feet' },
        { id: 'mi', name: 'Statute Mile', symbol: 'mi', factor: 1609.344, note: 'Exact 5,280 international feet' },
        { id: 'nmi', name: 'Nautical Mile', symbol: 'nmi', factor: 1852, note: '1 arcminute of latitude (aviation & marine)' }
      ]
    },
    mass: {
      id: 'mass',
      name: 'Weight / Mass',
      siBase: 'kg',
      siBaseName: 'kilogram',
      isNonlinear: false,
      defaultA: 'kg',
      defaultB: 'lb',
      defaultVal: 50,
      presets: [
        { label: '50 kg → lb', val: 50, a: 'kg', b: 'lb' },
        { label: '150 lb → kg', val: 150, a: 'lb', b: 'kg' },
        { label: '16 oz → g', val: 16, a: 'oz', b: 'g' },
        { label: '2.5 t → lb', val: 2.5, a: 't', b: 'lb' }
      ],
      units: [
        { id: 'kg', name: 'Kilogram', symbol: 'kg', factor: 1, note: 'SI base unit of mass (Planck constant h)' },
        { id: 'g', name: 'Gram', symbol: 'g', factor: 0.001, note: 'Laboratory stoichiometry & chemical mass' },
        { id: 'mg', name: 'Milligram', symbol: 'mg', factor: 1e-6, note: 'Trace analytical & pharmaceutical dosing' },
        { id: 't', name: 'Metric Tonne', symbol: 't', factor: 1000, note: 'Structural dead loads & freight tonnage' },
        { id: 'lb', name: 'Pound (avdp)', symbol: 'lb', factor: 0.45359237, note: 'Exact international avoirdupois pound' },
        { id: 'oz', name: 'Ounce (avdp)', symbol: 'oz', factor: 0.028349523125, note: '1/16 avoirdupois pound' },
        { id: 'st', name: 'Stone', symbol: 'st', factor: 6.35029318, note: '14 avoirdupois pounds' },
        { id: 'ton', name: 'US Short Ton', symbol: 'ton', factor: 907.18474, note: '2,000 avoirdupois pounds' }
      ]
    },
    temperature: {
      id: 'temperature',
      name: 'Temperature',
      siBase: 'K',
      siBaseName: 'kelvin',
      isNonlinear: true,
      defaultA: 'F',
      defaultB: 'C',
      defaultVal: 98.6,
      presets: [
        { label: '98.6 °F → °C / K', val: 98.6, a: 'F', b: 'C' },
        { label: '0 °C → °F / K', val: 0, a: 'C', b: 'F' },
        { label: '100 °C → °F', val: 100, a: 'C', b: 'F' },
        { label: '298.15 K → °C', val: 298.15, a: 'K', b: 'C' }
      ],
      units: [
        {
          id: 'C', name: 'Celsius', symbol: '°C',
          toBase: function(v) { return v + 273.15; },
          fromBase: function(k) { return k - 273.15; },
          ruleText: 'T(K) = T(°C) + 273.15',
          note: 'Zeroed at water freezing point (273.15 K)'
        },
        {
          id: 'F', name: 'Fahrenheit', symbol: '°F',
          toBase: function(v) { return (v - 32) * 5 / 9 + 273.15; },
          fromBase: function(k) { return (k - 273.15) * 9 / 5 + 32; },
          ruleText: 'T(K) = (T(°F) - 32) × 5/9 + 273.15',
          note: 'US HVAC & clinical reference scale'
        },
        {
          id: 'K', name: 'Kelvin', symbol: 'K',
          toBase: function(v) { return v; },
          fromBase: function(k) { return k; },
          ruleText: 'SI Base (1 K = 1 °C interval)',
          note: 'Absolute thermodynamic scale (0 K = absolute zero)'
        },
        {
          id: 'R', name: 'Rankine', symbol: '°R',
          toBase: function(v) { return v * 5 / 9; },
          fromBase: function(k) { return k * 9 / 5; },
          ruleText: 'T(K) = T(°R) × 5/9',
          note: 'Engineering absolute Fahrenheit scale (0 °R = 0 K)'
        }
      ]
    },
    pressure: {
      id: 'pressure',
      name: 'Pressure',
      siBase: 'Pa',
      siBaseName: 'pascal',
      isNonlinear: false,
      defaultA: 'psi',
      defaultB: 'bar',
      defaultVal: 14.7,
      presets: [
        { label: '14.7 psi (1 atm) → bar', val: 14.7, a: 'psi', b: 'bar' },
        { label: '1 bar → psi / kPa', val: 1, a: 'bar', b: 'psi' },
        { label: '1 atm → Pa', val: 1, a: 'atm', b: 'Pa' },
        { label: '760 mmHg → atm', val: 760, a: 'mmHg', b: 'atm' }
      ],
      units: [
        { id: 'Pa', name: 'Pascal', symbol: 'Pa', factor: 1, note: 'SI base unit (1 N/m² = 1 kg·m⁻¹·s⁻²)' },
        { id: 'kPa', name: 'Kilopascal', symbol: 'kPa', factor: 1000, note: 'HVAC ductwork, aerodynamics, soil pressure' },
        { id: 'MPa', name: 'Megapascal', symbol: 'MPa', factor: 1e6, note: 'Structural steel yield strength & concrete test cylinders' },
        { id: 'bar', name: 'Bar', symbol: 'bar', factor: 100000, note: 'Standard industrial hydraulics & pneumatic compressors' },
        { id: 'mbar', name: 'Millibar / hPa', symbol: 'mbar', factor: 100, note: 'Meteorological barometric pressure tracking' },
        { id: 'psi', name: 'Pound / sq inch', symbol: 'psi', factor: 6894.757293168, note: 'Pounds per square inch (ASME / ANSI piping standard)' },
        { id: 'atm', name: 'Standard Atmosphere', symbol: 'atm', factor: 101325, note: 'Exact physical standard atmospheric pressure' },
        { id: 'mmHg', name: 'Millimeter of Mercury', symbol: 'mmHg', factor: 133.322387415, note: 'Torr vacuum engineering & clinical blood pressure' }
      ]
    },
    energy: {
      id: 'energy',
      name: 'Energy / Work',
      siBase: 'J',
      siBaseName: 'joule',
      isNonlinear: false,
      defaultA: 'kWh',
      defaultB: 'MJ',
      defaultVal: 1,
      presets: [
        { label: '1 kWh → MJ / J', val: 1, a: 'kWh', b: 'MJ' },
        { label: '1000 J → cal', val: 1000, a: 'J', b: 'cal' },
        { label: '1 BTU → kJ', val: 1, a: 'BTU', b: 'kJ' },
        { label: '1 eV → J', val: 1, a: 'eV', b: 'J' }
      ],
      units: [
        { id: 'J', name: 'Joule', symbol: 'J', factor: 1, note: 'SI base unit (1 N·m = 1 W·s = 1 kg·m²·s⁻²)' },
        { id: 'kJ', name: 'Kilojoule', symbol: 'kJ', factor: 1000, note: 'Thermodynamic enthalpy & mechanical work' },
        { id: 'MJ', name: 'Megajoule', symbol: 'MJ', factor: 1e6, note: 'Power utility generation & fuel calorific yield' },
        { id: 'cal', name: 'Calorie (thermochem)', symbol: 'cal', factor: 4.184, note: 'Exact thermochemical calorie standard' },
        { id: 'kcal', name: 'Kilocalorie (food)', symbol: 'kcal', factor: 4184, note: 'Dietary Calorie & combustion calorimetry' },
        { id: 'Wh', name: 'Watt-hour', symbol: 'Wh', factor: 3600, note: 'Battery cell capacity & distributed storage' },
        { id: 'kWh', name: 'Kilowatt-hour', symbol: 'kWh', factor: 3.6e6, note: 'Grid metering & industrial electrical billing' },
        { id: 'BTU', name: 'British Thermal Unit', symbol: 'BTU', factor: 1055.05585262, note: 'ISO 31-4 thermal energy standard' },
        { id: 'eV', name: 'Electronvolt', symbol: 'eV', factor: 1.602176634e-19, note: 'CODATA 2018 exact solid-state physics constant' }
      ]
    },
    currency: {
      id: 'currency',
      name: 'Currency (BOM)',
      siBase: 'USD',
      siBaseName: 'US dollar',
      isNonlinear: false,
      defaultA: 'USD',
      defaultB: 'EUR',
      defaultVal: 1000,
      presets: [
        { label: '1,000 USD → EUR / INR', val: 1000, a: 'USD', b: 'EUR' },
        { label: '500 GBP → USD', val: 500, a: 'GBP', b: 'USD' },
        { label: '10,000 JPY → USD', val: 10000, a: 'JPY', b: 'USD' },
        { label: '1,000 CAD → USD', val: 1000, a: 'CAD', b: 'USD' }
      ],
      units: [
        { id: 'USD', name: 'US Dollar', symbol: '$', factor: 1, note: 'Global reserve baseline for Bill of Materials (BOM)' },
        { id: 'EUR', name: 'Euro', symbol: '€', factor: 1.085, note: 'European Union engineering procurement' },
        { id: 'GBP', name: 'British Pound', symbol: '£', factor: 1.275, note: 'UK manufacturing and aerospace components' },
        { id: 'INR', name: 'Indian Rupee', symbol: '₹', factor: 0.01185, note: 'Engineering outsourcing & hardware tooling' },
        { id: 'JPY', name: 'Japanese Yen', symbol: '¥', factor: 0.00645, note: 'Precision robotics, mechatronics & silicon fabs' },
        { id: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', factor: 0.725, note: 'North American resources & tooling fabrication' },
        { id: 'AUD', name: 'Australian Dollar', symbol: 'A$', factor: 0.655, note: 'Mining equipment & geotechnical components' },
        { id: 'CHF', name: 'Swiss Franc', symbol: 'CHF', factor: 1.135, note: 'Ultra-precision metrology & watchmaking tooling' }
      ]
    }
  };

  class ConversionEngine {
    constructor(customDomains) {
      this.domains = customDomains || DOMAINS;
    }

    getDomain(domainId) {
      return this.domains[domainId] || null;
    }

    getUnit(domainId, unitId) {
      const dom = this.getDomain(domainId);
      if (!dom) return null;
      return dom.units.find(u => u.id === unitId) || dom.units[0];
    }

    roundPrecision(value, decimals) {
      if (!Number.isFinite(value)) return NaN;
      if (Math.abs(value) < Number.EPSILON * 100) return 0;
      if (Math.abs(value) >= 1e15 || (Math.abs(value) > 0 && Math.abs(value) < 1e-7)) {
        return Number(value.toPrecision(Math.max(4, Math.min(12, decimals + 3))));
      }
      const factor = Math.pow(10, decimals);
      const shifted = value * factor;
      const rounded = Math.round(shifted + (shifted >= 0 ? Number.EPSILON : -Number.EPSILON) * Math.max(1, Math.abs(shifted)));
      return rounded / factor;
    }

    validatePhysicalBoundaries(domainId, unitId, value) {
      if (!Number.isFinite(value)) {
        return { valid: false, error: 'Value must be a valid finite number' };
      }
      if (domainId === 'temperature') {
        const u = this.getUnit(domainId, unitId);
        if (u) {
          const kelvin = u.toBase(value);
          if (kelvin < -1e-7) {
            return {
              valid: false,
              warning: true,
              kelvin: kelvin,
              error: `Below Absolute Zero (${value} ${u.symbol} = ${kelvin.toFixed(2)} K < 0 K)`
            };
          }
        }
      }
      return { valid: true };
    }

    convert(domainId, value, fromId, toId) {
      if (!Number.isFinite(value)) return NaN;
      const dom = this.getDomain(domainId);
      if (!dom) return NaN;
      const fromUnit = this.getUnit(domainId, fromId);
      const toUnit = this.getUnit(domainId, toId);
      if (!fromUnit || !toUnit) return NaN;
      if (fromUnit.id === toUnit.id) return value;

      if (dom.isNonlinear) {
        const baseK = fromUnit.toBase(value);
        return toUnit.fromBase(baseK);
      }
      const siVal = value * fromUnit.factor;
      return siVal / toUnit.factor;
    }

    getSiBaseValue(domainId, value, fromId) {
      const dom = this.getDomain(domainId);
      const u = this.getUnit(domainId, fromId);
      if (!dom || !u || !Number.isFinite(value)) return NaN;
      return dom.isNonlinear ? u.toBase(value) : value * u.factor;
    }

    buildTransferExpression(domainId, fromId, toId) {
      const dom = this.getDomain(domainId);
      const fromUnit = this.getUnit(domainId, fromId);
      const toUnit = this.getUnit(domainId, toId);
      if (!dom || !fromUnit || !toUnit) return '';
      if (dom.isNonlinear) {
        return `${fromUnit.ruleText} · ${toUnit.ruleText}`;
      }
      const ratio = fromUnit.factor / toUnit.factor;
      const ratioStr = Math.abs(ratio) < 1e-4 || Math.abs(ratio) >= 1e6
        ? ratio.toExponential(5)
        : String(this.roundPrecision(ratio, 7));
      return `1 ${fromUnit.symbol} = ${ratioStr} ${toUnit.symbol} (via SI ${dom.siBase})`;
    }

    formatDisplay(value, options = {}) {
      if (!Number.isFinite(value)) return '—';
      if (Math.abs(value) < 1e-14) return '0';

      const sciNotation = options.sciNotation || false;
      const precision = options.precision || '4';

      if (sciNotation) {
        const expDigits = precision === 'auto' ? 4 : parseInt(precision, 10);
        return value.toExponential(Math.max(1, Math.min(8, expDigits)));
      }

      if (Math.abs(value) >= 1e12 || (Math.abs(value) > 0 && Math.abs(value) < 1e-5)) {
        return value.toExponential(4);
      }

      const dec = precision === 'auto'
        ? (Math.abs(value) >= 1000 ? 2 : Math.abs(value) >= 1 ? 4 : 6)
        : parseInt(precision, 10);

      const clean = this.roundPrecision(value, dec);
      if (options.forceRawString) {
        return String(clean);
      }
      return clean.toLocaleString('en-US', {
        maximumFractionDigits: dec,
        minimumFractionDigits: 0
      });
    }

    buildShareSnippet(domainId, valA, unitAId, unitBId, options = {}) {
      const dom = this.getDomain(domainId);
      const uA = this.getUnit(domainId, unitAId);
      const uB = this.getUnit(domainId, unitBId);
      if (!dom || !uA || !uB || !Number.isFinite(valA)) return '';

      const valB = this.convert(domainId, valA, uA.id, uB.id);
      const parts = [
        `${this.formatDisplay(valA, options)} ${uA.symbol}`,
        `${this.formatDisplay(valB, options)} ${uB.symbol}`
      ];

      if (uA.id !== dom.siBase && uB.id !== dom.siBase) {
        const baseVal = this.getSiBaseValue(domainId, valA, uA.id);
        const baseUnit = this.getUnit(domainId, dom.siBase);
        if (baseUnit) {
          parts.push(`${this.formatDisplay(baseVal, options)} ${baseUnit.symbol}`);
        }
      }
      return parts.join(' = ');
    }

    evaluateCustomFormula(formula, inputVal) {
      const num = parseFloat(inputVal);
      if (!Number.isFinite(num)) return NaN;
      return (num * formula.slope) + formula.offset;
    }
  }

  return {
    DOMAINS,
    ConversionEngine,
    engine: new ConversionEngine()
  };
});
