const gcdTwo = (a, b) => {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
};

const lcmTwo = (a, b) => {
  const x = Math.abs(Math.trunc(a));
  const y = Math.abs(Math.trunc(b));
  if (x === 0 || y === 0) return 0;
  return (x / gcdTwo(x, y)) * y;
};

const parseNumberList = (text) =>
  String(text || '')
    .split(/[\s,;]+/)
    .map(Number)
    .filter((n) => Number.isFinite(n));

const factorialBigInt = (n) => {
  if (!Number.isInteger(n) || n < 0 || n > 200) return null;
  let res = 1n;
  for (let i = 2n; i <= BigInt(n); i++) res *= i;
  return res;
};

const nCrNum = (n, r) => {
  if (!Number.isInteger(n) || !Number.isInteger(r) || r < 0 || n < 0 || r > n) return null;
  let k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) res = (res * (n - k + i)) / i;
  return Math.round(res);
};

const nPrNum = (n, r) => {
  if (!Number.isInteger(n) || !Number.isInteger(r) || r < 0 || n < 0 || r > n) return null;
  let res = 1;
  for (let i = 0; i < r; i++) res *= n - i;
  return res;
};

const fmt = (n, d = 6) => {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '—';
  return Number.isInteger(n) ? n.toLocaleString() : parseFloat(n.toFixed(d)).toString();
};

