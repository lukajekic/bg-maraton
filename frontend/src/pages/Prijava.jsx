import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Prijava({ setRole, showToast }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('aleksandra@poredtrase.rs');
  const [password, setPassword] = useState('maraton2026');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 8 || !/\d/.test(password)) {
      setError('Lozinka mora imati najmanje 8 znakova i bar jednu cifru.');
      return;
    }
    setError('');
    setRole(email.includes('admin') ? 'admin' : 'user');
    showToast(isRegister ? 'Nalog uspešno kreiran.' : 'Uspešna prijava na sistem.');
    navigate('/');
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem', maxWidth: '460px' }}>
      <form onSubmit={handleSubmit} className="card-strong">
        <span className="badge badge-blue">NALOG // JWT AUTH</span>
        <h1 style={{ fontSize: '1.65rem', margin: '0.5rem 0 1rem' }}>
          {isRegister ? 'Registracija naloga' : 'Prijava na Pored trase'}
        </h1>

        {isRegister && (
          <div className="field">
            <label>Ime i prezime</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
        )}

        <div className="field">
          <label>E-mail</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>

        <div className="field">
          <label>Lozinka (min. 8 znakova + cifra)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        {error && <div className="field-error" style={{ marginBottom: '0.85rem' }}>{error}</div>}

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
          {isRegister ? 'Kreiraj nalog' : 'Prijavi se'}
        </button>

        <button
          type="button"
          onClick={() => setIsRegister(!isRegister)}
          style={{ background: 'none', border: 'none', textDecoration: 'underline', marginTop: '0.85rem', cursor: 'pointer', fontSize: '0.88rem' }}
        >
          {isRegister ? 'Već imaš nalog? Prijavi se' : 'Nemaš nalog? Registruj se'}
        </button>
      </form>
    </div>
  );
}
