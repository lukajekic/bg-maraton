import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import MarathonMap from '../components/MarathonMap';
import { RACES } from '../data/mockData';

export default function MojaUlica({ closures }) {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [raceFilter, setRaceFilter] = useState('all');
  const [selectedClosure, setSelectedClosure] = useState(null);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pt_recent_streets') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setQuery(q);
  }, [searchParams]);

  const handleSearchChange = (val) => {
    setQuery(val);
    if (val.trim().length >= 4) {
      const updated = [val.trim(), ...recentSearches.filter((x) => x !== val.trim())].slice(0, 4);
      setRecentSearches(updated);
      localStorage.setItem('pt_recent_streets', JSON.stringify(updated));
    }
  };

  const filtered = closures.filter((c) => {
    const matchesText =
      c.street_name.toLowerCase().includes(query.toLowerCase()) ||
      c.district.toLowerCase().includes(query.toLowerCase());
    const matchesRace = raceFilter === 'all' || String(c.race_id) === raceFilter;
    return matchesText && matchesRace;
  });

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <span className="badge badge-red">SAOBRAĆAJ I PARKING SERVIS</span>
        <h1 style={{ fontSize: '1.9rem', marginTop: '0.4rem' }}>Moja ulica — provera zatvaranja</h1>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="street-search">Naziv ulice ili opštine</label>
          <input
            id="street-search"
            type="text"
            placeholder="Npr. Kralja Milana, Slavija, Novi Beograd..."
            value={query}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="race-filter">Filtriraj po trci</label>
          <select id="race-filter" value={raceFilter} onChange={(e) => setRaceFilter(e.target.value)}>
            <option value="all">Sve trke (Subota i Nedelja)</option>
            {RACES.map((r) => (
              <option key={r.id} value={String(r.id)}>{r.name}</option>
            ))}
          </select>
        </div>
      </div>

      {recentSearches.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem', fontSize: '0.82rem' }}>
          <span className="mono" style={{ color: '#575550' }}>POSLEDNJE PRETRAGE:</span>
          {recentSearches.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setQuery(item)}
              style={{ border: '1px solid #D5D1C8', background: '#FFFFFF', padding: '0.2rem 0.5rem', cursor: 'pointer' }}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {filtered.length === 0 ? (
            <div className="card">
              <span className="badge badge-green">ULICA NIJE NA SPISKU ZATVARANJA</span>
              <p style={{ marginTop: '0.6rem', fontSize: '0.92rem' }}>
                Za uneti pojam nema evidentirane potpune obustave saobraćaja. Obratite pažnju na prilazne raskrsnice trasi.
              </p>
            </div>
          ) : (
            filtered.map((c) => {
              const race = RACES.find((r) => r.id === c.race_id);
              return (
                <div
                  key={c.id}
                  className="card"
                  onClick={() => setSelectedClosure(c)}
                  style={{
                    cursor: 'pointer',
                    borderColor: selectedClosure?.id === c.id ? '#141413' : '#D5D1C8',
                    borderWidth: selectedClosure?.id === c.id ? '2px' : '1px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-red">ZATVORENO {c.closed_from}–{c.closed_to}</span>
                    <span className="mono" style={{ fontSize: '0.78rem', color: '#575550' }}>{race?.name}</span>
                  </div>
                  <h3 style={{ fontSize: '1.1rem', margin: '0.5rem 0 0.25rem' }}>{c.street_name}</h3>
                  <div style={{ fontSize: '0.82rem', color: '#575550', marginBottom: '0.6rem' }}>Opština: {c.district}</div>
                  <p style={{ fontSize: '0.88rem', marginBottom: '0.5rem' }}><strong>Javni prevoz:</strong> {c.transit_note}</p>
                  <p style={{ fontSize: '0.85rem', color: '#E03C1F', fontWeight: 600 }}>Rok za pomeranje vozila: {c.tow_deadline}</p>
                </div>
              );
            })
          )}
        </div>

        <div>
          <MarathonMap closures={filtered} selectedItem={selectedClosure} />
          <p className="mono" style={{ fontSize: '0.75rem', color: '#575550', marginTop: '0.5rem' }}>
            Plava isprekidana linija: trasa maratona. Crveni markeri: tačke zatvaranja (klikni na karticu levo za fokus).
          </p>
        </div>
      </div>
    </div>
  );
}
