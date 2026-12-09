import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TRAVIX_THEMES,
  UNIT_CATEGORIES,
  getCategoryById,
  convertUnitValue,
  WORLD_CURRENCIES,
  convertCurrencyAmount,
  evaluateRateAlerts,
  haversineDistanceKm,
  calculateBearingDegrees,
  bearingToCardinal,
  buildGoogleMapsDirectionsUrl,
  evaluateExpression,
  computePercentageCases,
  HANDY_TOOLS_CATALOG,
  PERIODIC_ELEMENTS,
  calculateResistorCode,
  decodeCapacitorCode,
  convertWireGauge,
  textToMorse,
  morseToText,
  parseChemicalMolarMass,
  computeIpv4Cidr,
  hexToRgbAndHsl,
  generateSecurePassword,
  FINANCE_CALCULATORS,
  MATH_CALCULATORS,
} from '../src/index.js';

test('Themes: exactly 18 unique themes starting with Deep Sea #00D4FF / #020024', () => {
  assert.equal(TRAVIX_THEMES.length, 18);
  assert.equal(new Set(TRAVIX_THEMES.map((t) => t.id)).size, 18);
  assert.equal(TRAVIX_THEMES[0].primary, '#00D4FF');
  assert.equal(TRAVIX_THEMES[0].bgStart, '#020024');
  assert.equal(TRAVIX_THEMES[0].secondary, '#006B91');
  assert.equal(TRAVIX_THEMES[0].cardBg, '#071B36');
});

test('Unit Converter: exactly 87 unique categories with accurate conversions', () => {
  assert.equal(UNIT_CATEGORIES.length, 87);
  assert.equal(new Set(UNIT_CATEGORIES.map((c) => c.id)).size, 87);

  for (const cat of UNIT_CATEGORIES) {
    assert.ok(cat.units.length >= 2, `Category ${cat.id} should have at least 2 units`);
  }

  assert.equal(convertUnitValue(1, 'km', 'm', getCategoryById('length')).text, '1000');
  assert.equal(convertUnitValue(100, 'C', 'F', getCategoryById('temperature')).text, '212');
  assert.equal(convertUnitValue(0, 'C', 'K', getCategoryById('temperature')).text, '273.15');
  assert.equal(convertUnitValue(10, 'kml', 'L100km', getCategoryById('fuel-consumption')).text, '10');
  assert.equal(convertUnitValue('FF', 'hex', 'dec', getCategoryById('number-base')).text, '255');
  assert.equal(convertUnitValue('1010', 'bin', 'hex', getCategoryById('number-base')).text, 'A');
});

test('Currency Converter: exactly 145 world currencies & cross-rate math', () => {
  assert.equal(WORLD_CURRENCIES.length, 145);
  assert.equal(new Set(WORLD_CURRENCIES.map((c) => c.code)).size, 145);

  const mockRates = { base: 'USD', rates: { USD: 1, INR: 84, EUR: 0.92 } };
  const usdToInr = convertCurrencyAmount(100, 'USD', 'INR', mockRates);
  assert.equal(usdToInr.value, 8400);

  const eurToInr = convertCurrencyAmount(92, 'EUR', 'INR', mockRates);
  assert.ok(Math.abs(eurToInr.value - 8400) < 1e-6);

  const alerts = evaluateRateAlerts(
    [{ id: 'a1', from: 'USD', to: 'INR', condition: 'above', targetRate: 83.5, active: true }],
    mockRates
  );
  assert.equal(alerts.length, 1);
});

test('Navigation math: Haversine, bearing & Google Maps URL', () => {
  const d = haversineDistanceKm(28.6139, 77.209, 19.076, 72.8777); // Delhi -> Mumbai ~1148 km
  assert.ok(d > 1130 && d < 1170);
  const b = calculateBearingDegrees(0, 0, 0, 1);
  assert.equal(Math.round(b), 90);
  assert.equal(bearingToCardinal(90), 'E');
  const url = buildGoogleMapsDirectionsUrl({ lat: 12.97, lng: 77.59 }, { lat: 13.08, lng: 80.27 }, 'driving');
  assert.ok(url.includes('google.com/maps/dir/'));
});

test('Calculator: safe expression evaluation & percentage solver', () => {
  assert.ok(Math.abs(evaluateExpression('sin(30) + sqrt(144)', { angleMode: 'DEG' }) - 12.5) < 1e-9);
  assert.equal(evaluateExpression('5! + 2^3'), 128);
  assert.equal(evaluateExpression('200 * 15%'), 30);
  assert.throws(() => evaluateExpression('10 / 0'), /Division by zero/);

  const pct = computePercentageCases(25, 400);
  assert.equal(pct.percentOf, 100);
});

test('48 Handy Tools & 118 Periodic Elements', () => {
  assert.equal(HANDY_TOOLS_CATALOG.length, 48);
  assert.equal(new Set(HANDY_TOOLS_CATALOG.map((t) => t.id)).size, 48);
  assert.equal(PERIODIC_ELEMENTS.length, 118);

  assert.equal(calculateResistorCode({ bands: 4, b1: 'brown', b2: 'black', mult: 'red', tol: 'gold' }).ohms, 1000);
  assert.equal(decodeCapacitorCode('104K').nF, 100);
  assert.ok(Math.abs(convertWireGauge(18, 'AWG').diameterMm - 1.0237) < 0.01);
  assert.equal(morseToText(textToMorse('TRAVIX 2026')), 'TRAVIX 2026');
  assert.ok(Math.abs(parseChemicalMolarMass('H2O').totalMass - 18.015) < 0.01);
  assert.equal(computeIpv4Cidr('192.168.1.10', 24).usableHosts, 254);
  assert.equal(hexToRgbAndHsl('#00D4FF').r, 0);
  assert.equal(generateSecurePassword({ length: 20 }).password.length, 20);
});

test('20 Finance Calculators & 22 Mathematics Calculators', () => {
  assert.equal(FINANCE_CALCULATORS.length, 20);
  assert.equal(new Set(FINANCE_CALCULATORS.map((f) => f.id)).size, 20);
  for (const calc of FINANCE_CALCULATORS) {
    const defaults = Object.fromEntries(calc.fields.map((f) => [f.key, f.defaultValue]));
    const res = calc.compute(defaults);
    assert.ok(res.primaryValue && res.primaryValue !== '—', `Finance ${calc.id} failed`);
  }

  assert.equal(MATH_CALCULATORS.length, 22);
  assert.equal(new Set(MATH_CALCULATORS.map((m) => m.id)).size, 22);
  for (const calc of MATH_CALCULATORS) {
    const defaults = Object.fromEntries(calc.fields.map((f) => [f.key, f.defaultValue]));
    const res = calc.compute(defaults);
    assert.ok(res.primaryValue, `Math ${calc.id} failed`);
  }
});
