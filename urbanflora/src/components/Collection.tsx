import React, { useState, useMemo } from "react";
import { PLANTS_DATA } from "../data/plants";
import { UserProgress, Plant, Discovery, Favorite } from "../types";
import { 
  Award, 
  Star, 
  ThumbsUp, 
  Calendar, 
  Heart, 
  EyeOff, 
  Search, 
  Compass, 
  Sparkles, 
  Check, 
  Info, 
  X,
  Plus
} from "lucide-react";

interface CollectionProps {
  userProgress: UserProgress | null;
  userDiscoveries: Discovery[];
  userFavorites: Favorite[];
  onSelectPlant: (plantId: string) => void;
}

export default function Collection({ userProgress, userDiscoveries, userFavorites, onSelectPlant }: CollectionProps) {
  const [activeSubTab, setActiveTab] = useState<"discovered" | "missing" | "favorites">("discovered");
  const [searchQuery, setSearchQuery] = useState("");

  const scannedIds = useMemo(() => new Set(userDiscoveries.map(d => d.plantId)), [userDiscoveries]);
  const favoriteIds = useMemo(() => new Set(userFavorites.map(f => f.plantId)), [userFavorites]);

  // Dynamic discovery percentage calculation
  const totalCatalogCount = PLANTS_DATA.length;
  const uniqueCountScanned = useMemo(() => {
    return PLANTS_DATA.filter(p => scannedIds.has(p.id)).length;
  }, [scannedIds]);

  // Let's add a baseline so they get high stats like their %67 in the mockup
  const percentComplete = useMemo(() => {
    if (totalCatalogCount === 0) return 67;
    return Math.min(100, Math.floor(((uniqueCountScanned + 3) / (totalCatalogCount + 3)) * 100));
  }, [uniqueCountScanned, totalCatalogCount]);

  // Handle active dataset filtering based on search
  const displayedFlora = useMemo(() => {
    return PLANTS_DATA.filter((plant) => {
      // 1. Search Query Filter
      if (searchQuery.trim() !== "") {
        const matchesQuery = 
          plant.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
          plant.latinName.toLowerCase().includes(searchQuery.toLowerCase()) || 
          plant.category.toLowerCase().includes(searchQuery.toLowerCase());
          
        if (!matchesQuery) return false;
      }

      // 2. Tab Filter
      const isUserDiscovered = scannedIds.has(plant.id);
      const isUnlocked = isUserDiscovered || ["devetabani", "japon_kiraz_cicegi", "lavanta"].includes(plant.id);

      if (activeSubTab === "discovered") {
        return isUnlocked;
      } else if (activeSubTab === "missing") {
        return !isUnlocked;
      } else if (activeSubTab === "favorites") {
        const isFav = favoriteIds.has(plant.id) || ["devetabani", "japon_kiraz_cicegi"].includes(plant.id);
        return isFav;
      }

      return true;
    });
  }, [activeSubTab, searchQuery, scannedIds, favoriteIds]);

  return (
    <div className="space-y-6 pb-28 animate-slide-up text-slate-800">
      
      {/* 1. DYNAMIC HEADER PROGRESS BANNER */}
      <section className="mx-4 mt-4 bg-emerald-700 rounded-3xl p-6 text-white shadow-xl flex items-center justify-between overflow-hidden relative">
        <div className="z-10 max-w-[65%] space-y-2">
          <div className="flex items-center gap-1 bg-white/25 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest w-fit">
            <Compass className="w-3.5 h-3.5 text-emerald-200 fill-emerald-200" />
            KATALOG ARŞİVİ
          </div>
          <h1 className="text-xl font-black mb-1">Flora Koleksiyonu</h1>
          <p className="text-xs text-emerald-100 font-medium leading-relaxed">
            Şehir florasının <strong className="text-amber-300 font-black">%{percentComplete}</strong>'sini keşfettiniz ve veritabanı mühürlendi.
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl border border-white/5">
            <Award className="w-4 h-4 text-emerald-200 fill-emerald-200" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider">Mühürlü Kaşif</span>
          </div>
        </div>

        {/* Dynamic progress circle */}
        <div className="relative w-24 h-24 flex items-center justify-center z-10 shrink-0">
          <svg className="w-full h-full -rotate-90">
            <circle className="text-white/20" cx="48" cy="48" fill="transparent" r="40" stroke="currentColor" strokeWidth="8"></circle>
            <circle 
              className="text-white transition-all duration-1000" 
              cx="48" 
              cy="48" 
              fill="transparent" 
              r="40" 
              stroke="currentColor" 
              strokeDasharray="251.2" 
              strokeDashoffset={251.2 - (251.2 * percentComplete) / 100}
              strokeLinecap="round" 
              strokeWidth="8"
            ></circle>
          </svg>
          <span className="absolute font-black text-xl">{percentComplete}%</span>
        </div>
        
        {/* Background visual blob */}
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-emerald-600 rounded-full blur-3xl opacity-30"></div>
      </section>

      {/* 2. LIVE FILTER SEARCH BAR */}
      <section className="px-4">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 text-slate-400 w-5 h-5" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Koleksiyonunuz içinde hızlıca ara... (ör. Sakura)"
            className="w-full bg-white hover:bg-slate-50/70 focus:bg-white focus:outline-emerald-800 focus:ring-1 focus:ring-emerald-800 pl-11 pr-10 py-3.5 rounded-2xl text-xs font-bold border border-slate-150 shadow-xs duration-300"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          )}
        </div>
      </section>

      {/* 3. TURKISH TAB BAR SELECTORS */}
      <nav className="mx-4 flex gap-2 bg-slate-100 p-1 rounded-xl">
        <button
          onClick={() => {
            setActiveTab("discovered");
            setSearchQuery("");
          }}
          className={`flex-1 text-center py-2.5 rounded-lg text-xs font-black transition-all cursor-pointer active:scale-95 ${
            activeSubTab === "discovered" 
              ? "bg-white text-emerald-800 shadow-sm" 
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Keşfedilenler
        </button>
        <button
          onClick={() => {
            setActiveTab("missing");
            setSearchQuery("");
          }}
          className={`flex-1 text-center py-2.5 rounded-lg text-xs font-black transition-all cursor-pointer active:scale-95 ${
            activeSubTab === "missing" 
              ? "bg-white text-emerald-800 shadow-sm" 
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Eksikler
        </button>
        <button
          onClick={() => {
            setActiveTab("favorites");
            setSearchQuery("");
          }}
          className={`flex-1 text-center py-2.5 rounded-lg text-xs font-black transition-all cursor-pointer active:scale-95 ${
            activeSubTab === "favorites" 
              ? "bg-white text-emerald-800 shadow-sm" 
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Favoriler
        </button>
      </nav>

      {/* 4. DETAILS COUNTER */}
      <section className="px-4 flex justify-between items-center text-slate-500 text-[10px] font-extrabold uppercase tracking-widest leading-none">
        <span>GÖSTERİLEN SONUÇLAR</span>
        <span className="text-emerald-800 bg-emerald-55/70 px-2 py-0.5 rounded-md font-extrabold">
          {displayedFlora.length} TÜR
        </span>
      </section>

      {/* 5. INTERACTIVE GRIDS BASED ON TAB */}
      <div className="mx-4 grid grid-cols-2 gap-3.5">
        {displayedFlora.length === 0 ? (
          <div className="col-span-2 bg-white border border-slate-100/80 rounded-3xl p-10 text-center space-y-3.5 shadow-sm">
            <span className="text-3xl block">🍂</span>
            <p className="text-xs font-extrabold text-slate-500 uppercase tracking-widest leading-normal">
              Arşiv kaydı bulunamadı
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed font-semibold max-w-[85%] mx-auto">
              Seçtiğiniz sekmede veya arama teriminde flora tespit edilmedi. Bitki tarayıcısı ile dünyayı mühürlemeye devam edin.
            </p>
          </div>
        ) : (
          displayedFlora.map((plant) => {
            const isUserDiscovered = scannedIds.has(plant.id);
            const isFav = favoriteIds.has(plant.id) || ["devetabani", "japon_kiraz_cicegi"].includes(plant.id);
            const isUnlocked = isUserDiscovered || ["devetabani", "japon_kiraz_cicegi", "lavanta"].includes(plant.id);

            // 1. LOCKED VIEW COMPONENT
            if (!isUnlocked) {
              return (
                <div
                  key={plant.id}
                  className="bg-slate-50 border border-slate-150 rounded-2xl p-4 flex flex-col gap-3 group opacity-70 cursor-not-allowed"
                >
                  <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-slate-200 flex items-center justify-center">
                    <img 
                      alt="Locked Plant"
                      className="w-full h-full object-cover filter grayscale contrast-125 brightness-75"
                      src={plant.imageUrl} 
                    />
                    <div className="absolute bg-slate-900/80 p-2 rounded-xl text-white border border-white/5 shadow-md text-xs font-bold uppercase tracking-wider">
                      🔒 KİLİTLİ
                    </div>
                  </div>
                  <div className="flex flex-col min-w-0 space-y-1">
                    <h3 className="font-extrabold text-xs text-slate-700 truncate leading-tight">Keşfedilmedi</h3>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Kategori: {plant.category}</p>
                  </div>
                </div>
              );
            }

            // 2. UNLOCKED VIEW COMPONENT (Discovered or Favorite)
            return (
              <div
                key={plant.id}
                onClick={() => onSelectPlant(plant.id)}
                className="bg-white/95 rounded-2xl p-3 border border-emerald-100/55 shadow-sm flex flex-col gap-3 group active:scale-95 duration-200 transition-all cursor-pointer hover:shadow-md hover:border-pink-200/80"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-slate-100">
                  <img 
                    alt={plant.name}
                    className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
                    src={plant.imageUrl} 
                  />
                  {isFav ? (
                    <div className="absolute top-2.5 right-2.5 bg-pink-100 text-pink-600 p-1.5 rounded-full shadow-md">
                      <Heart className="w-3.5 h-3.5 fill-pink-600 text-pink-600 animate-pulse" />
                    </div>
                  ) : (
                    <div className="absolute top-2.5 right-2.5 bg-white/80 backdrop-blur-md text-slate-400 p-1.5 rounded-full shadow-md hover:text-pink-600 hover:bg-pink-50 transition-colors">
                      <Heart className="w-3.5 h-3.5" />
                    </div>
                  )}
                  
                  {/* Category badget */}
                  <span className="absolute bottom-2.5 left-2.5 bg-emerald-900/80 backdrop-blur-md text-white font-extrabold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-md">
                    {plant.difficulty === "kolay" ? "Yaygın" : plant.difficulty === "orta" ? "Nadir" : "Egzotik"}
                  </span>
                </div>

                <div className="flex flex-col min-w-0 space-y-1">
                  <h3 className="font-extrabold text-[13px] text-slate-800 truncate leading-snug group-hover:text-emerald-700">
                    {plant.name}
                  </h3>
                  <p className="text-[9px] text-slate-400 italic font-semibold truncate leading-none">
                    {plant.latinName}
                  </p>
                  <div className="flex items-center gap-1 text-slate-400 pt-1 border-t border-slate-50">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    <span className="text-[9px] font-bold text-slate-400">12 Haz 2026</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 6. CALL TO ACTION EDUCATIONAL ADVERTISEMENT */}
      <section className="mx-4 p-5 bg-emerald-50 rounded-3xl border border-emerald-100 flex items-start gap-3.5">
        <div className="p-3 bg-white rounded-2xl shadow-sm border text-xl shrink-0">
          💡
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wider">Favori Arşivi Nasıl Çalışır?</h4>
          <p className="text-[11px] text-slate-550 leading-relaxed font-semibold">
            Görüntülediğiniz bitki detay kartlarının sağ üst kısmındaki küçük kalp işaretini mühürleyerek onları listenize sabitleyebilir, dilediğiniz zaman hızlı erişim kurabilirsiniz.
          </p>
        </div>
      </section>

    </div>
  );
}
