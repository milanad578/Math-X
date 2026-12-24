/* ==========================================
   MathX — Interactive JavaScript
   File: script.js
========================================== */

"use strict";

/* ---------- NAVIGATION ---------- */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "✕" : "☰";
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "☰";
    });
  });
}

/* ---------- DARK / LIGHT THEME ---------- */

const themeToggle = document.getElementById("themeToggle");

function applyTheme(isLight) {
  document.body.classList.toggle("light-theme", isLight);

  if (themeToggle) {
    themeToggle.textContent = isLight ? "☾" : "☼";
    themeToggle.setAttribute(
      "aria-label",
      isLight ? "Switch to dark theme" : "Switch to light theme"
    );
  }
}

let lightTheme = false;

try {
  lightTheme = localStorage.getItem("mathx-theme") === "light";
} catch (error) {
  lightTheme = false;
}

applyTheme(lightTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    lightTheme = !document.body.classList.contains("light-theme");
    applyTheme(lightTheme);

    try {
      localStorage.setItem(
        "mathx-theme",
        lightTheme ? "light" : "dark"
      );
    } catch (error) {
      // The theme still works if browser storage is unavailable.
    }
  });
}

/* ---------- SHARED HELPERS ---------- */

function getNumber(id) {
  const element = document.getElementById(id);

  if (!element || element.value.trim() === "") {
    return NaN;
  }

  return Number(element.value);
}

function showResult(id, message, type = "") {
  const element = document.getElementById(id);
  if (!element) return;

  element.textContent = message;
  element.classList.remove("error", "success");

  if (type) {
    element.classList.add(type);
  }
}

function showValue(id, value, details = "") {
  const element = document.getElementById(id);
  if (!element) return;

  const valueElement = element.querySelector(".result-value");
  const detailElement = element.querySelector(".result-detail");

  if (valueElement) valueElement.textContent = value;
  if (detailElement) detailElement.textContent = details;

  element.hidden = false;
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return String(value);
  if (Object.is(value, -0)) return "0";

  return Number(value.toPrecision(8)).toString();
}

function readRequiredNumbers(ids) {
  const values = ids.map(getNumber);

  if (!values.every(Number.isFinite)) {
    throw new Error("Please enter a valid number in every field.");
  }

  return values;
}

function bindClick(id, callback) {
  const button = document.getElementById(id);
  if (!button) return;

  button.addEventListener("click", () => {
    try {
      callback();
    } catch (error) {
      console.error(error);
      const target = button.dataset.errorTarget;
      if (target) {
        showResult(target, error.message, "error");
      }
    }
  });
}

/* ---------- CALCULUS LAB ---------- */
/*
  f(x) = ax² + bx + c
  f'(x) = 2ax + b
  Stationary point: x = -b / (2a)
*/

function calculateCalculus() {
  const [a, b, c] = readRequiredNumbers([
    "calcA", "calcB", "calcC"
  ]);

  const derivative = `f'(x) = ${formatNumber(2 * a)}x ${
    b >= 0 ? "+" : "-"
  } ${formatNumber(Math.abs(b))}`;

  let details = derivative;

  if (a !== 0) {
    const x = -b / (2 * a);
    const y = a * x * x + b * x + c;
    const classification =
      a > 0 ? "Local minimum" : "Local maximum";

    details +=
      `\nStationary point: (${formatNumber(x)}, ${formatNumber(y)})` +
      `\nClassification: ${classification}`;
  } else if (b !== 0) {
    details += "\nThe function is linear and has no stationary point.";
  } else {
    details += "\nThe function is constant.";
  }

  showValue("calculusResult", "Calculation complete", details);
  drawQuadratic("calculusCanvas", a, b, c);
}

bindClick("calculateCalculus", calculateCalculus);

