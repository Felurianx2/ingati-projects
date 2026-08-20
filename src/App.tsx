import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './lib/useAuth';
import { Login } from './pages/Login';
import { EngineerDashboard } from './pages/EngineerDashboard';
import { DibujanteDashboard } from './pages/DibujanteDashboard';
import { ProjectRoute } from './pages/ProjectRoute';

export default function App() {
  const { session, profile, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-muted)' }}>
        Carregando…
      </div>
    );
  }

  if (!session || !profile) {
    return <Login />;
  }

  const Dashboard = profile.role === 'engineer' ? EngineerDashboard : DibujanteDashboard;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard profile={profile} />} />
        <Route path="/project/:projectId" element={<ProjectRoute profile={profile} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
