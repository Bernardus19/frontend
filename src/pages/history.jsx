import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

const History = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/regrethistory');
      setHistory(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchHistory(); }, []);

  const totalPajakKhilaf = history.reduce((sum, h) => sum + Number(h.total_impulse), 0);

  const chartData = history.map((h, i) => ({
    name: `Belanja ${i + 1}`,
    impulse: Number(h.total_impulse),
    hemat: Number(h.total_budget) - Number(h.total_spent),
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-sm px-6 py-4 flex items-center gap-3">
        <button onClick={() => navigate('/')} className="text-gray-500 hover:text-gray-700">← Back</button>
        <h1 className="text-xl font-bold text-green-600">Riwayat Belanja 📊</h1>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {/* Summary Card */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-sm text-gray-500 mb-1">Total Pajak Khilaf</p>
            <p className="text-2xl font-bold text-red-500">Rp {totalPajakKhilaf.toLocaleString('id-ID')}</p>
            <p className="text-xs text-gray-400 mt-1">Uang yang terbuang sia-sia</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-sm text-gray-500 mb-1">Total Sesi Belanja</p>
            <p className="text-2xl font-bold text-green-500">{history.length}x</p>
            <p className="text-xs text-gray-400 mt-1">Riwayat belanja kamu</p>
          </div>
        </div>

        {/* Chart */}
        {chartData.length > 0 ? (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h2 className="font-bold text-gray-700 mb-4">Grafik Pajak Khilaf</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `Rp ${value.toLocaleString('id-ID')}`} />
                <Bar dataKey="impulse" fill="#EF4444" name="Pajak Khilaf" />
                <Bar dataKey="hemat" fill="#22C55E" name="Penghematan" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow p-6 mb-6 text-center text-gray-400">
            <div className="text-5xl mb-3">📊</div>
            <p>Belum ada riwayat belanja.</p>
          </div>
        )}

        {/* History List */}
        <div className="grid gap-3">
          {history.map((h, i) => (
            <div key={h.id} className="bg-white rounded-xl shadow p-5">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-gray-800">Sesi Belanja {i + 1}</h3>
                <span className="text-xs text-gray-400">{new Date(h.created_at).toLocaleDateString('id-ID')}</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-xs text-gray-500">Budget</p>
                  <p className="font-semibold text-gray-700">Rp {Number(h.total_budget).toLocaleString('id-ID')}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Total Belanja</p>
                  <p className="font-semibold text-gray-700">Rp {Number(h.total_spent).toLocaleString('id-ID')}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Pajak Khilaf</p>
                  <p className="font-semibold text-red-500">Rp {Number(h.total_impulse).toLocaleString('id-ID')}</p>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Regret Index</span>
                  <span>{Number(h.regret_index).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${Number(h.regret_index) > 50 ? 'bg-red-500' : Number(h.regret_index) > 25 ? 'bg-yellow-400' : 'bg-green-500'}`}
                    style={{ width: `${Math.min(Number(h.regret_index), 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default History;