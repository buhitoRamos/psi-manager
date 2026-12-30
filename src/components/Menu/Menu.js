import React, { useState } from 'react';
import ConfirmModal from '../ConfirmModal/ConfirmModal';
import { useLanguage } from '../../contexts/LanguageContext';
import './Menu.css';

const DONATION_URL = 'https://ko-fi.com/E8X32DB611';

function Menu({ onLogout, onNavigateToTurnos, onNavigateToPatients, onNavigateToPayments, onOpenGoogleCalendarSettings, onNavigateToReports, onNavigateToEarnings, onChangePassword }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  
  console.log('Menu component rendered'); // Debug log

  const toggleMenu = () => {
    console.log('Toggle menu clicked, isOpen:', !isOpen); // Debug log
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    console.log('Logout clicked'); // Debug log
    setIsOpen(false);
    onLogout();
  };

  const handleTurnos = () => {
    console.log('Turnos clicked'); // Debug log
    setIsOpen(false);
    if (onNavigateToTurnos) {
      onNavigateToTurnos();
    }
  };

  const handlePatients = () => {
    console.log('Pacientes clicked'); // Debug log
    setIsOpen(false);
    if (onNavigateToPatients) {
      onNavigateToPatients();
    }
  };

  const handlePayments = () => {
    console.log('Pagos clicked'); // Debug log
    setIsOpen(false);
    if (onNavigateToPayments) {
      onNavigateToPayments();
    }
  };

  const handleReports = () => {
    setIsOpen(false);
    if (onNavigateToReports) {
      onNavigateToReports();
    }
  };

  const handleEarnings = () => {
    setIsOpen(false);
    if (onNavigateToEarnings) {
      onNavigateToEarnings();
      return;
    }
    if (window && window.location) {
      window.history.pushState({}, '', '/earnings');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const handleDonation = () => {
    setIsOpen(false);
    setIsDonationModalOpen(true);
  };

  const handleConfirmDonation = () => {
    window.open(DONATION_URL, '_blank', 'noopener,noreferrer');
    setIsDonationModalOpen(false);
  };

  return (
    <div className="menu-container">
      {/* Botón hamburguesa */}
      <button 
        className={`hamburger-button ${isOpen ? 'open' : ''}`}
        onClick={toggleMenu}
        aria-label="Menu"
        style={{ border: '1px solid #ccc' }} // Debug: borde temporal para visibilidad
      >
        <span className="hamburger-line"></span>
        <span className="hamburger-line"></span>
        <span className="hamburger-line"></span>
      </button>

      {/* Overlay para cerrar menu al hacer click fuera */}
      {isOpen && (
        <div className="menu-overlay" onClick={() => setIsOpen(false)}></div>
      )}

      {/* Menu desplegable */}
      <div className={`menu-dropdown ${isOpen ? 'open' : ''}`}>
        <nav className="menu-nav">
          <button className="menu-item" onClick={handlePatients}>
            <span className="menu-icon">👥</span>
            {t.patients}
          </button>
          <button className="menu-item" onClick={handleTurnos}>
            <span className="menu-icon">📅</span>
            {t.appointments}
          </button>
          <button className="menu-item" onClick={handlePayments}>
            <span className="menu-icon">💰</span>
            {t.payments}
          </button>
          <button className="menu-item" onClick={handleReports}>
            <span className="menu-icon">📈</span>
            {t.reports}
          </button>
          <button className="menu-item" onClick={handleEarnings}>
            <span className="menu-icon">💹</span>
            {t.earnings}
          </button>
          <button className="menu-item" onClick={() => { setIsOpen(false); if (onOpenGoogleCalendarSettings) onOpenGoogleCalendarSettings(); }}>
            <span className="menu-icon">🗓️</span>
            Google Calendar
          </button>
          <button className="menu-item" onClick={() => { setIsOpen(false); if (onChangePassword) onChangePassword(); }}>
            <span className="menu-icon">🔑</span>
            {t.changePassword}
          </button>
          <button className="menu-item" onClick={handleDonation}>
            <span className="menu-icon">💛</span>
            {t.supportApp}
          </button>
          <div className="language-selector" role="group" aria-label={t.language}>
            <span className="language-label">{t.language}</span>
            <div className="language-options">
              <button
                type="button"
                className={`language-option ${language === 'es' ? 'active' : ''}`}
                onClick={() => setLanguage('es')}
                aria-pressed={language === 'es'}
              >
                Español
              </button>
              <button
                type="button"
                className={`language-option ${language === 'en' ? 'active' : ''}`}
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
              >
                English
              </button>
              <button
                type="button"
                className={`language-option ${language === 'fr' ? 'active' : ''}`}
                onClick={() => setLanguage('fr')}
                aria-pressed={language === 'fr'}
              >
                Français
              </button>
            </div>
          </div>
          <button className="menu-item logout" onClick={handleLogout}>
            <span className="menu-icon">🚪</span>
            {t.logout}
          </button>
        </nav>
      </div>
      <ConfirmModal
        isOpen={isDonationModalOpen}
        onClose={() => setIsDonationModalOpen(false)}
        onConfirm={handleConfirmDonation}
        title="Apoyá PSI Manager"
        message="Las donaciones son voluntarias y ayudan a mantener y mejorar PSI Manager. No son necesarias para registrarte ni usar la app."
        confirmText="Donar en Ko-fi"
        cancelText="Cerrar"
        type="info"
      />
    </div>
  );
}

export default Menu;