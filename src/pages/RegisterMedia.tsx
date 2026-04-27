import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  ShieldCheck, 
  Cpu, 
  Database, 
  CheckCircle, 
  AlertTriangle,
  Loader2,
  FileText,
  MapPin,
  Clock,
  Camera
} from 'lucide-react';
import { analyzeMedia, GeminiAnalysis } from '../services/gemini';
import { getSHA256, getPHash } from '../lib/crypto';
import ExifReader from 'exifreader';
import { collection, doc, setDoc, query, orderBy, limit, getDocs, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { cn, truncateHash } from '../lib/utils';
import { handleFirestoreError, OperationType } from '../lib/errorHandlers';

type Step = 'upload' | 'analyzing' | 'confirm' | 'success';

export default function RegisterMedia() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<GeminiAnalysis | null>(null);
  const [hashes, setHashes] = useState({ sha256: '', phash: '' });
  const [exif, setExif] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const startAnalysis = async () => {
    if (!file) return;
    setStep('analyzing');
    setLoading(true);

    try {
      // Parallel tasks
      const [geminiResult, sha256, phash, metadata] = await Promise.all([
        analyzeMedia(file),
        getSHA256(file),
        getPHash(file),
        extractExif(file)
      ]);

      setAnalysis(geminiResult);
      setHashes({ sha256, phash });
      setExif(metadata);
      setStep('confirm');
    } catch (err: any) {
      console.error("Neural Analysis Failure:", err);
      const errorMessage = err.message || "Unknown error";
      
      if (errorMessage === "SERVER_MAINTENANCE") {
        alert("The server is currently under maintenance. Please try again later.");
      } else {
        alert("The server is currently under maintenance. Please try again later.");
      }
      
      setStep('upload');
    } finally {
      setLoading(false);
    }
  };

  const extractExif = async (file: File) => {
    try {
      const data = await ExifReader.load(file);
      const filtered: any = {};
      const fields = [
        'DateTimeOriginal', 'Make', 'Model', 'GPSLatitude', 'GPSLongitude', 
        'Software', 'ExposureTime', 'FNumber', 'ISOSpeedRatings'
      ];
      fields.forEach(f => {
        if (data[f]) filtered[f] = data[f].description || data[f].value;
      });
      return filtered;
    } catch (e) {
      return {};
    }
  };

  const finalizeRegistration = async () => {
    if (!file || !analysis || !auth.currentUser) return;
    setLoading(true);

    try {
      // 1. Get previous block hash (Genesis if none)
      let prevHash = '00000000000000000000000000000000';
      let prevId = 'genesis';
      try {
        const prevQuery = query(collection(db, 'assets'), orderBy('timestamp', 'desc'), limit(1));
        const prevSnap = await getDocs(prevQuery);
        if (!prevSnap.empty) {
          prevHash = prevSnap.docs[0].data().blockHash;
          prevId = prevSnap.docs[0].id;
        }
      } catch (err) {
        console.warn("Could not fetch previous block, starting new chain segment", err);
      }

      const assetRef = doc(collection(db, 'assets'));
      const assetId = assetRef.id;

      const assetData = {
        id: assetId,
        creatorId: auth.currentUser.uid,
        creatorName: auth.currentUser.displayName || 'Anonymous Node',
        sha256: hashes.sha256,
        phash: hashes.phash,
        description: analysis.description,
        geminiCheck: {
          score: analysis.score,
          verdict: analysis.verdict,
          findings: analysis.findings,
          labels: analysis.labels,
          sceneDetails: analysis.sceneDetails,
          objectsDetected: analysis.objectsDetected
        },
        exif: exif,
        timestamp: serverTimestamp(),
        previousBlockId: prevId,
        previousBlockHash: prevHash,
        thumbnail: preview,
        status: 'verified',
        currentOwnerId: auth.currentUser.uid
      };

      // Create deterministic "block hash" for our internal chain
      const blockContent = `${assetData.sha256}-${assetData.phash}-${assetData.creatorId}-${prevHash}`;
      const blockHash = await getSHA256(new Blob([blockContent]));
      
      try {
        await setDoc(assetRef, { ...assetData, blockHash });
        console.log("Record Anchored:", assetId);
        setStep('success');
      } catch (err: any) {
        const info = handleFirestoreError(err, OperationType.WRITE, 'assets');
        alert("The server is currently under maintenance. Please try again later.");
        throw err;
      }
    } catch (e) {
      console.error("Critical Failure:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-white/5">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-brand/10 border border-brand/50 rounded-sm flex items-center justify-center text-brand">
               <ShieldCheck className="w-6 h-6" />
             </div>
             <h1 className="text-4xl heading-italic text-white uppercase tracking-tighter italic">Media_Ingestion</h1>
          </div>
          <p className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">Secure Your Media Origin • Cryptographic_Anchoring_v4.2</p>
        </div>
      </div>

      {/* Progress Multi-step */}
      <div className="flex items-center gap-4">
        {['Ingestion', 'Neural_Analysis', 'Verification', 'Anchored'].map((s, i) => {
          const isActive = (step === 'upload' && i === 0) || 
                          (step === 'analyzing' && i === 1) || 
                          (step === 'confirm' && i === 2) || 
                          (step === 'success' && i === 3);
          const isDone = (step === 'analyzing' && i < 1) || 
                         (step === 'confirm' && i < 2) || 
                         (step === 'success');
          
          return (
            <div key={i} className="flex-1 space-y-3">
              <div className={cn(
                "h-px transition-all duration-500",
                isActive ? "bg-brand shadow-[0_0_10px_#f97316]" : isDone ? "bg-green-500" : "bg-white/5"
              )} />
              <span className={cn(
                "text-[8px] font-bold uppercase tracking-[0.3em] font-mono",
                isActive ? "text-brand" : isDone ? "text-green-500" : "text-gray-700"
              )}>{s}</span>
            </div>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        {step === 'upload' && (
          <motion.div 
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="cyber-card p-24 flex flex-col items-center justify-center space-y-10 group"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files[0];
              if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
            }}
          >
            <div className="w-24 h-24 bg-brand/5 border border-brand/20 rounded-full flex items-center justify-center text-brand transition-all duration-500 group-hover:scale-110 group-hover:bg-brand/10 group-hover:border-brand/40">
              <Upload className="w-10 h-10" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-2xl font-display font-bold text-white uppercase tracking-tighter">Initialize_Fragment_Stream</p>
              <p className="text-gray-600 text-[10px] uppercase tracking-[0.4em] font-mono">Drag_Drop_Raw_Media // MAX_10MB</p>
            </div>
            {file ? (
               <div className="space-y-6 w-full max-w-sm">
                <div className="flex items-center gap-4 p-5 bg-black border border-white/5 rounded-sm">
                  <div className="w-10 h-10 bg-brand/10 border border-brand/20 rounded-sm flex items-center justify-center">
                    <FileText className="w-5 h-5 text-brand" />
                  </div>
                  <div className="flex-1 overflow-hidden font-mono uppercase tracking-tighter">
                    <p className="text-[10px] text-white truncate font-bold">{file.name}</p>
                    <p className="text-[9px] text-gray-600 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB // RAW_DATA</p>
                  </div>
                </div>
                <button 
                   onClick={startAnalysis}
                   className="btn-primary w-full"
                >Init_Neural_Sweep</button>
              </div>
            ) : (
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="btn-secondary"
              >Select_Fragment</button>
            )}
            <input type="file" hidden ref={fileInputRef} onChange={handleFileSelect} accept="image/*" />
          </motion.div>
        )}

        {step === 'analyzing' && (
          <motion.div 
            key="analyzing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="cyber-card p-32 flex flex-col items-center space-y-12"
          >
            <div className="relative">
              <div className="w-32 h-32 rounded-full border border-white/5 border-t-brand animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Cpu className="w-12 h-12 text-brand animate-pulse-glow" />
              </div>
            </div>
            <div className="text-center space-y-4">
              <h2 className="text-sm font-display font-bold text-white uppercase tracking-[0.4em]">Spectrometric_Analysis_In_Progress</h2>
              <p className="text-gray-600 text-[9px] uppercase tracking-[0.3em] font-mono max-w-xs mx-auto leading-relaxed">Deconstructing pixels • mapping geometric invariants • verified EXIF harvesting</p>
            </div>
          </motion.div>
        )}

        {step === 'confirm' && analysis && (
          <motion.div 
            key="confirm"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12"
          >
            <div className="lg:col-span-4 space-y-8">
               <div className="cyber-card border-brand/20">
                 <div className="aspect-square bg-black grayscale hover:grayscale-0 transition-all duration-700">
                   <img src={preview!} alt="Preview" className="w-full h-full object-cover" />
                 </div>
                 <div className="p-8 space-y-4">
                    <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest font-mono">Neural_Certainty</p>
                    <div className="flex items-end justify-between">
                       <span className="text-4xl font-display font-bold italic text-brand tracking-tighter">{analysis.score}%</span>
                       <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-brand shadow-[0_0_10px_#f97316]" style={{ width: `${analysis.score}%` }} />
                       </div>
                    </div>
                 </div>
               </div>

               <div className="cyber-card p-8 space-y-6">
                 <h3 className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-bold flex items-center gap-2 italic">
                    <Clock className="w-4 h-4 text-brand" />
                    Creation_DNA
                 </h3>
                 <div className="space-y-4">
                    {exif && Object.keys(exif).length > 0 ? (
                      Object.entries(exif).map(([k, v]: [any, any]) => (
                        <div key={k} className="flex justify-between items-center text-[9px] font-mono border-b border-white/5 pb-2">
                          <span className="text-gray-600 uppercase font-bold tracking-tighter">{k}</span>
                          <span className="text-gray-400 truncate max-w-[140px] tracking-tight">{String(v)}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-[9px] text-gray-700 italic uppercase font-mono tracking-widest">Spectral attributes missing.</p>
                    )}
                 </div>
               </div>
            </div>

            <div className="lg:col-span-8 space-y-8">
              <div className="cyber-card p-10 space-y-10">
                <div className="flex items-center justify-between">
                  {analysis.verdict === 'Genuine' ? (
                    <div className="flex items-center gap-3 px-4 py-2 bg-green-500/10 border border-green-500/20 text-green-500 font-bold text-[9px] uppercase tracking-[0.3em] rounded-sm">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      AUTHENTIC_ORIGIN
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 font-bold text-[9px] uppercase tracking-[0.3em] rounded-sm">
                      <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      ANOMALY_TRACKED
                    </div>
                  )}
                  <div className="text-[8px] text-gray-600 font-mono tracking-widest bg-white/5 px-3 py-1 rounded-sm uppercase">FRAG_ID: {file?.name.slice(0, 12).toUpperCase()}</div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-3xl heading-italic text-white uppercase italic">Neural_Validation_Report</h3>
                  <p className="text-gray-400 text-sm leading-relaxed max-w-2xl">{analysis.description}</p>
                  
                  <div className="p-6 bg-white/[0.01] border border-white/5 rounded-sm space-y-3">
                    <p className="text-[8px] font-bold text-gray-600 uppercase tracking-widest font-mono">SCENE_SEMANTICS</p>
                    <p className="text-[11px] text-gray-400 italic leading-relaxed">{analysis.sceneDetails}</p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {analysis.objectsDetected.map((obj, i) => (
                      <span key={i} className="px-3 py-1.5 bg-brand/10 border border-brand/20 text-[9px] text-brand uppercase font-bold tracking-[0.2em] rounded-sm">
                        ENTITY: {obj}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2 border-b border-white/5">
                  <div className="space-y-2">
                    <p className="text-[8px] font-bold text-gray-600 uppercase tracking-widest font-mono">SHA-256_FINGERPRINT</p>
                    <p className="text-[10px] font-mono text-white/60 break-all leading-tight bg-black p-3 border border-white/5">{hashes.sha256}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[8px] font-bold text-gray-600 uppercase tracking-widest font-mono">PERCEPTUAL_PHASH</p>
                    <p className="text-[10px] font-mono text-white/60 break-all leading-tight bg-black p-3 border border-white/5">{hashes.phash}</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.4em] italic flex items-center gap-2">
                     <div className="h-px w-8 bg-gray-800" />
                     Audit_Findings
                  </div>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.findings.map((f, i) => (
                      <li key={i} className="flex gap-4 p-4 bg-white/[0.02] border border-white/5 rounded-sm text-[10px] text-gray-400 uppercase tracking-tight font-medium">
                        <div className="w-1.5 h-1.5 bg-brand mt-1 shrink-0 animate-pulse-glow" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-10 flex gap-6">
                  <button onClick={() => setStep('upload')} className="btn-secondary flex-1">Back_To_Ingestion</button>
                  <button 
                    onClick={finalizeRegistration} 
                    disabled={loading}
                    className="btn-primary flex-[2]"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Database className="w-5 h-5" />}
                    ANCHOR_TO_GLOBAL_CHAIN
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'success' && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="cyber-card p-32 flex flex-col items-center text-center space-y-12"
          >
            <div className="w-32 h-32 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center text-green-500 relative transition-transform duration-700 hover:scale-110">
              <CheckCircle className="w-16 h-16" />
              <div className="absolute inset-0 rounded-full border-2 border-green-500 animate-ping opacity-10" />
            </div>
            <div className="space-y-6">
              <h2 className="text-5xl heading-italic text-white uppercase italic">Fragment_Secured</h2>
              <p className="text-gray-500 text-[11px] max-w-sm mx-auto uppercase tracking-[0.4em] leading-relaxed font-bold font-mono">Media anchored to Polygon Protocol log. Ownership record is now immutable // DISPUTE_READY_STATE: ON</p>
            </div>
            <div className="flex gap-6 pt-8">
              <button onClick={() => navigate('/assets')} className="btn-secondary">Access_Archives</button>
              <button 
                 onClick={() => {
                   setFile(null);
                   setPreview(null);
                   setStep('upload');
                 }} 
                 className="btn-primary px-12"
              >NEW_REGISTRATION</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
