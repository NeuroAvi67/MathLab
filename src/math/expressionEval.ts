// Deterministic mathematical expression parser, evaluator, and algebraic normalizer.
// Never uses eval() or Function() so user expressions are evaluated safely and predictably.

export interface PolynomialCoeff {
  x2: number;
  x: number;
  y: number;
  c: number;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs((a * b) / gcd(a, b));
}

export function simplifyFraction(num: number, den: number): { num: number; den: number } {
  if (den === 0) return { num: NaN, den: 0 };
  const sign = den < 0 ? -1 : 1;
  const g = gcd(num, den);
  return {
    num: (sign * num) / g,
    den: (sign * den) / g,
  };
}

export function parseFractionString(input: string): { num: number; den: number } | null {
  const cleaned = input.trim().replace(/\s+/g, '');
  const fracMatch = cleaned.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den === 0) return null;
    return { num, den };
  }
  const numVal = Number(cleaned);
  if (!Number.isNaN(numVal) && cleaned !== '') {
    if (Number.isInteger(numVal)) return { num: numVal, den: 1 };
    const decimals = (cleaned.split('.')[1] || '').length;
    const scale = Math.pow(10, decimals);
    return simplifyFraction(Math.round(numVal * scale), scale);
  }
  return null;
}

export function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export function getPrimeFactors(n: number): number[] {
  const factors: number[] = [];
  let val = Math.abs(Math.floor(n));
  if (val < 2) return factors;
  while (val % 2 === 0) {
    factors.push(2);
    val /= 2;
  }
  for (let d = 3; d * d <= val; d += 2) {
    while (val % d === 0) {
      factors.push(d);
      val /= d;
    }
  }
  if (val > 1) factors.push(val);
  return factors;
}

export function getFactors(n: number): number[] {
  const val = Math.abs(Math.floor(n));
  if (val === 0) return [];
  const res: number[] = [];
  for (let i = 1; i <= val; i++) {
    if (val % i === 0) res.push(i);
  }
  return res;
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] {
  const raw = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\s+/g, '');

  const tokens: Token[] = [];
  let i = 0;
  while (i < raw.length) {
    const ch = raw[i];
    if (/\d|\./.test(ch)) {
      let numStr = '';
      while (i < raw.length && /[\d.]/.test(raw[i])) {
        numStr += raw[i];
        i++;
      }
      const value = Number(numStr);
      if (Number.isNaN(value)) throw new Error(`Invalid number: ${numStr}`);
      tokens.push({ type: 'num', value });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < raw.length && /[a-zA-Z]/.test(raw[i])) {
        ident += raw[i];
        i++;
      }
      const lower = ident.toLowerCase();
      const funcs = ['abs', 'sqrt', 'sin', 'cos', 'tan', 'round', 'floor', 'ceil', 'pi'];
      if (funcs.includes(lower)) {
        tokens.push({ type: 'ident', value: lower });
      } else {
        // Split chained variables like "xy" into "x", "y"
        for (const c of lower) {
          tokens.push({ type: 'ident', value: c });
        }
      }
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    throw new Error(`Unsupported symbol: ${ch}`);
  }

  // Insert implicit multiplication tokens (e.g., 2x, 2(x+1), (x+1)(x-1), x(2))
  const withImplicit: Token[] = [];
  const fnNames = new Set(['abs', 'sqrt', 'sin', 'cos', 'tan', 'round', 'floor', 'ceil']);
  for (let idx = 0; idx < tokens.length; idx++) {
    const cur = tokens[idx];
    const prev = withImplicit[withImplicit.length - 1];
    if (prev) {
      const prevEndsAtom =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'ident' && !fnNames.has(prev.value));
      const curStartsAtom =
        cur.type === 'lparen' || cur.type === 'ident' || cur.type === 'num';

      if (prevEndsAtom && curStartsAtom) {
        withImplicit.push({ type: 'op', value: '*' });
      }
    }
    withImplicit.push(cur);
  }

  return withImplicit;
}

/**
 * Evaluates a mathematical expression deterministically for given variable bindings.
 * Returns null if the expression cannot be parsed or evaluates to non-finite.
 */
