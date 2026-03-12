import { useState, useEffect, useRef } from 'react';
import { CATEGORIES, CAT_COLORS } from '../App';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ExpenseList({ transactions, onEdit, onDelete }) {
  const [filterCat, setFilterCat] = useState('All');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');
  const [search, setSearch] = useState('');
  const [searchDebounced, setSearchDebounced] = useState('');
  const timer = useRef(null);

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSearchDebounced(search), 350);
    return () => clearTimeout(timer.current);
  }, [search]);

  const filtered = transactions.filter(t => {
    if (filterCat !== 'All' && t.category !== filterCat) return false;
    if (filterFrom && t.date < filterFrom) return false;
    if (filterTo && t.date > filterTo) return false;
    if (searchDebounced && !t.title.toLowerCase().includes(searchDebounced.toLowerCase())) return false;
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));

  const total = filtered.reduce((s, t) => s + t.amount, 0);

  return (
    <div className="fade-in">
      <div className="filter-bar">
        <div className="form-group">
          <label className="form-label">Search</label>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions..." />
        </div>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">From</label>
          <input type="date" value={filterFrom} onChange={e => setFilterFrom(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">To</label>
          <input type="date" value={filterTo} onChange={e => setFilterTo(e.target.value)} />
        </div>
      </div>

      <div className="card">
        <div className="txn-summary">
          <span className="txn-count">{filtered.length} transaction{filtered.length !== 1 ? 's' : ''}</span>
          <span className="txn-total mono">₨ {total.toLocaleString()}</span>
        </div>

        <div className="txn-list">
          {filtered.length === 0 ? (
            <div className="empty-state">😶 No transactions found</div>
          ) : (
            filtered.map(t => (
              <div key={t.id} className="txn-item">
                <div className="txn-left">
                  <div className="txn-dot" style={{ background: CAT_COLORS[t.category] }} />
                  <div>
                    <div className="txn-title">{t.title}</div>
                    <div className="txn-date">{formatDate(t.date)}</div>
                  </div>
                </div>
                <div className="txn-right">
                  <span className="tag" style={{ background: `${CAT_COLORS[t.category]}22`, color: CAT_COLORS[t.category] }}>
                    {t.category}
                  </span>
                  <span className="txn-amount mono">₨ {t.amount.toLocaleString()}</span>
                  <button className="btn-edit" onClick={() => onEdit(t)}>Edit</button>
                  <button className="btn-delete" onClick={() => onDelete(t.id)}>Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}