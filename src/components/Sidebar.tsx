import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Images, 
  ShieldCheck, 
  Activity, 
  Settings,
  HelpCircle,
  ShieldAlert
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function Sidebar() {
  const location = useLocation();

  const links = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Register Media', icon: PlusCircle, path: '/register' },
    { name: 'My Vault', icon: Images, path: '/assets' },
    { name: 'Surveillance', icon: ShieldAlert, path: '/surveillance' },
  ];

  const secondaryLinks = [
    { name: 'Verification Portal', icon: ShieldCheck, path: '/verify' },
  ];

  return (
    <aside className="hidden md:flex w-64 h-[calc(100vh-80px)] border-r border-white/10 sticky top-20 flex-col p-6 bg-[#080808]">
      <div className="mb-8">
        <h3 className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold mb-4">Network Status</h3>
        <div className="space-y-4">
          <div className="p-4 bg-white/[0.02] border border-white/5 rounded-sm">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></div>
              <p className="text-[10px] uppercase text-gray-400 font-bold">Polygon Node</p>
            </div>
            <p className="text-xs font-mono text-gray-600">0x7f3a...b2e</p>
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <p className="px-4 py-2 text-[10px] uppercase font-bold text-gray-600 tracking-[0.2em]">Navigation</p>
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-sm transition-all text-xs font-bold uppercase tracking-widest",
              location.pathname === link.path 
                ? "bg-white/5 text-brand border-l-2 border-brand" 
                : "text-gray-500 hover:text-white hover:bg-white/[0.02]"
            )}
          >
            <link.icon className="w-4 h-4" />
            <span>{link.name}</span>
          </Link>
        ))}
        
        <p className="px-4 py-2 mt-4 text-[10px] uppercase font-bold text-gray-600 tracking-[0.2em]">Utilities</p>
        {secondaryLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-sm transition-all text-xs font-bold uppercase tracking-widest",
              location.pathname === link.path 
                ? "bg-white/5 text-brand border-l-2 border-brand" 
                : "text-gray-500 hover:text-white hover:bg-white/[0.02]"
            )}
          >
            <link.icon className="w-4 h-4" />
            <span>{link.name}</span>
          </Link>
        ))}
      </div>

      <div className="mt-auto pt-6 border-t border-white/5">
        <div className="bg-black border border-white/10 p-4 rounded-sm">
           <p className="text-[10px] font-bold text-gray-600 uppercase mb-2">Protocol_Uptime</p>
           <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
             <div className="h-full bg-green-500 w-[99.9%]" />
           </div>
           <p className="text-[10px] text-gray-700 mt-2 font-mono">99.98% SECURE</p>
        </div>
      </div>
    </aside>
  );
}
