// test.js
// Run with: node test.js

// ------------------ LaTeX to Expression ------------------
function latexToExpression(latex) {
  if (!latex) return '';
  let s = latex.trim();

  // remove inline/display markers
  s = s.replace(/^\$+|\\\[|\\\]|\\\(|\\\)|\$+$/g, '');

  // remove \left and \right
  s = s.replace(/\\left/g, '').replace(/\\right/g, '');
//   console.log('after remove left and right', s)
  // replace common tokens
  s = s.replace(/\\cdot/g, '*')
       .replace(/\\times/g, '*')
       .replace(/\\frac\s*\{([^}]*)\}\s*\{([^}]*)\}/g, '($1)/($2)')
       .replace(/\\sqrt\s*\{([^}]*)\}/g, 'sqrt($1)');

//   console.log('replace common tokens', s)
  // remove backslashes
  s = s.replace(/\\/g, '');

  // handle ^{...}
  s = s.replace(/\^\{([^}]*)\}/g, '^($1)');

  // remove braces
  s = s.replace(/\{|\}/g, '');

  // tidy spaces
  s = s.replace(/\s+/g, '');

  return s;
}

// ------------------ Equation Formatter ------------------
function toStandardForm(eqStr) {
  const parts = eqStr.split('=');
//   console.log('parts list ',parts)
  if (parts.length === 1) return {expr: parts[0], isEquation: false};
  const lhs = parts[0] || '0';
  const rhs = parts.slice(1).join('=') || '0';
  const final =  {
      expr: `(${lhs})-(${rhs})`,
      isEquation: true
    };
    // console.log('final',final)
  return final;
}

// ------------------ Solvers ------------------
function solveLinear(a, b) {
  if (Math.abs(a) < 1e-12) {
    return (Math.abs(b) < 1e-12) ? ['all real numbers'] : [];
  }
  return [-b / a];
}

function solveQuadratic(a, b, c) {
  if (Math.abs(a) < 1e-12) return solveLinear(b, c);
  const D = b*b - 4*a*c;
  if (D > 0) {
    return [(-b + Math.sqrt(D)) / (2*a), (-b - Math.sqrt(D)) / (2*a)];
  } else if (Math.abs(D) < 1e-12) {
    return [-b / (2*a)];
  } else {
    return [
      `${-b/(2*a)} + ${Math.sqrt(-D)/(2*a)}i`,
      `${-b/(2*a)} - ${Math.sqrt(-D)/(2*a)}i`
    ];
  }
}

function polyCoefficients(expr, degree = 2) {
  const cleaned = expr.replace(/\s+/g, '').replace(/\*\*/g, '^');
  const terms = cleaned.match(/[+\-]?[^+\-]+/g) || [];
  const coeffs = Array(degree+1).fill(0);
  terms.forEach(t => {
    if (t.includes('x^')) {
      const [coefStr, powStr] = t.split('x^');
      const pow = parseInt(powStr || '1', 10);
      let coef = coefStr === '' || coefStr === '+' ? 1 : (coefStr === '-' ? -1 : parseFloat(coefStr));
      coeffs[pow] = (coeffs[pow] || 0) + coef;
    } else if (t.includes('x')) {
      const coefStr = t.replace('x', '');
      const coef = coefStr === '' || coefStr === '+' ? 1 : (coefStr === '-' ? -1 : parseFloat(coefStr));
      coeffs[1] = (coeffs[1] || 0) + coef;
    } else {
      const c = parseFloat(t);
      coeffs[0] = (coeffs[0] || 0) + (isNaN(c) ? 0 : c);
    }
  });
  return coeffs;
}

// ------------------ Main Solver ------------------
function solveLatexEquation(latex) {
  const exprStr = latexToExpression(latex);
  console.log('latexToExpression', exprStr)
  const {expr, isEquation} = toStandardForm(exprStr);

  if (!isEquation) {
    return {error: 'Not an equation; needs "=" sign.'};
  }


  console.log('before',expr)  
  const simple = expr.replace(/[()]/g, '');
  console.log('after', simple)
  const coeffs = polyCoefficients(simple, 2); // [c0, c1, c2]

  if (coeffs[2] !== 0) {
    const a = coeffs[2], b = coeffs[1], c = coeffs[0];
    return {type: 'quadratic', coefficients: {a, b, c}, solutions: solveQuadratic(a, b, c)};
  } else if (coeffs[1] !== 0) {
    const a = coeffs[1], b = coeffs[0];
    return {type: 'linear', coefficients: {a, b}, solutions: solveLinear(a, b)};
  } else {
    return {type: 'unknown', expr, message: 'Not linear/quadratic. Try Algebrite for general solving.'};
  }
}

console.log(solveLatexEquation('$2x + 2 = 8'));
// ------------------ TEST CASES ------------------
// const tests = [
//   '$x^2 - 5x + 6 = 0$',
//   '$2x + 3 = 7$',
//   '$x^2 + 1 = 0$',
//   '$1 + 2 = x$',
//     '$2x + 2 = 8'
// ];

// for (const t of tests) {
  console.log(`\nEquation: ${t}`);
// }
