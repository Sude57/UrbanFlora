import React from "react";
import { Achievement } from "../types";
import { ACHIEVEMENTS_DATA } from "../data/plants";
import { ChevronLeft, Key, Sparkles, Trophy, Navigation, Target } from "lucide-react";

interface AchievementDetailProps {
  achievementId: string;
  onBack: () => void;
  onNavigateToTab: (tab: string) => void;
}

export default function AchievementDetail({ achievementId, onBack, onNavigateToTab }: AchievementDetailProps) {
  const currentAch = ACHIEVEMENTS_DATA.find(a => a.id === achievementId) || ACHIEVEMENTS_DATA[0];

  // Map icons or images dynamically based on standard achievement IDs
  const getBannerImage = () => {
    switch (currentAch.id) {
      case "ilk_kesif":
        return "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=1200&q=80";
      case "botanik_meraklisi":
        return "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=1200&q=80";
      case "agac_avcisi":
        return "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=1200&q=80";
      default:
        return "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-36 relative animate-slide-up font-sans">
      
      {/* 1. Header banner */}
      <section className="relative w-full h-[52vh]">
        <img 
          alt={currentAch.title} 
          className="w-full h-full object-cover" 
          src={getBannerImage()} 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70"></div>
        
        <header className="absolute top-16 left-0 right-0 px-4 flex justify-between items-center z-20">
          <button 
            onClick={onBack}
            className="w-11 h-11 bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white active:scale-90 transition-transform cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6 stroke-[3]" />
          </button>
        </header>

        <div className="absolute bottom-10 left-4 z-20 text-white/95 space-y-1">
          <p className="text-[10px] font-bold text-amber-300 uppercase tracking-widest flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
            {currentAch.category.toUpperCase()} BAŞARIM ROZETİ
          </p>
          <h1 className="text-3.5xl font-black tracking-tight leading-none">{currentAch.title}</h1>
        </div>
      </section>

      {/* 2. Rolling paper card with descriptions */}
      <main className="relative z-30 -mt-6 bg-white rounded-t-[32px] px-5 pt-8 pb-32 min-h-[50vh] shadow-2xl border-t border-slate-100 max-w-lg mx-auto space-y-6">
        
        <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto" />

        <div className="flex justify-between items-center bg-slate-50 p-4 border border-slate-100 rounded-2xl">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ÖDÜL MÜKAFATI</p>
            <h2 className="text-xl font-black text-emerald-800 tracking-tight mt-0.5">+{currentAch.xpReward} XP</h2>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center text-2xl shadow-inner font-bold">
            {currentAch.icon}
          </div>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-slate-500 font-medium">
          <p>{currentAch.unlockedText}</p>
        </div>

        {/* Bento milestone details */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-100 flex flex-col gap-1 shadow-xs">
            <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
              <Key className="w-4 h-4 text-emerald-600" /> İpucu
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold mt-1">
              En iyi başlangıç için parklardaki nadir çiçek kümelerini ve bakımsız çit kenarlarını tarayın!
            </p>
          </div>

          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-100 flex flex-col gap-1 shadow-xs font-sans">
            <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
              <Target className="w-4 h-4 text-purple-600" /> Bundan Sonra
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold mt-1">
              Bir sonraki seviyeye sıçramak için katalogdaki eksik kilitli bitkileri takip edip tespit edin.
            </p>
          </div>
        </div>

        {/* Dynamic promotional blocks */}
        <div className="space-y-3">
          <div className="bg-emerald-500/5 p-4 border border-emerald-500/10 rounded-2xl">
            <h4 className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider">Keşif Seçeneği</h4>
            <p className="text-xs text-slate-600 leading-relaxed mt-1.5 font-medium">
              Türkiye'nin her köşesi, özellikle tarihi kentsel botanik bahçeleri, Anadolu Menekşesi gibi nadir türleri bulmak için sönmeyen birer cevher haznesidir.
            </p>
          </div>

          <div className="bg-purple-500/5 p-4 border border-purple-500/10 rounded-2xl">
            <h4 className="text-xs font-extrabold text-purple-800 uppercase tracking-wider">Bonus</h4>
            <p className="text-xs text-slate-600 leading-relaxed mt-1.5 font-medium">
              Bu başarımı profilinizde sabitleyerek liderlik tablosundaki itibarınızı tırmandırın ve rütbe ödülleri kazanın!
            </p>
          </div>
        </div>

      </main>

      {/* Floating Sticky footer buttons */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-slate-100 z-40 pb-safe">
        <div className="max-w-lg mx-auto">
          <button 
            onClick={() => onNavigateToTab("scan")}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-wider shadow-lg shadow-emerald-700/10 active:scale-98 transition-transform flex justify-center items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4.5 h-4.5 text-emerald-200 fill-emerald-250 animate-bounce" />
            YENİ KEŞİF TARA
          </button>
        </div>
      </div>

    </div>
  );
}
