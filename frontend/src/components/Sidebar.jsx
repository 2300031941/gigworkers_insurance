import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userLinks = [
    { to: '/dashboard', icon: 'fa-solid fa-chart-pie', label: 'Dashboard' },
    { to: '/insurance', icon: 'fa-solid fa-shield-halved', label: 'Insurance Plan' },
    { to: '/earnings', icon: 'fa-solid fa-wallet', label: 'Earnings' },
    { to: '/claims', icon: 'fa-solid fa-file-lines', label: 'Claims' },
  ];

  const adminLinks = [
    { to: '/admin', icon: 'fa-solid fa-chart-line', label: 'Dashboard' },
    { to: '/admin/users', icon: 'fa-solid fa-users', label: 'Users' },
    { to: '/admin/claims', icon: 'fa-solid fa-clipboard-check', label: 'All Claims' },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h1>
          <span className="logo-icon">
            <i className="fa-solid fa-shield-halved"></i>
          </span>
          GigShield
        </h1>
        <span>Insurance for Gig Workers</span>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/admin'}
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            <span className="icon"><i className={link.icon}></i></span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="theme-toggle" onClick={toggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
          {theme === 'light' ? <i className="fa-solid fa-moon"></i> : <i className="fa-solid fa-sun"></i>}
        </button>
        
        <div className="user-info">
          <div className="user-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="user-details">
            <div className="name">{user?.name || 'User'}</div>
            <div className="role">{isAdmin ? 'Administrator' : user?.platform || 'Gig Worker'}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          <i className="fa-solid fa-arrow-right-from-bracket"></i>
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
