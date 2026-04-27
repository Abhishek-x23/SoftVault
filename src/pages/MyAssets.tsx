import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { motion } from 'motion/react';
import { Search, Filter, ShieldCheck, ExternalLink, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, truncateHash } from '../lib/utils';

export default function MyAssets() {
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchAssets = async () => {
      if (!auth.currentUser) return;
      try {
        // Query for current ownership
        const q = query(
          collection(db, 'assets'),
          where('currentOwnerId', '==', auth.currentUser.uid),
          orderBy('timestamp', 'desc')
        );
        const snapshot = await getDocs(q);
        let ownedAssets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Fallback for legacy assets where currentOwnerId wasn't set (if any)
        if (ownedAssets.length === 0) {
           const legacyQ = query(
             collection(db, 'assets'),
             where('creatorId', '==', auth.currentUser.uid),
             orderBy('timestamp', 'desc')
           );
           const legacySnap = await getDocs(legacyQ);
           ownedAssets = legacySnap.docs
             .map(doc => ({ id: doc.id, ...doc.data() }))
             .filter((a: any) => !a.currentOwnerId || a.currentOwnerId === auth.currentUser?.uid);
        }

        setAssets(ownedAssets);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAssets();
  }, []);

  const filteredAssets = assets.filter(a => 
    a.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.sha256.includes(searchTerm)
  );

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-white/5">
        <div className="space-y-4">
          <h1 className="text-5xl heading-italic text-white uppercase italic tracking-tighter">Media_Archives</h1>
          <p className="text-gray-500 text-[10px] uppercase tracking-[0.4em] font-bold font-mono">Secured_Vault // Authorization_Lvl_4 // Total_Records: {assets.length}</p>
        </div>
        
        <div className="flex gap-4">
          <div className="relative group">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 transition-colors group-focus-within:text-brand" />
            <input 
              type="text" 
              placeholder="SEARCH_BY_HASH_OR_DESC..." 
              className="input-field pl-12 pr-6 py-3 w-80"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="cyber-card h-[400px] animate-pulse-glow border-none bg-white/[0.02]" />
          ))}
        </div>
      ) : filteredAssets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {filteredAssets.map((asset, i) => (
            <motion.div
              key={asset.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.5 }}
              className="cyber-card group"
            >
              <div className="aspect-video relative overflow-hidden bg-black">
                {asset.thumbnail ? (
                  <img 
                    src={asset.thumbnail} 
                    className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-all duration-1000 desaturate group-hover:desaturate-0 scale-110 group-hover:scale-100" 
                    alt={asset.description}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Shield className="w-16 h-16 text-white/5" />
                  </div>
                )}
                <div className="absolute top-4 left-4 flex gap-2">
                   <div className="px-3 py-1 bg-brand text-black text-[8px] font-bold uppercase tracking-widest rounded-sm shadow-[2px_2px_0px_rgba(0,0,0,0.5)]">
                     SECURED_FRAGMENT
                   </div>
                   {asset.status === 'verified' && (
                     <div className="px-3 py-1 bg-green-500/10 border border-green-500/30 text-green-500 text-[8px] font-bold uppercase tracking-widest rounded-sm backdrop-blur-md">
                       V_CHAIN_SYNC
                     </div>
                   )}
                </div>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <h3 className="font-display font-bold text-white uppercase text-lg tracking-tighter truncate group-hover:text-brand transition-colors italic">{asset.description || 'GENERIC_RECORD'}</h3>
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-brand animate-pulse"></div>
                     <p className="text-[10px] text-gray-600 font-mono tracking-tighter uppercase font-bold">Root_Hash: {truncateHash(asset.sha256, 20)}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                  <div className="space-y-1">
                    <p className="text-[7px] text-gray-700 uppercase font-bold tracking-[0.2em] font-mono">Timestamp_Locked</p>
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{formatDate(asset.timestamp)}</span>
                  </div>
                  <Link 
                    to={`/asset/${asset.id}`}
                    className="w-10 h-10 flex items-center justify-center border border-white/5 rounded-sm bg-white/[0.02] hover:bg-brand hover:text-black hover:border-brand transition-all duration-300 transform group-hover:translate-x-1"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="cyber-card py-48 text-center flex flex-col items-center gap-8 bg-white/[0.01]">
           <div className="w-20 h-20 bg-white/[0.02] rounded-full flex items-center justify-center text-gray-800 border border-white/5 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
             <Shield className="w-10 h-10" />
           </div>
           <div className="space-y-3">
             <h3 className="text-lg font-display font-bold uppercase tracking-[0.4em] text-gray-500 italic">Vault_Empty_Sequence</h3>
             <p className="text-[10px] text-gray-700 max-w-sm mx-auto uppercase tracking-[0.2em] leading-relaxed font-bold font-mono">No cryptographic entities detected in this sector // Please initiate media ingestion sequence.</p>
           </div>
           <Link to="/register" className="btn-primary px-10">Start_Ingestion</Link>
        </div>
      )}
    </div>
  );
}
