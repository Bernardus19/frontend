import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Shopping = () => {
  const navigate = useNavigate();
  const [lists, setLists] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ budget: '', goal_output: '' });
  const [loading, setLoading] = useState(false);

  const fetchLists = async () => {
    try {
      const res = await api.get('/shoppinglist');
      setLists(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLists();
  }, []);

  const handleCreate = async () => {
    setLoading(true);
    try {
      await api.post('/shoppinglist', form);
      setForm({ budget: '', goal_output: '' });
      setShowForm(false);
      fetchLists();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus list ini?')) return;
    try {
      await api.delete(`/shoppinglist/${id}`);
      fetchLists();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="text-gray-500 hover:text-gray-700">← Back</button>
          <h1 className="text-xl font-bold text-green-600">Daftar Belanja 🛒</h1>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm transition"
        >
          + Buat List Baru
        </button>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {showForm && (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h2 className="font-bold text-gray-700 mb-4">Buat Daftar Belanja Baru</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Budget Maksimal (Rp)</label>
              <input
                type="number"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="200000"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Tujuan Belanja</label>
              <input
                type="text"
                value={form.goal_output}
                onChange={(e) => setForm({ ...form, goal_output: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="Contoh: Bahan masak nasi goreng"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleCreate}
                disabled={loading}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg transition"
              >
                {loading ? 'Loading...' : 'Buat List'}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg transition"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {lists.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-5xl mb-3">🛒</div>
            <p>Belum ada daftar belanja. Buat yang pertama!</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {lists.map((list) => (
              <div key={list.id} className="bg-white rounded-xl shadow p-5 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-gray-800">{list.goal_output || 'Belanja Umum'}</h3>
                  <p className="text-sm text-gray-500">Budget: Rp {Number(list.budget).toLocaleString('id-ID')}</p>
                  <span className={`text-xs px-2 py-1 rounded-full mt-1 inline-block ${
                    list.status === 'done' ? 'bg-green-100 text-green-600' :
                    list.status === 'shopping' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    {list.status === 'done' ? 'Selesai' : list.status === 'shopping' ? 'Sedang Belanja' : 'Perencanaan'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/shopping/${list.id}`)}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm transition"
                  >
                    Buka
                  </button>
                  <button
                    onClick={() => handleDelete(list.id)}
                    className="bg-red-100 hover:bg-red-200 text-red-600 px-4 py-2 rounded-lg text-sm transition"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Shopping;