import { motion } from 'motion/react';
import { Shield, Lock, Search, FileBarChart, ArrowRight } from 'lucide-react';
import { signInWithPopup, googleProvider, auth } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  const handleStart = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/dashboard');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 pt-32 pb-48 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-1/4 w-[1000px] h-[1000px] bg-brand/5 blur-[160px] rounded-full pointer-events-none -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none translate-y-1/2"></div>

      <div className="relative z-10 space-y-32">
        {/* Hero Section */}
        <div className="space-y-16">
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-4"
            >
              <div className="h-[1px] w-12 bg-brand/50"></div>
              <span className="text-[10px] font-mono font-bold text-brand uppercase tracking-[0.6em]">Neural_Mesh_Registry_v4.2</span>
            </motion.div>
            
            <motion.h1 
              className="text-[14vw] lg:text-[10vw] font-display font-bold italic text-white leading-[0.8] uppercase tracking-tighter"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              Independent<br />
              <span className="text-brand inline-flex items-center gap-[0.05em]">
                Authenticity
                <span className="text-[0.2em] font-mono non-italic tracking-normal text-gray-800 ml-4 hidden md:inline-block">/01</span>
              </span>
            </motion.h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <motion.div 
              className="lg:col-span-5 space-y-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <p className="text-xl text-zinc-400 leading-relaxed font-medium tracking-tight">
                ChainProof provides independent creators with cryptographic hash chains to register media and detect unauthorized misuse across the mesh.
              </p>
              <div className="flex flex-wrap gap-4">
                <button onClick={handleStart} className="btn-primary">
                  Connect_Protocol
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button onClick={() => navigate('/verify')} className="btn-secondary">
                  Access_Public_Vault
                </button>
              </div>
            </motion.div>

            <motion.div 
              className="lg:col-span-7 hidden lg:grid grid-cols-2 gap-4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.6 }}
            >
              <div className="cyber-card p-8 aspect-square flex flex-col justify-between">
                <div className="w-12 h-12 bg-brand/10 rounded-sm flex items-center justify-center text-brand">
                  <Shield className="w-6 h-6" />
                </div>
                <div className="space-y-4">
                  <p className="text-[10px] font-mono text-gray-600 font-bold uppercase tracking-widest leading-none">Immutability_State</p>
                  <p className="text-2xl font-display font-medium text-white italic transition-all group-hover:text-brand tracking-tighter">SECURED_ANCHOR</p>
                </div>
              </div>
              <div className="cyber-card p-8 aspect-square flex flex-col justify-between bg-zinc-900 border-none">
                <div className="w-12 h-12 bg-white/5 rounded-sm flex items-center justify-center text-white/40">
                  <Lock className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                   <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="w-2/3 h-full bg-blue-500 shadow-[0_0_10px_#3b82f6]"></div>
                   </div>
                   <p className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">Neural_Encryption_Active</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Feature Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/5 border border-white/5 overflow-hidden rounded-sm">
          {[
            {
              icon: Shield,
              title: "Origin_Capture",
              desc: "Bind EXIF metadata to a tamper-proof hash chain the moment you create content.",
              label: "PROTOCOL_01"
            },
            {
              icon: Search,
              title: "Neural_Surveillance",
              desc: "Our perceptual hashing finds stolen content even if it was cropped or recolored.",
              label: "PROTOCOL_02"
            },
            {
              icon: FileBarChart,
              title: "Legal_Integrity",
              desc: "Generate certificates of ownership backed by blockchain anchors for use in disputes.",
              label: "PROTOCOL_03"
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              className="p-12 space-y-10 bg-[#050505] relative group hover:bg-white/[0.01] transition-all duration-700"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-mono text-zinc-800 font-bold group-hover:text-brand/50 transition-colors tracking-widest">{feature.label}</span>
                <feature.icon className="w-6 h-6 stroke-1 text-zinc-700 group-hover:text-brand transition-all duration-500 group-hover:scale-110" />
              </div>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold text-white uppercase tracking-tighter italic">{feature.title}</h3>
                <p className="text-zinc-500 text-xs leading-relaxed uppercase tracking-widest font-medium leading-6">{feature.desc}</p>
              </div>
              <div className="pt-8 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                <div className="w-8 h-px bg-brand"></div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Activity(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}
