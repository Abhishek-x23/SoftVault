import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useState, useEffect } from 'react';
import { auth } from './lib/firebase';

// Pages
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import RegisterMedia from './pages/RegisterMedia';
import VerificationPortal from './pages/VerificationPortal';
import AssetDetails from './pages/AssetDetails';
import MyAssets from './pages/MyAssets';
import PublicProfile from './pages/PublicProfile';
import Surveillance from './pages/Surveillance';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <Navbar user={user} />
        <div className="flex">
          {user && <Sidebar />}
          <main className={`flex-1 ${user ? 'p-4 md:p-8 md:ml-64 w-full' : ''}`}>
            <div className={user ? 'max-w-7xl mx-auto' : ''}>
              <Routes>
                <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
                <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/" />} />
                <Route path="/register" element={user ? <RegisterMedia /> : <Navigate to="/" />} />
                <Route path="/assets" element={user ? <MyAssets /> : <Navigate to="/" />} />
                <Route path="/verify" element={<VerificationPortal />} />
                <Route path="/asset/:id" element={<AssetDetails />} />
                <Route path="/u/:userId" element={<PublicProfile />} />
                <Route path="/surveillance" element={user ? <Surveillance /> : <Navigate to="/" />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
