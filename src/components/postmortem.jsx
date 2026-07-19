import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const PostMortem = ({ list, items, listId }) => {
  const navigate = useNavigate();
  const [actualSpent, setActualSpent] = useState('');
  const [savingResult, setSavingResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFinish = async () => {
    if (!actualSpent) return alert('Masukkan total struk asli dulu!');
    setLoading(true);
    try {
      const impulseItems = items.filter(item => item.is_impulse === 1);
      const totalImpulse = impulseItems.reduce((sum, item) => sum + Number(item.price), 0);
      const regretIndex = items.length > 0 ? (impulseItems.length / items.length) * 100 : 0;

      await api.post('/regrethistory', {
        list_id: parseInt(listId),
        total_budget: Number(list.budget),
        total_spent: Number(actualSpent),
        total_impulse: totalImpulse,
        regret_index: regretIndex,
      });

      await api.put(`/shoppinglist/${listId}`, { status: 'done' });

      setSavingResult({
        saved: Number(list.budget) - Number(actualSpent),
        totalImpulse,
        regretIndex,
      });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (savingResult) {
    return (
      <div className="bg-green-50 border-2 border-green-400 rounded-xl p-6 mb-6">
        <h2 className="font-bold text-xl text-green-700 mb-4">🎉 Evaluasi Belanja</h2>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">{savingResult.saved >= 0 ? 'Hemat' : 'Over Budget'}</p>
            <p className={`text-xl font-bold ${savingResult.saved >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {savingResult.saved >= 0 ? '+' : '-'}Rp {Math.abs(savingResult.saved).toLocaleString('id-ID')}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">Pajak Khilaf</p>
            <p className="text-xl font-bold text-red-500">Rp {savingResult.totalImpulse.toLocaleString('id-ID')}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">Regret Index</p>
            <p className="text-xl font-bold text-orange-500">{savingResult.regretIndex.toFixed(1)}%</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/history')}
          className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition"
        >
          Lihat Riwayat Belanja
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow p-5 mb-6">
      <h2 className="font-bold text-gray-700 mb-3">✅ Selesai Belanja?</h2>
      <p className="text-sm text-gray-500 mb-3">Masukkan total struk asli dari kasir:</p>
      <div className="flex gap-3">
        <input
          type="number"
          value={actualSpent}
          onChange={(e) => setActualSpent(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
          placeholder="Contoh: 185000"
        />
        <button
          onClick={handleFinish}
          disabled={loading}
          className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg transition"
        >
          {loading ? 'Loading...' : 'Selesai'}
        </button>
      </div>
    </div>
  );
};

export default PostMortem;