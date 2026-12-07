import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Prijava({ mode, showToast }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setFields({});
    setSubmitting(true);
    try {
      if (isRegister) await register({ name, email, password });
      else await login({ email, password });
      showToast(isRegister ? 'Nalog je uspešno kreiran.' : 'Uspešna prijava na sistem.');
      navigate('/');
    } catch (requestError) {
      setError(requestError.message || 'Zahtev nije uspeo. Pokušajte ponovo.');
      setFields(requestError.fields || {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem', maxWidth: '460px' }}>
      <form onSubmit={handleSubmit} className="card-strong">
        <span className="badge badge-blue">NALOG // JWT AUTH</span>
        <h1 style={{ fontSize: '1.65rem', margin: '0.5rem 0 1rem' }}>
          {isRegister ? 'Registracija naloga' : 'Prijava na Pored trase'}
        </h1>

        {isRegister && <div className="field">
          <label htmlFor="auth-name">Ime i prezime</label>
          <input id="auth-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required />
          {fields.name && <span className="field-error">{fields.name}</span>}
        </div>}
        <div className="field">
          <label htmlFor="auth-email">E-mail</label>
          <input id="auth-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          {fields.email && <span className="field-error">{fields.email}</span>}
        </div>
        <div className="field">
          <label htmlFor="auth-password">Lozinka {isRegister && '(min. 8 znakova + cifra)'}</label>
          <input id="auth-password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} required />
          {fields.password && <span className="field-error">{fields.password}</span>}
        </div>
        {error && <div className="field-error" role="alert" style={{ marginBottom: '0.85rem' }}>{error}</div>}
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
          {submitting ? 'Sačekajte...' : isRegister ? 'Kreiraj nalog' : 'Prijavi se'}
        </button>
        <p style={{ marginTop: '0.85rem', fontSize: '0.88rem' }}>
          {isRegister ? 'Već imaš nalog? ' : 'Nemaš nalog? '}
          <Link to={isRegister ? '/prijava' : '/registracija'}>{isRegister ? 'Prijavi se' : 'Registruj se'}</Link>
        </p>
      </form>
    </div>
  );
}
