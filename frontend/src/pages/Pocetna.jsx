import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Pocetna({ closures, cheerPoints, shifts }) {
  const [quickStreet, setQuickStreet] = useState('');
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const target = new Date('2027-04-17T08:00:00').getTime();
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60)
      });
    };
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  const openSpots = shifts.reduce((acc, shift) => acc + Number(shift.availablePlaces ?? Math.max(0, shift.capacity - (shift.reservedPlaces || 0))), 0);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    navigate(`/ulica?q=${encodeURIComponent(quickStreet)}`);
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', alignItems: 'stretch', marginBottom: '2rem' }}>
        <div className="card-strong" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <span className="badge badge-red">SERVISNE INFORMACIJE GRADA</span>
            <h1 style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.6rem)', marginTop: '0.85rem', marginBottom: '0.85rem' }}>
              Sve što se dešava oko staze Beogradskog maratona, na jednom mestu.
            </h1>
            <p style={{ color: '#575550', marginBottom: '1.25rem' }}>
              Zvanična aplikacija prati trkače. Pored trase pomaže stanarima, vozačima, navijačima i volonterima da u dva klika provere zatvaranja ulica, izmene GSP-a i tačke podrške.
            </p>
          </div>

          <form onSubmit={handleQuickSearch} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Unesi ulicu (npr. Kralja Milana, Brankov most...)"
              value={quickStreet}
              onChange={(e) => setQuickStreet(e.target.value)}
              style={{ flex: 1, minWidth: '210px', padding: '0.7rem', border: '1.5px solid #141413', fontSize: '0.95rem' }}
            />
            <button type="submit" className="btn btn-primary">Proveri ulicu</button>
          </form>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#141413', color: '#FFFFFF' }}>
          <div>
            <span className="mono" style={{ fontSize: '0.75rem', color: '#D5D1C8' }}>40. JUBILARNI BEOGRADSKI MARATON // 17–18. APRIL 2027.</span>
            <div className="mono" style={{ fontSize: '2.1rem', fontWeight: 700, marginTop: '0.75rem', letterSpacing: '-0.03em' }}>
              {countdown.days}d : {countdown.hours}h : {countdown.mins}m
            </div>
            <p style={{ fontSize: '0.88rem', color: '#D5D1C8', marginTop: '0.5rem' }}>
              Očekuje se preko 25.000 učesnika u dvodnevnom formatu, uključujući novu deonicu kroz Beograd na vodi.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', borderTop: '1px solid #33322E', paddingTop: '1rem', marginTop: '1.5rem' }}>
            <div>
              <div className="mono" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#FF6B52' }}>{closures.length}</div>
              <div style={{ fontSize: '0.78rem', color: '#D5D1C8' }}>Zatvorenih deonica</div>
            </div>
            <div>
              <div className="mono" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#6BA4FF' }}>{cheerPoints.length}</div>
              <div style={{ fontSize: '0.78rem', color: '#D5D1C8' }}>Navijačkih tačaka</div>
            </div>
            <div>
              <div className="mono" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#5CE09E' }}>{openSpots}</div>
              <div style={{ fontSize: '0.78rem', color: '#D5D1C8' }}>Slobodnih mesta</div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
        <article className="card">
          <div className="mono" style={{ fontSize: '0.75rem', color: '#E03C1F', fontWeight: 700 }}>MODUL 01 // GRAĐANI I VOZAČI</div>
          <h2 style={{ fontSize: '1.3rem', margin: '0.4rem 0' }}>Moja ulica</h2>
          <p style={{ color: '#575550', fontSize: '0.92rem', marginBottom: '1rem' }}>
            Pretraga ulice sa tačnom satnicom zatvaranja po trci, izmenama linija javnog prevoza i rokom Parking servisa za uklanjanje vozila.
          </p>
          <Link to="/ulica" className="btn">Otvori mapu zatvaranja</Link>
        </article>

        <article className="card">
          <div className="mono" style={{ fontSize: '0.75rem', color: '#0047AB', fontWeight: 700 }}>MODUL 02 // PUBLIKE I PORODICA</div>
          <h2 style={{ fontSize: '1.3rem', margin: '0.4rem 0' }}>Navijaj i kalkulator</h2>
          <p style={{ color: '#575550', fontSize: '0.92rem', marginBottom: '1rem' }}>
            Mapa navijačkih tačaka uz trasu, potvrda dolaska („Idem tamo“) i kalkulator kada tvoj trkač prolazi kroz izabrani kilometar.
          </p>
          <Link to="/navijaj" className="btn">Planiraj navijanje</Link>
        </article>

        <article className="card">
          <div className="mono" style={{ fontSize: '0.75rem', color: '#16794C', fontWeight: 700 }}>MODUL 03 // ORGANIZACIJA</div>
          <h2 style={{ fontSize: '1.3rem', margin: '0.4rem 0' }}>Volonteri i eko-timovi</h2>
          <p style={{ color: '#575550', fontSize: '0.92rem', marginBottom: '1rem' }}>
            Pregled slobodnih smena na okrepnim stanicama i eko-štabovima, brza prijava i praćenje statusa odobrenja.
          </p>
          <Link to="/volonteri" className="btn">Prijavi se za smenu</Link>
        </article>
      </section>
    </div>
  );
}
