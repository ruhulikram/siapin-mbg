import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChefHat, Sparkles, ArrowRight, Shield, Zap, Heart, BookOpen } from 'lucide-react';
import { useAppStore } from '../store/omprengStore';

export default function Landing() {
  const navigate = useNavigate();
  const presets = useAppStore(s => s.presets);
  const loadPreset = useAppStore(s => s.loadPreset);
  const catalogLoaded = useAppStore(s => s.catalogLoaded);

  const handleLoadPreset = () => {
    if (presets.length > 0) {
      loadPreset(presets[0]);
      navigate('/workspace');
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 relative overflow-hidden flex flex-col font-sans">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-gradient-to-br from-brand-200/30 to-emerald-200/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-gradient-to-tr from-amber-200/20 to-rose-200/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-r from-brand-100/20 to-emerald-100/20 blur-3xl" />
      </div>

      {/* Centered Navigation */}
      <nav className="relative z-20 w-full pt-8 pb-4 flex justify-center flex-shrink-0">
        <span className="font-display font-bold text-2xl tracking-wide text-ink-DEFAULT">
          Siapin<span className="text-emerald-500">MBG</span>
        </span>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center pt-8 w-full max-w-5xl mx-auto overflow-hidden">

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display font-extrabold text-5xl md:text-6xl lg:text-[72px] tracking-tight text-[#111827] leading-[1.05] text-center mb-6"
        >
          Racik Menu <span className="text-emerald-500">Makan Bergizi</span>
          <br />
          Gratis-mu
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-base md:text-lg text-slate-500 max-w-2xl text-center px-4 mb-0"
        >
          Susun menu MBG dengan <strong className="text-slate-700">drag-and-drop</strong>, pelajari kandungan gizinya<br className="hidden md:block" />
          secara <strong className="text-slate-700">real-time</strong>, lalu bagikan hasil racikanmu!
        </motion.p>

        {/* Ompreng Image & Floating Button */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative w-full max-w-[800px] flex-1 flex justify-center items-start mt-[10px]"
        >
          {/* === MARKER: UBAH UKURAN OMPRENG DI SINI (Ubah w-[90%] atau max-w-[700px]) === */}
          <div className="relative w-[100%] md:w-[100%] max-w-[1000px]">
            {/* The real ompreng tray image */}
            <img
              src="/assets/ompreng/ompreng.png"
              alt="Ompreng Tray"
              className="w-full h-auto drop-shadow-2xl"
            />

            {/* === MARKER: UBAH POSISI TOMBOL DI SINI === */}
            {/* Ganti top-[32%] untuk menaikkan/menurunkan posisi tombol secara vertikal */}
            <div className="absolute top-[32%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
              <button
                onClick={() => navigate('/workspace')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm md:text-base font-semibold py-3 md:py-4 px-6 md:px-8 rounded-xl shadow-xl flex items-center gap-2 transition-all hover:scale-105 active:scale-95 border border-emerald-500/50"
              >
                Racik MBG
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            {/* === AKHIR MARKER === */}

            {/* Footer Text Overlapping Ompreng ("diatas tapi bertumpuk") */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="absolute bottom-4 md:bottom-8 left-1/2 -translate-x-1/2 text-[10px] md:text-xs text-white/90 drop-shadow-md z-40 whitespace-nowrap pointer-events-none"
            >
              © 2026 SiapinMBG — Edukasi Gizi Indonesia
            </motion.p>
          </div>
        </motion.div>

      </main>
    </div>
  );
}
