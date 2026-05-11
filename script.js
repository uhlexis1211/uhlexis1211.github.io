let currentVal   = '0';
let previousVal  = '';
let operator     = null;
let waitingNext  = false;
let memory       = 0;
let justEvaled   = false;

const display      = document.getElementById('display');
const expression   = document.getElementById('expression');
const memIndicator = document.getElementById('memIndicator');
const sciPanel     = document.getElementById('sciPanel');
const sciToggle    = document.getElementById('sciToggle');
const themeToggle  = document.getElementById('themeToggle');

function updateDisplay(val) {
  const str = String(val);
  display.textContent = str;
  display.classList.remove('small', 'xsmall', 'error');
  if (str.length > 14) display.classList.add('xsmall');
  else if (str.length > 9) display.classList.add('small');
}

function showError(msg = 'Error') {
  display.textContent = msg;
  display.classList.add('error');
  currentVal  = '0';
  previousVal = '';
  operator    = null;
  waitingNext = false;
  justEvaled  = false;
  expression.textContent = '';
}

function updateMemIndicator() {
  memIndicator.classList.toggle('visible', memory !== 0);
}

function inputDigit(digit) {
  if (justEvaled && digit !== '.') { currentVal = ''; justEvaled = false; }
  if (waitingNext) { currentVal = ''; waitingNext = false; }
  if (digit === '.') {
    if (currentVal.includes('.')) return;
    if (currentVal === '' || currentVal === '0') { currentVal = '0'; }
  }
  if (currentVal === '0' && digit !== '.') currentVal = digit;
  else currentVal += digit;
  updateDisplay(currentVal);
}

function setOperator(op) {
  if (operator && !waitingNext) evaluate();
  previousVal  = currentVal;
  operator     = op;
  waitingNext  = true;
  justEvaled   = false;
  const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  expression.textContent = `${previousVal} ${opSymbols[op]}`;
}

function evaluate() {
  if (!operator || (waitingNext && !justEvaled)) return;
  const a = parseFloat(previousVal);
  const b = parseFloat(currentVal);
  if (isNaN(a) || isNaN(b)) return;
  const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  expression.textContent = `${previousVal} ${opSymbols[operator]} ${currentVal} =`;
  let result;
  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      if (b === 0) { showError('Div by 0'); return; }
      result = a / b; break;
  }
  result = parseFloat(result.toPrecision(12));
  currentVal  = String(result);
  operator    = null;
  waitingNext = false;
  justEvaled  = true;
  updateDisplay(currentVal);
}

function clearAll() {
  currentVal  = '0';
  previousVal = '';
  operator    = null;
  waitingNext = false;
  justEvaled  = false;
  expression.textContent = '';
  updateDisplay('0');
  display.classList.remove('error');
}

function toggleSign() {
  if (currentVal === '0') return;
  currentVal = String(parseFloat(currentVal) * -1);
  updateDisplay(currentVal);
}

function percent() {
  if (operator && previousVal !== '') {
    currentVal = String(parseFloat(previousVal) * parseFloat(currentVal) / 100);
  } else {
    currentVal = String(parseFloat(currentVal) / 100);
  }
  updateDisplay(currentVal);
}

function memClear()  { memory = 0; updateMemIndicator(); }
function memRecall() { currentVal = String(memory); updateDisplay(currentVal); waitingNext = false; }
function memAdd()    { memory += parseFloat(currentVal); updateMemIndicator(); }
function memSub()    { memory -= parseFloat(currentVal); updateMemIndicator(); }

function applyScientific(fn) {
  const val = parseFloat(currentVal);
  let result;
  switch (fn) {
    case 'sin':  result = Math.sin(val * Math.PI / 180); break;
    case 'cos':  result = Math.cos(val * Math.PI / 180); break;
    case 'tan':
      if (val % 180 === 90) { showError('Undefined'); return; }
      result = Math.tan(val * Math.PI / 180); break;
    case 'log':
      if (val <= 0) { showError('Domain Err'); return; }
      result = Math.log10(val); break;
    case 'ln':
      if (val <= 0) { showError('Domain Err'); return; }
      result = Math.log(val); break;
    case 'sqrt':
      if (val < 0) { showError('Domain Err'); return; }
      result = Math.sqrt(val); break;
    case 'pow2': result = val * val; break;
    case 'pi':   currentVal = String(Math.PI); updateDisplay(currentVal); return;
  }
  result = parseFloat(result.toPrecision(10));
  expression.textContent = `${fn}(${currentVal}) =`;
  currentVal = String(result);
  updateDisplay(currentVal);
  justEvaled = true;
}

document.getElementById('calculator').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  const val    = btn.dataset.val;
  const action = btn.dataset.action;
  if (val !== undefined) { inputDigit(val); return; }
  switch (action) {
    case '+': case '-': case '*': case '/': setOperator(action); break;
    case '=':      evaluate(); break;
    case 'clear':  clearAll(); break;
    case 'sign':   toggleSign(); break;
    case 'percent': percent(); break;
    case 'mc':     memClear(); break;
    case 'mr':     memRecall(); break;
    case 'mplus':  memAdd(); break;
    case 'mminus': memSub(); break;
    default:       applyScientific(action); break;
  }
});

sciToggle.addEventListener('click', () => {
  sciPanel.classList.toggle('visible');
  sciToggle.classList.toggle('active');
});

themeToggle.addEventListener('click', () => {
  const body = document.body;
  if (body.classList.contains('dark')) {
    body.classList.replace('dark', 'light');
    themeToggle.textContent = '🌙';
  } else {
    body.classList.replace('light', 'dark');
    themeToggle.textContent = '☀️';
  }
});

document.addEventListener('keydown', (e) => {
  const key = e.key;
  if (key >= '0' && key <= '9') { inputDigit(key); return; }
  if (key === '.')  { inputDigit('.'); return; }
  if (key === '+')  { setOperator('+'); return; }
  if (key === '-')  { setOperator('-'); return; }
  if (key === '*')  { setOperator('*'); return; }
  if (key === '/')  { e.preventDefault(); setOperator('/'); return; }
  if (key === 'Enter' || key === '=') { evaluate(); return; }
  if (key === 'Escape') { clearAll(); return; }
  if (key === 'Backspace') {
    if (currentVal.length > 1) {
      currentVal = currentVal.slice(0, -1);
      updateDisplay(currentVal);
    } else {
      currentVal = '0';
      updateDisplay('0');
    }
  }
});
