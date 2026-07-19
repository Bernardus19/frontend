import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Shopping from './pages/Shopping';
import ShoppingDetail from './pages/ShoppingDetail';
import Pantry from './pages/Pantry';
import History from './pages/History';
import OpportunityCost from './pages/OpportunityCost';
import PostMortem from './components/PostMortem';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

const AppContent = () => {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
        <Route path="/shopping" element={<ProtectedRoute><Shopping /></ProtectedRoute>} /> 
        <Route path="/shopping/:id" element={<ProtectedRoute><ShoppingDetail /></ProtectedRoute>} />
        <Route path="/pantry" element={<ProtectedRoute><Pantry /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
        <Route path="/opportunitycost" element={<ProtectedRoute><OpportunityCost /></ProtectedRoute>} />
        <Route path="/postmortem" element={<ProtectedRoute><PostMortem /></ProtectedRoute>} />
        <Route path="/" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;