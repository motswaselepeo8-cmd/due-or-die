import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute   from './components/ProtectedRoute';
import Navbar           from './components/Navbar';
import Home             from './pages/Home';
import List             from './pages/List';
import Details          from './pages/Details';
import AddItem          from './pages/AddItem';
import Login            from './pages/Login';
import Register         from './pages/Register';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Public routes */}
          <Route path="/"         element={<Navigate to="/login" replace />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes — require login */}
          <Route path="/home"
            element={<ProtectedRoute><Home /></ProtectedRoute>}
          />
          <Route path="/list"
            element={<ProtectedRoute><List /></ProtectedRoute>}
          />
          <Route path="/add"
            element={<ProtectedRoute><AddItem /></ProtectedRoute>}
          />
          <Route path="/details/:id"
            element={<ProtectedRoute><Details /></ProtectedRoute>}
          />
          <Route path="/edit/:id"
            element={<ProtectedRoute><AddItem /></ProtectedRoute>}
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}