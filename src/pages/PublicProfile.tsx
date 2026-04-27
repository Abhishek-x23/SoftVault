import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Shield, ExternalLink, Globe, User, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { truncateHash, formatDate } from '../lib/utils';
import { handleFirestoreError, OperationType } from '../lib/errorHandlers';

export default function PublicProfile() {
  const { userId } = useParams();
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creatorName, setCreatorName] = useState('Authorized Node');

  useEffect(() => {
    const fetchAssets = async () => {
      if (!userId) return;
      try {
        const q = query(
          collection(db, 'assets'),
          where('creatorId', '==', userId),
          orderBy('timestamp', 'desc')
        );
        const snapshot = await getDocs(q);
        const fetchedAssets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
        setAssets(fetchedAssets);
        
        if (fetchedAssets.length > 0) {
          setCreatorName(fetchedAssets[0].creatorName || 'Anonymous Creator');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'assets');
      } finally {
        setLoading(false);
      }
    };

    fetchAssets();
  }, [userId]);

  return (
    <div className="max-w-6xl mx-auto space-y-16 pb-24">
      {/* Profile Header */}
      <div className="cyber-card p-12 flex flex-col md:flex-row items-center gap-12 group">
        <div className="w-40 h-40 bg-brand rounded-sm flex items-center justify-center text-black shadow-[8px_8px_0px_rgba(249,115,22,0.2)] transition-transform duration-500 group-hover:scale-105">
          <User className="w-20 h-20" />
        </div>
        <div className="flex-1 text-center md:text-left space-y-6">
          <div className="space-y-2">
            <h1 className="text-6xl heading-italic text-white uppercase italic tracking-tighter">{creatorName}</h1>
            <p className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.4em] font-mono flex items-center justify-center md:justify-start gap-2">
               <div className="w-2 h-2 rounded-full bg-brand animate-pulse"></div>
               Verified_Origin_Protocol // NODE_ID: {userId?.slice(0, 12).toUpperCase()}
            </p>
          </div>
          <div className="flex flex-wrap justify-center md:justify-start gap-6">
            <div className="px-6 py-3 bg-white/[0.02] border border-white/5 rounded-sm flex items-center gap-3">
              <Award className="w-5 h-5 text-brand" />
              <span className="text-[11px] font-display font-bold text-white uppercase tracking-widest">{assets.length} SECURED_ENTRIES</span>
            </div>
            <div className="px-6 py-3 bg-white/[0.02] border border-white/5 rounded-sm flex items-center gap-3">
              <Shield className="w-5 h-5 text-green-500" />
              <span className="text-[11px] font-display font-bold text-white uppercase tracking-widest">100% AUTHENTICITY_V_CHAIN</span>
            </div>
          </div>
        </div>
      </div>

      {/* Assets Grid */}
      <div className="space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/5 pb-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-display font-bold text-white uppercase tracking-tighter italic flex items-center gap-4">
               <Globe className="w-8 h-8 text-brand" />
               Public_Registry_Archives
            </h2>
            <p className="text-gray-600 text-[10px] uppercase tracking-[0.3em] font-mono">Immutable cryptographic assets belonging to this sector</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="cyber-card h-[350px] animate-pulse-glow" />
            ))}
          </div>
        ) : assets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {assets.map((asset, i) => (
              <motion.div
                key={asset.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="cyber-card group"
              >
                <div className="aspect-square relative overflow-hidden bg-black">
                  <img 
                    src={asset.thumbnail} 
                    className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-all duration-1000 desaturate group-hover:desaturate-0" 
                    alt={asset.description}
                  />
                  <div className="absolute top-4 left-4 px-3 py-1 bg-brand text-black text-[8px] font-bold uppercase tracking-[0.2em] rounded-sm shadow-[2px_2px_0px_rgba(0,0,0,0.5)]">
                    BLOCK_#{asset.id.slice(0, 8).toUpperCase()}
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <h3 className="font-display font-bold text-white uppercase text-sm tracking-tighter truncate group-hover:text-brand transition-colors italic">{asset.description || 'GENERIC_RECORD'}</h3>
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="space-y-1">
                       <p className="text-[7px] text-gray-700 uppercase font-mono font-bold">Anchored_Date</p>
                       <span className="text-[10px] text-gray-500 font-bold uppercase">{formatDate(asset.timestamp)}</span>
                    </div>
                    <Link 
                      to={`/asset/${asset.id}`}
                      className="w-8 h-8 flex items-center justify-center border border-white/5 rounded-sm bg-white/[0.02] hover:bg-brand hover:text-black transition-all"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="cyber-card py-32 text-center flex flex-col items-center gap-8 bg-white/[0.01]">
            <div className="w-20 h-20 bg-white/[0.02] rounded-full flex items-center justify-center text-gray-800 border border-white/5">
              <Shield className="w-10 h-10" />
            </div>
            <div className="space-y-3">
              <h3 className="text-lg font-display font-bold uppercase tracking-[0.4em] text-gray-500 italic">Sector_Archives_Empty</h3>
              <p className="text-[10px] text-gray-700 max-w-sm mx-auto uppercase tracking-[0.2em] font-mono leading-relaxed font-bold">No public cryptographic entities found in this registry branch.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
