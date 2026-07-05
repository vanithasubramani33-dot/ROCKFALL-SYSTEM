import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FiHome, FiRadio, FiAlertCircle, FiFileText, 
  FiLogOut, FiUser, FiMenu, FiX 
} from 'react-icons/fi';
import { useState } from 'react';
import './Layout.css';

const Layout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: <FiHome /> },
    { path: '/sensors', label: 'Sensors', icon: <FiRadio /> },
    { path: '/alerts', label: 'Alerts', icon: <FiAlertCircle /> },
    { path: '/reports', label: 'Reports', icon: <FiFileText /> },
  ];

  return (
    <div className="app-container">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo-container">
            <span className="logo-icon">🪨</span>
            <h2>RockfallMonitor</h2>
          </div>
          <button className="close-btn d-md-none" onClick={() => setSidebarOpen(false)}>
            <FiX />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="avatar"><FiUser /></div>
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className="user-role badge badge-low">{user?.role}</span>
            </div>
          </div>
          <button className="btn btn-logout" onClick={logout}>
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-wrapper">
        <header className="topbar d-md-none">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
            <FiMenu />
          </button>
          <h2>RockfallMonitor</h2>
          <div className="avatar-sm"><FiUser /></div>
        </header>
        
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
