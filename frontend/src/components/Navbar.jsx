import React from 'react';
import { NavLink, Link } from 'react-router-dom';

export default function Navbar({ role, setRole, myAppsCount }) {
  const linkStyle = ({ isActive }) => ({
    textDecoration: 'none',
    color: isActive ? '#FFFFFF' : '#141413',
    backgroundColor: isActive ? '#141413' : 'transparent',
    padding: '0.45rem 0.75rem',
    fontWeight: 600,
    fontSize: '0.9rem',
    border: '1px solid transparent'
  });

  return (
    <header style={{ background: '#FFFFFF', borderBottom: '1.5px solid #141413', position: 'sticky', top: 0, zIndex: 1000 }}>
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.75rem 1.25rem' }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#141413', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{ display: 'inline-block', width: '14px', height: '14px', background: '#E03C1F', border: '1.5px solid #141413' }} />
          <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', letterSpacing: '-0.03em' }}>PORED TRASE</strong>
          <span className="mono" style={{ fontSize: '0.72rem', color: '#575550', borderLeft: '1px solid #D5D1C8', paddingLeft: '0.5rem' }}>BGD 2026/27</span>
        </Link>

        <nav style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.25rem' }}>
          <NavLink to="/" style={linkStyle} end>Početna</NavLink>
          <NavLink to="/ulica" style={linkStyle}>Moja ulica</NavLink>
          <NavLink to="/navijaj" style={linkStyle}>Navijaj</NavLink>
          <NavLink to="/volonteri" style={linkStyle}>Volonteri</NavLink>
          {role !== 'guest' && (
            <NavLink to="/moje-prijave" style={linkStyle}>
              Moje prijave ({myAppsCount})
            </NavLink>
          )}
          {role === 'admin' && (
            <NavLink to="/admin" style={linkStyle}>Admin</NavLink>
          )}
          {role === 'guest' && (
            <NavLink to="/prijava" style={linkStyle}>Prijava</NavLink>
          )}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#EFECE6', padding: '0.25rem 0.5rem', border: '1px solid #D5D1C8' }}>
          <span className="mono" style={{ fontSize: '0.72rem', color: '#575550' }}>ULOGA:</span>
          {['guest', 'user', 'admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              style={{
                border: role === r ? '1px solid #141413' : '1px solid transparent',
                background: role === r ? '#FFFFFF' : 'transparent',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                fontWeight: role === r ? 700 : 400,
                padding: '0.2rem 0.45rem',
                cursor: 'pointer',
                textTransform: 'uppercase'
              }}
            >
              {r === 'guest' ? 'Gost' : r === 'user' ? 'Korisnik' : 'Admin'}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