function drawQuadratic(canvasId, a, b, c) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const width = canvas.clientWidth || 500;
  const height = canvas.clientHeight || 300;
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const style = getComputedStyle(document.body);
  const muted = style.getPropertyValue("--muted").trim() || "#9ca9c0";
  const accent = style.getPropertyValue("--accent-2").trim() || "#4de2d0";
  const border = style.getPropertyValue("--border").trim() || "#30394b";

  ctx.clearRect(0, 0, width, height);

  const xMin = -10;
  const xMax = 10;
  const yValues = [];

  for (let i = 0; i <= 200; i++) {
    const x = xMin + (xMax - xMin) * i / 200;
    yValues.push(a * x * x + b * x + c);
  }

  let yMin = Math.min(0, ...yValues);
  let yMax = Math.max(0, ...yValues);

  if (Math.abs(yMax - yMin) < 1e-8) {
    yMin -= 1;
    yMax += 1;
  }

  const padding = (yMax - yMin) * 0.12;
  yMin -= padding;
  yMax += padding;

  const px = x => (x - xMin) / (xMax - xMin) * width;
  const py = y => height - (y - yMin) / (yMax - yMin) * height;

  ctx.strokeStyle = border;
  ctx.lineWidth = 1;

  for (let x = Math.ceil(xMin); x <= xMax; x += 2) {
    ctx.beginPath();
    ctx.moveTo(px(x), 0);
    ctx.lineTo(px(x), height);
    ctx.stroke();
  }

  for (let y = Math.ceil(yMin); y <= yMax; y++) {
    ctx.beginPath();
    ctx.moveTo(0, py(y));
    ctx.lineTo(width, py(y));
    ctx.stroke();
  }

  ctx.strokeStyle = muted;
  ctx.beginPath();

  if (yMin <= 0 && yMax >= 0) {
    ctx.moveTo(0, py(0));
    ctx.lineTo(width, py(0));
  }

  if (xMin <= 0 && xMax >= 0) {
    ctx.moveTo(px(0), 0);
    ctx.lineTo(px(0), height);
  }

  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();

  for (let i = 0; i <= 400; i++) {
    const x = xMin + (xMax - xMin) * i / 400;
    const y = a * x * x + b * x + c;

    if (i === 0) ctx.moveTo(px(x), py(y));
    else ctx.lineTo(px(x), py(y));
  }

  ctx.stroke();
}

/* ---------- MATRIX STUDIO ---------- */
/*
  Matrix inputs:
  A11, A12, A21, A22
  B11, B12, B21, B22
*/

function readMatrix(prefix) {
  return readRequiredNumbers([
    `${prefix}11`,
    `${prefix}12`,
    `${prefix}21`,
    `${prefix}22`
  ]);
}

function determinant(m) {
  return m[0] * m[3] - m[1] * m[2];
}

function formatMatrix(m) {
  return `[ ${formatNumber(m[0])}  ${formatNumber(m[1])} ]\n` +
         `[ ${formatNumber(m[2])}  ${formatNumber(m[3])} ]`;
}

function matrixResult(message) {
  const output = document.getElementById("matrixResult");
  if (!output) return;

  output.textContent = message;
  output.classList.remove("error");
}

bindClick("determinantButton", () => {
  const a = readMatrix("A");
  matrixResult(`det(A) = ${formatNumber(determinant(a))}`);
});

bindClick("inverseButton", () => {
  const a = readMatrix("A");
  const det = determinant(a);

  if (Math.abs(det) < 1e-12) {
    matrixResult("This matrix has no inverse because its determinant is zero.");
    return;
  }

  const inverse = [
    a[3] / det,
    -a[1] / det,
    -a[2] / det,
    a[0] / det
  ];

  matrixResult(`A⁻¹ =\n${formatMatrix(inverse)}`);
});

bindClick("multiplyButton", () => {
  const a = readMatrix("A");
  const b = readMatrix("B");

  const product = [
    a[0] * b[0] + a[1] * b[2],
    a[0] * b[1] + a[1] * b[3],
    a[2] * b[0] + a[3] * b[2],
    a[2] * b[1] + a[3] * b[3]
  ];

  matrixResult(`AB =\n${formatMatrix(product)}`);
});

/* ---------- VECTOR FIELD LAB ---------- */
/*
  F = (p*x, q*y, r*z)
  Divergence = p + q + r
  Curl = (0, 0, 0)
*/

bindClick("calculateVector", () => {
  const [p, q, r] = readRequiredNumbers([
    "vectorP", "vectorQ", "vectorR"
  ]);

  const divergence = p + q + r;

  const details =
    `F = (${formatNumber(p)}x, ${formatNumber(q)}y, ${formatNumber(r)}z)\n` +
    `Divergence = ${formatNumber(p)} + ${formatNumber(q)} + ${formatNumber(r)} = ${formatNumber(divergence)}\n` +
    `Curl = (0, 0, 0)\n` +
    `A potential function is φ = (${formatNumber(p)}x² + ${formatNumber(q)}y² + ${formatNumber(r)}z²) / 2`;

  showValue("vectorResult", "Vector field calculated", details);
  drawVectorField("vectorCanvas", p, q);
});

