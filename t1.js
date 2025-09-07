function getDegree(equation) {
  // Split equation into LHS and RHS
  const [lhs, rhs] = equation.split("=");
  if (!rhs) throw new Error("Equation must contain '=' sign");

  // Normalize to single side (LHS - RHS = 0)
  const normalized = lhs + "-(" + rhs + ")";
console.log(normalized)
  // Regex to match terms involving x (like x, x^2, 3x^3 etc.)
  const regex = /x(\^(\d+))?/g;

  let match;
  let maxDegree = 0;

  while ((match = regex.exec(normalized)) !== null) {
    if (match[2]) {
      // If we found an explicit exponent (like x^3)
      const degree = parseInt(match[2], 10);
      if (degree > maxDegree) maxDegree = degree;
    } else {
      // If it's just "x" without exponent → degree = 1
      if (maxDegree < 1) maxDegree = 1;
    }
  }

  return maxDegree;
}

function identifyEquation(equation) {
  const degree = getDegree(equation);

  if (degree === 0) return "Constant (no variable)";
  if (degree === 1) return { type: "Linear (degree 1)", "solution": solveLinear(equation)};
  if (degree === 2) return { type: "Quadratic (degree 2)", "solution": solveQuadratic(equation)};
  if (degree === 3) return "Cubic (degree 3)";
  if (degree === 4) return "Quartic (degree 4)";
  return `Polynomial of degree ${degree}`;
}

function solveLinear(equation) {
  // Remove spaces
  equation = equation.replace(/\s+/g, '');

  // Expand parentheses like 5(2x-3) → 10x-15
  function expand(expr) {
    return expr.replace(/(\d*)\(([^()]+)\)/g, (_, coeff, inside) => {
      coeff = coeff === '' ? 1 : Number(coeff);
      return inside
        .replace(/([+-]?\d*\.?\d*)x?/g, term => {
          if (term === '') return '';
          if (term.includes('x')) {
            let c = term.replace('x', '');
            if (c === '' || c === '+') c = 1;
            if (c === '-') c = -1;
            return (coeff * c) + 'x';
          } else {
            return coeff * Number(term);
          }
        });
    });
  }

  // Keep expanding until no parentheses remain
  while (/\([^()]+\)/.test(equation)) {
    equation = expand(equation);
  }

  console.log('equation',equation)

  // Split into LHS and RHS
  const [lhs, rhs] = equation.split('=');

  function parseSide(expr) {
    let coeffX = 0;
    let constant = 0;

    // Match terms like 2x, -x, 7, -4, x/2, 3x/4, -x/5
    const terms = expr.match(/[+-]?\d*\.?\d*x(?:\/\d+\.?\d*)?|[+-]?\d+\.?\d*/g);
    console.log(terms)
    if (terms) {
      for (let term of terms) {
        if (term.includes('x')) {
          if (term.includes('/')) {
            let [num, den] = term.split('/');
            den = parseFloat(den);
            if (isNaN(den)) den = 1;
            let coeff = num.replace('x', '');
            if (coeff === '' || coeff === '+') coeff = 1;
            if (coeff === '-') coeff = -1;
            coeffX += Number(coeff) / den;
          } else {
            let coeff = term.replace('x', '');
            if (coeff === '' || coeff === '+') coeff = 1;
            if (coeff === '-') coeff = -1;
            coeffX += Number(coeff);
          }
        } else {
          if (term !== '' && term !== '+' && term !== '-') {
            constant += Number(term);
          }
        }
      }
    }
    return { coeffX, constant };
  }

  const left = parseSide(lhs);
  const right = parseSide(rhs);

  console.log("Expanded Equation:", equation);
  console.log("Left:", left, "Right:", right);

  const a = left.coeffX - right.coeffX;
  const b = right.constant - left.constant;

  if (a === 0) {
    if (b === 0) return "Infinite solutions";
    return "No solution";
  }

  return `x = ${b / a}`;
}





function solveQuadratic(equation) {
  // Remove spaces
  equation = equation.replace(/\s+/g, '');

  // Split into LHS and RHS
  const [lhs, rhs] = equation.split('=');

  // Normalize: bring everything to LHS
  const normalized = lhs + "-(" + rhs + ")";

  // Match terms like 2x^2, -3x, +4
  const terms = normalized.match(/[+-]?\d*\.?\d*x\^2|[+-]?\d*\.?\d*x|[+-]?\d+\.?\d*/g);

  let a = 0, b = 0, c = 0;

  if (terms) {
    for (let term of terms) {
      if (term.includes("x^2")) {
        let coeff = term.replace("x^2", "");
        if (coeff === '' || coeff === '+') coeff = 1;
        if (coeff === '-') coeff = -1;
        a += Number(coeff);
      } else if (term.includes("x")) {
        let coeff = term.replace("x", "");
        if (coeff === '' || coeff === '+') coeff = 1;
        if (coeff === '-') coeff = -1;
        b += Number(coeff);
      } else {
        c += Number(term);
      }
    }
  }

  // Debug: show coefficients
  console.log(`a=${a}, b=${b}, c=${c}`);

  if (a === 0) {
    return "Not a quadratic equation";
  }

  const discriminant = b * b - 4 * a * c;

  

  if (discriminant < 0) {
    return "No real solutions";
  } else if (discriminant === 0) {
    const root = -b / (2 * a);
    return `One real solution: x = ${root}`;
  } else {
    const sqrtD = Math.sqrt(discriminant);
    const root1 = (-b + sqrtD) / (2 * a);
    const root2 = (-b - sqrtD) / (2 * a);
    return `Two real solutions: x1 = ${root1}, x2 = ${root2}`;
  }
}





// Test cases

// linear
const p1= '2x+7=5'
const p2 = 'x/2-1=4'
const p3 = '5(2x - 3)+ 4 = 3(3x + 1) - 2x'
let linear = identifyEquation(p3)
console.log(linear['type'],linear['solution']);

// quadratic
// let quadratic = identifyEquation("3x^2 + 4x -7 = 0")
// console.log(quadratic['type'],quadratic['solution']);


// console.log("x^2-5x+6=0 ->", identifyEquation("x^2-5x+6=0"));
// console.log("x^3-2x+1=0 ->", identifyEquation("x^3-2x+1=0"));
// console.log("x^4+2x^2+1=0 ->", identifyEquation("x^4+2x^2+1=0"));
// console.log("7=7 ->", identifyEquation("7=7"));
// console.log("2x+2=4 ->", identifyEquation("2x+2=4"));



