import React, { useState } from 'react';

const dateInput = (value) => value ? String(value).slice(0, 16) : '';
const emptyClosure = () => ({
  raceId: '', streetName: '', district: '', closedFrom: '', closedTo: '',
  transitNote: '', towDeadline: '', lat: '44.812', lng: '20.461'
});
const emptyShift = () => ({
  raceId: '', title: '', location: '', startsAt: '', endsAt: '',
  capacity: 10, description: ''
});

export default function Admin({
  closures, onSaveClosure, onDeleteClosure, shifts, races,
  onSaveShift, onDeleteShift, applications, onUpdateApplicationStatus
}) {
  const [closureForm, setClosureForm] = useState(emptyClosure);
  const [shiftForm, setShiftForm] = useState(emptyShift);
  const [saving, setSaving] = useState(false);

  const editClosure = (closure) => setClosureForm({
    id: closure.id,
    raceId: String(closure.raceId),
    streetName: closure.streetName,
    district: closure.district || '',
    closedFrom: dateInput(closure.closedFrom),
    closedTo: dateInput(closure.closedTo),
    transitNote: closure.transitNote || '',
    towDeadline: dateInput(closure.towDeadline),
    lat: String(closure.lat ?? ''),
    lng: String(closure.lng ?? '')
  });
  const editShift = (shift) => setShiftForm({
    id: shift.id,
    raceId: String(shift.raceId),
    title: shift.title,
    location: shift.location,
    startsAt: dateInput(shift.startsAt),
    endsAt: dateInput(shift.endsAt),
    capacity: shift.capacity,
    description: shift.description || ''
  });

  const save = async (event, form, callback, reset) => {
    event.preventDefault();
    setSaving(true);
    try {
      await callback({
        ...form,
        raceId: Number(form.raceId),
        ...(form.towDeadline !== undefined ? { towDeadline: form.towDeadline || null } : {}),
        ...(form.capacity !== undefined ? { capacity: Number(form.capacity) } : {}),
        ...(form.lat !== undefined ? { lat: Number(form.lat), lng: Number(form.lng) } : {})
      });
      reset();
    } catch {
      return;
    } finally {
      setSaving(false);
    }
  };
  const run = async (callback, ...args) => {
    try { await callback(...args); } catch { return; }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <span className="badge badge-red">ORGANIZATOR // ADMIN PANEL</span>
      <h1 style={{ fontSize: '1.9rem', margin: '0.4rem 0 1.5rem' }}>Upravljanje zatvaranjima, smenama i prijavama</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <form className="card-strong" onSubmit={(event) => save(event, closureForm, onSaveClosure, () => setClosureForm(emptyClosure()))}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>{closureForm.id ? 'Izmeni zatvaranje' : 'Dodaj zatvaranje ulice'}</h2>
          <div className="field"><label>Trka</label><select required value={closureForm.raceId} onChange={(event) => setClosureForm({ ...closureForm, raceId: event.target.value })}><option value="">Izaberite trku</option>{races.map((race) => <option key={race.id} value={race.id}>{race.name}</option>)}</select></div>
          <div className="field"><label>Naziv ulice</label><input required maxLength="255" value={closureForm.streetName} onChange={(event) => setClosureForm({ ...closureForm, streetName: event.target.value })} /></div>
          <div className="field"><label>Opština</label><input value={closureForm.district} onChange={(event) => setClosureForm({ ...closureForm, district: event.target.value })} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '0.65rem' }}>
            <div className="field"><label>Zatvaranje od</label><input type="datetime-local" required value={closureForm.closedFrom} onChange={(event) => setClosureForm({ ...closureForm, closedFrom: event.target.value })} /></div>
            <div className="field"><label>Zatvaranje do</label><input type="datetime-local" required value={closureForm.closedTo} onChange={(event) => setClosureForm({ ...closureForm, closedTo: event.target.value })} /></div>
          </div>
          <div className="field"><label>Napomena za prevoz</label><textarea rows="2" value={closureForm.transitNote} onChange={(event) => setClosureForm({ ...closureForm, transitNote: event.target.value })} /></div>
          <div className="field"><label>Rok za pomeranje vozila</label><input type="datetime-local" value={closureForm.towDeadline} onChange={(event) => setClosureForm({ ...closureForm, towDeadline: event.target.value })} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
            <div className="field"><label>Latitude</label><input type="number" step="any" min="-90" max="90" required value={closureForm.lat} onChange={(event) => setClosureForm({ ...closureForm, lat: event.target.value })} /></div>
            <div className="field"><label>Longitude</label><input type="number" step="any" min="-180" max="180" required value={closureForm.lng} onChange={(event) => setClosureForm({ ...closureForm, lng: event.target.value })} /></div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Čuvanje...' : 'Sačuvaj zatvaranje'}</button>{closureForm.id && <button type="button" className="btn" onClick={() => setClosureForm(emptyClosure())}>Odustani</button>}</div>
        </form>

        <form className="card-strong" onSubmit={(event) => save(event, shiftForm, onSaveShift, () => setShiftForm(emptyShift()))}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>{shiftForm.id ? 'Izmeni smenu' : 'Objavi novu volontersku smenu'}</h2>
          <div className="field"><label>Trka</label><select required value={shiftForm.raceId} onChange={(event) => setShiftForm({ ...shiftForm, raceId: event.target.value })}><option value="">Izaberite trku</option>{races.map((race) => <option key={race.id} value={race.id}>{race.name}</option>)}</select></div>
          <div className="field"><label>Naziv smene</label><input required maxLength="150" value={shiftForm.title} onChange={(event) => setShiftForm({ ...shiftForm, title: event.target.value })} /></div>
          <div className="field"><label>Lokacija</label><input required value={shiftForm.location} onChange={(event) => setShiftForm({ ...shiftForm, location: event.target.value })} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '0.65rem' }}>
            <div className="field"><label>Početak</label><input type="datetime-local" required value={shiftForm.startsAt} onChange={(event) => setShiftForm({ ...shiftForm, startsAt: event.target.value })} /></div>
            <div className="field"><label>Kraj</label><input type="datetime-local" required value={shiftForm.endsAt} onChange={(event) => setShiftForm({ ...shiftForm, endsAt: event.target.value })} /></div>
          </div>
          <div className="field"><label>Kapacitet</label><input type="number" min="0" required value={shiftForm.capacity} onChange={(event) => setShiftForm({ ...shiftForm, capacity: event.target.value })} /></div>
          <div className="field"><label>Opis</label><textarea rows="2" value={shiftForm.description} onChange={(event) => setShiftForm({ ...shiftForm, description: event.target.value })} /></div>
          <div style={{ display: 'flex', gap: '0.5rem' }}><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Čuvanje...' : 'Sačuvaj smenu'}</button>{shiftForm.id && <button type="button" className="btn" onClick={() => setShiftForm(emptyShift())}>Odustani</button>}</div>
        </form>
      </div>

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Pristigle prijave volontera ({applications.length})</h2>
        {applications.length === 0 ? <p style={{ color: '#575550' }}>Nema pristiglih prijava za pregled.</p> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {applications.map((application) => (
              <div key={application.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid #D5D1C8', paddingBottom: '0.75rem' }}>
                <div>
                  <strong>{application.name}</strong> ({application.email}, {application.phone}) — <span className="mono">{application.shiftTitle}</span>
                  <div style={{ fontSize: '0.85rem', color: '#575550' }}>Majica: {application.tshirtSize} // Motivacija: „{application.motivation}“</div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className="badge badge-blue">{application.status}</span>
                  <button type="button" className="btn" disabled={application.status === 'approved'} onClick={() => run(onUpdateApplicationStatus, application.id, 'approved')}>Odobri</button>
                  <button type="button" className="btn btn-danger" disabled={application.status === 'rejected'} onClick={() => run(onUpdateApplicationStatus, application.id, 'rejected')}>Odbij</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Zatvaranja ulica ({closures.length})</h2>
        {closures.length === 0 && <p>Nema definisanih zatvaranja.</p>}
        {closures.map((closure) => (
          <div key={closure.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', borderBottom: '1px solid #EFECE6', padding: '0.6rem 0' }}>
            <div><strong>{closure.streetName}</strong> <span className="mono" style={{ fontSize: '0.8rem' }}>({dateInput(closure.closedFrom)}–{dateInput(closure.closedTo)})</span></div>
            <div style={{ display: 'flex', gap: '0.4rem' }}><button type="button" className="btn" onClick={() => editClosure(closure)}>Izmeni</button><button type="button" className="btn btn-danger" onClick={() => run(onDeleteClosure, closure.id)}>Obriši</button></div>
          </div>
        ))}
      </section>
      <section className="card">
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Volonterske smene ({shifts.length})</h2>
        {shifts.length === 0 && <p>Nema definisanih smena.</p>}
        {shifts.map((shift) => (
          <div key={shift.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', borderBottom: '1px solid #EFECE6', padding: '0.6rem 0' }}>
            <div><strong>{shift.title}</strong> <span className="mono" style={{ fontSize: '0.8rem' }}>({shift.availablePlaces} / {shift.capacity} slobodno)</span></div>
            <div style={{ display: 'flex', gap: '0.4rem' }}><button type="button" className="btn" onClick={() => editShift(shift)}>Izmeni</button><button type="button" className="btn btn-danger" onClick={() => run(onDeleteShift, shift.id)}>Obriši</button></div>
          </div>
        ))}
      </section>
    </div>
  );
}
