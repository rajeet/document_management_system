import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-brand" onClick={() => navigate('/')}>
          Document Manager
        </div>
        <div className="navbar-links">
          <button
            className={`nav-link ${isActive('/')}`}
            onClick={() => navigate('/')}
          >
            Documents
          </button>
          <button
            className={`nav-link ${isActive('/upload')}`}
            onClick={() => navigate('/upload')}
          >
            Upload
          </button>
          <button
            className={`nav-link ${isActive('/stats')}`}
            onClick={() => navigate('/stats')}
          >
            Statistics
          </button>
          <button className="nav-link logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

