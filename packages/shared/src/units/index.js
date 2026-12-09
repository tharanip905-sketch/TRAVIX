import { COMMON_CATEGORIES } from './categories-common.js';
import { ELECTRICAL_CATEGORIES } from './categories-electrical.js';
import { ENGINEERING_CATEGORIES } from './categories-engineering.js';
import { SCIENCE_MEDICAL_COOKING_CATEGORIES } from './categories-science-medical-cooking.js';

export const UNIT_CATEGORIES = [
  ...COMMON_CATEGORIES,
  ...ELECTRICAL_CATEGORIES,
  ...ENGINEERING_CATEGORIES,
  ...SCIENCE_MEDICAL_COOKING_CATEGORIES,
];

export const UNIT_GROUPS = Array.from(new Set(UNIT_CATEGORIES.map((c) => c.group)));

export function getCategoryById(categoryId) {
  return UNIT_CATEGORIES.find((c) => c.id === categoryId) || UNIT_CATEGORIES[0];
}

export function formatConvertedNumber(num, precision = 6) {
  if (typeof num !== 'number' || !Number.isFinite(num)) return 'Invalid';
  if (num === 0) return '0';
  const abs = Math.abs(num);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
    return num.toExponential(Math.min(precision, 8));
  }
  const rounded = Number(num.toPrecision(Math.max(4, precision + 2)));
  return Number.isInteger(rounded) ? rounded.toString() : parseFloat(rounded.toFixed(precision)).toString();
}

export function convertUnitValue(rawInput, fromId, toId, category, customUnits = []) {
  const mergedUnits = [
    ...category.units,
    ...customUnits.filter((cu) => cu.categoryId === category.id),
  ];
  const fromUnit = mergedUnits.find((u) => u.id === fromId) || mergedUnits[0];
  const toUnit = mergedUnits.find((u) => u.id === toId) || mergedUnits[1] || mergedUnits[0];

  if (category.kind === 'radix' && typeof category.convertText === 'function') {
    const res = category.convertText(rawInput, fromUnit.id, toUnit.id);
    return {
      text: res.text,
      numericValue: res.value ?? null,
      error: !!res.error,
      formula: res.formula,
      fromUnit,
      toUnit,
    };
  }

  const val = typeof rawInput === 'number' ? rawInput : parseFloat(String(rawInput).trim());
  if (rawInput === '' || rawInput === null || rawInput === undefined || Number.isNaN(val) || !Number.isFinite(val)) {
    return {
      text: '',
      numericValue: null,
      error: rawInput !== '' && rawInput !== undefined && rawInput !== null,
      formula: 'Enter a valid numeric value',
      fromUnit,
      toUnit,
    };
  }

  if (fromUnit.id === toUnit.id) {
    return {
      text: formatConvertedNumber(val, 8),
      numericValue: val,
      error: false,
      formula: `${fromUnit.symbol} = ${toUnit.symbol} (1:1 identity)`,
      fromUnit,
      toUnit,
    };
  }

  if (category.kind === 'custom' && typeof category.convert === 'function') {
    const res = category.convert(val, fromUnit.id, toUnit.id);
    return {
      text: formatConvertedNumber(res.value, 6),
      numericValue: res.value,
      error: false,
      formula: res.formula,
      fromUnit,
      toUnit,
    };
  }

  // Standard linear conversion via base unit
  const baseVal = val * fromUnit.factor;
  const outVal = baseVal / toUnit.factor;
  const ratio = fromUnit.factor / toUnit.factor;
  const formula = `1 ${fromUnit.symbol} = ${formatConvertedNumber(ratio, 6)} ${toUnit.symbol}  |  Result = Value × ${formatConvertedNumber(ratio, 6)}`;

  return {
    text: formatConvertedNumber(outVal, 6),
    numericValue: outVal,
    error: false,
    formula,
    fromUnit,
    toUnit,
  };
}
