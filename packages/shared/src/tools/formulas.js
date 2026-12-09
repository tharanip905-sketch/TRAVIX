import { ELEMENT_MASS_MAP } from './periodic-elements.js';

export const RESISTOR_COLORS = [
  { id: 'black', label: 'Black', hex: '#111827', digit: 0, mult: 1 },
  { id: 'brown', label: 'Brown', hex: '#78350F', digit: 1, mult: 10, tol: 1 },
  { id: 'red', label: 'Red', hex: '#DC2626', digit: 2, mult: 100, tol: 2 },
  { id: 'orange', label: 'Orange', hex: '#F97316', digit: 3, mult: 1000 },
  { id: 'yellow', label: 'Yellow', hex: '#EAB308', digit: 4, mult: 10000 },
  { id: 'green', label: 'Green', hex: '#16A34A', digit: 5, mult: 100000, tol: 0.5 },
  { id: 'blue', label: 'Blue', hex: '#2563EB', digit: 6, mult: 1000000, tol: 0.25 },
  { id: 'violet', label: 'Violet', hex: '#7C3AED', digit: 7, mult: 10000000, tol: 0.1 },
  { id: 'grey', label: 'Grey', hex: '#6B7280', digit: 8, mult: 100000000, tol: 0.05 },
  { id: 'white', label: 'White', hex: '#F9FAFB', digit: 9, mult: 1000000000 },
  { id: 'gold', label: 'Gold', hex: '#D97706', mult: 0.1, tol: 5 },
  { id: 'silver', label: 'Silver', hex: '#9CA3AF', mult: 0.01, tol: 10 },
];

export function calculateResistorCode({ bands = 4, b1 = 'brown', b2 = 'black', b3 = 'black', mult = 'red', tol = 'gold' }) {
  const map = Object.fromEntries(RESISTOR_COLORS.map((c) => [c.id, c]));
  const d1 = map[b1]?.digit ?? 0;
  const d2 = map[b2]?.digit ?? 0;
  const d3 = map[b3]?.digit ?? 0;
  const m = map[mult]?.mult ?? 1;
  const t = map[tol]?.tol ?? 5;
  const ohms = (bands === 5 ? d1 * 100 + d2 * 10 + d3 : d1 * 10 + d2) * m;

  let formatted = `${ohms} Ω`;
  if (ohms >= 1e6) formatted = `${+(ohms / 1e6).toPrecision(4)} MΩ`;
  else if (ohms >= 1e3) formatted = `${+(ohms / 1e3).toPrecision(4)} kΩ`;
  return { ohms, formatted, tolerancePct: t };
}

const CAP_TOLERANCES = {
  B: '±0.1 pF', C: '±0.25 pF', D: '±0.5 pF', F: '±1%', G: '±2%',
  J: '±5%', K: '±10%', M: '±20%', Z: '+80% / -20%',
};

export function decodeCapacitorCode(codeStr) {
  const clean = String(codeStr || '').trim().toUpperCase();
  const match = /^(\d{2})(\d)([A-Z])?$/.exec(clean);
  if (!match) return { error: 'Enter 3 digits + optional tolerance letter (e.g. 104K, 473J, 222)' };
  const sig = parseInt(match[1], 10);
  const exp = parseInt(match[2], 10);
  const pF = exp >= 8 ? sig * Math.pow(10, exp - 10) : sig * Math.pow(10, exp);
  const nF = pF / 1000;
  const uF = pF / 1e6;
  return {
    pF,
    nF,
    uF,
    tolerance: match[3] ? CAP_TOLERANCES[match[3]] || 'Unknown letter' : 'Unspecified',
  };
}

// Standard AWG & SWG diameter in mm
export const SWG_DIAMETER_MM = {
  0: 8.230, 1: 7.620, 2: 7.010, 3: 6.401, 4: 5.893, 5: 5.385, 6: 4.877, 7: 4.470,
  8: 4.064, 9: 3.658, 10: 3.251, 11: 2.946, 12: 2.642, 13: 2.337, 14: 2.032, 15: 1.829,
  16: 1.626, 17: 1.422, 18: 1.219, 19: 1.016, 20: 0.914, 21: 0.813, 22: 0.711, 23: 0.610,
  24: 0.559, 25: 0.508, 26: 0.457, 27: 0.417, 28: 0.376, 29: 0.345, 30: 0.315,
};

export function convertWireGauge(gaugeNum, standard = 'AWG') {
  const n = parseInt(gaugeNum, 10);
  if (Number.isNaN(n)) return null;
  let diameterMm;
  if (standard === 'AWG') {
    if (n < 0 || n > 40) return null;
    diameterMm = 0.127 * Math.pow(92, (36 - n) / 39);
  } else {
    diameterMm = SWG_DIAMETER_MM[n];
    if (!diameterMm) return null;
  }
  const areaMm2 = Math.PI * (diameterMm / 2) ** 2;
  const diameterIn = diameterMm / 25.4;
  const copperOhmPerKm = (0.017241 / areaMm2) * 1000;
  return {
    gauge: n,
    standard,
    diameterMm,
    diameterIn,
    areaMm2,
    copperOhmPerKm,
  };
}

