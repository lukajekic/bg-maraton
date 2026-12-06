import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Pocetna from './pages/Pocetna';
import MojaUlica from './pages/MojaUlica';
import Navijaj from './pages/Navijaj';
import Volonteri from './pages/Volonteri';
import MojePrijave from './pages/MojePrijave';
import Prijava from './pages/Prijava';
import Admin from './pages/Admin';
import { INITIAL_CLOSURES, INITIAL_CHEER_POINTS, INITIAL_SHIFTS } from './data/mockData';

export default function App() {
  const [role, setRole] = useState('user');
  const currentUserId = 2;

  const [closures, setClosures] = useState(INITIAL_CLOSURES);
  const [cheerPoints, setCheerPoints] = useState(INITIAL_CHEER_POINTS);
  const [shifts, setShifts] = useState(INITIAL_SHIFTS);
  const [applications, setApplications] = useState([
    {
      id: 101,
      fullName: 'Aleksandra Petrović',
      email: 'aleksandra@poredtrase.rs',
      phone: '0641234567',
      shiftId: '1',
      tshirtSize: 'S',
      experience: 'do_1_god',
      motivation: 'Želim da pomognem na okrepnoj stanici u Beogradu na vodi i podržim trkače.',
      status: 'approved'
    }
  ]);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const handleAddPoint = (newPt) => {
    setCheerPoints((prev) => [
      { ...newPt, id: Date.now(), user_id: currentUserId, author: 'Aleksandra', rsvpCount: 1, userRsvped: true },
      ...prev
    ]);
  };

  const handleToggleRsvp = (id) => {
    setCheerPoints((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, userRsvped: !p.userRsvped, rsvpCount: p.userRsvped ? p.rsvpCount - 1 : p.rsvpCount + 1 }
          : p
      )
    );
  };

  const handleDeletePoint = (id) => {
    setCheerPoints((prev) => prev.filter((p) => p.id !== id));
    showToast('Navijačka tačka je uklonjena.');
  };

  const handleSubmitApplication = (form) => {
    setApplications((prev) => [{ ...form, id: Date.now(), status: 'pending' }, ...prev]);
    setShifts((prev) =>
      prev.map((s) => (String(s.id) === String(form.shiftId) ? { ...s, filled: s.filled + 1 } : s))
    );
  };

  const handleCancelApplication = (appId) => {
    const target = applications.find((a) => a.id === appId);
    setApplications((prev) => prev.filter((a) => a.id !== appId));
    if (target) {
      setShifts((prev) =>
        prev.map((s) => (String(s.id) === String(target.shiftId) ? { ...s, filled: Math.max(0, s.filled - 1) } : s))
      );
    }
    showToast('Prijava je otkazana.');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar role={role} setRole={setRole} myAppsCount={applications.length} />

      {toast && (
        <div
          className="mono"
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            right: '1.25rem',
            background: '#141413',
            color: '#FFFFFF',
            padding: '0.75rem 1rem',
            border: '1.5px solid #FFFFFF',
            zIndex: 2000,
            fontSize: '0.82rem'
          }}
        >
          {toast}
        </div>
      )}

      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Pocetna closures={closures} cheerPoints={cheerPoints} shifts={shifts} />} />
          <Route path="/ulica" element={<MojaUlica closures={closures} />} />
          <Route
            path="/navijaj"
            element={
              <Navijaj
                cheerPoints={cheerPoints}
                onAddPoint={handleAddPoint}
                onToggleRsvp={handleToggleRsvp}
                onDeletePoint={handleDeletePoint}
                role={role}
                currentUserId={currentUserId}
                showToast={showToast}
              />
            }
          />
          <Route
            path="/volonteri"
            element={<Volonteri shifts={shifts} onSubmitApplication={handleSubmitApplication} role={role} showToast={showToast} />}
          />
          <Route
            path="/moje-prijave"
            element={
              role === 'guest' ? (
                <Navigate to="/prijava" replace />
              ) : (
                <MojePrijave applications={applications} shifts={shifts} onCancelApplication={handleCancelApplication} />
              )
            }
          />
          <Route path="/prijava" element={<Prijava setRole={setRole} showToast={showToast} />} />
          <Route
            path="/admin"
            element={
              role !== 'admin' ? (
                <Navigate to="/" replace />
              ) : (
                <Admin
                  closures={closures}
                  onAddClosure={(c) => setClosures((prev) => [{ ...c, id: Date.now() }, ...prev])}
                  onDeleteClosure={(id) => setClosures((prev) => prev.filter((c) => c.id !== id))}
                  shifts={shifts}
                  onAddShift={(s) => setShifts((prev) => [{ ...s, id: Date.now() }, ...prev])}
                  applications={applications}
                  onUpdateApplicationStatus={(id, status) =>
                    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
                  }
                  showToast={showToast}
                />
              )
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
