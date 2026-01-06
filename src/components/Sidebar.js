import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const menuItems = [
    { path: '/documents', icon: '📄', label: 'Templates', key: 'documents' },
    { path: '/customers', icon: '👥', label: 'Customers', key: 'customers' },
    { path: '/packages', icon: '📦', label: 'Packages', key: 'packages' },
    { path: '/history', icon: '📜', label: 'Generation History', key: 'history' },
    { path: '/placeholders', icon: '📖', label: 'Placeholder Guide', key: 'placeholders' },
  ];

  const isActive = (path) => {
    if (path === '/documents') {
      return location.pathname === '/' || location.pathname === '/documents';
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>📁 Document CMS</h2>
      </div>
      
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.key}
            className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <span className="nav-icon">🚪</span>
          <span className="nav-label">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

