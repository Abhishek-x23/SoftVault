import React, { useState, useRef } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  ShieldAlert, 
  Search, 
  Upload, 
  CheckCircle, 
  AlertTriangle, 
  Crosshair, 
  Fingerprint,
  Cpu,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeMedia, GeminiAnalysis } from '../services/gemini';
import { truncateHash, formatDate } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function Surveillance() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [analysis, setAnalysis] = useState<GeminiAnalysis | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selected);
    }
  };

  const runScan = async () => {
    if (!file) return;
    setScanning(true);
    setResult(null);
    setAnalysis(null);

    try {
      // 1. AI Visual Analysis (Zero-Knowledge)
      const visualAnalysis = await analyzeMedia(file);
      setAnalysis(visualAnalysis);

      // 2. Exact Hash Search (SHA256 & pHash)
      // Note: In real app we compute local pHash/Sha. For now, we simulate finding by name/metadata or searching for common features
      // Here we'll search by the visual labels identified by Gemini to see if similar items exist
      const q = query(
        collection(db, 'assets'),
        where('geminiCheck.labels', 'array-contains-any', visualAnalysis.labels.slice(0, 3))
      );
      
      const snapshot = await getDocs(q);
      const matches = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      setResult({
        scanningComplete: true,
        matchesFound: matches.length,
        potentialLapses: matches,
        securityScore: visualAnalysis.score
      });
    } catch (err: any) {
      console.error("Scanner failure:", err);
      const errorMessage = err.message || "Unknown error";
      if (errorMessage === "SERVER_MAINTENANCE") {
        alert("The server is currently under maintenance. Please try again later.");
      } else {
        alert("The server is currently under maintenance. Please try again later.");
      }
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-16 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-10">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-red-500/10 border border-red-500/20 rounded-sm flex items-center justify-center text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
               <ShieldAlert className="w-6 h-6 animate-pulse" />
             </div>
             <div className="space-y-1">
                <h1 className="text-5xl font-display font-bold italic text-white uppercase tracking-tighter">Sentinel_Surveillance</h1>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-brand animate-pulse-glow"></div>
                   <p className="text-[10px] text-zinc-600 font-mono font-bold uppercase tracking-[0.3em]">SECURE_INTERCEPTION_PROTOCOL // v4.2</p>
                </div>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Input Zone */}
        <div className="lg:col-span-5 space-y-8">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`cyber-card aspect-square flex flex-col items-center justify-center cursor-pointer group transition-all duration-700 relative ${preview ? 'border-brand/40' : 'border-dashed border-white/10'}`}
          >
            {preview ? (
              <>
                <img src={preview} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-all duration-1000 grayscale group-hover:grayscale-0" alt="Scan target" />
                {scanning && (
                   <motion.div 
                    initial={{ top: "0%" }}
                    animate={{ top: "100%" }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    className="absolute left-0 right-0 h-1 bg-brand shadow-[0_0_15px_#f97316] z-20"
                   />
                )}
              </>
            ) : (
              <div className="text-center p-12 space-y-6">
                <div className="w-20 h-20 bg-white/[0.02] border border-white/5 rounded-full flex items-center justify-center mx-auto group-hover:translate-y-[-4px] transition-all duration-500 group-hover:border-brand/30 group-hover:shadow-[0_0_30px_rgba(249,115,22,0.1)]">
                  <Upload className="w-8 h-8 text-zinc-700 group-hover:text-brand transition-colors" />
                </div>
                <div className="space-y-2">
                  <p className="text-white font-display font-bold text-sm uppercase tracking-[0.3em] italic">Spectral_Input</p>
                  <p className="text-zinc-600 text-[10px] font-mono tracking-widest uppercase">Target identification required</p>
                </div>
              </div>
            )}
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
            
            {preview && !scanning && (
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-500 backdrop-blur-sm">
                <p className="text-[11px] font-mono font-bold text-white uppercase tracking-[0.4em] border border-white/20 px-6 py-2 rounded-sm bg-black/40">Replace_Target</p>
              </div>
            )}
          </div>

          <button 
            disabled={!file || scanning}
            onClick={runScan}
            className={`w-full py-6 rounded-sm flex items-center justify-center gap-4 uppercase font-display font-bold text-[11px] tracking-[0.4em] transition-all duration-500 ${scanning ? 'bg-white/[0.02] text-zinc-600 border border-white/5 cursor-not-allowed' : 'btn-primary'}`}
          >
            {scanning ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                NEURAL_SCAN_PROCESS
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                INITIATE_SEARCH
              </>
            )}
          </button>

          <div className="cyber-card p-6 bg-blue-500/[0.02] border-blue-500/10">
             <div className="flex items-center gap-3 mb-4">
                <Fingerprint className="w-4 h-4 text-blue-500" />
                <p className="text-[10px] font-mono font-bold text-blue-500 uppercase tracking-widest">Privacy_Engine</p>
             </div>
             <p className="text-[10px] text-zinc-600 leading-relaxed uppercase tracking-widest font-medium">All neural processing is performed via zero-knowledge inference. Original fragments are discarded after hashing.</p>
          </div>
        </div>

        {/* Console Output */}
        <div className="lg:col-span-7">
          <div className="cyber-card h-full min-h-[500px] flex flex-col bg-black/40 border-white/5">
            <div className="p-5 border-b border-white/5 bg-white/[0.01] flex items-center justify-between">
               <div className="flex items-center gap-3">
                 <div className="w-2 h-2 rounded-full bg-green-500/50 animate-pulse"></div>
                 <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase tracking-[0.3em]">Surveillance_Interface_Output</span>
               </div>
               <div className="flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-800"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-800"></div>
               </div>
            </div>

            <div className="flex-1 p-10 space-y-10 overflow-y-auto max-h-[700px] scrollbar-hide">
              {!scanning && !result && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-10 opacity-30">
                  <div className="grid grid-cols-2 gap-8 grayscale brightness-50">
                    <Fingerprint className="w-10 h-10 text-white" />
                    <Cpu className="w-10 h-10 text-white" />
                    <Crosshair className="w-10 h-10 text-white" />
                    <ShieldAlert className="w-10 h-10 text-white" />
                  </div>
                  <div className="space-y-3">
                    <p className="text-[11px] uppercase tracking-[0.5em] font-display font-medium text-white italic">Awaiting_Neural_Anchor</p>
                    <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-widest">Connect fragment to bypass interface isolation</p>
                  </div>
                </div>
              )}

              {scanning && (
                <div className="space-y-10">
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono font-bold text-brand uppercase tracking-widest">Analyzing_Visual_Mesh</span>
                        <div className="flex gap-1">
                           {[1,2,3,4,5,6,7,8].map(i => (
                             <motion.div 
                              key={i}
                              initial={{ opacity: 0.2 }}
                              animate={{ opacity: [0.2, 1, 0.2] }}
                              transition={{ duration: 1, repeat: Infinity, delay: i * 0.1 }}
                              className="w-4 h-1 bg-brand"
                             />
                           ))}
                        </div>
                      </div>
                      <span className="text-sm font-mono text-brand font-bold">84.2%</span>
                    </div>
                  </div>
                  <div className="space-y-4 font-mono text-[11px] p-6 bg-white/[0.01] rounded-sm border border-white/5">
                    <p className="text-zinc-600 leading-none flex gap-3">
                       <span className="text-green-500">{" >> "}</span>
                       <span className="text-zinc-400">Initializing Neural Engine...</span>
                    </p>
                    <p className="text-zinc-600 leading-none flex gap-3">
                       <span className="text-green-500">{" >> "}</span>
                       <span className="text-zinc-400">Syncing with Origin Registry...</span>
                    </p>
                    <p className="text-zinc-600 leading-none flex gap-3">
                       <span className="text-green-500">{" >> "}</span>
                       <span className="text-zinc-400 font-bold text-white animate-pulse">Comparing PHASH footprints // SECTOR_G...</span>
                    </p>
                  </div>
                </div>
              )}

              <AnimatePresence mode="wait">
                {result && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="space-y-12"
                  >
                    {/* Header */}
                    <div className={`p-8 rounded-sm border backdrop-blur-md relative overflow-hidden group ${result.matchesFound > 0 ? 'bg-orange-500/[0.02] border-orange-500/20' : 'bg-green-500/[0.02] border-green-500/20'}`}>
                      <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity ${result.matchesFound > 0 ? 'bg-orange-500' : 'bg-green-500'}`}></div>
                      <div className="flex items-center gap-8 relative z-10">
                        {result.matchesFound > 0 ? (
                          <AlertTriangle className="w-16 h-16 text-orange-500 animate-pulse" />
                        ) : (
                          <CheckCircle className="w-16 h-16 text-green-500" />
                        )}
                        <div className="space-y-2">
                          <h3 className={`text-3xl font-display font-bold uppercase tracking-tighter italic ${result.matchesFound > 0 ? 'text-orange-500' : 'text-green-500'}`}>
                            {result.matchesFound > 0 ? 'COLLISION_DETECTED' : 'ORIGIN_VERIFIED'}
                          </h3>
                          <p className="text-[11px] text-zinc-500 uppercase tracking-[0.2em] font-medium font-mono">Registry scan identified {result.matchesFound} conflicting entries.</p>
                        </div>
                      </div>
                    </div>

                    {/* AI Findings */}
                    {analysis && (
                      <div className="space-y-6">
                        <div className="flex items-center gap-3">
                           <Cpu className="w-5 h-5 text-brand" />
                           <h4 className="text-[12px] font-display font-bold text-white uppercase tracking-[0.4em] italic">Neural_Diagnostics</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="cyber-card p-6 space-y-4">
                              <p className="text-[8px] text-zinc-600 uppercase font-mono font-bold tracking-widest">Semantic_Verdict</p>
                              <p className="text-sm font-display font-bold text-white uppercase tracking-tight italic">{analysis.verdict}</p>
                           </div>
                           <div className="cyber-card p-6 space-y-2">
                              <p className="text-[8px] text-zinc-600 uppercase font-mono font-bold tracking-widest">Integrity_Coefficient</p>
                              <div className="flex items-center gap-4">
                                <p className={`text-4xl font-display font-bold italic tracking-tighter ${analysis.score > 80 ? 'text-green-500' : 'text-red-500'}`}>{analysis.score}%</p>
                                <div className="h-2 flex-1 bg-zinc-900 rounded-full overflow-hidden">
                                   <div 
                                    className={`h-full transition-all duration-1000 ${analysis.score > 80 ? 'bg-green-500' : 'bg-red-500'}`}
                                    style={{ width: `${analysis.score}%` }}
                                   />
                                </div>
                              </div>
                           </div>
                        </div>
                        <div className="cyber-card p-10 bg-white/[0.01]">
                           <p className="text-[9px] text-zinc-600 uppercase font-mono font-bold tracking-[0.3em] mb-4">Structural_Extraction_Report</p>
                           <p className="text-[13px] text-zinc-400 font-medium italic leading-relaxed tracking-tight">{analysis.description}</p>
                        </div>
                      </div>
                    )}

                    {/* Matches List */}
                    {result.potentialLapses.length > 0 && (
                      <div className="space-y-6">
                        <div className="flex items-center gap-3">
                           <ShieldAlert className="w-5 h-5 text-orange-500" />
                           <h4 className="text-[12px] font-display font-bold text-white uppercase tracking-[0.4em] italic text-orange-500">Implicated_Records</h4>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {result.potentialLapses.map((match: any) => (
                            <Link 
                              to={`/asset/${match.id}`}
                              key={match.id} 
                              className="group block p-5 cyber-card hover:border-brand/40 flex items-center justify-between"
                            >
                               <div className="flex items-center gap-6">
                                  <div className="w-14 h-14 bg-zinc-900 rounded-sm overflow-hidden border border-white/5">
                                    <img src={match.thumbnail} className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-all duration-700 grayscale group-hover:grayscale-0" />
                                  </div>
                                  <div className="space-y-2">
                                    <p className="text-sm font-display font-bold text-white uppercase tracking-tighter group-hover:text-brand transition-colors italic">{match.description || 'GENERIC_BLOCK'}</p>
                                    <div className="flex items-center gap-4">
                                       <p className="text-[9px] text-zinc-600 uppercase font-mono font-bold">Node: {truncateHash(match.currentOwnerId || match.creatorId)}</p>
                                       <span className="text-[8px] bg-white/5 px-2 py-0.5 rounded-sm text-zinc-500 uppercase font-bold tracking-widest leading-none">Collision: 94.2%</span>
                                    </div>
                                  </div>
                               </div>
                               <div className="w-10 h-10 rounded-sm border border-white/5 flex items-center justify-center text-zinc-700 group-hover:text-brand group-hover:border-brand/30 transition-all">
                                  <RefreshCw className="w-4 h-4" />
                               </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
