import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RACES } from '../data/mockData';
import { validateVolunteerForm } from '../utils/validation';

export default function Volonteri({ shifts, onSubmitApplication, role, showToast }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    shiftId: String(shifts[0]?.id || ''),
    tshirtSize: 'M',
    experience: 'nema',
    motivation: '',
    consent: false
  });
  const [touched, setTouched] = useState({});

  const errors = validateVolunteerForm(form, shifts);
  const isValid = Object.keys(errors).length === 0;

  const handleBlur = (field) => setTouched((prev) => ({ ...prev, [field]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      shiftId: true,
      tshirtSize: true,
      experience: true,
      motivation: true,
      consent: true
    });
    if (!isValid) return;

    onSubmitApplication(form);
    showToast('Prijava za volontiranje je uspešno evidentirana.');
    navigate('/moje-prijave');
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <span className="badge badge-green">VOLONTERSKI CENTAR</span>
      <h1 style={{ fontSize: '1.9rem', margin: '0.4rem 0 1.25rem' }}>Slobodne smene i prijava volontera</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {shifts.map((s) => {
            const race = RACES.find((r) => r.id === s.race_id);
            const free = Math.max(0, s.capacity - s.filled);
            return (
              <div key={s.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className={free > 0 ? 'badge badge-green' : 'badge badge-red'}>
                    {free > 0 ? `SLOBODNO: ${free} / ${s.capacity}` : 'POPUNJENO'}
                  </span>
                  <span className="mono" style={{ fontSize: '0.78rem' }}>{race?.name}</span>
                </div>
                <h3 style={{ fontSize: '1.1rem', margin: '0.5rem 0 0.25rem' }}>{s.title}</h3>
                <div className="mono" style={{ fontSize: '0.8rem', color: '#575550', marginBottom: '0.5rem' }}>
                  {s.location} // {s.starts_at} – {s.ends_at}
                </div>
                <p style={{ fontSize: '0.88rem', marginBottom: '0.75rem' }}>{s.description}</p>
                <button
                  type="button"
                  className="btn"
                  disabled={free === 0}
                  onClick={() => setForm((prev) => ({ ...prev, shiftId: String(s.id) }))}
                >
                  {String(form.shiftId) === String(s.id) ? 'Izabrana smena ✓' : 'Izaberi ovu smenu'}
                </button>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="card-strong" noValidate>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>Prijavni formular</h2>
          <p style={{ fontSize: '0.84rem', color: '#575550', marginBottom: '1rem' }}>
            Sva polja prolaze JS validaciju u realnom vremenu. Dugme za slanje je aktivno kada su svi uslovi ispunjeni.
          </p>

          <div className="field">
            <label htmlFor="v-name">Ime i prezime *</label>
            <input
              id="v-name"
              type="text"
              placeholder="Npr. Aleksandra Petrović"
              value={form.fullName}
              onBlur={() => handleBlur('fullName')}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
            {touched.fullName && errors.fullName && <span className="field-error">{errors.fullName}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="field">
              <label htmlFor="v-email">E-mail adresa *</label>
              <input
                id="v-email"
                type="email"
                placeholder="ime@primer.rs"
                value={form.email}
                onBlur={() => handleBlur('email')}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              {touched.email && errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="v-phone">Telefon (+381 ili 06...) *</label>
              <input
                id="v-phone"
                type="tel"
                placeholder="0641234567"
                value={form.phone}
                onBlur={() => handleBlur('phone')}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              {touched.phone && errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
            <div className="field">
              <label htmlFor="v-shift">Željena smena *</label>
              <select
                id="v-shift"
                value={form.shiftId}
                onBlur={() => handleBlur('shiftId')}
                onChange={(e) => setForm({ ...form, shiftId: e.target.value })}
              >
                {shifts.map((s) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.title} ({s.capacity - s.filled} slobodno)
                  </option>
                ))}
              </select>
              {touched.shiftId && errors.shiftId && <span className="field-error">{errors.shiftId}</span>}
            </div>

            <div className="field">
              <label htmlFor="v-size">Veličina majice *</label>
              <select
                id="v-size"
                value={form.tshirtSize}
                onChange={(e) => setForm({ ...form, tshirtSize: e.target.value })}
              >
                {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                  <option key={sz} value={sz}>{sz}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Prethodno volontersko iskustvo *</label>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {[
                { val: 'nema', label: 'Bez iskustva' },
                { val: 'do_1_god', label: 'Do 1 godine' },
                { val: '1_plus_god', label: '1+ godina' }
              ].map((opt) => (
                <label key={opt.val} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 400 }}>
                  <input
                    type="radio"
                    name="experience"
                    checked={form.experience === opt.val}
                    onChange={() => setForm({ ...form, experience: opt.val })}
                    style={{ width: 'auto' }}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <label htmlFor="v-motivation">Motivacija (20–300 karaktera) *</label>
              <span className="mono" style={{ fontSize: '0.78rem', color: '#575550' }}>
                {form.motivation.trim().length}/300
              </span>
            </div>
            <textarea
              id="v-motivation"
              rows="3"
              placeholder="Napišite ukratko zašto želite da volontirate na Beogradskom maratonu..."
              value={form.motivation}
              onBlur={() => handleBlur('motivation')}
              onChange={(e) => setForm({ ...form, motivation: e.target.value })}
            />
            {touched.motivation && errors.motivation && <span className="field-error">{errors.motivation}</span>}
          </div>

          <div className="field">
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontWeight: 400 }}>
              <input
                type="checkbox"
                checked={form.consent}
                onBlur={() => handleBlur('consent')}
                onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                style={{ width: 'auto', marginTop: '0.25rem' }}
              />
              <span>Potvrđujem da su uneti podaci tačni i prihvatam raspored smena organizatora. *</span>
            </label>
            {touched.consent && errors.consent && <span className="field-error">{errors.consent}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={!isValid} style={{ width: '100%' }}>
            Pošalji prijavu za smenu
          </button>
        </form>
      </div>
    </div>
  );
}
