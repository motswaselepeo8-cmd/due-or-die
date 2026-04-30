import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, CheckSquare, LayoutDashboard, PlusCircle, List } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const location         = useLocation();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar navbar-expand-lg navbar-dark tf-navbar sticky-top">
      <div className="container">

        {/* Brand */}
        <Link className="navbar-brand tf-brand" to={user ? '/home' : '/'}>
          <CheckSquare size={22} className="me-2" />
          Due Or Die
        </Link>

        {/* Bootstrap hamburger — shows on mobile */}
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navMenu"
          aria-controls="navMenu"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        {/* Links */}
        <div className="collapse navbar-collapse" id="navMenu">
          {user ? (
            <>
              <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                <li className="nav-item">
                  <Link className={`nav-link tf-nav-link ${isActive('/home')}`} to="/home">
                    <LayoutDashboard size={16} className="me-1" />
                    Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link tf-nav-link ${isActive('/list')}`} to="/list">
                    <List size={16} className="me-1" />
                    My Tasks
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link tf-nav-link ${isActive('/add')}`} to="/add">
                    <PlusCircle size={16} className="me-1" />
                    Add Task
                  </Link>
                </li>
              </ul>

              <div className="d-flex align-items-center gap-3">
                <span className="tf-user-badge">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="text-white-50 small d-none d-lg-inline">
                  {user.name}
                </span>
                <button className="btn btn-sm tf-btn-outline" onClick={handleLogout}>
                  <LogOut size={15} className="me-1" />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <Link className={`nav-link tf-nav-link ${isActive('/login')}`} to="/login">
                  Login
                </Link>
              </li>
              <li className="nav-item">
                <Link className="btn btn-sm tf-btn-accent ms-2" to="/register">
                  Get Started
                </Link>
              </li>
            </ul>
          )}
        </div>

      </div>
    </nav>
  );
}