export const MORSE_MAP = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '/': '-..-.', '-': '-....-',
};

const REVERSE_MORSE = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

export function textToMorse(text) {
  return String(text || '')
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.split('').map((ch) => MORSE_MAP[ch] || '').filter(Boolean).join(' '))
    .join(' / ');
}

export function morseToText(morse) {
  return String(morse || '')
    .trim()
    .split(/\s*\/\s*/)
    .map((word) => word.trim().split(/\s+/).map((sym) => REVERSE_MORSE[sym] || '').join(''))
    .join(' ');
}

export function parseChemicalMolarMass(formula) {
  const tokens = String(formula || '').trim().match(/([A-Z][a-z]*|\d+|\(|\))/g);
  if (!tokens) throw new Error('Enter a valid chemical formula (e.g. H2SO4, C6H12O6)');
  const stack = [{}];
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok === '(') {
      stack.push({});
      i++;
    } else if (tok === ')') {
      if (stack.length < 2) throw new Error('Mismatched parentheses');
      const group = stack.pop();
      i++;
      const mult = tokens[i] && /^\d+$/.test(tokens[i]) ? parseInt(tokens[i++], 10) : 1;
      const top = stack[stack.length - 1];
      for (const [el, count] of Object.entries(group)) {
        top[el] = (top[el] || 0) + count * mult;
      }
    } else if (/^[A-Z][a-z]*$/.test(tok)) {
      if (!ELEMENT_MASS_MAP[tok]) throw new Error(`Unknown element symbol "${tok}"`);
      i++;
      const count = tokens[i] && /^\d+$/.test(tokens[i]) ? parseInt(tokens[i++], 10) : 1;
      const top = stack[stack.length - 1];
      top[tok] = (top[tok] || 0) + count;
    } else {
      throw new Error(`Unexpected token "${tok}"`);
    }
  }
  if (stack.length !== 1) throw new Error('Unclosed parenthesis');
  const counts = stack[0];
  let totalMass = 0;
  const breakdown = Object.entries(counts).map(([symbol, count]) => {
    const contrib = ELEMENT_MASS_MAP[symbol] * count;
    totalMass += contrib;
    return { symbol, count, atomicMass: ELEMENT_MASS_MAP[symbol], subtotal: contrib };
  });
  return { totalMass, breakdown };
}

export function computeIpv4Cidr(ipStr, prefixLen) {
  const parts = String(ipStr || '').trim().split('.').map(Number);
  const prefix = parseInt(prefixLen, 10);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255) || Number.isNaN(prefix) || prefix < 0 || prefix > 32) {
    return { error: 'Enter valid IPv4 (e.g. 192.168.1.10) and CIDR /0–/32' };
  }
  const ipInt = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | (~maskInt >>> 0)) >>> 0;
  const intToIp = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  const totalAddresses = 2 ** (32 - prefix);
  const usableHosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : totalAddresses - 2;
  return {
    network: intToIp(networkInt),
    broadcast: intToIp(broadcastInt),
    subnetMask: intToIp(maskInt),
    firstHost: prefix >= 31 ? intToIp(networkInt) : intToIp(networkInt + 1),
    lastHost: prefix >= 31 ? intToIp(broadcastInt) : intToIp(broadcastInt - 1),
    totalAddresses,
    usableHosts,
  };
}

export function hexToRgbAndHsl(hexStr) {
  const clean = String(hexStr || '').trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  const relLum = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * relLum(r) + 0.7152 * relLum(g) + 0.0722 * relLum(b);
  const contrastWhite = (1.05) / (lum + 0.05);
  const contrastBlack = (lum + 0.05) / 0.05;
  return {
    hex: `#${clean.toUpperCase()}`,
    r, g, b,
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
    contrastWhite: +contrastWhite.toFixed(2),
    contrastBlack: +contrastBlack.toFixed(2),
  };
}

export function generateSecurePassword({ length = 16, upper = true, lower = true, digits = true, symbols = true }) {
  let pool = '';
  if (upper) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  if (lower) pool += 'abcdefghijkmnopqrstuvwxyz';
  if (digits) pool += '23456789';
  if (symbols) pool += '!@#$%^&*()-_=+[]{}';
  if (!pool) pool = 'abcdefghijkmnopqrstuvwxyz23456789';
  const len = Math.max(4, Math.min(128, Number(length) || 16));
  const buf = new Uint32Array(len);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < len; i++) buf[i] = Math.floor(Math.random() * 0xffffffff);
  }
  let out = '';
  for (let i = 0; i < len; i++) out += pool[buf[i] % pool.length];
  const entropyBits = len * Math.log2(pool.length);
  return { password: out, entropyBits: +entropyBits.toFixed(1) };
}
