import React, { useState } from 'react';

export default function Admin({
  closures,
  onAddClosure,
  onDeleteClosure,
  shifts,
  onAddShift,
  applications,
  onUpdateApplicationStatus,
  showToast
}) {
  const [street, setStreet] = useState('');
  const [district, setDistrict] = useState('Stari grad');
  const [fromTime, setFromTime] = useState('07:00');
  const [toTime, setToTime] = useState('14:00');
  const [transitNote, setTransitNote] = useState('');
  const [towDeadline, setTowDeadline] = useState('Subota 22:00');

  const [shiftTitle, setShiftTitle] = useState('');
  const [shiftLocation, setShiftLocation] = useState('');
  const [shiftCapacity, setShiftCapacity] = useState(15);

  const handleCreateClosure = (e) => {
    e.preventDefault();
    if (!street.trim()) return;
    onAddClosure({
      race_id: 1,
      street_name: street.trim(),
      district,
      closed_from: fromTime,
      closed_to: toTime,
      transit_note: transitNote || 'Izmenjen režim linija javnog prevoza u zoni trase.',
      tow_deadline: towDeadline,
      lat: 44.812,
      lng: 20.461
    });
    setStreet('');
    setTransitNote('');
    showToast('Novo zatvaranje ulice je dodato.');
  };

  const handleCreateShift = (e) => {
    e.preventDefault();
    if (!shiftTitle.trim()) return;
    onAddShift({
      race_id: 1,
      title: shiftTitle.trim(),
      location: shiftLocation || 'Trg republike',
      starts_at: 'Nedelja 08:00',
      ends_at: '14:00',
      capacity: Number(shiftCapacity) || 10,
      filled: 0,
      description: 'Nova smena dodata iz admin panela.'
    });
    setShiftTitle('');
    setShiftLocation('');
    showToast('Nova volonterska smena je objavljena.');
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <span className="badge badge-red">ORGANIZATOR // ADMIN PANEL</span>
      <h1 style={{ fontSize: '1.9rem', margin: '0.4rem 0 1.5rem' }}>Upravljanje zatvaranjima, smenama i prijavama</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <form onSubmit={handleCreateClosure} className="card-strong">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Dodaj zatvaranje ulice</h2>
          <div className="field">
            <label>Naziv ulice</label>
            <input type="text" placeholder="Npr. Takovska" value={street} onChange={(e) => setStreet(e.target.value)} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
            <div className="field">
              <label>Opština</label>
              <input type="text" value={district} onChange={(e) => setDistrict(e.target.value)} />
            </div>
            <div className="field">
              <label>Od</label>
              <input type="text" value={fromTime} onChange={(e) => setFromTime(e.target.value)} />
            </div>
            <div className="field">
              <label>Do</label>
              <input type="text" value={toTime} onChange={(e) => setToTime(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>Napomena za prevoz</label>
            <input type="text" value={transitNote} onChange={(e) => setTransitNote(e.target.value)} />
          </div>
          <div className="field">
            <label>Rok za pomeranje vozila</label>
            <input type="text" value={towDeadline} onChange={(e) => setTowDeadline(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary">Sačuvaj zatvaranje</button>
        </form>

        <form onSubmit={handleCreateShift} className="card-strong">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Objavi novu volontersku smenu</h2>
          <div className="field">
            <label>Naziv smene</label>
            <input type="text" placeholder="Npr. Okrepna stanica #7 — Ada" value={shiftTitle} onChange={(e) => setShiftTitle(e.target.value)} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.65rem' }}>
            <div className="field">
              <label>Lokacija</label>
              <input type="text" placeholder="Radnička bb" value={shiftLocation} onChange={(e) => setShiftLocation(e.target.value)} />
            </div>
            <div className="field">
              <label>Kapacitet</label>
              <input type="number" min="1" value={shiftCapacity} onChange={(e) => setShiftCapacity(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Objavi smenu</button>
        </form>
      </div>

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Pristigle prijave volontera ({applications.length})</h2>
        {applications.length === 0 ? (
          <p style={{ color: '#575550' }}>Nema pristiglih prijava za pregled.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {applications.map((app) => {
              const shift = shifts.find((s) => String(s.id) === String(app.shiftId));
              return (
                <div key={app.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid #D5D1C8', paddingBottom: '0.75rem' }}>
                  <div>
                    <strong>{app.fullName}</strong> ({app.email}, {app.phone}) — <span className="mono">{shift?.title}</span>
                    <div style={{ fontSize: '0.85rem', color: '#575550' }}>Motivacija: „{app.motivation}“</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <span className="badge badge-blue">{app.status}</span>
                    <button type="button" className="btn" onClick={() => onUpdateApplicationStatus(app.id, 'approved')}>Odobri</button>
                    <button type="button" className="btn btn-danger" onClick={() => onUpdateApplicationStatus(app.id, 'rejected')}>Odbij</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card">
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Aktivna zatvaranja ulica ({closures.length})</h2>
        {closures.map((c) => (
          <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #EFECE6', padding: '0.5rem 0' }}>
            <div>
              <strong>{c.street_name}</strong> <span className="mono" style={{ fontSize: '0.8rem' }}>({c.closed_from}–{c.closed_to})</span>
            </div>
            <button type="button" className="btn btn-danger" onClick={() => onDeleteClosure(c.id)}>Obriši</button>
          </div>
        ))}
      </section>
    </div>
  );
}
