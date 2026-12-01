#!/usr/bin/env node
// spend-ledger: record and report paid-API spend in ~/.claude/spend-ledger.csv
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const FILE = process.env.SPEND_LEDGER || path.join(os.homedir(), '.claude', 'spend-ledger.csv');
const COLS = ['date', 'project', 'service', 'model', 'units', 'estimate', 'actual', 'currency', 'source', 'note'];

const csvCell = v => {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some(x => x !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some(x => x !== '')) rows.push(row);
  return rows;
}

function load() {
  if (!fs.existsSync(FILE)) return [];
  const [head, ...rows] = parseCsv(fs.readFileSync(FILE, 'utf8'));
  return rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

function args(list) {
  const o = {};
  for (let i = 0; i < list.length; i++) {
    if (list[i].startsWith('--')) { o[list[i].slice(2)] = list[i + 1] ?? ''; i++; }
    else (o._ ??= []).push(list[i]);
  }
  return o;
}

const num = v => (v === '' || v == null || isNaN(+v) ? null : +v);
const money = v => (v == null ? '?' : v.toFixed(2));

function table(rows, cols) {
  if (!rows.length) return console.log('(no entries)');
  const w = cols.map(c => Math.max(c.length, ...rows.map(r => String(r[c] ?? '').length)));
  const line = r => cols.map((c, i) => String(r[c] ?? '').padEnd(w[i])).join('  ');
  console.log(line(Object.fromEntries(cols.map(c => [c, c]))));
  console.log(w.map(n => '-'.repeat(n)).join('  '));
  rows.forEach(r => console.log(line(r)));
}

function totals(rows, key) {
  const g = new Map();
  for (const r of rows) {
    const k = `${r[key]}|${r.currency}`;
    const t = g.get(k) || { [key]: r[key], currency: r.currency, jobs: 0, estimate: 0, actual: 0, unknown: 0 };
    t.jobs++;
    t.estimate += num(r.estimate) ?? 0;
    if (num(r.actual) == null) t.unknown++; else t.actual += num(r.actual);
    g.set(k, t);
  }
  return [...g.values()].sort((a, b) => b.actual - a.actual)
    .map(t => ({ ...t, estimate: money(t.estimate), actual: money(t.actual) + (t.unknown ? ` (+${t.unknown} unknown)` : '') }));
}

const [cmd, ...rest] = process.argv.slice(2);
const a = args(rest);

switch (cmd) {
  case 'add': {
    for (const k of ['project', 'service']) if (!a[k]) { console.error(`--${k} is required`); process.exit(1); }
    for (const k of ['est', 'actual']) if (a[k] && num(a[k]) == null) { console.error(`--${k} must be a number`); process.exit(1); }
    const row = {
      date: new Date().toISOString().slice(0, 10), project: a.project, service: a.service, model: a.model,
      units: a.units, estimate: a.est ?? '', actual: a.actual ?? '', currency: (a.currency || 'USD').toUpperCase(),
      source: a.source || (a.actual ? 'computed' : 'unknown'), note: a.note,
    };
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, COLS.join(',') + '\n');
    fs.appendFileSync(FILE, COLS.map(c => csvCell(row[c])).join(',') + '\n');
    console.log(`recorded: ${row.service} ${row.actual || '?'} ${row.currency} (${row.project}) -> ${FILE}`);
    break;
  }
  case 'month': {
    const m = a._?.[0] || new Date().toISOString().slice(0, 7);
    console.log(`Spend for ${m}`);
    table(totals(load().filter(r => r.date.startsWith(m)), 'service'), ['service', 'currency', 'jobs', 'estimate', 'actual']);
    break;
  }
  case 'project': {
    const p = (a._?.[0] || '').toLowerCase();
    const rows = load().filter(r => r.project.toLowerCase() === p);
    table(rows, ['date', 'service', 'units', 'estimate', 'actual', 'currency', 'source']);
    if (rows.length) table(totals(rows, 'project'), ['project', 'currency', 'jobs', 'estimate', 'actual']);
    break;
  }
  case 'last': {
    table(load().slice(-(+a._?.[0] || 10)), ['date', 'project', 'service', 'units', 'estimate', 'actual', 'currency', 'source']);
    break;
  }
  case 'over': {
    table(load().filter(r => num(r.estimate) > 0 && num(r.actual) > num(r.estimate) * 1.25)
      .map(r => ({ ...r, over: Math.round((num(r.actual) / num(r.estimate) - 1) * 100) + '%' })),
      ['date', 'project', 'service', 'estimate', 'actual', 'currency', 'over']);
    break;
  }
  default:
    console.log('commands: add | month [YYYY-MM] | project <name> | last [n] | over\nledger: ' + FILE);
}
