import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx';
import {
  Fingerprint, Globe, FileSpreadsheet, FileText, Trash2,
  ChevronDown, Shield, Info, AlertTriangle, X, Lock
} from 'lucide-react';
import type { AppSettings, Transaction, DateFlag } from '../types';

interface SettingsProps {
  settings: AppSettings;
  transactions: Transaction[];
  dateFlags: DateFlag[];
  onUpdateSettings: (s: AppSettings) => void;
  onWipeData: () => void;
}

const currencies = [
  { code: 'INR', symbol: '₹', name: 'India (₹)' },
  { code: 'USD', symbol: '$', name: 'United States ($)' },
  { code: 'EUR', symbol: '€', name: 'Europe (€)' },
  { code: 'GBP', symbol: '£', name: 'United Kingdom (£)' },
  { code: 'JPY', symbol: '¥', name: 'Japan (¥)' },
  { code: 'CAD', symbol: 'C$', name: 'Canada (C$)' },
  { code: 'AUD', symbol: 'A$', name: 'Australia (A$)' },
];

export default function Settings({ settings, transactions, dateFlags, onUpdateSettings, onWipeData }: SettingsProps) {
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  // PIN setup
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');



  const handleBiometricToggle = () => {
    if (!settings.biometricLock) {
      setShowPinSetup(true);
      setNewPin('');
      setConfirmPin('');
      setPinError('');
    } else {
      onUpdateSettings({ ...settings, biometricLock: false, lockPin: '' });
    }
  };

  const handleSavePin = () => {
    if (newPin.length !== 4) { setPinError('PIN must be 4 digits'); return; }
    if (newPin !== confirmPin) { setPinError('PINs do not match'); return; }
    onUpdateSettings({ ...settings, biometricLock: true, lockPin: newPin });
    setShowPinSetup(false);
  };

  const selectedCurrency = currencies.find(c => c.code === settings.currency) || currencies[0];

  // ── helpers ──
  const sym = settings.currencySymbol;
  const sorted = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const netBalance = totalIncome - totalExpense;
  const currentMonth = new Date().toISOString().slice(0, 7);
  const today = new Date();

  // Category breakdown
  const byCat: Record<string, number> = {};
  transactions.filter(t => t.type === 'expense').forEach(t => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
  const catBreakdown = Object.entries(byCat).sort((a, b) => b[1] - a[1]);

  // No-spend
  const noSpendList: { date: string; flag?: string }[] = [];
  const spendList: { date: string; amount: number; flag?: string }[] = [];
  for (let d = 1; d <= today.getDate(); d++) {
    const ds = `${currentMonth}-${String(d).padStart(2, '0')}`;
    const amt = transactions.filter(t => t.type === 'expense' && t.date === ds).reduce((s, t) => s + t.amount, 0);
    const flag = dateFlags.find(f => f.date === ds)?.reason;
    if (amt === 0) noSpendList.push({ date: ds, flag });
    else spendList.push({ date: ds, amount: amt, flag });
  }

  // ── Export Excel (.xlsx) ──
  const exportCSV = () => {
    const wb = XLSX.utils.book_new();
    wb.Props = { Title: 'KashNeo Financial Report', Author: 'KashNeo', CreatedDate: new Date() };

    // ── Sheet 1: Summary ──
    const summaryData = [
      ['KashNeo — Financial Summary', '', ''],
      [`Generated: ${new Date().toLocaleString()}`, '', ''],
      [`Currency: ${settings.currency} (${sym})`, '', ''],
      ['', '', ''],
      ['METRIC', 'VALUE', ''],
      ['Total Income', totalIncome, ''],
      ['Total Expenses', totalExpense, ''],
      ['Net Balance', netBalance, ''],
      ['Opening Balance', settings.openingBalance, ''],
      ['Daily Spending Limit', settings.dailyLimit, ''],
      ['Monthly Spending Limit', settings.monthlyLimit, ''],
      ['Total Transactions', transactions.length, ''],
      ['Income Transactions', transactions.filter(t => t.type === 'income').length, ''],
      ['Expense Transactions', transactions.filter(t => t.type === 'expense').length, ''],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    // Column widths
    wsSummary['!cols'] = [{ wch: 28 }, { wch: 20 }, { wch: 16 }];
    // Merge title cell
    wsSummary['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }];
    XLSX.utils.book_append_sheet(wb, wsSummary, '📊 Summary');

    // ── Sheet 2: Transaction History ──
    const txHeaders = ['#', 'Date', 'Type', 'Category', 'Amount', 'Flow', 'Notes'];
    const txRows = sorted.map((t, i) => [
      i + 1,
      t.date,
      t.type.toUpperCase(),
      t.category.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      t.amount,
      t.type === 'income' ? `+${sym}${t.amount.toLocaleString('en-IN')}` : `-${sym}${t.amount.toLocaleString('en-IN')}`,
      t.notes || '',
    ]);
    const wsHistory = XLSX.utils.aoa_to_sheet([txHeaders, ...txRows]);
    wsHistory['!cols'] = [{ wch: 5 }, { wch: 13 }, { wch: 10 }, { wch: 20 }, { wch: 14 }, { wch: 18 }, { wch: 30 }];
    XLSX.utils.book_append_sheet(wb, wsHistory, '📋 History');

    // ── Sheet 3: Category Breakdown ──
    const catHeaders = ['Category', `Amount (${sym})`, '% of Total', 'Bar'];
    const catRows2 = catBreakdown.map(([cat, amt]) => {
      const pct = totalExpense > 0 ? (amt / totalExpense) * 100 : 0;
      const bar = '█'.repeat(Math.round(pct / 5));
      return [
        cat.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        amt,
        `${pct.toFixed(1)}%`,
        bar,
      ];
    });
    const wsBreakdown = XLSX.utils.aoa_to_sheet([catHeaders, ...catRows2]);
    wsBreakdown['!cols'] = [{ wch: 22 }, { wch: 16 }, { wch: 12 }, { wch: 24 }];
    XLSX.utils.book_append_sheet(wb, wsBreakdown, '📂 Breakdown');

    // ── Sheet 4: No-Spend Tracker ──
    const currentMonthName = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const nsData: (string | number)[][] = [
      [`No-Spend Tracker — ${currentMonthName}`, '', '', ''],
      ['', '', '', ''],
      ['STATS', '', '', ''],
      ['No-Spend Days', noSpendList.length, '', ''],
      ['Spending Days', spendList.length, '', ''],
      ['', '', '', ''],
      ['✅ ZERO-EXPENSE DAYS', '', '', ''],
      ['Date', 'Day', 'Status', 'Flag / Note'],
      ...noSpendList.map(d => {
        const dt = new Date(d.date);
        return [d.date, dt.toLocaleDateString('en-US', { weekday: 'long' }), '✅ No Spend', d.flag || ''];
      }),
      ['', '', '', ''],
      ['❌ DAYS WITH EXPENSES', '', '', ''],
      ['Date', 'Day', `Amount Spent (${sym})`, 'Flag / Note'],
      ...spendList.map(d => {
        const dt = new Date(d.date);
        return [d.date, dt.toLocaleDateString('en-US', { weekday: 'long' }), d.amount, d.flag || ''];
      }),
    ];
    const wsNoSpend = XLSX.utils.aoa_to_sheet(nsData);
    wsNoSpend['!cols'] = [{ wch: 14 }, { wch: 14 }, { wch: 20 }, { wch: 32 }];
    wsNoSpend['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }];
    XLSX.utils.book_append_sheet(wb, wsNoSpend, '📅 No-Spend Tracker');

    // ── Sheet 5: Flagged Dates ──
    if (dateFlags.length > 0) {
      const flagHeaders = ['Date', 'Day', 'Reason / Note', `Amount Spent (${sym})`, 'Transactions'];
      const flagRows2 = dateFlags
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(f => {
          const dt = new Date(f.date);
          const dayTx = transactions.filter(t => t.type === 'expense' && t.date === f.date);
          const amt = dayTx.reduce((s, t) => s + t.amount, 0);
          return [
            f.date,
            dt.toLocaleDateString('en-US', { weekday: 'long' }),
            f.reason,
            amt,
            dayTx.map(t => `${t.category}: ${sym}${t.amount}`).join(' | '),
          ];
        });
      const wsFlags = XLSX.utils.aoa_to_sheet([flagHeaders, ...flagRows2]);
      wsFlags['!cols'] = [{ wch: 13 }, { wch: 13 }, { wch: 30 }, { wch: 16 }, { wch: 40 }];
      XLSX.utils.book_append_sheet(wb, wsFlags, '🚩 Flagged Dates');
    }

    // Download
    XLSX.writeFile(wb, `KashNeo-Report-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // ── Export PDF (full rich HTML → print/save) ──
  const exportPDF = () => {
    const txRows = sorted.map(t =>
      `<tr>
        <td>${t.date}</td>
        <td><span class="${t.type === 'income' ? 'badge-green' : 'badge-red'}">${t.type.toUpperCase()}</span></td>
        <td>${t.category.replace('_', ' ')}</td>
        <td class="${t.type === 'income' ? 'green' : 'red'}" style="font-weight:700">
          ${t.type === 'income' ? '+' : '-'}${sym}${t.amount.toLocaleString('en-IN')}
        </td>
        <td class="notes">${t.notes || '—'}</td>
      </tr>`
    ).join('');

    const catRows = catBreakdown.map(([cat, amt]) => {
      const pct = totalExpense > 0 ? ((amt / totalExpense) * 100).toFixed(1) : '0.0';
      const bar = `<div style="height:6px;background:#e5e7eb;border-radius:4px;overflow:hidden;margin-top:4px"><div style="height:100%;width:${pct}%;background:#10b981;border-radius:4px"></div></div>`;
      return `<tr><td>${cat.replace('_', ' ')}</td><td class="green" style="font-weight:600">${sym}${amt.toLocaleString('en-IN')}</td><td>${pct}%${bar}</td></tr>`;
    }).join('');

    const noSpendRows = noSpendList.map(d =>
      `<tr><td style="color:#10b981;font-weight:600">✓ ${d.date}</td><td>${d.flag ? `🚩 ${d.flag}` : '—'}</td></tr>`
    ).join('');
    const spendRows = spendList.map(d =>
      `<tr><td style="color:#ef4444;font-weight:600">✗ ${d.date}</td><td class="red" style="font-weight:700">${sym}${d.amount.toLocaleString('en-IN')}</td><td>${d.flag ? `🚩 ${d.flag}` : '—'}</td></tr>`
    ).join('');

    const flagRows = dateFlags.length > 0 ? dateFlags.sort((a, b) => a.date.localeCompare(b.date)).map(f => {
      const amt = transactions.filter(t => t.type === 'expense' && t.date === f.date).reduce((s, t) => s + t.amount, 0);
      return `<tr><td style="color:#eab308;font-weight:600">🚩 ${f.date}</td><td>${f.reason}</td><td class="red">${sym}${amt.toLocaleString('en-IN')}</td></tr>`;
    }).join('') : '';

    const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>KashNeo Financial Report</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Segoe UI',system-ui,sans-serif;background:#f8fafb;color:#1a1a2e;padding:0}
  .page{max-width:900px;margin:0 auto;padding:40px 32px}
  /* Header */
  .header{background:linear-gradient(135deg,#10b981,#059669);border-radius:16px;padding:28px 32px;margin-bottom:32px;color:white;position:relative;overflow:hidden}
  .header::before{content:'';position:absolute;top:-40px;right:-40px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,0.08)}
  .header h1{font-size:36px;font-weight:900;letter-spacing:-1px;margin-bottom:4px}
  .header .sub{font-size:13px;opacity:0.75;font-weight:500}
  .header .meta{font-size:11px;opacity:0.6;margin-top:8px}
  /* Summary cards */
  .summary{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:28px}
  .card{background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #f0f0f0}
  .card .label{font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#9ca3af;margin-bottom:8px;font-weight:600}
  .card .value{font-size:22px;font-weight:800}
  /* Section */
  .section{background:white;border-radius:14px;padding:24px;margin-bottom:24px;box-shadow:0 1px 4px rgba(0,0,0,0.05);border:1px solid #f0f0f0}
  .section-title{font-size:14px;font-weight:700;color:#374151;margin-bottom:16px;padding-bottom:10px;border-bottom:2px solid #f3f4f6;display:flex;align-items:center;gap:8px}
  .section-title::before{content:'';width:4px;height:16px;background:linear-gradient(180deg,#10b981,#06b6d4);border-radius:2px;display:inline-block}
  /* Table */
  table{width:100%;border-collapse:collapse;font-size:13px}
  th{background:#f8fafb;padding:10px 12px;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:0.5px;color:#6b7280;font-weight:600;border-bottom:1px solid #e5e7eb}
  td{padding:10px 12px;border-bottom:1px solid #f3f4f6;vertical-align:middle}
  tr:last-child td{border-bottom:none}
  tr:hover td{background:#fafafa}
  /* Badges */
  .badge-green,.badge-red{display:inline-block;padding:2px 8px;border-radius:20px;font-size:10px;font-weight:700;letter-spacing:0.5px}
  .badge-green{background:#d1fae5;color:#059669}
  .badge-red{background:#fee2e2;color:#dc2626}
  .green{color:#059669}.red{color:#dc2626}
  .notes{color:#6b7280;font-size:12px}
  /* No-spend two-col grid */
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .tracker-box{background:#f8fafb;border-radius:10px;padding:16px;border:1px solid #e5e7eb}
  .tracker-box h4{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#6b7280;margin-bottom:10px;font-weight:700}
  .stat-pill{display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:20px;font-size:13px;font-weight:700;margin-bottom:12px}
  .pill-green{background:#d1fae5;color:#059669}
  .pill-red{background:#fee2e2;color:#dc2626}
  footer{text-align:center;margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:11px;color:#9ca3af}
  @media print{body{background:white}.page{padding:20px}table{page-break-inside:auto}tr{page-break-inside:avoid}}
</style></head>
<body><div class="page">
  <!-- Header -->
  <div class="header">
    <h1>₭ KashNeo</h1>
    <div class="sub">Complete Financial Report</div>
    <div class="meta">Generated: ${new Date().toLocaleString()} &nbsp;|&nbsp; Currency: ${settings.currency} (${sym})</div>
  </div>

  <!-- Summary -->
  <div class="summary">
    <div class="card"><div class="label">Total Income</div><div class="value green">${sym}${totalIncome.toLocaleString('en-IN')}</div></div>
    <div class="card"><div class="label">Total Expenses</div><div class="value red">${sym}${totalExpense.toLocaleString('en-IN')}</div></div>
    <div class="card"><div class="label">Net Balance</div><div class="value" style="color:${netBalance >= 0 ? '#059669' : '#dc2626'}">${sym}${netBalance.toLocaleString('en-IN')}</div></div>
    <div class="card"><div class="label">Opening Balance</div><div class="value">${sym}${settings.openingBalance.toLocaleString('en-IN')}</div></div>
    <div class="card"><div class="label">Daily Limit</div><div class="value">${sym}${settings.dailyLimit.toLocaleString('en-IN')}</div></div>
    <div class="card"><div class="label">Monthly Limit</div><div class="value">${sym}${settings.monthlyLimit.toLocaleString('en-IN')}</div></div>
  </div>

  <!-- Spending Breakdown -->
  ${catBreakdown.length > 0 ? `
  <div class="section">
    <div class="section-title">Spending Breakdown by Category</div>
    <table><thead><tr><th>Category</th><th>Amount</th><th>% of Total</th></tr></thead>
    <tbody>${catRows}</tbody></table>
  </div>` : ''}

  <!-- Transaction History -->
  <div class="section">
    <div class="section-title">Transaction History (${sorted.length} records)</div>
    <table><thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Amount</th><th>Notes</th></tr></thead>
    <tbody>${txRows}</tbody></table>
  </div>

  <!-- No-Spend Tracker -->
  <div class="section">
    <div class="section-title">No-Spend Tracker — ${today.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</div>
    <div style="display:flex;gap:12px;margin-bottom:16px">
      <span class="stat-pill pill-green">✓ ${noSpendList.length} No-Spend Days</span>
      <span class="stat-pill pill-red">✗ ${spendList.length} Spending Days</span>
    </div>
    <div class="two-col">
      <div class="tracker-box">
        <h4>✓ Zero-Expense Days</h4>
        <table><tbody>${noSpendRows || '<tr><td style="color:#9ca3af;font-size:12px">None yet</td></tr>'}</tbody></table>
      </div>
      <div class="tracker-box">
        <h4>✗ Days with Expenses</h4>
        <table><thead><tr><th>Date</th><th>Spent</th><th>Flag</th></tr></thead>
        <tbody>${spendRows || '<tr><td colspan="3" style="color:#9ca3af;font-size:12px">None yet</td></tr>'}</tbody></table>
      </div>
    </div>
  </div>

  ${flagRows ? `
  <!-- Flagged Dates -->
  <div class="section">
    <div class="section-title">🚩 Flagged Dates</div>
    <table><thead><tr><th>Date</th><th>Reason</th><th>Amount</th></tr></thead>
    <tbody>${flagRows}</tbody></table>
  </div>` : ''}

  <footer>KashNeo © 2026 &nbsp;|&nbsp; Version 1.314.V1 &nbsp;|&nbsp; All data is stored locally on your device</footer>
</div></body></html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (win) win.onload = () => setTimeout(() => win.print(), 600);
    setTimeout(() => URL.revokeObjectURL(url), 8000);
  };

  return (
    <div className="px-4 pt-6 pb-28 space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white tracking-tight">App Settings</h1>
        <p className="text-[#666] text-sm mt-1">Personalize your experience</p>
      </motion.div>

      {/* Preferences */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h3 className="text-[11px] font-bold tracking-widest text-[#10b981] uppercase mb-3">Preferences</h3>

        {/* Biometric Lock */}
        <div className="glass-card rounded-2xl p-4 flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center icon-tile-3d relative overflow-hidden"
              style={{ backgroundColor: '#06b6d4', boxShadow: '0 4px 0 rgba(0,0,0,0.25), 0 6px 14px rgba(6,182,212,0.4), inset 0 2px 0 rgba(255,255,255,0.3)' }}>
              <Fingerprint size={20} className="text-white relative z-10" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Biometric Lock</p>
              <p className="text-[11px] text-[#666]">Secure with PIN</p>
            </div>
          </div>
          <button onClick={handleBiometricToggle}
            className={`w-12 h-7 rounded-full transition-colors relative ${settings.biometricLock ? 'bg-[#10b981]' : 'bg-white/10'}`}>
            <motion.div className="w-5 h-5 rounded-full bg-white shadow-lg absolute top-1"
              animate={{ left: settings.biometricLock ? '26px' : '4px' }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
          </button>
        </div>

        {/* Currency */}
        <div className="glass-card rounded-2xl p-4 relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center icon-tile-3d relative overflow-hidden"
              style={{ backgroundColor: '#8b5cf6', boxShadow: '0 4px 0 rgba(0,0,0,0.25), 0 6px 14px rgba(139,92,246,0.4), inset 0 2px 0 rgba(255,255,255,0.3)' }}>
              <Globe size={20} className="text-white relative z-10" />
            </div>
            <p className="text-sm font-semibold text-white">Default Currency</p>
          </div>
          <button onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 flex items-center justify-between hover:bg-white/[0.07] transition-colors">
            <span className="text-sm text-white">{selectedCurrency.name}</span>
            <ChevronDown size={16} className={`text-[#666] transition-transform ${showCurrencyDropdown ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {showCurrencyDropdown && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-4 right-4 mt-2 glass-card rounded-xl p-2 z-20 max-h-48 overflow-y-auto">
                {currencies.map(c => (
                  <button key={c.code}
                    onClick={() => { onUpdateSettings({ ...settings, currency: c.code, currencySymbol: c.symbol }); setShowCurrencyDropdown(false); }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${settings.currency === c.code ? 'bg-[#10b981]/10 text-white' : 'text-[#a0a0a0] hover:bg-white/5'}`}>
                    {c.name}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>



      {/* Data & Reports */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h3 className="text-[11px] font-bold tracking-widest text-[#10b981] uppercase mb-3">Data & Reports</h3>
        <div className="grid grid-cols-2 gap-3">
          <motion.button whileTap={{ scale: 0.95 }} whileHover={{ y: -2 }} onClick={exportCSV}
            className="cyber-btn rounded-2xl p-5 flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center icon-tile-3d relative overflow-hidden"
              style={{ backgroundColor: '#06b6d4', boxShadow: '0 4px 0 rgba(0,0,0,0.25), 0 6px 16px rgba(6,182,212,0.4), inset 0 2px 0 rgba(255,255,255,0.3)' }}>
              <FileSpreadsheet size={26} className="text-white relative z-10" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-white tracking-wide">Excel</p>
              <p className="text-[10px] text-[#666]">Spreadsheet</p>
            </div>
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} whileHover={{ y: -2 }} onClick={exportPDF}
            className="cyber-btn rounded-2xl p-5 flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center icon-tile-3d relative overflow-hidden"
              style={{ backgroundColor: '#ef4444', boxShadow: '0 4px 0 rgba(0,0,0,0.25), 0 6px 16px rgba(239,68,68,0.4), inset 0 2px 0 rgba(255,255,255,0.3)' }}>
              <FileText size={26} className="text-white relative z-10" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-white tracking-wide">PDF</p>
              <p className="text-[10px] text-[#666]">Document</p>
            </div>
          </motion.button>
        </div>
      </motion.div>

      {/* Danger Zone */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <button onClick={() => setShowWipeConfirm(true)}
          className="w-full rounded-2xl p-4 flex items-center justify-center gap-3 hover:bg-[#ef4444]/15 transition-colors"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
          <Trash2 size={18} className="text-[#ef4444]" />
          <span className="text-sm font-semibold text-[#ef4444]">Wipe All App Data</span>
        </button>
      </motion.div>

      {/* Info */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="glass-card rounded-2xl overflow-hidden">
        <button onClick={() => setShowPrivacy(true)} className="w-full p-4 flex items-center justify-between border-b border-white/5 hover:bg-white/[0.03] transition-colors">
          <div className="flex items-center gap-3"><Shield size={18} className="text-[#10b981]" /><span className="text-sm text-white">Privacy Policy</span></div>
          <ChevronDown size={14} className="text-[#666] -rotate-90" />
        </button>
        <button onClick={() => setShowAbout(true)} className="w-full p-4 flex items-center justify-between hover:bg-white/[0.03] transition-colors">
          <div className="flex items-center gap-3"><Info size={18} className="text-[#06b6d4]" /><span className="text-sm text-white">About Version</span></div>
          <ChevronDown size={14} className="text-[#666] -rotate-90" />
        </button>
      </motion.div>

      {/* About Version Modal */}
      <AnimatePresence>
        {showAbout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowAbout(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-card rounded-3xl p-6 max-w-sm w-full relative overflow-hidden">
              {/* Ambient glow */}
              <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(6,182,212,0.12), transparent 70%)' }} />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center icon-tile-3d"
                      style={{ backgroundColor: '#06b6d4', boxShadow: '0 4px 0 rgba(0,0,0,0.25), 0 6px 14px rgba(6,182,212,0.4), inset 0 2px 0 rgba(255,255,255,0.3)' }}>
                      <Info size={20} className="text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-white">About KashNeo</h3>
                  </div>
                  <button onClick={() => setShowAbout(false)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                    <X size={16} className="text-[#666]" />
                  </button>
                </div>
                {/* Version badge */}
                <div className="flex flex-col items-center py-6 gap-3">
                  <div className="w-20 h-20 rounded-2xl flex items-center justify-center relative"
                    style={{ background: 'linear-gradient(145deg,#10b981,#059669)', boxShadow: '0 0 40px rgba(16,185,129,0.4), 0 6px 0 #064e3b, 0 10px 0 #053d30, inset 0 2px 0 rgba(255,255,255,0.3)' }}>
                    <span className="text-3xl font-black text-white" style={{ filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))' }}>₭</span>
                    <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#06b6d4]" style={{ boxShadow: '0 0 8px #06b6d4' }} />
                    <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 rounded-full bg-[#8b5cf6]" style={{ boxShadow: '0 0 8px #8b5cf6' }} />
                  </div>
                  <div className="text-center">
                    <h4 className="text-2xl font-black" style={{ background: 'linear-gradient(135deg,#10b981,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>KashNeo</h4>
                    <p className="text-[#666] text-xs mt-0.5">Next-Gen Finance Tracker</p>
                  </div>
                  {/* Version code */}
                  <div className="mt-2 px-5 py-3 rounded-2xl relative overflow-hidden"
                    style={{ background: 'linear-gradient(145deg,rgba(6,182,212,0.12),rgba(139,92,246,0.06))', border: '1px solid rgba(6,182,212,0.25)' }}>
                    <div className="absolute inset-0 overflow-hidden rounded-2xl">
                      <motion.div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/5 to-transparent"
                        animate={{ x: ['-150%', '250%'] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} />
                    </div>
                    <p className="text-2xl font-black tracking-widest relative z-10"
                      style={{ background: 'linear-gradient(135deg,#06b6d4,#8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                      1.314.V1
                    </p>
                  </div>
                </div>
                <div className="border-t border-white/5 pt-4 space-y-2">
                  {[['Built', '200223116'], ['Creator', 'SHAIKH SADIQ'], ['Platform', 'PlayStore & github'], ['Engine', 'Anaconda,crackdox,shadowmax,waveparrot']].map(([k, v]) => (
                    <div key={k} className="flex justify-between items-center py-1">
                      <span className="text-[11px] text-[#555] uppercase tracking-wider">{k}</span>
                      <span className="text-[11px] font-semibold text-[#a0a0a0] font-mono">{v}</span>
                    </div>
                  ))}
                </div>
                <p className="text-center text-[10px] text-[#444] mt-4">© 2026 KashNeo. All rights reserved.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Privacy Policy Modal */}
      <AnimatePresence>
        {showPrivacy && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setShowPrivacy(false)}>
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={e => e.stopPropagation()}
              className="glass-card rounded-t-3xl w-full max-w-[480px] relative overflow-hidden"
              style={{ maxHeight: '88vh' }}>
              {/* Top handle */}
              <div className="flex justify-center pt-3 pb-1"><div className="w-10 h-1 rounded-full bg-white/20" /></div>
              {/* Header */}
              <div className="px-6 py-4 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center icon-tile-3d"
                    style={{ backgroundColor: '#10b981', boxShadow: '0 3px 0 rgba(0,0,0,0.25), 0 5px 12px rgba(16,185,129,0.4), inset 0 1px 0 rgba(255,255,255,0.3)' }}>
                    <Shield size={18} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Privacy Policy</h3>
                    <p className="text-[10px] text-[#555]">Last Updated: April 24, 2026</p>
                  </div>
                </div>
                <button onClick={() => setShowPrivacy(false)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <X size={16} className="text-[#666]" />
                </button>
              </div>
              {/* Content */}
              <div className="overflow-y-auto px-6 py-5 space-y-5" style={{ maxHeight: 'calc(88vh - 100px)' }}>
                {/* Section helper */}
                {[
                  {
                    num: '1', title: 'Introduction',
                    body: 'Welcome to KashNeo. We are committed to protecting your personal information and your right to privacy. This Privacy Policy outlines our uncompromising commitment to data security and explains how we handle—or, more importantly, how we protect—your information.',
                  },
                  {
                    num: '2', title: 'Our Data Philosophy: Security First',
                    body: 'We have built this application with a Security-by-Design architecture. Our core principle is simple: your data belongs to you.',
                    bullets: [
                      { label: 'Zero-Leak Policy:', text: 'We employ industry-leading encryption and infrastructure protocols to ensure no data is stolen, leaked, or accessed by unauthorized parties.' },
                      { label: 'No Data Monetization:', text: 'We do not sell, trade, or rent your personal data to third-party advertisers or data brokers.' },
                    ],
                  },
                  {
                    num: '3', title: 'Information Collection & Use',
                    body: 'To provide a seamless user experience, we may collect minimal information, which may include:',
                    bullets: [
                      { label: 'Account Information:', text: 'sadinsta346@gmail.com, Shaikh Sadiq — used strictly for authentication and account recovery.', italic: true },
                      { label: 'Technical Logs:', text: 'Minimal diagnostic data to ensure app stability and performance.' },
                    ],
                  },
                  {
                    num: '4', title: 'Advanced Data Protection',
                    body: 'We utilize a multi-layered security stack to safeguard your information:',
                    bullets: [
                      { label: 'End-to-End Encryption:', text: 'Sensitive data is encrypted both at rest and in transit using protocols like AES-256 and TLS 1.3.' },
                      { label: 'Strict Access Controls:', text: 'We implement "Principle of Least Privilege" (PoLP) access for our internal systems, ensuring that even within our team, data access is strictly limited.' },
                    ],
                  },
                  {
                    num: '5', title: 'Data Retention',
                    body: 'We only retain your information for as long as necessary to provide you with our services. If you choose to delete your account, all associated personal data is purged from our active databases immediately and securely.',
                  },
                  {
                    num: '6', title: 'User Rights',
                    body: 'Regardless of your location, we provide you with the right to:',
                    bullets: [
                      { label: 'Access:', text: 'No data we hold.' },
                      { label: 'Rectification:', text: '100% safe End-To-End Encrypted.' },
                    ],
                  },
                  {
                    num: '7', title: 'Contact Us',
                    body: 'If you have any questions regarding this policy or our security practices, please contact our Data Protection Office at:',
                    contact: 'sadinsta346@gmail.com',
                  },
                ].map(section => (
                  <div key={section.num}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black text-white"
                        style={{ background: 'linear-gradient(145deg,#10b981,#059669)', boxShadow: '0 2px 6px rgba(16,185,129,0.3)' }}>
                        {section.num}
                      </div>
                      <h4 className="text-sm font-bold text-white">{section.title}</h4>
                    </div>
                    {section.body && <p className="text-[12px] text-[#888] leading-relaxed mb-2">{section.body}</p>}
                    {section.bullets && (
                      <div className="space-y-2 ml-2">
                        {section.bullets.map((b, i) => (
                          <div key={i} className="flex gap-2">
                            <div className="w-1 h-1 rounded-full bg-[#10b981] mt-1.5 shrink-0" />
                            <p className={`text-[12px] leading-relaxed ${b.italic ? 'text-[#a0a0a0]' : 'text-[#888]'}`}>
                              <span className="font-bold text-[#c0c0c0]">{b.label}</span>{' '}
                              {b.italic ? <em>{b.text}</em> : b.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                    {section.contact && (
                      <div className="mt-2 px-3 py-2 rounded-xl" style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)' }}>
                        <p className="text-[11px] text-[#666]">Email: <span className="text-[#10b981] font-semibold">{section.contact}</span></p>
                      </div>
                    )}
                  </div>
                ))}
                <div className="h-4" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wipe Confirm Modal */}
      <AnimatePresence>
        {showWipeConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowWipeConfirm(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="glass-card rounded-3xl p-6 max-w-sm w-full">
              <div className="w-14 h-14 rounded-2xl bg-[#ef4444]/10 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={28} className="text-[#ef4444]" />
              </div>
              <h3 className="text-lg font-bold text-white text-center mb-2">Wipe All Data?</h3>
              <p className="text-sm text-[#666] text-center mb-6">This will permanently delete all transactions, reports, and reset all settings. This cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setShowWipeConfirm(false)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-sm font-medium text-[#a0a0a0] hover:bg-white/5 transition-colors">Cancel</button>
                <motion.button whileTap={{ scale: 0.95 }}
                  onClick={() => { onWipeData(); setShowWipeConfirm(false); }}
                  className="flex-1 py-3 rounded-xl text-sm font-bold text-[#ef4444]"
                  style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
                  Wipe Data
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PIN Setup Modal */}
      <AnimatePresence>
        {showPinSetup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowPinSetup(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="glass-card rounded-3xl p-6 max-w-sm w-full">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Lock size={18} className="text-[#10b981]" />
                  <h3 className="text-lg font-bold text-white">Set PIN</h3>
                </div>
                <button onClick={() => setShowPinSetup(false)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <X size={16} className="text-[#666]" />
                </button>
              </div>
              <p className="text-xs text-[#666] mb-4">Create a 4-digit PIN to lock your app</p>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] text-[#666] uppercase tracking-wider mb-1 block">New PIN</label>
                  <input type="password" maxLength={4} value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • •"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-center text-2xl tracking-[1em] font-bold outline-none focus:border-[#10b981]/50 transition-colors" />
                </div>
                <div>
                  <label className="text-[10px] text-[#666] uppercase tracking-wider mb-1 block">Confirm PIN</label>
                  <input type="password" maxLength={4} value={confirmPin} onChange={e => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • •"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-center text-2xl tracking-[1em] font-bold outline-none focus:border-[#10b981]/50 transition-colors" />
                </div>
                {pinError && <p className="text-xs text-[#ef4444] text-center">{pinError}</p>}
              </div>
              <motion.button whileTap={{ scale: 0.95 }} onClick={handleSavePin}
                className="w-full mt-5 py-3 rounded-xl text-white text-sm font-bold tracking-wide"
                style={{ background: 'linear-gradient(145deg, #10b981, #059669)', boxShadow: '0 4px 0 #064e3b, 0 6px 20px rgba(16,185,129,0.3), inset 0 1px 0 rgba(255,255,255,0.3)' }}>
                Enable Lock
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
