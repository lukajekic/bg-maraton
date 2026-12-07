import React, { useState } from 'react';
import MarathonMap from '../components/MarathonMap';
import { validatePaceCalculator } from '../utils/validation';

export default function Navijaj({ cheerPoints, races, user, onSavePoint, onToggleRsvp, onDeletePoint, showToast }) {
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [raceFilter, setRaceFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);

  // Nova tačka
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Muzika i buka');
  const [kmMark, setKmMark] = useState('12.5');
  const [coords, setCoords] = useState({ lat: 44.8125, lng: 20.448 });

  // Kalkulator prolaska
  const [calcRaceId, setCalcRaceId] = useState('');
  const [calcKm, setCalcKm] = useState('15');
  const [calcPace, setCalcPace] = useState('5:30');
  const [calcErrors, setCalcErrors] = useState({});
  const [estimatedTime, setEstimatedTime] = useState(null);

  const handleCalculate = (e) => {
    e.preventDefault();
    const errs = validatePaceCalculator(calcKm, calcPace);
    setCalcErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const race = races.find((r) => String(r.id) === calcRaceId) || races[0];
    if (!race) return;
    const [startH, startM] = String(race.startTime).split(':').map(Number);
    const [paceM, paceS] = calcPace.split(':').map(Number);
    const totalSeconds = Math.round(Number(calcKm) * (paceM * 60 + paceS));

    const [year, month, day] = String(race.raceDate).slice(0, 10).split('-').map(Number);
    const arrivalDate = new Date(year, month - 1, day, startH, startM, 0);
    arrivalDate.setSeconds(arrivalDate.getSeconds() + totalSeconds);
    const hh = String(arrivalDate.getHours()).padStart(2, '0');
    const mm = String(arrivalDate.getMinutes()).padStart(2, '0');
    setEstimatedTime(`${hh}:${mm}`);
  };

  const handleCreatePoint = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Prijavite se kao korisnik da biste dodali navijačku tačku.');
      return;
    }
    if (title.trim().length < 3 || description.trim().length < 5) {
      showToast('Unesite naziv (min. 3 znaka) i kratak opis tačke.');
      return;
    }
    try {
      await onSavePoint({
      ...(editingId ? { id: editingId } : {}),
      title: title.trim(),
      description: description.trim(),
      category,
      kmMark: Number(kmMark) || 1,
      raceId: Number(raceFilter === 'all' ? races[0]?.id : raceFilter),
      lat: coords.lat,
      lng: coords.lng
      });
      setTitle('');
      setDescription('');
      setEditingId(null);
    } catch {
      return;
    }
  };

  const visiblePoints = cheerPoints.filter((p) => raceFilter === 'all' || String(p.raceId) === raceFilter);

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <span className="badge badge-blue">ORGANIZACIJA NAVIJANJA</span>
          <h1 style={{ fontSize: '1.9rem', marginTop: '0.4rem' }}>Navijačke tačke i kalkulator prolaska</h1>
        </div>
        <select value={raceFilter} onChange={(e) => setRaceFilter(e.target.value)} style={{ padding: '0.55rem', border: '1.5px solid #141413' }}>
          <option value="all">Sve trke</option>
          {races.map((r) => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div>
          <MarathonMap
            cheerPoints={visiblePoints}
            selectedItem={selectedPoint}
            onMapClick={(pt) => {
              setCoords(pt);
              showToast(`Izabrane koordinate sa mape: ${pt.lat}, ${pt.lng}`);
            }}
          />
          <p className="mono" style={{ fontSize: '0.75rem', color: '#575550', marginTop: '0.45rem' }}>
            Kliknite bilo gde na mapu da automatski preuzmete koordinate za novu navijačku tačku.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <form onSubmit={handleCalculate} className="card-strong">
            <div className="mono" style={{ fontSize: '0.75rem', color: '#0047AB', fontWeight: 700 }}>KALKULATOR PROLASKA TRKAČA</div>
            <h2 style={{ fontSize: '1.2rem', margin: '0.3rem 0 0.85rem' }}>Kada moj trkač prolazi kroz km X?</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.65rem' }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Trka (start)</label>
                <select value={calcRaceId} onChange={(e) => setCalcRaceId(e.target.value)}>
                  {races.map((r) => <option key={r.id} value={String(r.id)}>{r.name} ({String(r.startTime).slice(0, 5)})</option>)}
                </select>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Kilometar (km)</label>
                <input type="number" step="0.1" value={calcKm} onChange={(e) => setCalcKm(e.target.value)} />
                {calcErrors.km && <span className="field-error">{calcErrors.km}</span>}
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Tempo (m:ss)</label>
                <input type="text" placeholder="5:30" value={calcPace} onChange={(e) => setCalcPace(e.target.value)} />
                {calcErrors.pace && <span className="field-error">{calcErrors.pace}</span>}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.9rem', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary">Izračunaj prolazak</button>
              {estimatedTime && (
                <div className="mono" style={{ background: '#E8F0FC', border: '1px solid #0047AB', padding: '0.4rem 0.75rem', fontWeight: 700 }}>
                  Procena prolaska: {estimatedTime}h
                </div>
              )}
            </div>
          </form>

          <form onSubmit={handleCreatePoint} className="card">
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>{editingId ? 'Izmeni navijačku tačku' : 'Dodaj novu navijačku tačku'}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.65rem' }}>
              <div className="field">
                <label>Naziv tačke</label>
                <input type="text" placeholder="Npr. Ekipa kod Londona" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="field">
                <label>Kilometar</label>
                <input type="number" step="0.1" value={kmMark} onChange={(e) => setKmMark(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              <div className="field">
                <label>Kategorija</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option>Muzika i buka</option>
                  <option>Porodična zona</option>
                  <option>Podrška na usponu</option>
                  <option>Osveženje i transparenti</option>
                </select>
              </div>
              <div className="field">
                <label>Koordinate (klik na mapu)</label>
                <input type="text" readOnly value={`${coords.lat}, ${coords.lng}`} className="mono" />
              </div>
            </div>
            <div className="field">
              <label>Opis okupljanja</label>
              <input type="text" placeholder="Gde tačno stojimo i šta nosimo..." value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <button type="submit" className="btn" disabled={!user}>
              {!user ? 'Prijavite se za dodavanje tačke' : editingId ? 'Sačuvaj izmene' : 'Objavi tačku na mapi'}
            </button>
            {editingId && <button type="button" className="btn" onClick={() => { setEditingId(null); setTitle(''); setDescription(''); }}>Odustani</button>}
          </form>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        {visiblePoints.map((pt) => (
          <div key={pt.id} className="card" onClick={() => setSelectedPoint(pt)} style={{ cursor: 'pointer' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-blue">{pt.kmMark} KM // {pt.category}</span>
              <span className="mono" style={{ fontSize: '0.78rem' }}>{pt.rsvpCount} dolazi</span>
            </div>
            <h3 style={{ fontSize: '1.05rem', margin: '0.5rem 0 0.3rem' }}>{pt.title}</h3>
            <p style={{ fontSize: '0.88rem', color: '#575550', marginBottom: '0.8rem' }}>{pt.description}</p>
            <p style={{ fontSize: '0.8rem', color: '#575550', marginBottom: '0.75rem' }}>Autor: {pt.author || 'Korisnik'}</p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }} onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className={pt.userRsvped ? 'btn btn-primary' : 'btn'}
                disabled={!user}
                onClick={() => onToggleRsvp(pt)}
              >
                {pt.userRsvped ? 'Prijavljen/a sam ✓' : 'Idem tamo'}
              </button>
              {(user?.role === 'admin' || String(pt.userId) === String(user?.id)) && <>
                <button type="button" className="btn" onClick={() => {
                  setEditingId(pt.id);
                  setTitle(pt.title);
                  setDescription(pt.description || '');
                  setCategory(pt.category || 'Muzika i buka');
                  setKmMark(String(pt.kmMark || ''));
                  setCoords({ lat: Number(pt.lat), lng: Number(pt.lng) });
                  setRaceFilter(String(pt.raceId));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}>Izmeni</button>
                <button type="button" className="btn btn-danger" onClick={() => onDeletePoint(pt.id)}>Obriši</button>
              </>}
            </div>
          </div>
        ))}
        {visiblePoints.length === 0 && <div className="card">Nema objavljenih navijačkih tačaka za izabranu trku.</div>}
      </div>
    </div>
  );
}
