import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function MojePrijave({ applications, shifts, onUpdateApplication, onCancelApplication }) {
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const save = async (event, id) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSaving(true);
    setSaveError('');
    try {
      await onUpdateApplication(id, {
        phone: formData.get('phone'),
        shiftId: formData.get('shiftId'),
        tshirtSize: formData.get('tshirtSize'),
        experience: formData.get('experience'),
        motivation: formData.get('motivation'),
        consent: formData.get('consent') === 'on'
      });
      setEditing(null);
    } catch (error) {
      setSaveError(error.message || 'Izmena nije sačuvana.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <span className="badge badge-blue">VOLONTERSKI PROFIL</span>
      <h1 style={{ fontSize: '1.9rem', margin: '0.4rem 0 1.25rem' }}>Moje prijave za smene</h1>
      {applications.length === 0 ? (
        <div className="card">
          <p style={{ marginBottom: '0.85rem' }}>Trenutno nemate aktivnih prijava za volonterske smene.</p>
          <Link to="/volonteri" className="btn btn-primary">Pregledaj slobodne smene</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          {applications.map((app) => {
            const shift = shifts.find((item) => String(item.id) === String(app.shiftId));
            const statusClass = app.status === 'approved' ? 'badge-green' : app.status === 'rejected' ? 'badge-red' : 'badge-amber';
            const statusLabel = app.status === 'approved' ? 'ODOBRENO' : app.status === 'rejected' ? 'ODBIJENO' : 'NA ČEKANJU';
            return (
              <article key={app.id} className="card-strong">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`badge ${statusClass}`}>{statusLabel}</span>
                  <span className="mono" style={{ fontSize: '0.78rem' }}>Majica: {app.tshirtSize}</span>
                </div>
                <h3 style={{ fontSize: '1.1rem', margin: '0.6rem 0 0.25rem' }}>{app.shiftTitle || shift?.title || 'Smena'}</h3>
                <div className="mono" style={{ fontSize: '0.8rem', color: '#575550', marginBottom: '0.5rem' }}>
                  {app.location || shift?.location} // {String(app.startsAt || shift?.startsAt || '').replace('T', ' ').slice(0, 16)}
                </div>
                <p style={{ fontSize: '0.88rem', marginBottom: '0.85rem' }}>
                  <strong>Volonter:</strong> {app.name} ({app.phone})
                </p>
                {editing === app.id ? (
                  <form onSubmit={(event) => save(event, app.id)}>
                    {saveError && <p className="field-error" role="alert">{saveError}</p>}
                    <div className="field"><label>Smena</label><select name="shiftId" defaultValue={app.shiftId} required>{shifts.filter((item) => item.availablePlaces > 0 || String(item.id) === String(app.shiftId)).map((item) => <option key={item.id} value={item.id} disabled={item.availablePlaces === 0 && String(item.id) !== String(app.shiftId)}>{item.title} ({item.availablePlaces} slobodno)</option>)}</select></div>
                    <div className="field"><label>Telefon</label><input name="phone" type="tel" defaultValue={app.phone} required /></div>
                    <div className="field"><label>Veličina majice</label><select name="tshirtSize" defaultValue={app.tshirtSize}>{['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((size) => <option key={size}>{size}</option>)}</select></div>
                    <div className="field"><label>Iskustvo</label><select name="experience" defaultValue={app.experience}>{[['nema', 'Bez iskustva'], ['do_1_god', 'Do 1 godine'], ['1_plus_god', '1+ godina']].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
                    <div className="field"><label>Motivacija</label><textarea name="motivation" minLength="20" maxLength="300" defaultValue={app.motivation} required /></div>
                    <label className="field" style={{ flexDirection: 'row', alignItems: 'center' }}><input type="checkbox" name="consent" defaultChecked={app.consent} required style={{ width: 'auto' }} /> Potvrđujem unete podatke</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Čuvanje...' : 'Sačuvaj izmene'}</button>
                      <button className="btn" type="button" onClick={() => setEditing(null)}>Odustani</button>
                    </div>
                  </form>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn" onClick={() => setEditing(app.id)}>Izmeni</button>
                    <button type="button" className="btn btn-danger" onClick={() => onCancelApplication(app.id)}>Otkaži prijavu</button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
