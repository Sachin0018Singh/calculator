const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history");
const keys = document.querySelector(".keys");

let current = "0";      // number being typed (string)
let previous = null;    // first operand (string)
let operator = null;    // + − × ÷
let overwrite = false;  // next digit replaces the display

/* ---------- helpers ---------- */

function compute(a, b, op) {
  a = parseFloat(a);
  b = parseFloat(b);
  let result;
  switch (op) {
    case "+": result = a + b; break;
    case "−": result = a - b; break;
    case "×": result = a * b; break;
    case "÷": result = b === 0 ? NaN : a / b; break;
    default: return b;
  }
  if (!isFinite(result)) return "Error";
  // trim floating point noise (0.1 + 0.2 => 0.3)
  return String(parseFloat(result.toPrecision(12)));
}

function format(value) {
  if (value === "Error") return value;
  const [int, dec] = value.split(".");
  const sign = int.startsWith("-") ? "-" : "";
  const digits = int.replace("-", "");
  const withCommas = Number(digits).toLocaleString("en-US");
  return sign + withCommas + (dec !== undefined ? "." + dec : "");
}

function render() {
  currentEl.textContent = format(current);
  // shrink long numbers so they always fit
  const len = currentEl.textContent.length;
  currentEl.style.fontSize = len > 14 ? "1.6rem" : len > 10 ? "2.2rem" : len > 7 ? "2.7rem" : "3.2rem";
  historyEl.textContent =
    previous !== null && operator ? `${format(previous)} ${operator}` : "";

  document.querySelectorAll(".key.op").forEach((btn) => {
    btn.classList.toggle(
      "active",
      btn.dataset.value === operator && overwrite && previous !== null
    );
  });
}

/* ---------- actions ---------- */

function inputNumber(n) {
  if (current === "Error") clearAll();
  if (overwrite) {
    current = n;
    overwrite = false;
  } else {
    if (current.replace(/[-.]/g, "").length >= 15) return;
    current = current === "0" ? n : current + n;
  }
  render();
}

function inputDecimal() {
  if (current === "Error") clearAll();
  if (overwrite) {
    current = "0.";
    overwrite = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  render();
}

function chooseOperator(op) {
  if (current === "Error") return;
  if (operator && !overwrite) {
    current = compute(previous, current, operator);
  }
  previous = current;
  operator = op;
  overwrite = true;
  render();
}

function equals() {
  if (!operator || previous === null || current === "Error") return;
  const expression = `${format(previous)} ${operator} ${format(current)} =`;
  current = compute(previous, current, operator);
  previous = null;
  operator = null;
  overwrite = true;
  render();
  historyEl.textContent = expression;
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  overwrite = false;
  render();
}

function deleteLast() {
  if (overwrite || current === "Error") return;
  current = current.length > 1 && !(current.length === 2 && current.startsWith("-"))
    ? current.slice(0, -1)
    : "0";
  render();
}

function percent() {
  if (current === "Error") return;
  current = String(parseFloat((parseFloat(current) / 100).toPrecision(12)));
  render();
}

function negate() {
  if (current === "Error" || current === "0") return;
  current = current.startsWith("-") ? current.slice(1) : "-" + current;
  render();
}

/* ---------- events ---------- */

keys.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const { action, value } = btn.dataset;

  switch (action) {
    case "number": inputNumber(value); break;
    case "decimal": inputDecimal(); break;
    case "operator": chooseOperator(value); break;
    case "equals": equals(); break;
    case "clear": clearAll(); break;
    case "delete": deleteLast(); break;
    case "percent": percent(); break;
    case "negate": negate(); break;
  }
});

// keyboard support
const keyMap = { "/": "÷", "*": "×", "-": "−", "+": "+" };

document.addEventListener("keydown", (e) => {
  let selector = null;

  if (/^[0-9]$/.test(e.key)) {
    inputNumber(e.key);
    selector = `[data-action="number"][data-value="${e.key}"]`;
  } else if (e.key === ".") {
    inputDecimal();
    selector = '[data-action="decimal"]';
  } else if (keyMap[e.key]) {
    chooseOperator(keyMap[e.key]);
    selector = `[data-action="operator"][data-value="${keyMap[e.key]}"]`;
  } else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    equals();
    selector = '[data-action="equals"]';
  } else if (e.key === "Backspace") {
    deleteLast();
    selector = '[data-action="delete"]';
  } else if (e.key === "Escape" || e.key.toLowerCase() === "c") {
    clearAll();
    selector = '[data-action="clear"]';
  } else if (e.key === "%") {
    percent();
    selector = '[data-action="percent"]';
  }

  if (selector) {
    const btn = document.querySelector(selector);
    if (btn) {
      btn.classList.add("pressed");
      setTimeout(() => btn.classList.remove("pressed"), 120);
    }
  }
});

render();
