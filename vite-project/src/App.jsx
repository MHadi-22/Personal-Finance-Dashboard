import { useState, useEffect, useRef } from 'react';
import './App.css';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/Expenselist';
import { MonthlyLineChart, CategoryPieChart, BudgetBarChart } from './components/Charts';

export const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Health', 'Shopping', 'Bills', 'Other'];
export const CAT_COLORS = {
  Food: '#f97316', Transport: '#3b82f6', Entertainment: '#a855f7',
  Health: '#22c55e', Shopping: '#ec4899', Bills: '#eab308', Other: '#64748b',
};

const INITIAL_TRANSACTIONS = [
  { id: 1, title: 'Groceries', amount: 4500, category: 'Food', date: '2026-03-01' },
  { id: 2, title: 'Uber', amount: 850, category: 'Transport', date: '2026-03-02' },
  { id: 3, title: 'Netflix', amount: 1200, category: 'Entertainment', date: '2026-03-03' },
  { id: 4, title: 'Pharmacy', amount: 600, category: 'Health', date: '2026-03-05' },
  { id: 5, title: 'Clothes', amount: 3200, category: 'Shopping', date: '2026-03-07' },
  { id: 6, title: 'Electricity', amount: 2100, category: 'Bills', date: '2026-02-15' },
  { id: 7, title: 'Lunch', amount: 900, category: 'Food', date: '2026-02-20' },
  { id: 8, title: 'Bus Pass', amount: 1500, category: 'Transport', date: '2026-02-01' },
  { id: 9, title: 'Dinner Out', amount: 2200, category: 'Food', date: '2026-01-10' },
  { id: 10, title: 'Gym', amount: 2500, category: 'Health', date: '2026-01-05' },
];

const INITIAL_BUDGETS = {
  Food: 10000, Transport: 5000, Entertainment: 3000,
  Health: 4000, Shopping: 6000, Bills: 5000, Other: 2000,
};

function useToast() {
  const [msg, setMsg] = useState('');
  const [visible, setVisible] = useState(false);
  const timer = useRef(null);

  const show = (m) => {
    setMsg(m);
    setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), 2500);
  };

  return { msg, visible, show };
}

