import { useState, useEffect } from 'react';
import { CATEGORIES } from '../App';

export default function ExpenseForm({ onAdd, onUpdate, editTransaction, onCancelEdit }) {
  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (editTransaction) {
      setForm({
        title: editTransaction.title,
        amount: String(editTransaction.amount),
        category: editTransaction.category,
        date: editTransaction.date,
      });
    } else {
      setForm({ title: '', amount: '', category: 'Food', date: new Date().toISOString().split('T')[0] });
    }
  }, [editTransaction]);

  const handleSubmit = () => {
    if (!form.title.trim() || !form.amount || !form.date) return;
    const data = { ...form, amount: parseFloat(form.amount) };
    if (editTransaction) {
      onUpdate({ ...editTransaction, ...data });
    } else {
      onAdd({ ...data, id: Date.now() });
      setForm({ title: '', amount: '', category: 'Food', date: new Date().toISOString().split('T')[0] });
    }
  };

  return (
    <div className="form-wrap fade-in">
      <div className="card">
        <div className="card-title" style={{ fontSize: 20, color: 'var(--accent)' }}>
          {editTransaction ? '✏ Edit Transaction' : '+ Add Transaction'}
        </div>

        <div className="form-fields">
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              type="text"
              placeholder="e.g. Groceries, Uber..."
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Amount (₨)</label>
              <input
                type="number"
                min="0"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-actions">
            <button className="btn-primary" onClick={handleSubmit}>
              {editTransaction ? 'Update Transaction' : 'Add Transaction'}
            </button>
            {editTransaction && (
              <button className="btn-cancel" onClick={onCancelEdit}>Cancel</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}