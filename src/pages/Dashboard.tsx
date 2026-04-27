import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { motion } from 'motion/react';
import { 
  Plus, 
  Images, 
  AlertCircle, 
  CheckCircle, 
  Shield, 
  Users,
  Globe,
  Gavel,
  ExternalLink,
  ShieldAlert,
  Fingerprint
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, truncateHash, cn } from '../lib/utils';

export default function Dashboard() {
  const [recentAssets, setRecentAssets] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalAssets: 0,
    alerts: 0,
    disputes: 0
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!auth.currentUser) return;
      
      const q = query(
        collection(db, 'assets'),
        where('currentOwnerId', '==', auth.currentUser.uid),
        orderBy('timestamp', 'desc'),
        limit(5)
      );

      const qAll = query(
        collection(db, 'assets'),
        where('currentOwnerId', '==', auth.currentUser.uid)
      );

      const [recentSnap, allSnap] = await Promise.all([
        getDocs(q),
        getDocs(qAll)
      ]);

      const assets = recentSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecentAssets(assets);
      setStats({
        totalAssets: allSnap.size,
        alerts: allSnap.size > 0 ? 1 : 0, // Mock 1 alert if you have assets
        disputes: Math.min(allSnap.size, 1)
      });
    };

    fetchDashboardData();
  }, []);

  const handleExportDNA = () => {
    const exportData = {
      user: {
        id: auth.currentUser?.uid,
        name: auth.currentUser?.displayName,
        node: 'KOLKATA_717'
      },
      stats,
      registry: recentAssets.map(a => ({
        id: a.id,
        hash: a.sha256,
        description: a.description,
        timestamp: a.timestamp
      })),
      exportedAt: new Date().toISOString(),
      protocol: "ChainProof_v4.2"
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Digital_DNA_0x${auth.currentUser?.uid.slice(0, 8).toUpperCase()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-brand animate-pulse-glow"></div>
             <span className="text-[10px] font-display font-bold text-brand uppercase tracking-[0.4em]">Node_Status: ACTIVE</span>
          </div>
          <h1 className="text-4xl heading-italic text-white uppercase tracking-tighter">Command_Center</h1>
          <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">{auth.currentUser?.displayName} // REGISTRY_IDENT_0x{auth.currentUser?.uid.slice(0, 6).toUpperCase()}</p>
        </div>
        <div className="flex gap-4">
          <Link to={`/u/${auth.currentUser?.uid}`} className="btn-secondary flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Public_Portfolio
          </Link>
          <Link to="/register" className="btn-primary">
            Register_Fragment +
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Media_Vault', value: stats.totalAssets, icon: Images, color: 'text-white' },
          { label: 'Blockchain_Anchors', value: stats.totalAssets, icon: Users, color: 'text-brand' },
          { label: 'Misuse_Detections', value: stats.alerts, icon: AlertCircle, color: 'text-red-500' },
          { label: 'Verified_Blocks', value: stats.totalAssets, icon: CheckCircle, color: 'text-green-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="cyber-card p-6 flex items-start justify-between group"
          >
            <div className="space-y-4">
              <p className="text-[10px] uppercase font-mono font-bold tracking-[0.3em] text-zinc-500 group-hover:text-brand transition-colors">{stat.label}</p>
              <p className={cn("text-4xl font-display font-medium italic tracking-tighter", stat.color)}>{stat.value}</p>
            </div>
            <div className="w-10 h-10 bg-white/[0.03] border border-white/5 rounded-sm flex items-center justify-center">
              <stat.icon className={cn("w-5 h-5", stat.color)} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
        {/* Recent Assets */}
        <div className="xl:col-span-8 space-y-8">
          <div className="flex items-center justify-between border-b border-white/5 pb-6">
            <div className="space-y-1">
              <h2 className="text-sm font-display font-bold uppercase tracking-[0.3em] text-white">Origin_Registry_Log</h2>
              <p className="text-[9px] text-zinc-600 font-mono tracking-widest uppercase">Immutable cryptographic thread of owned media</p>
            </div>
            <Link to="/assets" className="text-brand text-[9px] font-bold uppercase tracking-[0.2em] px-4 py-2 bg-brand/5 border border-brand/20 hover:bg-brand hover:text-black transition-all duration-300">
              Access_Archives_Full
            </Link>
          </div>
          
          <div className="space-y-4">
            {recentAssets.length > 0 ? (
              recentAssets.map((asset, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={asset.id} 
                  className="cyber-card p-4 flex items-center justify-between group"
                >
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-zinc-900 border border-white/5 overflow-hidden rounded-sm relative">
                      {asset.thumbnail ? (
                        <img src={asset.thumbnail} alt="" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-all duration-700 grayscale group-hover:grayscale-0 scale-110 group-hover:scale-100" />
                      ) : (
                        <Shield className="w-6 h-6 text-zinc-800" />
                      )}
                    </div>
                    <div className="space-y-2">
                       <p className="text-base font-display font-bold text-white uppercase tracking-tighter group-hover:text-brand transition-colors italic">{asset.description || 'GENERIC_RECORD'}</p>
                       <div className="flex items-center gap-3">
                          <p className="text-[10px] text-zinc-600 font-mono tracking-tight font-bold">FRAG_ID: <span className="text-zinc-400">{truncateHash(asset.sha256, 12)}</span></p>
                          <div className="h-3 w-px bg-white/10 hidden sm:block"></div>
                          <span className="hidden sm:inline-block text-[9px] text-zinc-500 uppercase font-bold tracking-widest leading-none">Prot: SHA-256</span>
                       </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-10">
                    <div className="text-right hidden sm:block space-y-1">
                      <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-[0.2em] leading-none">{formatDate(asset.timestamp)}</p>
                       <div className="flex items-center justify-end gap-2 text-[8px] text-brand font-bold uppercase tracking-[0.3em]">
                        <div className="w-1 h-1 rounded-full bg-brand animate-pulse-glow"></div>
                        Protocol_Secure
                      </div>
                    </div>
                    <Link to={`/asset/${asset.id}`} className="w-10 h-10 flex items-center justify-center border border-white/5 rounded-sm bg-white/[0.02] text-zinc-500 hover:text-black hover:bg-brand hover:border-brand transition-all duration-300">
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="cyber-card py-24 text-center flex flex-col items-center justify-center space-y-6 opacity-60 bg-white/[0.01]">
                <Images className="w-12 h-12 text-zinc-800" />
                <div className="space-y-2">
                  <p className="text-sm font-display font-bold text-zinc-400 uppercase tracking-[0.4em] italic">Registry_Branch_Empty</p>
                  <p className="text-[10px] text-zinc-700 uppercase font-mono tracking-widest">No cryptographic fragments detected in this node cluster.</p>
                </div>
                <Link to="/register" className="btn-secondary">INITIALIZE_FIRST_REGISTRATION</Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Alert Panel */}
        <div className="xl:col-span-4 space-y-8">
          <div className="flex items-center gap-3 px-2">
             <div className="h-px flex-1 bg-white/5"></div>
             <h2 className="text-[10px] font-bold uppercase tracking-[0.5em] text-zinc-500 italic">Intercept_Feed</h2>
             <div className="h-px flex-1 bg-white/5"></div>
          </div>
          
          <div className="space-y-6">
            <div className="cyber-card border-red-500/20 bg-red-500/[0.02] p-8 space-y-6 relative group overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 blur-[50px] rounded-full pointer-events-none"></div>
              
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-red-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 animate-pulse" />
                  Visual_Collision
                </span>
                <span className="text-[8px] text-zinc-600 font-mono font-bold">NODE_ALERT // 0.4m</span>
              </div>
              
              <div className="space-y-3">
                <p className="text-xl font-display font-bold text-white uppercase tracking-tighter italic group-hover:text-red-500 transition-colors">Fragment_Reuse_Tracked</p>
                <p className="text-[11px] text-zinc-500 leading-relaxed uppercase tracking-widest font-medium">Neural scan detected 91.4% semantic overlap with <span className="text-zinc-300">"Asset_B09X"</span> on external verified domain.</p>
              </div>

              <Link to="/surveillance" className="btn-primary w-full bg-red-600 hover:bg-red-500 shadow-[0_4px_20px_rgba(220,38,38,0.2)]">
                Deploy_Countermeasures
              </Link>
            </div>

            <div className="cyber-card p-10 space-y-8 text-center group">
              <div className="w-32 h-32 bg-white/[0.02] mx-auto flex items-center justify-center rounded-sm border border-white/5 group-hover:border-brand/30 transition-all duration-500 group-hover:scale-105">
                 <Fingerprint className="w-12 h-12 text-zinc-700 group-hover:text-brand transition-all duration-500 group-hover:animate-pulse-glow" />
              </div>
              <div className="space-y-3">
                <p className="text-[11px] font-bold text-white uppercase tracking-[0.3em] italic">Digital_Protocol_Cert</p>
                <p className="text-[9px] text-zinc-600 uppercase font-mono tracking-widest font-bold">DNA Manifest Secure // ChainProof_v4.2</p>
              </div>
              <button 
                onClick={handleExportDNA}
                className="btn-secondary w-full border-brand/20 hover:border-brand/50 hover:bg-brand/5 text-brand"
              >
                Download_Locked_Metadata
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
