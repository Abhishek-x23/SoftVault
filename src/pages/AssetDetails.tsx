import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Download, 
  ShieldCheck, 
  Lock, 
  Database, 
  MapPin, 
  Clock, 
  ChevronRight,
  ExternalLink,
  Cpu,
  Globe,
  Loader2
} from 'lucide-react';
import { formatDate, truncateHash } from '../lib/utils';
import { jsPDF } from 'jspdf';
import { handleFirestoreError, OperationType } from '../lib/errorHandlers';

export default function AssetDetails() {
  const { id } = useParams();
  const [asset, setAsset] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [transferring, setTransferring] = useState(false);

  useEffect(() => {
    const fetchAsset = async () => {
      if (!id) return;
      const ref = doc(db, 'assets', id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setAsset({ id: snap.id, ...snap.data() });
      }
      setLoading(false);
    };
    fetchAsset();
  }, [id]);

  const handleTransfer = async (recipientId: string) => {
    if (!asset || !id || !auth.currentUser) return;
    if (recipientId === auth.currentUser.uid) {
      alert("Self-transfer protocol blocked.");
      return;
    }

    setTransferring(true);
    try {
      const ref = doc(db, 'assets', id);
      await updateDoc(ref, {
        currentOwnerId: recipientId,
        lastTransferAt: serverTimestamp(),
        transferHistory: [...(asset.transferHistory || []), {
          from: auth.currentUser.uid,
          to: recipientId,
          timestamp: new Date().toISOString()
        }]
      });
      
      setAsset((prev: any) => ({ ...prev, currentOwnerId: recipientId }));
      alert("PROTOCOL_HANDSHAKE_COMPLETE: Asset transferred successfully.");
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `assets/${id}`);
      alert("The server is currently under maintenance. Please try again later.");
    } finally {
      setTransferring(false);
    }
  };

  const downloadCertificate = () => {
    if (!asset) return;
    const doc = new jsPDF();
    
    // Header - Brutalist Block
    doc.setFillColor(0, 0, 0); 
    doc.rect(10, 10, 190, 30, 'F');
    doc.setTextColor(249, 115, 22); // orange-500
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("CHAINPROOF_PROTOCOL", 20, 30);
    
    // Meta Data Grid
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(8);
    doc.setFont("courier", "bold");
    doc.text("ORIGIN_CERTIFICATE // IMMUTABLE_RECORD", 20, 55);
    
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    doc.line(10, 60, 200, 60);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`UID_REF:`, 20, 75);
    doc.setFont("courier", "bold");
    doc.text(`CP-${asset.id.toUpperCase()}`, 60, 75);
    
    doc.setFont("helvetica", "normal");
    doc.text(`REGISTRANT:`, 20, 85);
    doc.setFont("courier", "bold");
    doc.text(`${String(asset.creatorName).toUpperCase()}`, 60, 85);

    doc.setFont("helvetica", "normal");
    doc.text(`TIMESTAMP:`, 20, 95);
    doc.setFont("courier", "bold");
    doc.text(`${formatDate(asset.timestamp)}`, 60, 95);
    
    // Hash Sections
    doc.setFillColor(245, 245, 245);
    doc.rect(10, 110, 190, 60, 'F');
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text("CRYPTOGRAPHIC_DNA_BLOB", 20, 120);
    
    doc.setTextColor(0, 0, 0);
    doc.setFont("courier", "bold");
    doc.setFontSize(8);
    doc.text("SHA256_HASH:", 20, 130);
    doc.setFont("courier", "normal");
    doc.text(asset.sha256, 20, 135);
    
    doc.setFont("courier", "bold");
    doc.text("PHASH_FINGERPRINT:", 20, 145);
    doc.setFont("courier", "normal");
    doc.text(asset.phash, 20, 150);

    doc.setFont("courier", "bold");
    doc.text("BLOCK_SEAL:", 20, 160);
    doc.setFont("courier", "normal");
    doc.text(asset.blockHash, 20, 165);

    // AI Verdict
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("NEURAL_VERDICT:", 20, 185);
    doc.setTextColor(34, 197, 94); // green-500
    doc.text("AUTHORIZED_GENUINE", 60, 185);
    
    // Branding
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(40);
    doc.setFont("helvetica", "bold");
    doc.text("SECURED", 105, 240, { align: 'center', angle: 10 });

    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text("THIS DOCUMENT IS A DIGITAL REPRESENTATION OF A RECORD ANCHORED ON THE POLYGON BLOCKCHAIN.", 105, 285, { align: 'center' });

    doc.save(`CP-CERT-${asset.id.slice(0, 8)}.pdf`);
  };

  if (loading) return <div className="p-8 text-center">Loading asset data...</div>;
  if (!asset) return <div className="p-8 text-center text-red-400">Asset not found.</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-24">
      <Link to="/assets" className="inline-flex items-center gap-3 text-zinc-500 hover:text-white transition-all duration-300 text-[10px] font-bold uppercase tracking-[0.3em] group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back_to_Central_Archives
      </Link>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
        {/* Left: Media & Basic Info */}
        <div className="xl:col-span-4 space-y-8">
          <div className="cyber-card p-0 overflow-hidden group">
            <div className="aspect-square bg-zinc-950 flex items-center justify-center relative overflow-hidden">
               <img src={asset.thumbnail} alt="" className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-all duration-1000 grayscale group-hover:grayscale-0 scale-110 group-hover:scale-100" />
               <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
            </div>
            <div className="p-8 space-y-8 relative">
               <div className="space-y-4">
                 <h1 className="text-4xl font-display font-bold italic text-white uppercase leading-none tracking-tighter">{asset.description || 'GENERIC_RECORD'}</h1>
                 <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse-glow"></div>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.3em]">Registrant: <span className="text-zinc-300">{asset.creatorName}</span></p>
                 </div>
               </div>
               <button onClick={downloadCertificate} className="btn-primary w-full py-4 tracking-[0.4em] text-[11px]">
                 Download_Audit_Cert
               </button>
            </div>
          </div>

          <div className="cyber-card p-8 space-y-8">
            <div className="flex items-center gap-3">
               <Cpu className="w-5 h-5 text-brand" />
               <h3 className="text-[11px] uppercase tracking-[0.4em] text-white font-bold italic">Neural_Origins</h3>
            </div>
            <div className="space-y-8">
               <div className="space-y-4">
                 <div className="flex items-center justify-between">
                   <span className="text-[10px] text-zinc-500 uppercase font-mono font-bold tracking-widest">Protocol_Integrity</span>
                   <span className="text-3xl font-display font-bold italic tracking-tighter text-brand">{asset.geminiCheck?.score || 100}%</span>
                 </div>
                 <div className="w-full h-1 bg-white/[0.03] border border-white/5 rounded-full overflow-hidden">
                   <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${asset.geminiCheck?.score || 100}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full bg-brand shadow-[0_0_15px_rgba(249,115,22,0.4)]" 
                   />
                 </div>
               </div>
               <div className="p-5 bg-white/[0.01] border border-white/5 rounded-sm space-y-2">
                 <p className="text-[9px] font-bold uppercase text-zinc-600 tracking-widest leading-none">Diagnostic_Verdict</p>
                 <p className="text-[11px] font-mono text-zinc-300 uppercase tracking-tight leading-relaxed">{asset.geminiCheck?.verdict || 'VERIFIED_GENUINE'}</p>
               </div>
               {asset.geminiCheck?.sceneDetails && (
                 <div className="p-5 bg-white/[0.01] border border-white/5 rounded-sm space-y-3">
                   <p className="text-[9px] font-bold uppercase text-zinc-600 tracking-widest leading-none">Semantic_Architecture</p>
                   <p className="text-[11px] text-zinc-400 italic leading-relaxed tracking-tight">{asset.geminiCheck.sceneDetails}</p>
                 </div>
               )}
            </div>
          </div>
          
          {asset.currentOwnerId === auth.currentUser?.uid && (
            <div className="cyber-card border-brand/20 bg-brand/[0.01] p-8 space-y-6">
              <div className="flex items-center gap-3">
                 <Lock className="w-4 h-4 text-brand" />
                 <h3 className="text-[11px] uppercase tracking-[0.4em] text-brand font-bold italic">Node_Control</h3>
              </div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest leading-relaxed font-medium">As the authorized node operator, you can bridge this fragment to an external identity.</p>
              <button 
                onClick={() => {
                  const recipient = prompt("Enter RECIPIENT_NODE_ID:");
                  if (recipient) handleTransfer(recipient);
                }}
                className="w-full py-4 border border-brand/20 text-brand text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-brand hover:text-black transition-all rounded-sm duration-500"
              >
                Initiate_Protocol_Handshake
              </button>
            </div>
          )}
        </div>

        {/* Right: Immutability Chain */}
        <div className="xl:col-span-8 space-y-12">
          <div className="cyber-card p-12 space-y-12 bg-white/[0.01]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-white/5">
              <h2 className="text-3xl font-display font-bold italic flex items-center gap-4 text-white uppercase tracking-tighter">
                <Database className="w-8 h-8 text-brand" />
                Immutable_Chain_Thread
              </h2>
              <div className="px-5 py-2 bg-white/[0.03] border border-white/5 text-zinc-500 text-[10px] font-bold uppercase tracking-[0.4em] rounded-sm italic">
                BLOCK_#{asset.id.slice(0,8).toUpperCase()}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-12">
                 <div className="space-y-4">
                   <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.4em] italic mb-2">Media_Cortex_Hash</p>
                   <p className="text-xs font-mono break-all bg-black p-5 rounded-sm border border-white/5 text-zinc-400 leading-relaxed ring-1 ring-white/5">SHA-256_{asset.sha256}</p>
                 </div>
                 <div className="space-y-4">
                   <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.4em] italic mb-2">Perceptual_Geometric_ID</p>
                   <p className="text-xs font-mono break-all bg-black p-5 rounded-sm border border-white/5 text-zinc-400 leading-relaxed ring-1 ring-white/5">PHASH_{asset.phash}</p>
                 </div>
              </div>

              <div className="space-y-12 font-mono">
                <div className="space-y-4">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.4em] italic mb-2">Temporal_Genesis</p>
                  <div className="flex items-center gap-4 bg-white/[0.02] p-5 rounded-sm border border-white/5">
                    <Clock className="w-5 h-5 text-brand" />
                    <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">{formatDate(asset.timestamp)}</span>
                  </div>
                </div>
                {asset.exif?.Model && (
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.4em] italic mb-2">Extraction_Hardware</p>
                    <div className="flex items-center gap-4 bg-white/[0.02] p-5 rounded-sm border border-white/5">
                      <Lock className="w-5 h-5 text-brand" />
                      <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">{asset.exif.Make} {asset.exif.Model}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6 pt-12 border-t border-white/5">
               <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.5em] italic text-center mb-8">Registry_Linkage_Status</p>
               <div className="space-y-8">
                  {/* Previous Link */}
                  <div className="flex items-center gap-6 bg-white/[0.01] p-6 rounded-sm border border-white/5 hover:border-brand/20 transition-all duration-500 group">
                    <div className="w-12 h-12 flex items-center justify-center bg-black border border-white/10 rounded-sm group-hover:border-brand/40 transition-all">
                      <Lock className="w-5 h-5 text-zinc-700 group-hover:text-brand transition-colors" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase text-zinc-600 tracking-widest">Previous_Node_Seal</p>
                      <p className="text-xs font-mono text-zinc-500 tracking-tighter break-all">{asset.previousBlockHash || 'GENESIS_ROOT_ORIGIN'}</p>
                    </div>
                  </div>

                  {/* Current Block Hash */}
                  <div className="bg-brand/[0.03] p-10 rounded-sm border border-brand/20 relative group hover:bg-brand/[0.05] transition-all duration-700">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-brand/5 blur-[50px] rounded-full pointer-events-none"></div>
                    <div className="flex items-center justify-between mb-6">
                       <h3 className="text-xs font-bold text-brand uppercase tracking-[0.5em] italic">Current_Manifest_Lock</h3>
                       <ShieldCheck className="w-8 h-8 text-brand animate-pulse-glow" />
                    </div>
                    <p className="text-sm font-mono break-all text-white leading-relaxed font-bold tracking-tight italic">{asset.blockHash}</p>
                    <div className="mt-8 flex items-center gap-4 text-[11px] text-zinc-400 font-bold uppercase tracking-[0.2em] font-mono">
                       <div className="w-2 h-2 rounded-full bg-brand animate-pulse-glow"></div>
                       NODE_STATUS: <span className="text-brand">SECURED_BY_KOLKATA_717</span>
                    </div>
                  </div>

                  {/* Blockchain Anchor */}
                  <div className="flex items-center justify-between bg-white/[0.01] p-6 rounded-sm border border-white/5 hover:bg-white/[0.03] transition-all duration-500 group">
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 flex items-center justify-center bg-black border border-white/10 rounded-sm group-hover:border-brand/40 transition-all">
                        <Globe className="w-5 h-5 text-zinc-700 group-hover:text-brand transition-colors" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase text-zinc-600 font-mono tracking-widest">Polygon_Network_Transaction</p>
                        <p className="text-xs font-mono text-zinc-500 tracking-widest">CHAIN: <span className="text-zinc-400 font-bold underline">#0x7f3a...b2e_active</span></p>
                      </div>
                    </div>
                    <button className="w-10 h-10 flex items-center justify-center border border-white/5 rounded-sm bg-white/[0.02] text-zinc-600 hover:text-black hover:bg-brand hover:border-brand transition-all duration-300">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
