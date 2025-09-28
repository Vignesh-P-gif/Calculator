function Calculator(displayEl, historyEl) {
  this.current = '';
  this.last = '';
  this.displayEl = displayEl;
  this.historyEl = historyEl;
  this.reset();
}
Calculator.prototype.reset = function() {
  this.current = '';
  this.last = '';
  this.update();
};
Calculator.prototype.update = function() {
  this.displayEl.textContent = this.current || '0';
  this.historyEl.textContent = this.last ? 'Ans: ' + this.last : '';
};
Calculator.prototype.appendDigit = function(digit) {
  if (digit === '0' && this.current === '0') return;
  if (digit === '.' && this.current.indexOf('.') !== -1) return;
  this.current += digit;
  this.update();
};
Calculator.prototype.appendOperator = function(op) {
  if (!this.current && this.last) this.current = this.last;
  if (/[+\-*/]$/.test(this.current)) {
    this.current = this.current.slice(0, -1) + op;
  } else {
    this.current += op;
  }
  this.update();
};
Calculator.prototype.toggleSign = function() {
  try {
    var m = this.current.match(/(-?\d*\.?\d+)$/);
    if (!m) {
      if (this.last) this.current = String(Number(this.last) * -1);
      this.update();
      return;
    }
    var num = m[1];
    this.current = this.current.slice(0, m.index) + String(Number(num) * -1);
    this.update();
  } catch (e) { this.showError(e); }
};
Calculator.prototype.percent = function() {
  try {
    var m = this.current.match(/(-?\d*\.?\d+)$/);
    if (!m) return;
    var pct = String(Number(m[1]) / 100);
    this.current = this.current.slice(0, m.index) + pct;
    this.update();
  } catch (e) { this.showError(e); }
};
Calculator.prototype.backspace = function() {
  this.current = this.current.slice(0, -1);
  this.update();
};
Calculator.prototype.evaluate = function() {
  try {
    if (!this.current) return;
    var expr = this.current.replace(/×/g,'*').replace(/÷/g,'/');
    if (/[^0-9+\-*/().\s]/.test(expr)) throw new Error('Invalid characters');
    var result = Function('"use strict"; return (' + expr + ')')();
    if (!isFinite(result)) throw new Error('Math error');
    this.last = String(result);
    this.current = this.last;
    this.update();
  } catch (err) { this.showError(err); }
};
Calculator.prototype.showError = function(err) {
  console.warn('Calc error:', err);
  var self = this;
  this.displayEl.textContent = 'Error';
  setTimeout(function(){ self.update(); }, 900);
};
var displayEl = document.getElementById('current');
var historyEl = document.getElementById('history');
var keys = document.getElementById('keys');
var calc = new Calculator(displayEl, historyEl);
keys.addEventListener('click', function(e){
  var btn = e.target.closest('button');
  if(!btn) return;
  var action = btn.dataset.action;
  var value = btn.textContent.trim();
  switch(action){
    case 'digit': calc.appendDigit(value); break;
    case '+': case '-': case '*': case '/': calc.appendOperator(action); break;
    case 'equals': calc.evaluate(); break;
    case 'clear': calc.reset(); break;
    case 'back': calc.backspace(); break;
    case 'toggle-sign': calc.toggleSign(); break;
    case 'percent': calc.percent(); break;
  }
});
window.addEventListener('keydown', function(e){
  try {
    if ((e.key >= '0' && e.key <= '9') || e.key === '.') calc.appendDigit(e.key);
    else if (['+','-','*','/'].indexOf(e.key) >= 0) calc.appendOperator(e.key);
    else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calc.evaluate(); }
    else if (e.key === 'Backspace') calc.backspace();
    else if (e.key === 'Escape') calc.reset();
    else if (e.key === '%') calc.percent();
  } catch(err){ calc.showError(err); }
});
