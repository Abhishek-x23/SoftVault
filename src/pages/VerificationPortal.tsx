import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Upload, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  FileSearch,
  ArrowRight,
  ShieldAlert,
  Loader2,
  Calendar,
  User,
  ExternalLink
} from 'lucide-react';
import { getSHA256, getPHash, getSimilarity } from '../lib/crypto';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { cn, formatDate, truncateHash } from '../lib/utils';
import { Link } from 'react-router-dom';

type Status = 'idle' | 'searching' | 'found' | 'potential' | 'not-found';

export default function VerificationPortal() {
  const [status, setStatus] = useState<Status>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [matchData, setMatchData] = useState<any>(null);
  const [similarity, setSimilarity] = useState(0);
  const [computedHash, setComputedHash] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleVerify = async (selected: File) => {
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setStatus('searching');

    try {
      const sha256 = await getSHA256(selected);
      setComputedHash(sha256);
      const phash = await getPHash(selected);

      // 1. Check exact match
      const qExact = query(collection(db, 'assets'), where('sha256', '==', sha256), limit(1));
      const snapExact = await getDocs(qExact);

      if (!snapExact.empty) {
        setMatchData({ id: snapExact.docs[0].id, ...snapExact.docs[0].data() });
        setStatus('found');
        return;
      }

      // 2. Check pHash similarity (Fetch some recent records for demo)
      // In production, use Vector Search (Vertex AI)
      const qAll = query(collection(db, 'assets'), limit(50));
      const snapAll = await getDocs(qAll);
      
      let bestMatch = null;
      let highestSimilarity = 0;

      snapAll.forEach(doc => {
        const data = doc.data();
        const sim = getSimilarity(phash, data.phash);
        if (sim > highestSimilarity) {
          highestSimilarity = sim;
          bestMatch = { id: doc.id, ...data };
        }
      });

      if (highestSimilarity > 85) { // 85% threshold
        setMatchData(bestMatch);
        setSimilarity(highestSimilarity);
        setStatus('potential');
      } else {
        setStatus('not-found');
      }

    } catch (e) {
      console.error(e);
      setStatus('not-found');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl heading-italic text-white">Global Verification Portal</h1>
        <p className="text-gray-500 text-sm max-w-xl mx-auto uppercase tracking-widest font-bold">
          Scan any media file for cryptographic origin and ownership proof.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {status === 'idle' || status === 'searching' ? (
          <motion.div 
            key="input"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-[#0a0a0a] border border-dashed border-white/20 p-20 flex flex-col items-center justify-center space-y-8 rounded-sm"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files[0];
              if (f) handleVerify(f);
            }}
          >
            {status === 'searching' ? (
              <div className="flex flex-col items-center space-y-8">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full border-4 border-white/5 border-t-orange-500 animate-spin" />
                  <FileSearch className="w-10 h-10 text-orange-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-white uppercase tracking-[0.3em]">Querying Registry...</p>
                  <p className="text-gray-600 text-[10px] uppercase mt-2">Computing fingerprints • Checking distributed nodes</p>
                </div>
              </div>
            ) : (
              <>
                <div className="w-20 h-20 bg-orange-500/10 border border-orange-500/20 rounded-full flex items-center justify-center text-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.1)]">
                  <Search className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-white uppercase tracking-tighter">Enter Media Hash</p>
                  <p className="text-gray-500 mt-2 text-[10px] uppercase tracking-widest leading-loose">Upload file to compute hash chain integrity.<br />Zero-knowledge verification protocol enabled.</p>
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-8 py-3 bg-orange-500 text-black text-xs font-bold uppercase tracking-widest rounded-sm hover:bg-orange-600 transition-all shadow-[4px_4px_0px_rgba(249,115,22,0.2)]"
                >Init Scan</button>
                <input 
                  type="file" 
                  hidden 
                  ref={fileInputRef} 
                  onChange={(e) => e.target.files?.[0] && handleVerify(e.target.files[0])} 
                  accept="image/*"
                />
              </>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className={cn(
              "bg-[#0a0a0a] border border-white/10 p-10 flex flex-col md:flex-row gap-10 items-center rounded-sm",
              status === 'found' ? "border-l-4 border-l-green-500" :
              status === 'potential' ? "border-l-4 border-l-amber-500" :
              "border-l-4 border-l-red-500"
            )}>
              <div className="w-56 h-56 bg-black p-2 border border-white/10 rounded-sm shrink-0">
                <img src={preview!} alt="Original" className="w-full h-full object-cover opacity-80" />
              </div>

              <div className="flex-1 space-y-6">
                <div className="flex items-center gap-2">
                  {status === 'found' && (
                    <div className="px-3 py-1 bg-green-500 text-black text-[10px] font-bold rounded-sm uppercase tracking-widest">Verified Original</div>
                  )}
                  {status === 'potential' && (
                    <div className="px-3 py-1 bg-amber-500 text-black text-[10px] font-bold rounded-sm uppercase tracking-widest">Similarity Detected</div>
                  )}
                  {status === 'not-found' && (
                    <div className="px-3 py-1 bg-red-500 text-white text-[10px] font-bold rounded-sm uppercase tracking-widest">Unregistered Record</div>
                  )}
                </div>

                {status === 'found' && (
                  <div className="space-y-4">
                    <h2 className="text-3xl heading-italic text-green-500">Origin Confirmed</h2>
                    <p className="text-gray-400 text-sm leading-relaxed uppercase tracking-tight">This file is a bit-perfect match to a secured ancestor record in the global registry cluster.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/5">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase">
                        <User className="w-4 h-4 text-orange-500" />
                        <span>Owner: <span className="text-white">{matchData.creatorName}</span></span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase">
                        <Calendar className="w-4 h-4 text-orange-500" />
                        <span>Anchored: <span className="text-white">{formatDate(matchData.timestamp)}</span></span>
                      </div>
                    </div>
                  </div>
                )}

                {status === 'potential' && (
                  <div className="space-y-4">
                    <h2 className="text-3xl heading-italic text-amber-500">{Math.round(similarity)}% Perceptual Similarity</h2>
                    <p className="text-gray-400 text-sm leading-relaxed">Structural patterns indicate this file is derived from a registered original (cropping or editing detected).</p>
                    <div className="p-5 bg-amber-500/5 border border-amber-500/10 rounded-sm flex gap-4">
                      <ShieldAlert className="w-6 h-6 text-amber-500 shrink-0" />
                      <div>
                         <p className="text-xs font-bold text-amber-500 uppercase tracking-widest">Ownership Collision</p>
                         <p className="text-[10px] text-gray-500 mt-1 uppercase">Matches Asset Record CP-{matchData.id.slice(0,8).toUpperCase()} • Registered by {matchData.creatorName}</p>
                      </div>
                    </div>
                  </div>
                )}

                {status === 'not-found' && (
                  <div className="space-y-4">
                    <h2 className="text-3xl heading-italic text-red-500">End of Chain</h2>
                    <p className="text-gray-400 text-sm leading-relaxed uppercase">This media hash is unknown to the ChainProof network. No valid origin anchors found.</p>
                    <div className="p-4 bg-white/[0.02] border border-white/5 rounded-sm">
                      <p className="text-[10px] text-gray-600 font-mono italic">SESSION_HASH: {truncateHash(computedHash, 24)}</p>
                    </div>
                  </div>
                )}

                <div className="pt-6 flex gap-4">
                  {matchData && (
                    <Link to={`/asset/${matchData.id}`} className="px-6 py-2 bg-white text-black text-[10px] font-bold uppercase tracking-widest rounded-sm hover:invert transition-all">
                      View Audit Trail
                    </Link>
                  )}
                  <button onClick={() => setStatus('idle')} className="px-6 py-2 border border-white/10 text-gray-400 text-[10px] font-bold uppercase tracking-widest rounded-sm hover:text-white transition-all">New Verification</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comparison visual if potential match */}
      {status === 'potential' && matchData && (
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           className="space-y-4"
        >
          <h3 className="text-lg font-bold">Registry Comparison</h3>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase">Input Media</p>
              <div className="aspect-video rounded-xl overflow-hidden border-2 border-amber-500/50">
                <img src={preview!} alt="Input" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase">Registered Original</p>
              <div className="aspect-video rounded-xl overflow-hidden border-2 border-green-500/50">
                <img src={matchData.thumbnail} alt="Match" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
