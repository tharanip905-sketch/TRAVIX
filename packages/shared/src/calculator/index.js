function factorial(n) {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error('Factorial requires integer 0 ≤ n ≤ 170');
  }
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

const TOKEN_REGEX = /\s*([0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?|[a-zA-Z_][a-zA-Z0-9_]*|[+\-*/^%!(),])\s*/g;

function tokenize(expr) {
  const tokens = [];
  let idx = 0;
  TOKEN_REGEX.lastIndex = 0;
  let match;
  while ((match = TOKEN_REGEX.exec(expr)) !== null) {
    if (match.index !== idx) {
      throw new Error(`Unexpected character near "${expr.slice(idx, idx + 8)}"`);
    }
    tokens.push(match[1]);
    idx = TOKEN_REGEX.lastIndex;
  }
  if (idx !== expr.length) {
    throw new Error(`Unexpected trailing characters "${expr.slice(idx)}"`);
  }
  return tokens;
}

export function evaluateExpression(rawExpr, { angleMode = 'DEG', ans = 0 } = {}) {
  const expr = String(rawExpr || '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .trim();

  if (!expr) return 0;
  const tokens = tokenize(expr);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (x) => (angleMode === 'DEG' ? (x * Math.PI) / 180 : x);
  const fromRad = (x) => (angleMode === 'DEG' ? (x * 180) / Math.PI : x);

  const FUNCTIONS = {
    sqrt: (x) => {
      if (x < 0) throw new Error('Square root of negative number');
      return Math.sqrt(x);
    },
    cbrt: (x) => Math.cbrt(x),
    abs: (x) => Math.abs(x),
    sin: (x) => Math.sin(toRad(x)),
    cos: (x) => Math.cos(toRad(x)),
    tan: (x) => Math.tan(toRad(x)),
    asin: (x) => fromRad(Math.asin(x)),
    acos: (x) => fromRad(Math.acos(x)),
    atan: (x) => fromRad(Math.atan(x)),
    sinh: (x) => Math.sinh(x),
    cosh: (x) => Math.cosh(x),
    tanh: (x) => Math.tanh(x),
    ln: (x) => {
      if (x <= 0) throw new Error('ln domain requires x > 0');
      return Math.log(x);
    },
    log: (x) => {
      if (x <= 0) throw new Error('log10 domain requires x > 0');
      return Math.log10(x);
    },
    log10: (x) => {
      if (x <= 0) throw new Error('log10 domain requires x > 0');
      return Math.log10(x);
    },
    log2: (x) => {
      if (x <= 0) throw new Error('log2 domain requires x > 0');
      return Math.log2(x);
    },
    exp: (x) => Math.exp(x),
    floor: (x) => Math.floor(x),
    ceil: (x) => Math.ceil(x),
    round: (x) => Math.round(x),
  };

  function parseExpression() {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }

  function parseTerm() {
    let val = parseUnary();
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const rhs = parseUnary();
      if (op === '/') {
        if (rhs === 0) throw new Error('Division by zero');
        val /= rhs;
      } else {
        val *= rhs;
      }
    }
    return val;
  }

  function parseUnary() {
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    return parsePower();
  }

  function parsePower() {
    let base = parsePostfix();
    if (peek() === '^') {
      consume();
      const exp = parseUnary();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parsePostfix() {
    let val = parsePrimary();
    while (peek() === '!' || peek() === '%') {
      const op = consume();
      if (op === '!') val = factorial(val);
      else if (op === '%') val = val / 100;
    }
    return val;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of expression');

    if (tok === '(') {
      consume();
      const val = parseExpression();
      if (consume() !== ')') throw new Error('Missing closing parenthesis');
      return val;
    }

    if (/^[0-9]/.test(tok)) {
      consume();
      return parseFloat(tok);
    }

    const lower = tok.toLowerCase();
    if (lower === 'pi') {
      consume();
      return Math.PI;
    }
    if (lower === 'e') {
      consume();
      return Math.E;
    }
    if (lower === 'ans') {
      consume();
      return ans;
    }

    if (FUNCTIONS[lower]) {
      consume();
      if (peek() === '(') {
        consume();
        const arg = parseExpression();
        if (consume() !== ')') throw new Error(`Missing ')' after ${tok}(`);
        return FUNCTIONS[lower](arg);
      }
      return FUNCTIONS[lower](parseUnary());
    }

    throw new Error(`Unknown token "${tok}"`);
  }

  const result = parseExpression();
  if (pos !== tokens.length) {
    throw new Error(`Unexpected token "${tokens[pos]}"`);
  }
  if (!Number.isFinite(result)) {
    throw new Error('Result is undefined or infinite');
  }
  return result;
}

export function formatCalcNumber(num) {
  if (!Number.isFinite(num)) return 'Error';
  if (Math.abs(num) < 1e-12 && num !== 0) return num.toExponential(6);
  const cleaned = Number(num.toPrecision(12));
  return cleaned.toString();
}

export function computePercentageCases(a, b) {
  const x = parseFloat(a);
  const y = parseFloat(b);
  if (Number.isNaN(x) || Number.isNaN(y)) return null;
  return {
    percentOf: (x / 100) * y,
    whatPercent: y !== 0 ? (x / y) * 100 : null,
    percentChange: x !== 0 ? ((y - x) / Math.abs(x)) * 100 : null,
    increaseBy: x * (1 + y / 100),
    decreaseBy: x * (1 - y / 100),
  };
}
