import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../App';
import AdminPayments from '../../components/AdminPayments/AdminPayments';
import { useLanguage } from '../../contexts/LanguageContext';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { handleAuth } = useContext(AuthContext);
  const { t } = useLanguage();
  const [currentView, setCurrentView] = useState('payments');

  // Verificar que el usuario tenga role admin
  useEffect(() => {
    const userRole = localStorage.getItem('user_role');
    if (userRole !== 'admin') {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  const token = localStorage.getItem('token');
  let adminId = null;
  if (token) {
    const match = token.match(/^user-(\d+)-/);
    if (match) adminId = match[1];
  }

  const handleLogout = () => {
    handleAuth(null);
    navigate('/login');
  };

  const menuItems = [
    { key: 'payments', label: `💰 ${t.memberships}`, icon: '💰' },
    { key: 'users', label: `👥 ${t.users}`, icon: '👥' },
  ];

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div className="admin-title" onClick={() => setCurrentView('payments')} style={{ cursor: 'pointer' }}>
          <img src="/logo.svg" alt="Psi" className="admin-logo" />
          <div className="title-content">
            <span className="main-title">{t.adminPanel}</span>
            {currentView === 'payments' && <span className="section-indicator">- {t.memberships}</span>}
            {currentView === 'users' && <span className="section-indicator">- {t.users}</span>}
          </div>
        </div>
        <nav className="admin-nav">
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={`nav-btn ${currentView === item.key ? 'active' : ''}`}
              onClick={() => setCurrentView(item.key)}
            >
              {item.label}
            </button>
          ))}
          <button className="nav-btn logout-btn" onClick={handleLogout}>
            {t.logout}
          </button>
        </nav>
      </header>

      <main className="admin-content">
        {currentView === 'payments' && (
          <AdminPayments user={{ id: adminId, role: 'admin' }} />
        )}
        {currentView === 'users' && (
          <div className="users-section">
            <AdminPayments user={{ id: adminId, role: 'admin' }} />
          </div>
        )}
      </main>
    </div>
  );
}