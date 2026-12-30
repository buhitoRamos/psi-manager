import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import { authCheck } from '../../lib/supabaseRest';
import { supabase } from '../../lib/supabaseClient';
import { getAuthStatusByUserId } from '../../lib/authStatusRest';
import { AuthContext } from '../../App';
import { useLanguage } from '../../contexts/LanguageContext';

function Login() {
  const navigate = useNavigate();
  const { handleAuth } = useContext(AuthContext);
  const { t } = useLanguage();
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dni, setDni] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (isRegistering) {
      if (!email || !password || !confirmPassword || !firstName || !lastName || !dni || !phone) {
        setError('Por favor completa todos los campos.');
        return false;
      }
      if (password !== confirmPassword) {
        setError('Las contraseñas no coinciden.');
        return false;
      }
      if (email.length < 2) {
        setError('El usuario es muy corto.');
        return false;
      }
    } else {
      if (!email || !password) {
        setError('Por favor completa ambos campos.');
        return false;
      }
      if (email.length < 2) {
        setError('El usuario es muy corto.');
        return false;
      }
    }
    setError(null);
    return true;
  };

  const handleRegister = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: existingUser, error: dniError } = await supabase
        .from('users')
        .select('id')
        .eq('dni', dni.trim())
        .single();

      if (dniError && dniError.code !== 'PGRST116') throw dniError;
      if (existingUser) {
        throw new Error('Este DNI ya tiene una cuenta gratis');
      }

      const { data: newUser, error: userError } = await supabase
        .from('users')
        .insert([
          {
            user: email.trim(),
            pass: password,
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            dni: dni.trim(),
            phone: phone.trim(),
            role: 'user',
          },
        ])
        .select()
        .single();

      if (userError) throw userError;

      const { error: statusError } = await supabase
        .from('auth_status')
        .insert([{ user_id: newUser.id, status: true }]);

      if (statusError) throw statusError;

      const newToken = `user-${newUser.id}-${Date.now()}`;
      handleAuth(newToken);
      localStorage.setItem('user_role', 'user');
      localStorage.setItem('user_email', email);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    if (isRegistering) {
      await handleRegister();
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const username = (email || '').trim();
      const result = await authCheck(username, password);
      if (!result || !result.valid) throw new Error('Credenciales inválidas');
      const newToken = `user-${result.user_id}-${Date.now()}`;
      
      let userRole = 'user';
      try {
        const { data: userData } = await supabase
          .from('users')
          .select('role')
          .eq('id', result.user_id)
          .single();
        if (userData && userData.role) {
          userRole = userData.role;
        }
      } catch (roleErr) {
        console.warn('[Login] Could not fetch user role:', roleErr);
      }

      const authStatus = await getAuthStatusByUserId(result.user_id);
      if (authStatus && authStatus.status === false) {
        setError('Usuario desactivado. Contacte al administrador.');
        handleAuth(null);
        return;
      }
      if (!authStatus) {
        try {
          await supabase
            .from('auth_status')
            .insert([{ user_id: result.user_id, status: true }]);
        } catch (insertErr) {
          console.warn('[Login] Could not create auth_status row:', insertErr);
        }
      }
      handleAuth(newToken);
      localStorage.setItem('user_role', userRole || 'user');
      localStorage.setItem('user_email', email);
      if (userRole === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Error en el login');
    } finally {
      setLoading(false);
    }
  };

  const renderTitle = () => (
    <h2 className="login-title">
      Psi Manager
      <img src="/logo.svg" alt="Psi" />
    </h2>
  );

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit} aria-label="login-form">
        {renderTitle()}
        
        <h2>{isRegistering ? t.createAccount : t.login}</h2>

        <div className="login-form-content">
          <label>
            {t.username}
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="usuario"
              autoComplete="username"
            />
          </label>

          <label className="password-container">
            {t.password}
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                autoComplete="current-password"
              />
              <button 
                type="button" 
                className="password-toggle" 
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </label>

          {isRegistering && (
            <>
              <label className="password-container">
                {t.confirmPassword}
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="********"
                  />
                  <button 
                    type="button" 
                    className="password-toggle" 
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </label>
              <label>
                {t.patientName}
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Nombre"
                />
              </label>
              <label>
                {t.lastName}
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Apellido"
                />
              </label>
              <label>
                DNI
                <input
                  type="text"
                  value={dni}
                  onChange={(e) => setDni(e.target.value)}
                  placeholder="DNI"
                />
              </label>
              <label>
                {t.phone}
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="549..."
                />
              </label>
            </>
          )}

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? t.processing : isRegistering ? t.register : t.enter}
          </button>

          <div className="login-footer">
            {isRegistering ? (
              <button 
                type="button" 
                className="login-toggle-btn" 
                onClick={() => { setIsRegistering(false); setError(null); }}
              >
                {t.alreadyAccount} <strong>{t.login}</strong>
              </button>
            ) : (
              <button 
                type="button" 
                className="login-toggle-btn" 
                onClick={() => { setIsRegistering(true); setError(null); }}
              >
                {t.noAccount} <strong>{t.createFreeAccount}</strong>
              </button>
            )}
            <button
              type="button"
              className="login-support-link"
              onClick={() => window.dispatchEvent(new Event('psi-support-chat:open'))}
            >
              🤖 {t.talkToBuhobot}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Login;
