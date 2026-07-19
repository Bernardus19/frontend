import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const OpportunityCost = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ item_name: '', price_per_unit: '', unit: '' });
  const [loading, setLoading] = useState(false);

  const fetchItems = async () => {
    try {
      const res = await api.get('/opportunitycost');
      setItems(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchItems(); }, []);

  const handleCreate = async () => {
    setLoading(true);
    try {
      await api.post('/opportunitycost', form);
      setForm({ item_name: '', price_per_unit: '', unit: '' });
      setShowForm(false);
      fetchItems();
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus item ini?')) return;
    try {
      await api.delete(`/opportunitycost/${id}`);
      fetchItems();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="text-gray-500 hover:text-gray-700">← Back</button>
          <h1 className="text-xl font-bold text-green-600">Opportunity Cost 💡</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm transition">
          + Tambah
        </button>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
          <p className="text-sm text-yellow-700">💡 Tambahkan referensi harga kebutuhan harianmu. Sistem akan otomatis menghitung konversi saat kamu mau beli barang impulsif.</p>
        </div>

        {showForm && (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h2 className="font-bold text-gray-700 mb-4">Tambah Referensi Harga</h2>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kebutuhan</label>
              <input type="text" value={form.item_name} onChange={(e) => setForm({ ...form, item_name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="Contoh: Makan siang di kantin" />
            </div>
            <div className="mb-3 flex gap-3">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Harga per Unit (Rp)</label>
                <input type="number" value={form.price_per_unit} onChange={(e) => setForm({ ...form, price_per_unit: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                  placeholder="12000" />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Satuan</label>
                <input type="text" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                  placeholder="porsi / trip / GB" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={handleCreate} disabled={loading}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg transition">
                {loading ? 'Loading...' : 'Simpan'}
              </button>
              <button onClick={() => setShowForm(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg transition">
                Batal
              </button>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-5xl mb-3">💡</div>
            <p>Belum ada referensi harga. Tambahkan sekarang!</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {items.map(item => (
              <div key={item.id} className="bg-white rounded-xl shadow p-5 flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-800">{item.item_name}</p>
                  <p className="text-sm text-gray-500">Rp {Number(item.price_per_unit).toLocaleString('id-ID')} / {item.unit}</p>
                </div>
                <button onClick={() => handleDelete(item.id)}
                  className="text-red-400 hover:text-red-600 text-sm">
                  Hapus
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OpportunityCost;