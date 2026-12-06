import React from 'react';
import { Link } from 'react-router-dom';

export default function MojePrijave({ applications, shifts, onCancelApplication }) {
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
            const shift = shifts.find((s) => String(s.id) === String(app.shiftId));
            const statusClass =
              app.status === 'approved' ? 'badge-green' : app.status === 'rejected' ? 'badge-red' : 'badge-amber';
            const statusLabel =
              app.status === 'approved' ? 'ODOBRENO' : app.status === 'rejected' ? 'ODBIJENO' : 'NA ČEKANJU';

            return (
              <div key={app.id} className="card-strong">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`badge ${statusClass}`}>{statusLabel}</span>
                  <span className="mono" style={{ fontSize: '0.78rem' }}>Majica: {app.tshirtSize}</span>
                </div>
                <h3 style={{ fontSize: '1.1rem', margin: '0.6rem 0 0.25rem' }}>{shift?.title || 'Smena'}</h3>
                <div className="mono" style={{ fontSize: '0.8rem', color: '#575550', marginBottom: '0.5rem' }}>
                  {shift?.location} // {shift?.starts_at}
                </div>
                <p style={{ fontSize: '0.88rem', marginBottom: '0.85rem' }}>
                  <strong>Volonter:</strong> {app.fullName} ({app.phone})
                </p>
                <button type="button" className="btn btn-danger" onClick={() => onCancelApplication(app.id)}>
                  Otkaži prijavu
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
