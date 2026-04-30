import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // Still checking localStorage on first load — show spinner, not redirect
  if (loading) {
    return (
      <div className="tf-fullscreen-center" style={{ minHeight: '80vh' }}>
        <div className="spinner-border tf-spinner" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}