import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Chat from './presentation/pages/chat';
import AdminLayout from './presentation/pages/admin';
import AdminDashboard from './presentation/pages/admin/AdminDashboard';
import UserManagement from './presentation/pages/admin/UserManagement';

import UploadDocumentPage from './presentation/pages/admin/UploadDocumentPage';
import SyncWebsitePage from './presentation/pages/admin/SyncWebsitePage';
import LandingPage from './presentation/pages/LandingPage';
import Layout from './presentation/components/ui/Layout';
import NotFound from './presentation/pages/NotFound';
import Unauthorized from './presentation/pages/Unauthorized';
import { Loader2 } from 'lucide-react';

function ProtectedRoute({ children, requireAdmin = false }: { children: React.ReactNode, requireAdmin?: boolean }) {
  const { profile, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && profile.role !== 'admin') {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}

function App() {
  const { profile, isLoading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash || isLoading) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-[9999] transition-opacity duration-500">
        <div className="bg-blue-50 p-6 rounded-3xl mb-6 animate-pulse shadow-sm border border-blue-100">
          <img src="/favicon.svg" alt="Elvi Logo" className="w-24 h-24" />
        </div>
        <h1 className="text-blue-700 text-4xl font-extrabold tracking-widest">ELVI</h1>
        <p className="text-slate-500 mt-3 text-sm font-medium tracking-wide">Asisten Virtual Cerdas</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
        <Routes>
          <Route path="/login" element={profile ? <Navigate to="/" replace /> : <LandingPage />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Chat />} />
          </Route>
          
          <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminLayout /></ProtectedRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />

            <Route path="upload" element={<UploadDocumentPage />} />
            <Route path="sync" element={<SyncWebsitePage />} />
          </Route>
          
          {/* Catch all route for 404 Not Found */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