export default function App() {
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [budgets, setBudgets] = useState(INITIAL_BUDGETS);
  const [history, setHistory] = useState([INITIAL_TRANSACTIONS]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [editTxn, setEditTxn] = useState(null);
  const [isDark, setIsDark] = useState(true);
  const toast = useToast();

  useEffect(() => {
    document.body.classList.toggle('light', !isDark);
  }, [isDark]);

  const pushHistory = (txns) => {
    const newHist = history.slice(0, historyIdx + 1).concat([txns]);
    setHistory(newHist);
    setHistoryIdx(newHist.length - 1);
    setTransactions(txns);
  };

  const undo = () => {
    if (historyIdx > 0) {
      setHistoryIdx(i => i - 1);
      setTransactions(history[historyIdx - 1]);
    }
  };
  const redo = () => {
    if (historyIdx < history.length - 1) {
      setHistoryIdx(i => i + 1);
      setTransactions(history[historyIdx + 1]);
    }
  };

  const handleAdd = (txn) => { pushHistory([...transactions, txn]); toast.show('✅ Transaction added!'); };
  const handleUpdate = (txn) => { pushHistory(transactions.map(t => t.id === txn.id ? txn : t)); setEditTxn(null); setActiveTab('transactions'); toast.show('✅ Updated!'); };
  const handleDelete = (id) => { pushHistory(transactions.filter(t => t.id !== id)); toast.show('🗑️ Deleted'); };
  const handleEdit = (txn) => { setEditTxn(txn); setActiveTab('add'); };

  const exportCSV = () => {
    const rows = [['Title','Amount','Category','Date'], ...transactions.map(t => [t.title, t.amount, t.category, t.date])];
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'finflow.csv'; a.click();
    toast.show('📥 CSV exported!');
  };

  const catTotal = (cat) => transactions.filter(t => t.category === cat).reduce((s, t) => s + t.amount, 0);
  const totalSpent = transactions.reduce((s, t) => s + t.amount, 0);
  const thisMonthSpent = transactions.filter(t => new Date(t.date).getMonth() === new Date().getMonth()).reduce((s, t) => s + t.amount, 0);

  const STATS = [
    { label: 'Total Spent', val: `₨ ${totalSpent.toLocaleString()}`, icon: '💸', color: 'var(--accent)' },
    { label: 'Transactions', val: transactions.length, icon: '📋', color: 'var(--accent)' },
    { label: 'This Month', val: `₨ ${thisMonthSpent.toLocaleString()}`, icon: '📅', color: 'var(--accent)' },
    { label: 'Categories Used', val: CATEGORIES.filter(c => catTotal(c) > 0).length, icon: '🏷', color: 'var(--accent)' },
  ];

  return (
    <div className="app-container">
      {/* HEADER */}
      <header className="header">
        <div className="logo">
          <div className="logo-icon">₨</div>
          <span className="logo-text mono">FinFlow</span>
        </div>
        <nav className="nav">
          {['dashboard', 'transactions', 'add', 'budgets'].map(tab => (
            <button
              key={tab}
              className={`nav-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => { setActiveTab(tab); if (tab !== 'add') setEditTxn(null); }}
            >
              {tab === 'add' ? (editTxn ? '✏ Edit' : '+ Add') : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-btn" onClick={undo} disabled={historyIdx === 0}>↩ Undo</button>
          <button className="icon-btn" onClick={redo} disabled={historyIdx === history.length - 1}>↪ Redo</button>
          <button className="icon-btn" onClick={exportCSV}>⬇ CSV</button>
          <button className="icon-btn" onClick={() => setIsDark(d => !d)}>{isDark ? '☀ Light' : '🌙 Dark'}</button>
        </div>
      </header>

      {/* MAIN */}
      <main className="main">
        {activeTab === 'dashboard' && (
          <div className="fade-in">
            <div className="stats-grid">
              {STATS.map(s => (
                <div key={s.label} className="stat-card">
                  <div className="stat-top">
                    <span className="stat-icon">{s.icon}</span>
                    <span className="stat-label">{s.label}</span>
                  </div>
                  <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
                </div>
              ))}
            </div>

            <div className="chart-container">
              <div className="card">
                <div className="card-title">Monthly Spending Trend</div>
                <MonthlyLineChart transactions={transactions} />
              </div>
              <div className="card">
                <div className="card-title">Category Breakdown</div>
                <CategoryPieChart transactions={transactions} />
              </div>
              <div className="card">
                <div className="card-title">Budget vs Actual Spending</div>
                <BudgetBarChart transactions={transactions} budgets={budgets} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <ExpenseList transactions={transactions} onEdit={handleEdit} onDelete={handleDelete} />
        )}

        {activeTab === 'add' && (
          <ExpenseForm
            onAdd={handleAdd}
            onUpdate={handleUpdate}
            editTransaction={editTxn}
            onCancelEdit={() => { setEditTxn(null); setActiveTab('transactions'); }}
          />
        )}

        {activeTab === 'budgets' && (
          <div className="budgets-grid fade-in">
            {CATEGORIES.map(cat => {
              const spent  = catTotal(cat);
              const budget = budgets[cat];
              const pct    = Math.min((spent / budget) * 100, 100);
              const over   = spent > budget;
              const near   = pct >= 80 && !over;
              const fill   = over ? '#ef4444' : near ? '#eab308' : CAT_COLORS[cat];
              return (
                <div key={cat} className="card">
                  <div className="budget-header">
                    <div className="budget-name">
                      <div style={{ width: 12, height: 12, borderRadius: '50%', background: CAT_COLORS[cat] }} />
                      {cat}
                      {over && <span className="alert-badge alert-over">⚠ Over Budget</span>}
                      {near && <span className="alert-badge alert-near">⚡ Near Limit</span>}
                    </div>
                    <div className="budget-nums mono">₨{spent.toLocaleString()} / ₨{budget.toLocaleString()}</div>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: fill }} />
                  </div>
                  <div className="budget-pct">{pct.toFixed(0)}% utilized</div>
                  <div className="budget-input-row">
                    <label>Budget:</label>
                    <input type="number" value={budget} min="0"
                      onChange={e => setBudgets(b => ({ ...b, [cat]: parseFloat(e.target.value) || 0 }))} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <div className={`toast ${toast.visible ? 'show' : ''}`}>{toast.msg}</div>
    </div>
  );
}