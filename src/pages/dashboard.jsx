import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <div className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-green-600">BeliApa 🛒</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Halo, {user?.name}!</span>
          <button
            onClick={handleLogout}
            className="text-sm bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Menu Cards */}
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Mau ngapain hari ini?</h2>
        <div className="grid grid-cols-2 gap-4">
          <div
            onClick={() => navigate('/shopping')}
            className="bg-white rounded-xl shadow p-6 cursor-pointer hover:shadow-md transition hover:border-green-400 border-2 border-transparent"
          >
            <div className="text-4xl mb-3">🛒</div>
            <h3 className="font-bold text-gray-800">Belanja Sekarang</h3>
            <p className="text-sm text-gray-500 mt-1">Buat daftar belanja dan pantau budget</p>
          </div>

          <div
            onClick={() => navigate('/pantry')}
            className="bg-white rounded-xl shadow p-6 cursor-pointer hover:shadow-md transition hover:border-green-400 border-2 border-transparent"
          >
            <div className="text-4xl mb-3">🏠</div>
            <h3 className="font-bold text-gray-800">Virtual Pantry</h3>
            <p className="text-sm text-gray-500 mt-1">Cek stok barang di kosan</p>
          </div>

          <div
            onClick={() => navigate('/history')}
            className="bg-white rounded-xl shadow p-6 cursor-pointer hover:shadow-md transition hover:border-green-400 border-2 border-transparent"
          >
            <div className="text-4xl mb-3">📊</div>
            <h3 className="font-bold text-gray-800">Riwayat Belanja</h3>
            <p className="text-sm text-gray-500 mt-1">Lihat grafik pajak khilaf</p>
          </div>

          <div
            onClick={() => navigate('/opportunitycost')}
            className="bg-white rounded-xl shadow p-6 cursor-pointer hover:shadow-md transition hover:border-green-400 border-2 border-transparent"
          >
            <div className="text-4xl mb-3">💡</div>
            <h3 className="font-bold text-gray-800">Opportunity Cost</h3>
            <p className="text-sm text-gray-500 mt-1">Setting konversi harga barang</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;