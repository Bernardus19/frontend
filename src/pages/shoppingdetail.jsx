import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import PostMortem from '../components/postmortem';

const CATEGORIES = [
  { value: 'kebutuhan_pokok', label: 'Kebutuhan Pokok', weight: 0.1 },
  { value: 'kebutuhan_sekunder', label: 'Kebutuhan Sekunder', weight: 0.4 },
  { value: 'keinginan', label: 'Keinginan/Cemilan', weight: 0.8 },
  { value: 'snack_premium', label: 'Snack Premium', weight: 0.9 },
  { value: 'diskon_impulsif', label: 'Diskon Impulsif', weight: 1.0 },
];

const ShoppingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', price: '', category: 'kebutuhan_pokok', is_impulse: 0 });
  const [friction, setFriction] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchList = async () => {
    try {
      const res = await api.get(`/shoppinglist`);
      const found = res.data.find(l => l.id === parseInt(id));
      setList(found);
    } catch (err) { console.error(err); }
  };

  const fetchItems = async () => {
    try {
      const res = await api.get(`/items/${id}`);
      setItems(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchList();
    fetchItems();
  }, []);

  const totalSpent = items.reduce((sum, item) => sum + Number(item.price), 0);
  const remaining = list ? Number(list.budget) - totalSpent : 0;
  const budgetPercent = list ? (totalSpent / Number(list.budget)) * 100 : 0;

  const checkRsScore = async () => {
    if (!form.name || !form.price) return alert('Isi nama dan harga dulu!');
    setLoading(true);
    try {
      const res = await api.post('/calculate/rs-score', {
        price: Number(form.price),
        remaining_budget: remaining,
        category: form.category,
      });
      const { rs_score, status, friction_seconds } = res.data;

      if (status === 'blokir') {
        setFriction({ rs_score, status, message: 'Item ini diblokir! Budget hampir habis.' });
        return;
      }

      if (friction_seconds > 0) {
        setFriction({ rs_score, status, friction_seconds, message: status === 'bahaya' ? 'Bahaya! Pikir ulang!' : 'Hati-hati, ini pembelian impulsif!' });
        setCountdown(friction_seconds);
        const timer = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) { clearInterval(timer); return 0; }
            return prev - 1;
          });
        }, 1000);
      } else {
        addItem();
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const addItem = async () => {
    try {
      await api.post('/items', {
        list_id: parseInt(id),
        name: form.name,
        price: Number(form.price),
        category: form.category,
        weight: CATEGORIES.find(c => c.value === form.category)?.weight || 0.5,
        is_impulse: form.is_impulse,
      });
      setForm({ name: '', price: '', category: 'kebutuhan_pokok', is_impulse: 0 });
      setShowForm(false);
      setFriction(null);
      fetchItems();
    } catch (err) { console.error(err); }
  };

  const toggleCheck = async (item) => {
    try {
      await api.put(`/items/${item.id}`, { is_checked: item.is_checked ? 0 : 1 });
      fetchItems();
    } catch (err) { console.error(err); }
  };

  const deleteItem = async (id) => {
    try {
      await api.delete(`/items/${id}`);
      fetchItems();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/shopping')} className="text-gray-500 hover:text-gray-700">← Back</button>
          <h1 className="text-xl font-bold text-green-600">{list?.goal_output || 'Belanja'}</h1>
        </div>
        <button onClick={() => { setShowForm(true); setFriction(null); }} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm transition">
          + Tambah Item
        </button>
      </div>

      {/* Budget Bar */}
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-xl shadow p-5 mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-500">Total Belanja</span>
            <span className="text-sm font-bold text-gray-700">Rp {totalSpent.toLocaleString('id-ID')} / Rp {Number(list?.budget || 0).toLocaleString('id-ID')}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className={`h-4 rounded-full transition-all ${budgetPercent >= 100 ? 'bg-red-500' : budgetPercent >= 80 ? 'bg-yellow-400' : 'bg-green-500'}`}
              style={{ width: `${Math.min(budgetPercent, 100)}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <span className={`text-sm font-semibold ${remaining < 0 ? 'text-red-500' : remaining < Number(list?.budget) * 0.2 ? 'text-yellow-500' : 'text-green-500'}`}>
              {remaining < 0 ? `Over budget: Rp ${Math.abs(remaining).toLocaleString('id-ID')}` : `Sisa: Rp ${remaining.toLocaleString('id-ID')}`}
            </span>
            <span className="text-sm text-gray-400">{budgetPercent.toFixed(0)}% terpakai</span>
          </div>
        </div>
        <PostMortem list={list} items={items} listId={id} />

        {/* Friction Warning */}
        {friction && (
          <div className={`rounded-xl p-5 mb-6 ${friction.status === 'blokir' ? 'bg-red-100 border-2 border-red-400' : friction.status === 'bahaya' ? 'bg-orange-100 border-2 border-orange-400' : 'bg-yellow-100 border-2 border-yellow-400'}`}>
            <h3 className="font-bold text-lg mb-1">⚠️ {friction.message}</h3>
            <p className="text-sm mb-2">Rs Score: <strong>{friction.rs_score?.toFixed(1)}</strong></p>
            {friction.status !== 'blokir' && countdown > 0 && (
              <p className="text-sm mb-3">Tunggu <strong>{countdown} detik</strong> sebelum bisa tambah...</p>
            )}
            {friction.status !== 'blokir' && countdown === 0 && (
              <div className="flex gap-3">
                <button onClick={addItem} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm">Tetap Tambah</button>
                <button onClick={() => { setFriction(null); setShowForm(false); }} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm">Batalkan</button>
              </div>
            )}
            {friction.status === 'blokir' && (
              <button onClick={() => { setFriction(null); setShowForm(false); }} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm">Oke, Batalkan</button>
            )}
          </div>
        )}

        {/* Form Tambah Item */}
        {showForm && !friction && (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h2 className="font-bold text-gray-700 mb-4">Tambah Item</h2>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Barang</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400" placeholder="Contoh: Indomie goreng" />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400" placeholder="3500" />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400">
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label} (W={c.weight})</option>)}
              </select>
            </div>
            <div className="mb-4 flex items-center gap-2">
              <input type="checkbox" id="impulse" checked={form.is_impulse === 1}
                onChange={(e) => setForm({ ...form, is_impulse: e.target.checked ? 1 : 0 })} />
              <label htmlFor="impulse" className="text-sm text-gray-700">Ini item impulsif (tidak ada di rencana awal)</label>
            </div>
            <div className="flex gap-3">
              <button onClick={checkRsScore} disabled={loading}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg transition">
                {loading ? 'Checking...' : 'Tambah Item'}
              </button>
              <button onClick={() => setShowForm(false)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg transition">Batal</button>
            </div>
          </div>
        )}

        {/* List Items */}
        <div className="grid gap-3">
          {items.length === 0 ? (
            <div className="text-center py-8 text-gray-400">Belum ada item. Tambah sekarang!</div>
          ) : items.map(item => (
            <div key={item.id} className={`bg-white rounded-xl shadow p-4 flex justify-between items-center ${item.is_checked ? 'opacity-60' : ''}`}>
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={!!item.is_checked} onChange={() => toggleCheck(item)} className="w-5 h-5 accent-green-500" />
                <div>
                  <p className={`font-medium ${item.is_checked ? 'line-through text-gray-400' : 'text-gray-800'}`}>{item.name}</p>
                  <p className="text-sm text-gray-500">Rp {Number(item.price).toLocaleString('id-ID')} • {CATEGORIES.find(c => c.value === item.category)?.label || item.category}</p>
                </div>
              </div>
              <button onClick={() => deleteItem(item.id)} className="text-red-400 hover:text-red-600 text-sm">Hapus</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShoppingDetail;