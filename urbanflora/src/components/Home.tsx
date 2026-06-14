import React, { useState, useMemo } from "react";
import { UserProgress, Plant, Discovery } from "../types";
import { PLANTS_DATA } from "../data/plants";
import { 
  Sparkles, 
  Trophy, 
  Bell, 
  Navigation, 
  ArrowRight, 
  Eye, 
  Star, 
  ChevronRight, 
  Search, 
  BookOpen, 
  Sprout, 
  TrendingUp, 
  Compass,
  Volume2,
  Heart
} from "lucide-react";

interface HomeProps {
  userProgress: UserProgress | null;
  userDiscoveries: Discovery[];
  onNavigateToTab: (tab: string) => void;
  onSelectPlant: (plantId: string) => void;
}

const BOTANICAL_TIPS = [
  { id: 1, title: "Deve Tabanı Bakımı", desc: "Deve tabanı (Monstera deliciosa) dolaylı parlak ışığı sever. Doğrudan güneş ışığı yapraklarını kurutabilir. Toprak nemini parmağınızla kontrol edip sulama yapmalısınız.", category: "Ev Florası" },
  { id: 2, title: "Kentsel Oksijen", desc: "Şehirlerimizde yeşil alanların korunması, mikroklimayı düzenleyerek yaz sıcaklıklarını 2-4 derece azaltır. Her fidan kentsel nefes demektir.", category: "Ekoloji" },
  { id: 3, title: "Japon Kirazı Esintisi", desc: "Sakura ağaçları ilkbaharda çiçek açarak böcek popülasyonlarına besin kaynağı olur. Şehir peyzajında polen döngüsünü güçlendirirler.", category: "Dış Mekan" },
  { id: 4, title: "Paşa Kılıcı Filtrasyonu", desc: "Sansevieria bitkisi, geceleri oksijen salgılayan nadir bitkilerdendir. Karbonmonoksit ve benzen elementlerini havadan süzer.", category: "Hava Kalitesi" }
];

export default function Home({ userProgress, userDiscoveries, onNavigateToTab, onSelectPlant }: HomeProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [showNotificationCount, setShowNotificationCount] = useState(2);
  const [isTipSwapping, setIsTipSwapping] = useState(false);

  // Dynamic greetings based on time
  const welcomeGreeting = useMemo(() => {
    const hours = new Date().getHours();
    if (hours < 12) return "Günaydın";
    if (hours < 18) return "Tünaydın";
    return "İyi Akşamlar";
  }, []);

  // Filter the plants listed as featured
  const featuredPlants = useMemo(() => {
    return PLANTS_DATA.filter(p => ["devetabani", "keman_yaprakli_incir", "pasa_kilic"].includes(p.id));
  }, []);

  // Filter search queries
  const searchedPlants = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return PLANTS_DATA.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.latinName.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 4);
  }, [searchQuery]);

  // Unique scanned types
  const uniqueScannedTypesCount = useMemo(() => {
    return new Set(userDiscoveries.map(d => d.plantId)).size;
  }, [userDiscoveries]);

  // Total discoveries baseline logic
  const totalDiscoveriesCount = useMemo(() => {
    const baseline = userProgress?.points ? Math.floor(userProgress.points / 17.25) : 142;
    return baseline + uniqueScannedTypesCount;
  }, [userProgress, uniqueScannedTypesCount]);

  const handleNextTip = () => {
    setIsTipSwapping(true);
    setTimeout(() => {
      setCurrentTipIndex((prev) => (prev + 1) % BOTANICAL_TIPS.length);
      setIsTipSwapping(false);
    }, 200);
  };

  const handleClearNotifications = () => {
    setShowNotificationCount(0);
  };

  return (
    <div className="space-y-6 pb-28 animate-slide-up text-slate-800">
      
      {/* 1. APP HERO HEADER BAR */}
      <header className="flex justify-between items-center px-4 py-4 bg-white/95 backdrop-blur-md sticky top-0 z-45 border-b border-slate-100 rounded-b-2xl shadow-xs">
        <div className="flex items-center gap-3">
          <div className="relative cursor-pointer" onClick={() => onNavigateToTab("profile")}>
            <img 
              alt="Profil Avatar" 
              className="w-11 h-11 rounded-2xl border-2 border-emerald-500 shadow-md object-cover transition-transform hover:scale-105" 
              src={localStorage.getItem("urbanflora_custom_avatar") || "https://lh3.googleusercontent.com/aida-public/AB6AXuDS-Hmlyh9p1Op8NEnUdCGMysHJlOGer7crwiGIKeVJrRAUjyXLkPOGPAgiFytMv_zTufkLGX6vbZB0OKyk138inUH3f6SUWmMOZxUWzM9c3Po037cV3TFcOcvhLoQsVZ_OWj_9VsDKRUY4olOE4qYcJnr667eT9eJ932zqFMFOU9Ro8M9BPl3lUhqqUUcQFpZ6Ix_qguqGrId0kSrPhbWRTCjaxTKlkj9PFaudsE3mw_Op1tGkis0"}
            />
            <div className="absolute -bottom-1 -right-1 bg-emerald-700 text-emerald-100 text-[8px] font-black px-1.5 py-0.5 rounded-full border border-white shadow-sm">
              SEVİYE {userProgress?.level || 12}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{welcomeGreeting},</p>
            <h2 className="font-extrabold text-md text-emerald-900 leading-tight">
              {userProgress?.displayName?.split(" ")[0] || "Caner"} 👋
            </h2>
          </div>
        </div>

        <button 
          onClick={() => onNavigateToTab("profile")}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-100/80 text-slate-500 hover:bg-slate-100 transition-colors relative cursor-pointer active:scale-95"
          title="Bildirim Odası"
        >
          <Bell className="w-5 h-5 text-slate-600" />
          {showNotificationCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white font-extrabold text-[9px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
              {showNotificationCount}
            </span>
          )}
        </button>
      </header>

      {/* 2. FLOWERY BOTANICAL BANNER (Pictorial & Vivid) */}
      <section className="px-4">
        <div className="relative h-44 rounded-3xl overflow-hidden shadow-lg border border-pink-100/30 group">
          <img 
            src="https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1000&q=80" 
            alt="Botanik Çiçek Bahçesi"
            className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700 brightness-[0.85] contrast-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-black/20 to-transparent flex flex-col justify-end p-5">
            <span className="text-[9px] font-black uppercase tracking-widest text-pink-300 bg-pink-900/45 px-2.5 py-1 rounded-full w-fit border border-pink-400/25 mb-1">
              🌸 Bahar Esintisi Aktif
            </span>
            <h3 className="text-white text-base font-black tracking-tight drop-shadow-sm">
              Rengarenk Şehir Doğasını Keşfet
            </h3>
            <p className="text-[11px] text-emerald-100/90 font-medium leading-relaxed">
              Çevrendeki çiçekleri fotoğraflayarak eşsiz kentsel florayı mühürle!
            </p>
          </div>
          <div className="absolute top-3 right-3 text-2xl filter drop-shadow-md animate-gentle-sway">💮</div>
        </div>
      </section>

      {/* 3. LIVE SEARCH BAR */}
      <section className="px-4">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 text-slate-400 w-5 h-5" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Bitki türü veya Latince isim ara... (ör. Deve Tabanı)"
            className="w-full bg-white hover:bg-slate-50/70 focus:bg-white focus:outline-emerald-800 focus:ring-1 focus:ring-emerald-800 pl-11 pr-10 py-3.5 rounded-2xl text-xs font-bold border border-slate-150 shadow-xs duration-300"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-3.5 text-[11px] font-bold text-slate-400 hover:text-slate-600 uppercase pr-1"
            >
              Temizle
            </button>
          )}
        </div>

        {/* Live Search queries dropdown items list */}
        {searchQuery.trim() !== "" && (
          <div className="mt-2.5 bg-white border border-slate-150 rounded-2xl shadow-xl overflow-hidden divide-y divide-slate-100 animate-fade-in z-50 relative">
            <div className="px-4 py-2 bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-400 flex justify-between items-center">
              <span>Arama Sonuçları</span>
              <span>{searchedPlants.length} Tür</span>
            </div>
            {searchedPlants.length === 0 ? (
              <div className="px-4 py-5 text-center text-xs text-slate-500 font-semibold leading-relaxed">
                Bitki türü bulunamadı. Lütfen başka bir kelime deneyin ya da kentsel tarayıcıyı kullanın. 🌱
              </div>
            ) : (
              searchedPlants.map((plant) => (
                <div 
                  key={plant.id}
                  onClick={() => {
                    onSelectPlant(plant.id);
                    setSearchQuery("");
                  }}
                  className="px-4 py-3 flex items-center justify-between hover:bg-emerald-50/40 cursor-pointer duration-200 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img src={plant.imageUrl} alt={plant.name} className="w-9 h-9 object-cover rounded-lg border shadow-xs" />
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-800">{plant.name}</h4>
                      <p className="text-[10px] text-slate-400 italic font-semibold">{plant.latinName}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-emerald-700 stroke-[2.5]" />
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* 3. CORE ADAPTIVE STATS BENTO BANNERS */}
      <section className="px-4 grid grid-cols-2 gap-35">
        <div 
          onClick={() => onNavigateToTab("collection")}
          className="col-span-2 p-5.5 rounded-3xl bg-emerald-700 text-white shadow-xl shadow-emerald-800/10 relative overflow-hidden active:scale-98 cursor-pointer transition-transform group"
        >
          <div className="relative z-10 flex justify-between items-end">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/20 rounded-full text-[9px] font-bold uppercase tracking-widest text-emerald-100">
                <Compass className="w-3.5 h-3.5 text-emerald-355" />
                ŞEHİR FLORASI LİSTESİ
              </span>
              <p className="text-3xl font-black mt-2 leading-none flex items-baseline gap-1.5">
                {totalDiscoveriesCount} <span className="text-sm font-medium text-emerald-200">farklı tür</span>
              </p>
              <p className="text-[11px] text-emerald-100 leading-normal font-semibold max-w-[90%]">
                Şehir sınırlarında keşfedilen toplam flora arşivi. Dokunarak koleksiyonu gör.
              </p>
            </div>
            <div className="bg-white/10 p-2.5 rounded-full border border-white/5 shrink-0 group-hover:bg-white/20 duration-200">
              <ArrowRight className="w-5 h-5 stroke-[2.5]" />
            </div>
          </div>
          <div className="absolute -right-8 -bottom-10 w-36 h-36 bg-emerald-600/30 rounded-full blur-2xl"></div>
        </div>

        {/* Points box */}
        <div className="bg-linear-to-br from-amber-50/70 to-rose-50/40 p-5 border border-amber-100 rounded-2xl flex flex-col justify-between h-28.5 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
          <div className="flex justify-between items-start z-10">
            <div className="p-2 bg-amber-100 rounded-xl">
              <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
            </div>
            <span className="text-[9px] font-extrabold text-amber-800 bg-amber-100/85 px-2 py-0.5 rounded-md uppercase tracking-wide">Puan</span>
          </div>
          <div className="z-10">
            <p className="text-xl font-black text-amber-950 leading-none">
              {(userProgress?.points || 2450).toLocaleString()} <span className="text-xs text-amber-700 font-bold uppercase">Puan</span>
            </p>
            <p className="text-[10px] text-amber-600/80 font-bold mt-1">Gelişim Seviyesi Birimi</p>
          </div>
          <span className="absolute -right-2 -bottom-2 text-4xl opacity-15 group-hover:scale-110 duration-300">🌻</span>
        </div>

        {/* Badges Box */}
        <div className="bg-linear-to-br from-purple-50/70 to-emerald-50/40 p-5 border border-purple-100 rounded-2xl flex flex-col justify-between h-28.5 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
          <div className="flex justify-between items-start z-10">
            <div className="p-2 bg-purple-100 rounded-xl">
              <Trophy className="w-5 h-5 fill-purple-500 text-purple-500" />
            </div>
            <span className="text-[9px] font-extrabold text-purple-800 bg-purple-100/85 px-2 py-0.5 rounded-md uppercase tracking-wide">Rozet</span>
          </div>
          <div className="z-10">
            <p className="text-xl font-black text-purple-950 leading-none">
              {userProgress?.badgesCount || "18"} <span className="text-xs text-purple-700 font-bold uppercase">Tane</span>
            </p>
            <p className="text-[10px] text-purple-600/80 font-bold mt-1">Kazanılan Başarı Nişanı</p>
          </div>
          <span className="absolute -right-2 -bottom-2 text-4xl opacity-15 group-hover:scale-110 duration-300">🪻</span>
        </div>
      </section>

      {/* 4. CLINICAL DAILY EDUCATION TIPS BAR (SWAPPABLE!) */}
      <section className="px-4">
        <div className="bg-linear-to-br from-amber-50 to-orange-50/70 border border-amber-200/50 rounded-3xl p-5 shadow-xs relative overflow-hidden flex flex-col gap-3">
          <div className="flex justify-between items-center z-10">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-amber-700" />
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-800">GÜNÜN EKOLOJİ KARTI</span>
            </div>
            <span className="text-[8px] font-extrabold uppercase px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md">
              {BOTANICAL_TIPS[currentTipIndex].category}
            </span>
          </div>

          <div className={`z-10 transition-all duration-300 ${isTipSwapping ? "opacity-0 translate-x-2" : "opacity-100 translate-x-0"}`}>
            <h4 className="text-xs font-black text-slate-800 tracking-tight leading-snug">
              {BOTANICAL_TIPS[currentTipIndex].title}
            </h4>
            <p className="text-[11px] text-slate-600 leading-relaxed font-semibold mt-1">
              {BOTANICAL_TIPS[currentTipIndex].desc}
            </p>
          </div>

          <div className="z-10 flex justify-between items-center pt-1.5 border-t border-amber-150/40 mt-1">
            <p className="text-[10px] text-slate-400 font-medium">Uzman Botanik Heyeti</p>
            <button 
              type="button"
              onClick={handleNextTip}
              className="px-3.5 py-1.5 bg-white hover:bg-amber-100/50 text-amber-900 border border-amber-200 rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
            >
              Sonraki İpucu ⚡
            </button>
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE DAILY QUEST BLOCK */}
      <section className="px-4 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-black text-slate-800 tracking-tight">🌸 Günlük Kâşif Görevi</h3>
          <span className="text-[10px] text-pink-700 font-extrabold bg-pink-50 px-2.5 py-1 rounded-md uppercase tracking-wider border border-pink-100">
            YENİLENME: 14sa
          </span>
        </div>
        
        <div className="p-5.5 rounded-3xl border border-emerald-100 bg-linear-to-b from-emerald-50/60 to-pink-50/40 shadow-sm flex flex-col gap-4 relative overflow-hidden group">
          {/* Subtle background flowers */}
          <div className="absolute right-3 top-3 text-3xl opacity-10 pointer-events-none select-none group-hover:rotate-12 duration-500">🌸</div>
          <div className="flex items-start justify-between z-10">
            <div className="space-y-1">
              <h4 className="text-sm font-extrabold text-slate-800">Çevre Florasını Mühürle 🏵️</h4>
              <p className="text-xs text-slate-400 font-semibold leading-normal">
                Kentsel haritayı gezerek veya tarayıcı kullanarak 3 farklı bitki türü arşivle.
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-700">
              <Sprout className="w-5 h-5" />
            </div>
          </div>

          {/* Progress bar calculated dynamically */}
          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-extrabold text-slate-500">
              <span>Görev İlerlemesi</span>
              <span className="text-emerald-700">
                {Math.min(3, 2 + uniqueScannedTypesCount)} / 3 Tür
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-[2px] shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-pink-500 rounded-full transition-all duration-800"
                style={{ width: `${Math.min(100, Math.floor(((2 + uniqueScannedTypesCount) / 3) * 100))}%` }}
              ></div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1 border-t border-slate-50">
            <div className="px-3 py-1 rounded-xl bg-purple-50 text-purple-700 font-black text-[10px] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 fill-purple-500" />
              +150 XP
            </div>
            <div className="px-3 py-1 rounded-xl bg-amber-50 text-amber-700 font-black text-[10px] flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              Nadir Rozet Hakları
            </div>
          </div>
        </div>
      </section>

      {/* 6. RECENT DISCOVERIES HORIZONTAL PANNING */}
      <section className="px-4 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-black text-slate-800 tracking-tight">Kentsel Sıcak Noktalar</h3>
          <button 
            onClick={() => onNavigateToTab("collection")}
            className="text-xs text-emerald-700 font-extrabold flex items-center gap-0.5 cursor-pointer hover:underline"
          >
            Kataloğu Gör <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none snap-x">
          {featuredPlants.map((plant) => (
            <div 
              key={plant.id} 
              onClick={() => onSelectPlant(plant.id)}
              className="min-w-[175px] max-w-[175px] snap-start bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs hover:shadow-md active:scale-95 transition-all cursor-pointer group"
            >
              <div className="h-36 relative">
                <img 
                  alt={plant.name}
                  className="w-full h-full object-cover group-hover:scale-105 duration-500 transition-transform" 
                  src={plant.imageUrl}
                />
                <div className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-white/95 backdrop-blur-md rounded-full text-[9px] font-black text-slate-700 flex items-center gap-1 shadow-md">
                  <Navigation className="w-3" />
                  {plant.distance}
                </div>
              </div>
              <div className="p-3.5 space-y-0.5">
                <h4 className="font-extrabold text-xs text-slate-800 truncate leading-tight group-hover:text-emerald-750">
                  {plant.name}
                </h4>
                <p className="text-[9px] text-slate-400 italic font-semibold truncate">
                  {plant.latinName}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. LIVE USER DISCOVERIES REAL DURATION FEED */}
      {userDiscoveries.length > 0 && (
        <section className="px-4 space-y-3">
          <h3 className="text-sm font-black text-slate-800 tracking-tight">Senin Canlı Arşivin</h3>
          <div className="space-y-2.5">
            {userDiscoveries.slice(0, 3).map((disc) => (
              <div 
                key={disc.id} 
                onClick={() => onSelectPlant(disc.plantId)}
                className="flex items-center gap-3.5 p-3.5 bg-white border border-slate-100 rounded-2xl cursor-pointer hover:bg-slate-50/70 hover:shadow-sm active:scale-[0.99] transition-all"
              >
                <img 
                  src={disc.photoUrl || "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=400&q=80"} 
                  alt={disc.plantName}
                  className="w-13 h-13 object-cover rounded-xl border shadow-xs"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-black text-slate-800 truncate leading-snug">{disc.plantName}</h4>
                  <p className="text-[10px] text-slate-405 italic font-semibold truncate leading-none mt-0.5">{disc.latinName}</p>
                  <p className="text-[9px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-md mt-1.5 w-fit">Veritabanında Güvende</p>
                </div>
                <div className="text-right shrink-0 pr-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Tarih</span>
                  <p className="text-xs font-black text-slate-700">
                    {new Date(disc.discoveredAt).toLocaleDateString("tr-TR")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Live community visual layout */}
      <section className="px-4">
        <div className="bg-slate-900 text-slate-100 p-5 rounded-3xl space-y-2 relative overflow-hidden">
          <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">🔍 GPS Sinyal Uyarıcısı</h4>
          <p className="text-[11px] text-slate-350 leading-relaxed font-semibold">
            Şehir haritalarında nadir bitkiler yakalamak için GPS konum servisiniz etkindir. Tarayıcı üzerinden bitki fotoğrafları çektiğinizde lokasyon otomatik mühürlenecektir.
          </p>
          <div className="absolute right-0 bottom-0 translate-x-5 translate-y-5 w-24 h-24 bg-emerald-900/30 rounded-full blur-xl"></div>
        </div>
      </section>

    </div>
  );
}