export const MATH_CALCULATORS = [
  {
    id: 'percentage',
    name: '1. Percentage Calculator',
    description: 'Percentage of a value, percentage share, and increase/decrease.',
    formula: 'P% of Y = (P / 100) × Y',
    fields: [
      { key: 'a', label: 'Percentage / Part (X)', type: 'number', defaultValue: '20' },
      { key: 'b', label: 'Base / Whole (Y)', type: 'number', defaultValue: '250' },
    ],
    compute: ({ a, b }) => {
      const x = parseFloat(a) || 0, y = parseFloat(b) || 0;
      return {
        primaryLabel: `${x}% of ${y}`,
        primaryValue: fmt((x / 100) * y),
        metrics: [
          { label: `${x} is what % of ${y}`, value: y !== 0 ? `${fmt((x / y) * 100)}%` : 'Undefined' },
          { label: `${y} + ${x}%`, value: fmt(y * (1 + x / 100)) },
          { label: `${y} − ${x}%`, value: fmt(y * (1 - x / 100)) },
        ],
      };
    },
  },
  {
    id: 'fractions',
    name: '2. Fractions Calculator',
    description: 'Add, subtract, multiply, divide & simplify fractions a/b and c/d.',
    formula: 'a/b + c/d = (ad + bc) / bd (reduced by GCD)',
    fields: [
      { key: 'a', label: 'Numerator 1 (a)', type: 'number', defaultValue: '3' },
      { key: 'b', label: 'Denominator 1 (b)', type: 'number', defaultValue: '4' },
      { key: 'c', label: 'Numerator 2 (c)', type: 'number', defaultValue: '5' },
      { key: 'd', label: 'Denominator 2 (d)', type: 'number', defaultValue: '6' },
    ],
    compute: ({ a, b, c, d }) => {
      const n1 = Math.trunc(parseFloat(a) || 0), d1 = Math.trunc(parseFloat(b) || 1);
      const n2 = Math.trunc(parseFloat(c) || 0), d2 = Math.trunc(parseFloat(d) || 1);
      if (d1 === 0 || d2 === 0) return { primaryLabel: 'Error', primaryValue: 'Denominator cannot be 0', metrics: [] };
      const simplify = (num, den) => {
        if (den === 0) return 'Undefined';
        const sign = den < 0 ? -1 : 1;
        const g = gcdTwo(num, den) || 1;
        return `${(num * sign) / g}/${(den * sign) / g}`;
      };
      const sumN = n1 * d2 + n2 * d1, sumD = d1 * d2;
      const diffN = n1 * d2 - n2 * d1;
      return {
        primaryLabel: `Sum (${n1}/${d1} + ${n2}/${d2})`,
        primaryValue: `${simplify(sumN, sumD)} (${fmt(sumN / sumD)})`,
        metrics: [
          { label: 'Difference', value: simplify(diffN, sumD) },
          { label: 'Product', value: simplify(n1 * n2, d1 * d2) },
          { label: 'Quotient', value: simplify(n1 * d2, d1 * n2) },
        ],
      };
    },
  },
  {
    id: 'algebra',
    name: '3. Algebra Linear Solver',
    description: 'Solve linear equation ax + b = cx + d for x.',
    formula: 'x = (d − b) / (a − c)',
    fields: [
      { key: 'a', label: 'Left Coeff (a)', type: 'number', defaultValue: '5' },
      { key: 'b', label: 'Left Const (b)', type: 'number', defaultValue: '-3' },
      { key: 'c', label: 'Right Coeff (c)', type: 'number', defaultValue: '2' },
      { key: 'd', label: 'Right Const (d)', type: 'number', defaultValue: '12' },
    ],
    compute: ({ a, b, c, d }) => {
      const A = parseFloat(a) || 0, B = parseFloat(b) || 0, C = parseFloat(c) || 0, D = parseFloat(d) || 0;
      const denom = A - C;
      if (denom === 0) {
        return {
          primaryLabel: 'Solution',
          primaryValue: B === D ? 'Infinite solutions (Identity)' : 'No solution (Parallel)',
          metrics: [],
        };
      }
      const x = (D - B) / denom;
      return {
        primaryLabel: `${A}x + (${B}) = ${C}x + (${D})`,
        primaryValue: `x = ${fmt(x)}`,
        metrics: [
          { label: 'Left-hand check', value: fmt(A * x + B) },
          { label: 'Right-hand check', value: fmt(C * x + D) },
        ],
      };
    },
  },
  {
    id: 'geometry',
    name: '4. Geometry (Circle & Regular Polygon)',
    description: 'Radius/diameter circle & n-sided regular polygon properties.',
    formula: 'Circle A = πr², C = 2πr; Polygon Interior = (n−2)×180°/n',
    fields: [
      { key: 'r', label: 'Radius / Side Length', type: 'number', defaultValue: '10' },
      { key: 'n', label: 'Polygon Sides (n ≥ 3)', type: 'number', defaultValue: '6' },
    ],
    compute: ({ r, n }) => {
      const rad = Math.max(0, parseFloat(r) || 0);
      const sides = Math.max(3, Math.trunc(parseFloat(n) || 6));
      const polyArea = (sides * rad * rad) / (4 * Math.tan(Math.PI / sides));
      return {
        primaryLabel: `Circle Area (r = ${rad})`,
        primaryValue: fmt(Math.PI * rad * rad),
        metrics: [
          { label: 'Circumference', value: fmt(2 * Math.PI * rad) },
          { label: `${sides}-gon Area (side=${rad})`, value: fmt(polyArea) },
          { label: 'Interior Angle', value: `${fmt(((sides - 2) * 180) / sides)}°` },
        ],
      };
    },
  },
  {
    id: 'statistics',
    name: '5. Statistics Summary',
    description: 'Complete descriptive statistics for a numeric dataset.',
    formula: 'Mean, Range, Variance, Sample & Population Std Dev',
    fields: [{ key: 'data', label: 'Dataset (comma or space separated)', type: 'text', defaultValue: '12, 15, 18, 22, 22, 27, 30' }],
    compute: ({ data }) => {
      const nums = parseNumberList(data).sort((x, y) => x - y);
      if (nums.length === 0) return { primaryLabel: 'Statistics', primaryValue: 'Enter numbers', metrics: [] };
      const sum = nums.reduce((s, v) => s + v, 0);
      const mean = sum / nums.length;
      const popVar = nums.reduce((s, v) => s + (v - mean) ** 2, 0) / nums.length;
      const sampVar = nums.length > 1 ? nums.reduce((s, v) => s + (v - mean) ** 2, 0) / (nums.length - 1) : 0;
      return {
        primaryLabel: `Mean (n = ${nums.length})`,
        primaryValue: fmt(mean),
        metrics: [
          { label: 'Sum', value: fmt(sum) },
          { label: 'Min / Max', value: `${nums[0]} / ${nums[nums.length - 1]}` },
          { label: 'Range', value: fmt(nums[nums.length - 1] - nums[0]) },
          { label: 'Sample Std Dev (s)', value: fmt(Math.sqrt(sampVar)) },
          { label: 'Pop. Std Dev (σ)', value: fmt(Math.sqrt(popVar)) },
        ],
      };
    },
  },
  {
    id: 'gcd',
    name: '6. GCD (Greatest Common Divisor)',
    description: 'Compute greatest common divisor of two or more integers.',
    formula: 'Euclidean Algorithm: gcd(a, b) = gcd(b, a mod b)',
    fields: [{ key: 'nums', label: 'Integers (comma separated)', type: 'text', defaultValue: '48, 180, 72' }],
    compute: ({ nums }) => {
      const arr = parseNumberList(nums).map((n) => Math.trunc(n)).filter((n) => n !== 0);
      if (arr.length === 0) return { primaryLabel: 'GCD', primaryValue: 'Enter non-zero integers', metrics: [] };
      const g = arr.reduce((acc, v) => gcdTwo(acc, v));
      return {
        primaryLabel: 'Greatest Common Divisor',
        primaryValue: String(g),
        metrics: [{ label: 'Inputs Count', value: String(arr.length) }],
      };
    },
  },
  {
    id: 'lcm',
    name: '7. LCM (Least Common Multiple)',
    description: 'Compute least common multiple of two or more integers.',
    formula: 'lcm(a, b) = |a × b| / gcd(a, b)',
    fields: [{ key: 'nums', label: 'Integers (comma separated)', type: 'text', defaultValue: '12, 18, 30' }],
    compute: ({ nums }) => {
      const arr = parseNumberList(nums).map((n) => Math.trunc(n));
      if (arr.length === 0) return { primaryLabel: 'LCM', primaryValue: 'Enter integers', metrics: [] };
      const l = arr.reduce((acc, v) => lcmTwo(acc, v));
      return {
        primaryLabel: 'Least Common Multiple',
        primaryValue: l.toLocaleString(),
        metrics: [{ label: 'Inputs Count', value: String(arr.length) }],
      };
    },
  },
  {
    id: 'permutations',
    name: '8. Permutations (nPr)',
    description: 'Number of ordered arrangements of r items from n items.',
    formula: 'P(n, r) = n! / (n − r)!',
    fields: [
      { key: 'n', label: 'Total Items (n)', type: 'number', defaultValue: '10' },
      { key: 'r', label: 'Selected Items (r)', type: 'number', defaultValue: '4' },
    ],
    compute: ({ n, r }) => {
      const nv = Math.trunc(parseFloat(n) || 0), rv = Math.trunc(parseFloat(r) || 0);
      const val = nPrNum(nv, rv);
      return {
        primaryLabel: `P(${nv}, ${rv})`,
        primaryValue: val !== null ? val.toLocaleString() : 'Require 0 ≤ r ≤ n',
        metrics: [{ label: 'With Repetition (n^r)', value: nv >= 0 && rv >= 0 ? Math.pow(nv, rv).toLocaleString() : '—' }],
      };
    },
  },
  {
    id: 'combinations',
    name: '9. Combinations (nCr)',
    description: 'Number of unordered subsets of r items from n items.',
    formula: 'C(n, r) = n! / (r! × (n − r)!)',
    fields: [
      { key: 'n', label: 'Total Items (n)', type: 'number', defaultValue: '10' },
      { key: 'r', label: 'Chosen Items (r)', type: 'number', defaultValue: '4' },
    ],
    compute: ({ n, r }) => {
      const nv = Math.trunc(parseFloat(n) || 0), rv = Math.trunc(parseFloat(r) || 0);
      const val = nCrNum(nv, rv);
      return {
        primaryLabel: `C(${nv}, ${rv})`,
        primaryValue: val !== null ? val.toLocaleString() : 'Require 0 ≤ r ≤ n',
        metrics: [{ label: 'Pascal Symmetry C(n, n−r)', value: val !== null ? val.toLocaleString() : '—' }],
      };
    },
  },
  {
    id: 'average',
    name: '10. Average (Mean) Calculator',
    description: 'Arithmetic, Geometric, and Harmonic means.',
    formula: 'Arithmetic = Σx / n; Geometric = (Πx)^(1/n)',
    fields: [{ key: 'data', label: 'Numbers (comma separated)', type: 'text', defaultValue: '10, 20, 40, 80' }],
    compute: ({ data }) => {
      const arr = parseNumberList(data);
      if (arr.length === 0) return { primaryLabel: 'Average', primaryValue: 'Enter numbers', metrics: [] };
      const arith = arr.reduce((s, v) => s + v, 0) / arr.length;
      const allPos = arr.every((v) => v > 0);
      const geom = allPos ? Math.pow(arr.reduce((p, v) => p * v, 1), 1 / arr.length) : null;
      const harm = allPos ? arr.length / arr.reduce((s, v) => s + 1 / v, 0) : null;
      return {
        primaryLabel: 'Arithmetic Mean',
        primaryValue: fmt(arith),
        metrics: [
          { label: 'Geometric Mean', value: geom !== null ? fmt(geom) : 'N/A (needs > 0)' },
          { label: 'Harmonic Mean', value: harm !== null ? fmt(harm) : 'N/A (needs > 0)' },
        ],
      };
    },
  },
  {
    id: 'median',
    name: '11. Median Calculator',
    description: 'Middle value of an ordered dataset & quartiles.',
    formula: 'Middle element (odd n) or average of two middle elements (even n)',
    fields: [{ key: 'data', label: 'Numbers (comma separated)', type: 'text', defaultValue: '7, 14, 3, 21, 9, 12' }],
    compute: ({ data }) => {
      const arr = parseNumberList(data).sort((a, b) => a - b);
      if (arr.length === 0) return { primaryLabel: 'Median', primaryValue: 'Enter numbers', metrics: [] };
      const mid = Math.floor(arr.length / 2);
      const med = arr.length % 2 === 0 ? (arr[mid - 1] + arr[mid]) / 2 : arr[mid];
      return {
        primaryLabel: 'Median',
        primaryValue: fmt(med),
        metrics: [{ label: 'Sorted Order', value: arr.join(', ') }],
      };
    },
  },
  {
    id: 'mode',
    name: '12. Mode Calculator',
    description: 'Most frequently occurring value(s) in a dataset.',
    formula: 'argmax frequency(x)',
    fields: [{ key: 'data', label: 'Numbers (comma separated)', type: 'text', defaultValue: '4, 7, 4, 9, 7, 4, 2' }],
    compute: ({ data }) => {
      const arr = parseNumberList(data);
      if (arr.length === 0) return { primaryLabel: 'Mode', primaryValue: 'Enter numbers', metrics: [] };
      const freq = new Map();
      arr.forEach((v) => freq.set(v, (freq.get(v) || 0) + 1));
      const maxF = Math.max(...freq.values());
      const modes = Array.from(freq.entries()).filter(([, c]) => c === maxF).map(([v]) => v);
      return {
        primaryLabel: maxF === 1 ? 'No Mode (All Unique)' : 'Mode(s)',
        primaryValue: maxF === 1 ? 'Unique values' : modes.join(', '),
        metrics: [{ label: 'Peak Frequency', value: `${maxF}×` }],
      };
    },
  },
  {
    id: 'standard-deviation',
    name: '13. Standard Deviation Calculator',
    description: 'Sample (n−1) and Population (n) standard deviation & variance.',
    formula: 'σ = √[ Σ(x − μ)² / N ]',
    fields: [{ key: 'data', label: 'Values (comma separated)', type: 'text', defaultValue: '10, 12, 23, 23, 16, 23, 21, 16' }],
    compute: ({ data }) => {
      const arr = parseNumberList(data);
      if (arr.length === 0) return { primaryLabel: 'Std Dev', primaryValue: 'Enter numbers', metrics: [] };
      const mean = arr.reduce((s, v) => s + v, 0) / arr.length;
      const ss = arr.reduce((s, v) => s + (v - mean) ** 2, 0);
      const popSd = Math.sqrt(ss / arr.length);
      const sampSd = arr.length > 1 ? Math.sqrt(ss / (arr.length - 1)) : 0;
      return {
        primaryLabel: 'Sample Std Dev (s)',
        primaryValue: fmt(sampSd),
        metrics: [
          { label: 'Population Std Dev (σ)', value: fmt(popSd) },
          { label: 'Sample Variance (s²)', value: fmt(sampSd ** 2) },
          { label: 'Mean', value: fmt(mean) },
        ],
      };
    },
  },
  {
    id: 'probability',
    name: '14. Probability Calculator',
    description: 'Independent events A & B intersection, union & complement.',
    formula: 'P(A∩B) = P(A)×P(B); P(A∪B) = P(A)+P(B)−P(A∩B)',
    fields: [
      { key: 'pa', label: 'P(A) (0 to 1)', type: 'number', defaultValue: '0.4' },
      { key: 'pb', label: 'P(B) (0 to 1)', type: 'number', defaultValue: '0.5' },
    ],
    compute: ({ pa, pb }) => {
      const a = Math.max(0, Math.min(1, parseFloat(pa) || 0));
      const b = Math.max(0, Math.min(1, parseFloat(pb) || 0));
      const both = a * b;
      const either = a + b - both;
      return {
        primaryLabel: 'P(A and B) [Independent]',
        primaryValue: `${fmt(both)} (${fmt(both * 100)}%)`,
        metrics: [
          { label: 'P(A or B)', value: `${fmt(either)} (${fmt(either * 100)}%)` },
          { label: 'P(Neither)', value: `${fmt((1 - a) * (1 - b))}` },
          { label: 'P(A only)', value: `${fmt(a * (1 - b))}` },
        ],
      };
    },
  },
  {
    id: 'prime-checker',
    name: '15. Prime Number Checker',
    description: 'Test primality and compute full prime factorization.',
    formula: 'Trial division up to √n',
    fields: [{ key: 'n', label: 'Positive Integer', type: 'number', defaultValue: '2027' }],
    compute: ({ n }) => {
      let num = Math.trunc(parseFloat(n) || 0);
      if (num < 2) return { primaryLabel: `${num}`, primaryValue: 'Not Prime (< 2)', metrics: [] };
      const orig = num;
      const factors = [];
      for (let d = 2; d * d <= num; d++) {
        while (num % d === 0) {
          factors.push(d);
          num /= d;
        }
      }
      if (num > 1) factors.push(num);
      const isPrime = factors.length === 1;
      return {
        primaryLabel: `Number ${orig.toLocaleString()}`,
        primaryValue: isPrime ? 'PRIME NUMBER' : 'COMPOSITE NUMBER',
        metrics: [{ label: 'Prime Factorization', value: factors.join(' × ') }],
      };
    },
  },
  {
    id: 'factorial',
    name: '16. Factorial Calculator (n!)',
    description: 'Exact BigInt factorial up to 200! with digit count.',
    formula: 'n! = 1 × 2 × 3 × ... × n',
    fields: [{ key: 'n', label: 'Non-negative Integer (0–200)', type: 'number', defaultValue: '20' }],
    compute: ({ n }) => {
      const num = Math.trunc(parseFloat(n) || 0);
      const res = factorialBigInt(num);
      if (res === null) return { primaryLabel: 'Error', primaryValue: 'Enter integer 0 ≤ n ≤ 200', metrics: [] };
      const str = res.toString();
      return {
        primaryLabel: `${num}!`,
        primaryValue: str.length > 26 ? `${str.slice(0, 12)}... (${str.length} digits)` : str,
        metrics: [
          { label: 'Total Digits', value: String(str.length) },
          { label: 'Exact Value', value: str },
        ],
      };
    },
  },
  {
    id: 'ratio-proportion',
    name: '17. Ratio & Proportion Solver',
    description: 'Solve A : B = C : X and simplify ratios.',
    formula: 'X = (B × C) / A',
    fields: [
      { key: 'a', label: 'A', type: 'number', defaultValue: '16' },
      { key: 'b', label: 'B', type: 'number', defaultValue: '9' },
      { key: 'c', label: 'C', type: 'number', defaultValue: '1920' },
    ],
    compute: ({ a, b, c }) => {
      const A = parseFloat(a) || 0, B = parseFloat(b) || 0, C = parseFloat(c) || 0;
      const x = A !== 0 ? (B * C) / A : null;
      const g = A && B && Number.isInteger(A) && Number.isInteger(B) ? gcdTwo(A, B) : 1;
      return {
        primaryLabel: `${A} : ${B} = ${C} : X`,
        primaryValue: x !== null ? `X = ${fmt(x)}` : 'A cannot be 0',
        metrics: [{ label: 'Simplified A:B', value: `${A / g} : ${B / g}` }],
      };
    },
  },
  {
    id: 'quadratic',
    name: '18. Quadratic Equation Solver',
    description: 'Solve ax² + bx + c = 0 including complex roots & vertex.',
    formula: 'x = (−b ± √(b² − 4ac)) / 2a',
    fields: [
      { key: 'a', label: 'Coefficient a (≠ 0)', type: 'number', defaultValue: '1' },
      { key: 'b', label: 'Coefficient b', type: 'number', defaultValue: '-5' },
      { key: 'c', label: 'Constant c', type: 'number', defaultValue: '6' },
    ],
    compute: ({ a, b, c }) => {
      const A = parseFloat(a) || 0, B = parseFloat(b) || 0, C = parseFloat(c) || 0;
      if (A === 0) return { primaryLabel: 'Not Quadratic', primaryValue: 'Coefficient a cannot be 0', metrics: [] };
      const disc = B * B - 4 * A * C;
      const vx = -B / (2 * A);
      const vy = A * vx * vx + B * vx + C;
      let rootsStr = '';
      if (disc > 0) {
        const r1 = (-B + Math.sqrt(disc)) / (2 * A);
        const r2 = (-B - Math.sqrt(disc)) / (2 * A);
        rootsStr = `x₁ = ${fmt(r1)}, x₂ = ${fmt(r2)}`;
      } else if (disc === 0) {
        rootsStr = `x = ${fmt(vx)} (Double Root)`;
      } else {
        const real = fmt(vx);
        const imag = fmt(Math.sqrt(-disc) / (2 * A));
        rootsStr = `${real} + ${imag}i,  ${real} − ${imag}i`;
      }
      return {
        primaryLabel: `${A}x² + (${B})x + (${C}) = 0`,
        primaryValue: rootsStr,
        metrics: [
          { label: 'Discriminant (Δ)', value: fmt(disc) },
          { label: 'Vertex (h, k)', value: `(${fmt(vx)}, ${fmt(vy)})` },
        ],
      };
    },
  },
  {
    id: 'pythagorean',
    name: '19. Pythagorean Theorem',
    description: 'Compute right-triangle hypotenuse c from legs a & b.',
    formula: 'c = √(a² + b²)',
    fields: [
      { key: 'a', label: 'Leg a', type: 'number', defaultValue: '3' },
      { key: 'b', label: 'Leg b', type: 'number', defaultValue: '4' },
    ],
    compute: ({ a, b }) => {
      const A = Math.abs(parseFloat(a) || 0), B = Math.abs(parseFloat(b) || 0);
      const c = Math.hypot(A, B);
      const area = 0.5 * A * B;
      return {
        primaryLabel: 'Hypotenuse (c)',
        primaryValue: fmt(c),
        metrics: [
          { label: 'Perimeter', value: fmt(A + B + c) },
          { label: 'Triangle Area', value: fmt(area) },
          { label: 'Angles', value: `${fmt((Math.atan2(A, B) * 180) / Math.PI)}°, ${fmt((Math.atan2(B, A) * 180) / Math.PI)}°, 90°` },
        ],
      };
    },
  },
  {
    id: 'area-calc',
    name: '20. Area Calculator',
    description: 'Calculate areas of Rectangle, Triangle, Trapezoid & Ellipse.',
    formula: 'Rect = w×h; Triangle = ½bh; Ellipse = πab',
    fields: [
      { key: 'w', label: 'Base / Width / Semi-axis a', type: 'number', defaultValue: '12' },
      { key: 'h', label: 'Height / Semi-axis b', type: 'number', defaultValue: '8' },
      { key: 'b2', label: 'Top Base (Trapezoid)', type: 'number', defaultValue: '6' },
    ],
    compute: ({ w, h, b2 }) => {
      const W = Math.max(0, parseFloat(w) || 0), H = Math.max(0, parseFloat(h) || 0), B2 = Math.max(0, parseFloat(b2) || 0);
      return {
        primaryLabel: 'Rectangle Area',
        primaryValue: fmt(W * H),
        metrics: [
          { label: 'Triangle Area', value: fmt(0.5 * W * H) },
          { label: 'Trapezoid Area', value: fmt(0.5 * (W + B2) * H) },
          { label: 'Ellipse Area', value: fmt(Math.PI * W * H) },
        ],
      };
    },
  },
  {
    id: 'volume-calc',
    name: '21. Volume Calculator',
    description: 'Compute volumes for Sphere, Cylinder, Cone & Box.',
    formula: 'Sphere = (4/3)πr³; Cylinder = πr²h; Cone = (1/3)πr²h',
    fields: [
      { key: 'r', label: 'Radius / Width (r)', type: 'number', defaultValue: '5' },
      { key: 'h', label: 'Height / Depth (h)', type: 'number', defaultValue: '10' },
    ],
    compute: ({ r, h }) => {
      const R = Math.max(0, parseFloat(r) || 0), H = Math.max(0, parseFloat(h) || 0);
      return {
        primaryLabel: 'Cylinder Volume',
        primaryValue: fmt(Math.PI * R * R * H),
        metrics: [
          { label: 'Sphere Volume', value: fmt((4 / 3) * Math.PI * R ** 3) },
          { label: 'Cone Volume', value: fmt((1 / 3) * Math.PI * R * R * H) },
          { label: 'Cube (side = r)', value: fmt(R ** 3) },
        ],
      };
    },
  },
  {
    id: 'scientific-notation',
    name: '22. Scientific Notation Converter',
    description: 'Convert any number to normalized a × 10^b & engineering notation.',
    formula: 'x = mantissa × 10^exponent (1 ≤ |m| < 10)',
    fields: [{ key: 'val', label: 'Number or Scientific (e.g. 2.9979e8)', type: 'text', defaultValue: '299792458' }],
    compute: ({ val }) => {
      const num = parseFloat(String(val).trim());
      if (!Number.isFinite(num)) return { primaryLabel: 'Error', primaryValue: 'Enter a valid number', metrics: [] };
      if (num === 0) return { primaryLabel: 'Scientific Notation', primaryValue: '0 × 10⁰', metrics: [] };
      const exp = Math.floor(Math.log10(Math.abs(num)));
      const mantissa = num / Math.pow(10, exp);
      const engExp = Math.floor(exp / 3) * 3;
      const engMant = num / Math.pow(10, engExp);
      return {
        primaryLabel: 'Normalized Scientific',
        primaryValue: `${fmt(mantissa, 8)} × 10^${exp}`,
        metrics: [
          { label: 'E-Notation', value: num.toExponential(6) },
          { label: 'Engineering Notation', value: `${fmt(engMant, 6)} × 10^${engExp}` },
        ],
      };
    },
  },
];