function drawVectorField(canvasId, p, q) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const width = canvas.clientWidth || 500;
  const height = canvas.clientHeight || 300;
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const style = getComputedStyle(document.body);
  const accent = style.getPropertyValue("--accent-2").trim() || "#4de2d0";
  const muted = style.getPropertyValue("--muted").trim() || "#9ca9c0";

  const scale = Math.min(width, height) / 24;
  const cx = width / 2;
  const cy = height / 2;

  ctx.strokeStyle = muted;
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(width, cy);
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, height);
  ctx.stroke();

  for (let x = -5; x <= 5; x++) {
    for (let y = -4; y <= 4; y++) {
      const vx = p * x;
      const vy = -q * y;
      const magnitude = Math.hypot(vx, vy);

      if (magnitude < 1e-9) continue;

      const length = Math.min(15, 4 + magnitude * 1.3);
      const ux = vx / magnitude;
      const uy = vy / magnitude;
      const startX = cx + x * scale;
      const startY = cy - y * scale;
      const endX = startX + ux * length;
      const endY = startY + uy * length;

      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      const angle = Math.atan2(uy, ux);
      ctx.beginPath();
      ctx.moveTo(endX, endY);
      ctx.lineTo(
        endX - 4 * Math.cos(angle - 0.5),
        endY - 4 * Math.sin(angle - 0.5)
      );
      ctx.lineTo(
        endX - 4 * Math.cos(angle + 0.5),
        endY - 4 * Math.sin(angle + 0.5)
      );
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
    }
  }
}

/* ---------- INTEGRATION ---------- */
/*
  Integral of ax² + bx + c from L to U:
  a(U³-L³)/3 + b(U²-L²)/2 + c(U-L)
*/

bindClick("calculateIntegral", () => {
  const [a, b, c, lower, upper] = readRequiredNumbers([
    "integralA",
    "integralB",
    "integralC",
    "lowerLimit",
    "upperLimit"
  ]);

  const primitive = x =>
    a * x ** 3 / 3 +
    b * x ** 2 / 2 +
    c * x;

  const result = primitive(upper) - primitive(lower);

  showValue(
    "integralResult",
    `Definite integral = ${formatNumber(result)}`,
    `F(x) = (${formatNumber(a)}/3)x³ + (${formatNumber(b)}/2)x² + ${formatNumber(c)}x\n` +
    `F(${formatNumber(upper)}) − F(${formatNumber(lower)}) = ${formatNumber(result)}`
  );
});

/* ---------- DIFFERENTIAL EQUATION ---------- */
/*
  dy/dt = k*y, y(0) = y0
  Solution: y(t) = y0 * e^(k*t)
*/

bindClick("solveDE", () => {
  const [y0, k, t] = readRequiredNumbers([
    "initialY", "growthK", "timeT"
  ]);

  const exponent = k * t;

  if (exponent > 700) {
    throw new Error("The result is too large to represent safely.");
  }

  const result = y0 * Math.exp(exponent);

  if (!Number.isFinite(result)) {
    throw new Error("The result is outside the supported numeric range.");
  }

  showValue(
    "deResult",
    `y(${formatNumber(t)}) = ${formatNumber(result)}`,
    `Given: y(0) = ${formatNumber(y0)}, k = ${formatNumber(k)}\n` +
    `Solution: y(t) = y₀eᵏᵗ\n` +
    `y(${formatNumber(t)}) = ${formatNumber(y0)} × e^(${formatNumber(k)} × ${formatNumber(t)})`
  );
});

/* ---------- REDRAW GRAPHS ON RESIZE ---------- */

let resizeTimer;

window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);

  resizeTimer = setTimeout(() => {
    if (
      document.getElementById("calculusCanvas") &&
      document.getElementById("calcA")?.value !== ""
    ) {
      try {
        calculateCalculus();
      } catch (error) {
        console.warn("Could not redraw calculus graph:", error);
      }
    }

    if (
      document.getElementById("vectorCanvas") &&
      document.getElementById("vectorP")?.value !== ""
    ) {
      try {
        const p = getNumber("vectorP");
        const q = getNumber("vectorQ");
        if (Number.isFinite(p) && Number.isFinite(q)) {
          drawVectorField("vectorCanvas", p, q);
        }
      } catch (error) {
        console.warn("Could not redraw vector field:", error);
      }
    }
  }, 150);
});

console.log("MathX interactive scripts loaded successfully.");