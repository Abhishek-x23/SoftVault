import { User } from 'firebase/auth';
import { Shield, LogIn, LogOut, Menu, X } from 'lucide-react';
import { signInWithPopup, signOut, googleProvider, auth } from '../lib/firebase';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';

export default function Navbar({ user }: { user: User | null }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/dashboard');
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Register', path: '/register' },
    { name: 'Archives', path: '/assets' },
    { name: 'Surveillance', path: '/surveillance' },
    { name: 'Verify Portal', path: '/verify' },
  ];

  return (
    <>
      <nav className="h-20 md:h-24 border-b border-white/5 px-6 md:px-10 flex items-center justify-between sticky top-0 z-50 bg-[#050505]/90 backdrop-blur-xl">
        <Link to="/" className="flex items-center gap-3 md:gap-4 group">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-brand rounded-sm flex items-center justify-center font-bold text-black text-xl shadow-[4px_4px_0px_rgba(249,115,22,0.3)] group-hover:bg-[#fb923c] group-hover:scale-105 transition-all duration-300">
            <Shield className="w-6 h-6 md:w-7 md:h-7" />
          </div>
          <div>
            <span className="text-xl md:text-2xl font-display font-bold text-white tracking-tighter uppercase italic group-hover:text-brand transition-colors">
              SoftVault
            </span>
            <p className="text-[7px] md:text-[8px] text-gray-700 font-mono font-bold tracking-[0.4em] uppercase leading-none mt-1 md:mt-1.5 transition-colors group-hover:text-gray-500">Node_ID // KOLKATA_717</p>
          </div>
        </Link>

        <div className="flex items-center gap-4 md:gap-10">
          <nav className="hidden lg:flex gap-12 text-[10px] font-display font-bold uppercase tracking-[0.3em]">
            {navLinks.filter(link => user || link.path === '/verify').map((link) => (
              <Link 
                key={link.path}
                to={link.path} 
                className={cn("transition-all relative group py-2", location.pathname === link.path ? "text-brand" : "text-gray-600 hover:text-white")}
              >
                {link.name}
                <div className={cn("absolute bottom-0 left-0 h-px bg-brand transition-all duration-500", location.pathname === link.path ? "w-full" : "w-0 group-hover:w-full")} />
              </Link>
            ))}
          </nav>
          
          <button 
            className="lg:hidden p-2 text-gray-400 hover:text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <div className="hidden md:flex items-center gap-6 pl-10 border-l border-white/5 font-mono">
            {user ? (
              <>
                <div className="text-right hidden xl:block">
                  <p className="text-[10px] font-bold text-white uppercase tracking-tight">{user.displayName}</p>
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                     <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></div>
                     <p className="text-[7px] text-gray-700 uppercase font-bold tracking-widest leading-none">AUTH_SECURE</p>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-3 md:p-4 bg-white/[0.03] border border-white/5 rounded-sm hover:bg-red-500 hover:text-black hover:border-red-500 transition-all shadow-[4px_4px_0px_rgba(0,0,0,0.5)] group"
                >
                  <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                </button>
              </>
            ) : (
              <button 
                onClick={handleLogin}
                className="btn-primary"
              >
                Init Protocol
                <LogIn className="w-4 h-4 ml-2" />
              </button>
            )}
          </div>
        </div>
        
        {user && <div className="scanline-overlay"></div>}
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-[60] bg-[#050505] lg:hidden flex flex-col p-8 pt-32 space-y-8">
            <button 
              className="absolute top-8 right-8 p-2 text-gray-400 hover:text-white"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X className="w-8 h-8" />
            </button>
            
            <div className="space-y-4">
              <p className="text-[10px] uppercase font-bold text-gray-700 tracking-[0.4em] italic mb-6">Mobile_Access_Interface</p>
              {navLinks.filter(link => user || link.path === '/verify').map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "block text-3xl font-display font-bold uppercase italic tracking-tighter",
                    location.pathname === link.path ? "text-brand" : "text-white"
                  )}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="mt-auto pt-8 border-t border-white/10 space-y-6">
              {user ? (
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-white text-sm font-bold uppercase tracking-tight">{user.displayName}</p>
                    <p className="text-xs text-gray-600 font-mono">0x{user.uid.slice(0, 10).toUpperCase()}</p>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-red-500 font-bold uppercase text-[10px] tracking-widest"
                  >
                    Disconnect
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={handleLogin}
                  className="btn-primary w-full py-5"
                >
                  Connect Protocol
                  <LogIn className="w-5 h-5 ml-3" />
                </button>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
