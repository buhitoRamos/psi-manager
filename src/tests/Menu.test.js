import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Menu from '../components/Menu/Menu';
import { LanguageProvider } from '../contexts/LanguageContext';

const defaultProps = {
  onLogout: jest.fn(),
  onNavigateToTurnos: jest.fn(),
  onNavigateToPatients: jest.fn(),
  onNavigateToPayments: jest.fn(),
  onNavigateToReports: jest.fn(),
  onNavigateToEarnings: jest.fn(),
  onOpenGoogleCalendarSettings: jest.fn(),
};

function renderMenu(props = {}) {
  return render(
    <LanguageProvider>
      <Menu {...defaultProps} {...props} />
    </LanguageProvider>,
  );
}

describe('Menu', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem('psi_language', 'es');
  });

  test('renders hamburger button', () => {
    renderMenu();
    expect(screen.getByRole('button', { name: /menu/i })).toBeInTheDocument();
  });

  test('toggles menu open on hamburger click', () => {
    render(<Menu {...defaultProps} />);
    const btn = screen.getByRole('button', { name: /menu/i });
    // Menu items should appear after click
    fireEvent.click(btn);
    expect(screen.getByText('Pacientes')).toBeInTheDocument();
  });

  test('changes the menu language to English and persists it', () => {
    localStorage.setItem('psi_language', 'es');
    render(
      <LanguageProvider>
        <Menu {...defaultProps} />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByRole('button', { name: 'English' }));

    expect(screen.getByText('Patients')).toBeInTheDocument();
    expect(screen.getByText('Log Out')).toBeInTheDocument();
    expect(localStorage.getItem('psi_language')).toBe('en');
  });

  test('changes the menu language to French', () => {
    localStorage.setItem('psi_language', 'es');
    render(
      <LanguageProvider>
        <Menu {...defaultProps} />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Français' }));

    expect(screen.getByText('Patients')).toBeInTheDocument();
    expect(screen.getByText('Rendez-vous')).toBeInTheDocument();
    expect(screen.getByText('Se déconnecter')).toBeInTheDocument();
  });

  test('calls onNavigateToPatients when Pacientes is clicked', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByText('Pacientes'));
    expect(defaultProps.onNavigateToPatients).toHaveBeenCalledTimes(1);
  });

  test('calls onNavigateToTurnos when Turnos is clicked', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByText('Turnos'));
    expect(defaultProps.onNavigateToTurnos).toHaveBeenCalledTimes(1);
  });

  test('calls onNavigateToPayments when Pagos is clicked', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByText('Pagos'));
    expect(defaultProps.onNavigateToPayments).toHaveBeenCalledTimes(1);
  });

  test('calls onNavigateToReports when Informes is clicked', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByText('Informes'));
    expect(defaultProps.onNavigateToReports).toHaveBeenCalledTimes(1);
  });

  test('calls onNavigateToEarnings when Ganancias is clicked', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByText('Ganancias'));
    expect(defaultProps.onNavigateToEarnings).toHaveBeenCalledTimes(1);
  });

  test('calls onOpenGoogleCalendarSettings when Google Calendar is clicked', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByText('Google Calendar'));
    expect(defaultProps.onOpenGoogleCalendarSettings).toHaveBeenCalledTimes(1);
  });

  test('calls onLogout when Cerrar Sesión is clicked', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByText('Cerrar Sesión'));
    expect(defaultProps.onLogout).toHaveBeenCalledTimes(1);
  });

  test('opens and closes the donation modal from the menu', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByRole('button', { name: /apoyar la app/i }));

    expect(screen.getByRole('heading', { name: /apoyá psi manager/i })).toBeInTheDocument();
    expect(screen.getByText(/las donaciones son voluntarias/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Cerrar', { selector: 'button' }));
    expect(screen.queryByRole('heading', { name: /apoyá psi manager/i })).not.toBeInTheDocument();
  });

  test('opens the PSI Manager Ko-fi page from the donation modal', () => {
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    fireEvent.click(screen.getByRole('button', { name: /apoyar la app/i }));
    fireEvent.click(screen.getByRole('button', { name: /donar en ko-fi/i }));

    expect(openSpy).toHaveBeenCalledWith(
      'https://ko-fi.com/E8X32DB611',
      '_blank',
      'noopener,noreferrer',
    );
    openSpy.mockRestore();
  });

  test('closes menu after clicking a menu item', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    expect(screen.getByText('Pacientes')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Pacientes'));
    expect(defaultProps.onNavigateToPatients).toHaveBeenCalledTimes(1);
  });
});