export function evaluateMathExpression(
  expr: string,
  vars: Record<string, number> = {}
): number | null {
  if (!expr.trim()) return null;
  try {
    const tokens = tokenize(expr);
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseExpression(): number {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek() as { value: string }).value.match(/^[+-]$/)) {
        const op = (consume() as { value: string }).value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm(): number {
      let left = parseUnary();
      while (peek()?.type === 'op' && (peek() as { value: string }).value.match(/^[*/]$/)) {
        const op = (consume() as { value: string }).value;
        const right = parseUnary();
        left = op === '*' ? left * right : left / right;
      }
      return left;
    }

    function parseUnary(): number {
      if (peek()?.type === 'op' && (peek() as { value: string }).value === '-') {
        consume();
        return -parseUnary();
      }
      if (peek()?.type === 'op' && (peek() as { value: string }).value === '+') {
        consume();
        return parseUnary();
      }
      return parsePower();
    }

    function parsePower(): number {
      const base = parsePrimary();
      if (peek()?.type === 'op' && (peek() as { value: string }).value === '^') {
        consume();
        const exp = parseUnary();
        return Math.pow(base, exp);
      }
      return base;
    }

    function parsePrimary(): number {
      const tok = peek();
      if (!tok) throw new Error('Unexpected end of expression');
      if (tok.type === 'num') {
        consume();
        return tok.value;
      }
      if (tok.type === 'lparen') {
        consume();
        const val = parseExpression();
        if (peek()?.type !== 'rparen') throw new Error('Mismatched parenthesis');
        consume();
        return val;
      }
      if (tok.type === 'ident') {
        consume();
        if (tok.value === 'pi') return Math.PI;
        if (peek()?.type === 'lparen') {
          consume();
          const arg = parseExpression();
          if (peek()?.type !== 'rparen') throw new Error('Mismatched function parenthesis');
          consume();
          switch (tok.value) {
            case 'abs':
              return Math.abs(arg);
            case 'sqrt':
              return Math.sqrt(arg);
            case 'sin':
              return Math.sin(arg);
            case 'cos':
              return Math.cos(arg);
            case 'tan':
              return Math.tan(arg);
            case 'round':
              return Math.round(arg);
            case 'floor':
              return Math.floor(arg);
            case 'ceil':
              return Math.ceil(arg);
            default:
              throw new Error(`Unknown function ${tok.value}`);
          }
        }
        if (tok.value in vars) return vars[tok.value];
        throw new Error(`Unbound variable ${tok.value}`);
      }
      throw new Error('Unexpected token');
    }

    const result = parseExpression();
    if (pos !== tokens.length) return null;
    return Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

/**
 * Normalizes an algebraic expression in x (and optionally y) up to degree 2
 * by sampling deterministic points and recovering polynomial coefficients.
 */
export function extractPolynomialCoeffs(expr: string): PolynomialCoeff | null {
  // Sample at (x, y) pairs to recover c, x, x^2, y
  const f00 = evaluateMathExpression(expr, { x: 0, y: 0 });
  const f10 = evaluateMathExpression(expr, { x: 1, y: 0 });
  const fm10 = evaluateMathExpression(expr, { x: -1, y: 0 });
  const f01 = evaluateMathExpression(expr, { x: 0, y: 1 });
  const f21 = evaluateMathExpression(expr, { x: 2, y: 1 });

  if (f00 === null || f10 === null || fm10 === null || f01 === null || f21 === null) {
    return null;
  }

  const c = f00;
  const x2 = (f10 + fm10 - 2 * c) / 2;
  const x = (f10 - fm10) / 2;
  const y = f01 - c;

  // Verify consistency at (2, 1) to rule out non-polynomial / invalid shapes
  const predicted21 = x2 * 4 + x * 2 + y * 1 + c;
  if (Math.abs(predicted21 - f21) > 1e-6) {
    return null;
  }

  const clean = (v: number) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 1e6) / 1e6);
  return {
    x2: clean(x2),
    x: clean(x),
    y: clean(y),
    c: clean(c),
  };
}

export function formatPolynomial(coeff: PolynomialCoeff): string {
  const parts: string[] = [];
  const pushTerm = (val: number, sym: string) => {
    if (val === 0) return;
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '+';
    const numStr = sym && abs === 1 ? '' : String(abs);
    if (parts.length === 0) {
      parts.push((val < 0 ? '-' : '') + numStr + sym);
    } else {
      parts.push(` ${sign} ${numStr}${sym}`);
    }
  };
  pushTerm(coeff.x2, 'x²');
  pushTerm(coeff.x, 'x');
  pushTerm(coeff.y, 'y');
  pushTerm(coeff.c, '');
  return parts.length === 0 ? '0' : parts.join('');
}

/**
 * Checks whether two algebraic expressions or equations are mathematically equivalent.
 */
export function areExpressionsEquivalent(a: string, b: string): boolean {
  const cleanA = a.replace(/\s+/g, '').replace(/²/g, '^2');
  const cleanB = b.replace(/\s+/g, '').replace(/²/g, '^2');

  if (cleanA.includes('=') && cleanB.includes('=')) {
    const [lhsA, rhsA] = cleanA.split('=');
    const [lhsB, rhsB] = cleanB.split('=');
    if (!lhsA || !rhsA || !lhsB || !rhsB) return false;
    return areExpressionsEquivalent(`(${lhsA})-(${rhsA})`, `(${lhsB})-(${rhsB})`) ||
      areExpressionsEquivalent(`(${lhsA})-(${rhsA})`, `-(${lhsB})+(${rhsB})`);
  }

  if (cleanA.includes('=') !== cleanB.includes('=')) return false;

  const testPoints = [
    { x: -3, y: 2 },
    { x: -1, y: -4 },
    { x: 0, y: 1 },
    { x: 2, y: 5 },
    { x: 4.5, y: -1.5 },
  ];

  for (const pt of testPoints) {
    const va = evaluateMathExpression(cleanA, pt);
    const vb = evaluateMathExpression(cleanB, pt);
    if (va === null || vb === null) return false;
    if (Math.abs(va - vb) > 1e-5) return false;
  }
  return true;
}
