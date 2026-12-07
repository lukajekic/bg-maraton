import React, { useCallback, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Pocetna from './pages/Pocetna';
import MojaUlica from './pages/MojaUlica';
import Navijaj from './pages/Navijaj';
import Volonteri from './pages/Volonteri';
import MojePrijave from './pages/MojePrijave';
import Prijava from './pages/Prijava';
import Admin from './pages/Admin';
import { AuthProvider, useAuth } from './context/AuthContext';
import { apiRequest } from './utils/api';

function ProtectedRoute({ allowed, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="container" role="status">Učitavanje naloga...</p>;
  if (!user) return <Navigate to="/prijava" replace />;
  if (allowed === 'admin' && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

function VolunteerApplicationRoute() {
  const { shiftId } = useParams();
  if (!shiftId) return <Navigate to="/volonteri" replace />;
  return <Navigate to={`/volonteri?shift=${encodeURIComponent(shiftId)}`} replace />;
}

function AppContent() {
  const { user, loading: authLoading, authError, logout } = useAuth();
  const [closures, setClosures] = useState([]);
  const [cheerPoints, setCheerPoints] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [races, setRaces] = useState([]);
  const [applications, setApplications] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3200);
  }, []);

  const loadData = useCallback(async () => {
    setDataLoading(true);
    setDataError('');
    try {
      const [nextClosures, nextPoints, nextShifts, nextRaces] = await Promise.all([
        apiRequest('/closures'),
        apiRequest('/cheer-points'),
        apiRequest('/shifts'),
        apiRequest('/races')
      ]);
      setClosures(nextClosures);
      setCheerPoints(nextPoints);
      setShifts(nextShifts);
      setRaces(nextRaces);
      if (user) {
        const path = user.role === 'admin' ? '/admin/applications' : '/applications/mine';
        setApplications(await apiRequest(path));
      } else {
        setApplications([]);
      }
    } catch (error) {
      setDataError(error.message || 'Podaci nisu učitani. Pokušajte ponovo.');
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) loadData();
  }, [authLoading, loadData]);

  const mutation = useCallback(async (path, method, body) => {
    const result = await apiRequest(path, { method, body });
    await loadData();
    return result;
  }, [loadData]);

  const handlePointSave = (point) => mutation(point.id ? `/cheer-points/${point.id}` : '/cheer-points', point.id ? 'PUT' : 'POST', point);
  const handlePointDelete = (id) => mutation(`/cheer-points/${id}`, 'DELETE');
  const handleToggleRsvp = (point) => mutation(
    `/cheer-points/${point.id}/rsvp`,
    point.userRsvped ? 'DELETE' : 'POST'
  );
  const handleSubmitApplication = async (form) => {
    const application = await mutation('/applications', 'POST', {
      shiftId: form.shiftId,
      phone: form.phone,
      tshirtSize: form.tshirtSize,
      experience: form.experience,
      motivation: form.motivation,
      consent: form.consent
    });
    showToast('Prijava za volontiranje je uspešno evidentirana.');
    return application;
  };
  const handleCancelApplication = (id) => mutation(`/applications/${id}`, 'DELETE');
  const handleUpdateApplication = (id, values) => mutation(`/applications/${id}`, 'PUT', values);
  const handleUpdateApplicationStatus = (id, status) => mutation(`/admin/applications/${id}`, 'PATCH', { status });
  const handleClosureSave = (closure) => mutation(closure.id ? `/closures/${closure.id}` : '/closures', closure.id ? 'PUT' : 'POST', closure);
  const handleClosureDelete = (id) => mutation(`/closures/${id}`, 'DELETE');
  const handleShiftSave = (shift) => mutation(shift.id ? `/shifts/${shift.id}` : '/shifts', shift.id ? 'PUT' : 'POST', shift);
  const handleShiftDelete = (id) => mutation(`/shifts/${id}`, 'DELETE');

  const withToast = (action, successMessage) => async (...args) => {
    try {
      const result = await action(...args);
      if (successMessage) showToast(successMessage);
      return result;
    } catch (error) {
      showToast(error.message || 'Došlo je do greške. Pokušajte ponovo.');
      throw error;
    }
  };

  if (authLoading) return <main className="container" style={{ padding: '2rem 1.25rem' }} role="status">Učitavanje naloga...</main>;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar user={user} myAppsCount={applications.length} onLogout={logout} />
      {toast && <div className="mono" role="status" style={{ position: 'fixed', bottom: '1.25rem', right: '1.25rem', background: '#141413', color: '#FFFFFF', padding: '0.75rem 1rem', border: '1.5px solid #FFFFFF', zIndex: 2000, fontSize: '0.82rem' }}>{toast}</div>}
      {authError && <div className="container" role="alert" style={{ paddingTop: '1rem' }}><div className="card field-error">{authError}</div></div>}
      {dataError && <div className="container" role="alert" style={{ paddingTop: '1rem' }}>
        <div className="card"><p className="field-error">{dataError}</p><button className="btn" type="button" onClick={loadData}>Pokušaj ponovo</button></div>
      </div>}
      {dataLoading && <p className="container" style={{ paddingTop: '1rem' }} role="status">Učitavanje podataka...</p>}
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Pocetna closures={closures} cheerPoints={cheerPoints} shifts={shifts} />} />
          <Route path="/ulica" element={<MojaUlica closures={closures} races={races} />} />
          <Route path="/navijaj" element={<Navijaj
            cheerPoints={cheerPoints}
            races={races}
            user={user}
            onSavePoint={withToast(handlePointSave, 'Navijačka tačka je sačuvana.')}
            onToggleRsvp={withToast(handleToggleRsvp, 'Status dolaska je ažuriran.')}
            onDeletePoint={withToast(handlePointDelete, 'Navijačka tačka je uklonjena.')}
            showToast={showToast}
          />} />
          <Route path="/volonteri" element={<Volonteri shifts={shifts} races={races} user={user} onSubmitApplication={withToast(handleSubmitApplication)} />} />
          <Route path="/volonteri/prijava/:shiftId" element={<VolunteerApplicationRoute />} />
          <Route path="/moje-prijave" element={<ProtectedRoute><MojePrijave applications={applications} shifts={shifts} onUpdateApplication={withToast(handleUpdateApplication, 'Prijava je ažurirana.')} onCancelApplication={withToast(handleCancelApplication, 'Prijava je otkazana.')} /></ProtectedRoute>} />
          <Route path="/prijava" element={<Prijava mode="login" showToast={showToast} />} />
          <Route path="/registracija" element={<Prijava mode="register" showToast={showToast} />} />
          <Route path="/admin" element={<ProtectedRoute allowed="admin"><Admin
            closures={closures}
            onSaveClosure={withToast(handleClosureSave, 'Zatvaranje je sačuvano.')}
            onDeleteClosure={withToast(handleClosureDelete, 'Zatvaranje je obrisano.')}
            shifts={shifts}
            races={races}
            onSaveShift={withToast(handleShiftSave, 'Smena je sačuvana.')}
            onDeleteShift={withToast(handleShiftDelete, 'Smena je obrisana.')}
            applications={applications}
            onUpdateApplicationStatus={withToast(handleUpdateApplicationStatus, 'Status prijave je promenjen.')}
          /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return <AuthProvider><AppContent /></AuthProvider>;
}
