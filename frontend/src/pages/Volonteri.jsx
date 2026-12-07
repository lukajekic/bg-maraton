import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { validateVolunteerForm } from '../utils/validation';

export default function Volonteri({ shifts, races, user, onSubmitApplication }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    shiftId: searchParams.get('shift') || String(shifts.find((shift) => shift.availablePlaces > 0)?.id || ''),
    tshirtSize: 'M',
    experience: 'nema',
    motivation: '',
    consent: false
  });
  const [touched, setTouched] = useState({});
  const [submissionError, setSubmissionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const errors = validateVolunteerForm(form, shifts);
  const isValid = Object.keys(errors).length === 0;

  React.useEffect(() => {
    if (user) setForm((current) => ({ ...current, fullName: user.name, email: user.email }));
  }, [user]);
  React.useEffect(() => {
    const shiftId = searchParams.get('shift');
    if (shiftId) setForm((current) => ({ ...current, shiftId }));
  }, [searchParams]);

  const handleBlur = (field) => setTouched((prev) => ({ ...prev, [field]: true }));

  const handleSubmit = async (e) => {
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

    setSubmissionError('');
    setSubmitting(true);
    try {
      await onSubmitApplication(form);
      navigate('/moje-prijave');
    } catch (error) {
      setSubmissionError(error.message || 'Prijava nije poslata. Pokušajte ponovo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <span className="badge badge-green">VOLONTERSKI CENTAR</span>
      <h1 style={{ fontSize: '1.9rem', margin: '0.4rem 0 1.25rem' }}>Slobodne smene i prijava volontera</h1>
      {!user && <div className="card" role="status" style={{ marginBottom: '1rem' }}>
        Za prijavu na smenu potreban je nalog. <Link to="/prijava">Prijavite se</Link> ili <Link to="/registracija">registrujte</Link> nalog.
      </div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {shifts.length === 0 && <div className="card">Trenutno nema objavljenih smena.</div>}
          {shifts.map((s) => {
            const race = races.find((r) => String(r.id) === String(s.raceId));
            const free = Number(s.availablePlaces || 0);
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
                  {s.location} // {String(s.startsAt).replace('T', ' ').slice(0, 16)} – {String(s.endsAt).replace('T', ' ').slice(0, 16)}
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
          {submissionError && <p className="field-error" role="alert">{submissionError}</p>}

          <div className="field">
            <label htmlFor="v-name">Ime i prezime *</label>
            <input
              id="v-name"
              type="text"
              placeholder="Npr. Aleksandra Petrović"
              value={form.fullName}
              readOnly={Boolean(user)}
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
                readOnly={Boolean(user)}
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
                {shifts.filter((s) => s.availablePlaces > 0 || String(s.id) === String(form.shiftId)).map((s) => (
                  <option key={s.id} value={String(s.id)} disabled={s.availablePlaces === 0}>
                    {s.title} ({s.availablePlaces} slobodno)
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

          <button type="submit" className="btn btn-primary" disabled={!user || !isValid || submitting} style={{ width: '100%' }}>
            {submitting ? 'Slanje...' : 'Pošalji prijavu za smenu'}
          </button>
        </form>
      </div>
    </div>
  );
}
