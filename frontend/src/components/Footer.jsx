import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1.5px solid #141413', background: '#FFFFFF', marginTop: '3rem', padding: '2rem 0' }}>
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1.5rem' }}>
        <div>
          <strong style={{ fontFamily: 'var(--font-display)' }}>PORED TRASE — Beogradski maraton</strong>
          <p style={{ color: '#575550', fontSize: '0.88rem', marginTop: '0.35rem', maxWidth: '460px' }}>
            Servisne informacije o zatvaranju ulica, izmenama javnog prevoza, navijačkim zonama i volonterskim smenama.
            Podaci o zatvaranjima su bazirani na zvaničnom rasporedu trase za 2026. godinu (primer podataka).
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.9rem' }}>
          <Link to="/" style={{ color: '#141413' }}>Početna</Link>
          <Link to="/ulica" style={{ color: '#141413' }}>Moja ulica</Link>
          <Link to="/navijaj" style={{ color: '#141413' }}>Navijaj</Link>
          <Link to="/volonteri" style={{ color: '#141413' }}>Volonteri</Link>
          <Link to="/prijava" style={{ color: '#141413' }}>Nalog</Link>
        </div>
      </div>
    </footer>
  );
}
