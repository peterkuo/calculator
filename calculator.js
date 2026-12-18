'use strict';

// Keep exact fractions between operations. Round only for the display.
function fraction(n, d = 1n) {
  if (!d) throw new RangeError('zero');
  if (d < 0n) return fraction(-n, -d);
  let a = n < 0n ? -n : n, b = d;
  while (b) [a, b] = [b, a % b];
  return { n: n / a, d: d / a };
}

function parseEntry(text) {
  const places = text.split('.')[1]?.length || 0;
  return fraction(BigInt(text.replace('.', '')), 10n ** BigInt(places));
}

function compute(a, op, b) {
  switch (op) {
    case '+': return fraction(a.n * b.d + b.n * a.d, a.d * b.d);
    case '-': return fraction(a.n * b.d - b.n * a.d, a.d * b.d);
    case '*': return fraction(a.n * b.n, a.d * b.d);
    case '/': return fraction(a.n * b.d, a.d * b.n);
  }
}

function display({ n, d }) {
  if (n === 0n) return '0';
  if (n < 0n) return '-' + display({ n: -n, d });
  const power = e => 10n ** BigInt(e);
  let exponent = String(n).length - String(d).length;
  if (exponent >= 0 ? n < d * power(exponent) : n * power(-exponent) < d) exponent--;
  if (Math.abs(exponent) > 100 || String(d).length > 1000) throw new RangeError('range');
  const shift = 11 - exponent;
  const numerator = n * power(Math.max(0, shift));
  const denominator = d * power(Math.max(0, -shift));
  let digits = String((numerator * 2n + denominator) / (denominator * 2n));
  if (digits.length > 12) exponent++;
  if (Math.abs(exponent) > 99) throw new RangeError('range');
  digits = digits.replace(/0+$/, '');
  const point = i => digits.length <= i ? digits.padEnd(i, '0') : digits.slice(0, i) + '.' + digits.slice(i);
  if (exponent >= 12 || exponent < -6) return point(1) + 'E' + exponent;
  if (exponent < 0) return '0.' + '0'.repeat(-1 - exponent) + digits;
  return point(exponent + 1);
}

const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
function pretty(text) {
  const [whole, tail] = text.split('.');
  return (whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (tail == null ? '' : '.' + tail)).replaceAll('-', '−');
}

class Calculator {
  history = [];

  constructor() { this.reset(); }

  reset() {
    this.left = this.op = this.repeat = this.error = this.rightLabel = null;
    this.entry = '0';
    this.value = fraction(0n);
    this.expression = '';
  }

  get text() { return this.entry ?? display(this.value); }
  get waiting() { return !!this.op && this.entry === null && !this.rightLabel; }

  recall(value) {
    if (!this.op || this.error) this.reset();
    this.value = value;
    this.entry = this.repeat = null;
    this.rightLabel = this.op ? pretty(this.text) : null;
  }

  press(key) {
    try {
      this.input(key);
      display(this.value);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      this.reset();
      this.error = error.message;
    }
  }

  input(key) {
    if (key === 'AC') return this.reset();
    if (this.error) {
      if (!/^[0-9.]$/.test(key) && key !== 'back') return;
      this.reset();
    }
    if (/^[0-9.]$/.test(key)) {
      if (this.entry === null && !this.op) this.reset();
      let s = this.entry ?? '0';
      if (key === '.' && s.includes('.')) return;
      if (key !== '.' && s.replace(/\D/g, '').length >= 12) return;
      if (key !== '.') s = s.replace(/^(-?)0$/, '$1');
      this.entry = s + key;
      this.value = parseEntry(this.entry);
      this.rightLabel = null;
      return;
    }
    if (key === 'back') {
      if (this.waiting) return;
      if (this.entry === null) {
        if (!this.op) return this.reset();
        this.rightLabel = null;
        this.entry = '0';
      }
      this.entry = this.entry.slice(0, -1).replace(/^-?$/, '0');
      this.value = parseEntry(this.entry);
      return;
    }
    if (key === 'sign') {
      if (this.waiting) this.entry = '0';
      if (this.entry !== null) {
        this.entry = this.entry.startsWith('-') ? this.entry.slice(1) : '-' + this.entry;
        this.value = parseEntry(this.entry);
      } else {
        this.value = fraction(-this.value.n, this.value.d);
        this.rightLabel = null;
        if (this.op) this.rightLabel = pretty(this.text);
        else this.expression = '';
        this.repeat = null;
      }
      return;
    }
    if (key === '%') {
      if (this.waiting) return;
      this.rightLabel = pretty(this.text) + '%';
      const base = this.op === '+' || this.op === '-' ? this.left : fraction(1n);
      this.value = compute(base, '*', fraction(this.value.n, this.value.d * 100n));
      this.entry = this.repeat = null;
      if (!this.op) this.expression = this.rightLabel;
      return;
    }
    if (key === '=') {
      if (this.op) this.finish(this.op, this.left, this.value, this.rightLabel);
      else if (this.repeat) this.finish(this.repeat.op, this.value, this.repeat.right);
      return;
    }
    if (Object.hasOwn(symbols, key)) {
      if (this.op && !this.waiting) this.finish(this.op, this.left, this.value, this.rightLabel);
      this.left = this.value;
      this.op = key;
      this.entry = this.repeat = this.rightLabel = null;
      this.expression = pretty(display(this.left)) + ' ' + symbols[key];
    }
  }

  finish(op, left, right, label) {
    const result = compute(left, op, right);
    const text = display(result);
    const expression = [pretty(display(left)), symbols[op], label || pretty(display(right)), '='].join(' ');
    this.history.unshift({ expression, result, text });
    if (this.history.length > 30) this.history.pop();
    this.reset();
    this.entry = null;
    this.expression = expression;
    this.value = result;
    this.repeat = { op, right };
  }
}

if (typeof module !== 'undefined') module.exports = { Calculator, pretty };
