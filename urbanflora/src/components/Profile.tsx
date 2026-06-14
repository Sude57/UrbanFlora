import React, { useState, useEffect } from "react";
import { UserProgress, Achievement } from "../types";
import { ACHIEVEMENTS_DATA } from "../data/plants";
import { 
  Award, 
  MapPin, 
  ChevronRight, 
  Compass, 
  Trophy, 
  BarChart2, 
  User, 
  LogOut,
  Bell,
  Settings,
  Save,
  Sparkles,
  Check,
  ChevronLeft,
  Trash2,
  Shield,
  Eye,
  Flame,
  Heart,
  Share2,
  Info,
  ArrowLeft,
  Send,
  Volume2
} from "lucide-react";
import { updateUserProfile } from "../services/dbService";
import { auth } from "../firebase";

interface ProfileProps {
  userProgress: UserProgress | null;
  totalDiscoveriesCount: number;
  onSelectAchievement: (achievementId: string) => void;
  onLogout: () => void;
  onRefreshProfile?: () => void;
}

const AVATAR_OPTIONS = [
  { id: "avatar_1", url: "https://lh3.googleusercontent.com/aida-public/AB6AXuDS-Hmlyh9p1Op8NEnUdCGMysHJlOGer7crwiGIKeVJrRAUjyXLkPOGPAgiFytMv_zTufkLGX6vbZB0OKyk138inUH3f6SUWmMOZxUWzM9c3Po037cV3TFcOcvhLoQsVZ_OWj_9VsDKRUY4olOE4qYcJnr667eT9eJ932zqFMFOU9Ro8M9BPl3lUhqqUUcQFpZ6Ix_qguqGrId0kSrPhbWRTCjaxTKlkj9PFaudsE3mw_Op1tGkis0", label: "Altın Kâşif" },
  { id: "avatar_2", url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80", label: "Bahar Elçisi" },
  { id: "avatar_3", url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80", label: "Orman Bekçisi" },
  { id: "avatar_4", url: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80", label: "Usta Botanikçi" },
  { id: "avatar_5", url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80", label: "Yeşil Şehir Rehberi" },
  { id: "avatar_6", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80", label: "Ekoloji Dehası" },
];

export default function Profile({ 
  userProgress, 
  totalDiscoveriesCount, 
  onSelectAchievement, 
  onLogout,
  onRefreshProfile 
}: ProfileProps) {
  // Current active overlay screens
  const [activeModal, setActiveModal] = useState<"none" | "notifications" | "leaderboard" | "settings">("none");

  // Notifications live state
  const [notifications, setNotifications] = useState([
    { id: 1, title: "Yeni Rozet Kazanıldı!", desc: "İlk kez nadir bir Japon Kiraz Çiçeği taradınız. +150 XP kazanıldı.", time: "2 saat önce", read: false, type: "badge" },
    { id: 2, title: "Haftalık Lig Canlandı!", desc: "Şehir Kaşifleri liginde 4. sıraya tırmandınız. Liderliği ele geçirmenize çok az kaldı!", time: "5 saat önce", read: false, type: "leaderboard" },
    { id: 3, title: "Flora Doğrulaması Onaylandı", desc: "Devetabanı keşif bildiriminiz topluluk heyeti tarafından mühürlendi.", time: "1 gün önce", read: true, type: "verify" },
    { id: 4, title: "Topluluğa Hoş Geldiniz!", desc: "UrbanFlora kentsel ekoloji takip sisteminin lisanslı üyesi oldunuz.", time: "3 gün önce", read: true, type: "welcome" },
  ]);

  // Settings inputs
  const [tempDisplayName, setTempDisplayName] = useState(userProgress?.displayName || "Caner Yıldız");
  const [tempEmail, setTempEmail] = useState(userProgress?.email || "caner@example.com");
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState(() => {
    return localStorage.getItem("urbanflora_custom_avatar") || AVATAR_OPTIONS[0].url;
  });
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Leaderboard data
  const [leaderboard, setLeaderboard] = useState([
    { rank: 1, name: "Selin Uzun", xp: 3750, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80", isMe: false, title: "🌿 Flora Master", claps: 12 },
    { rank: 2, name: "Arda Koç", xp: 3200, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80", isMe: false, title: "🌳 Ağaç Kurdu", claps: 8 },
    { rank: 3, name: "Elif Demir", xp: 2980, avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&q=80", isMe: false, title: "🌸 Çiçek Doçenti", claps: 15 },
    { rank: 4, name: userProgress?.displayName || "Caner Yıldız", xp: userProgress?.xp || 2450, avatar: selectedAvatarUrl, isMe: true, title: "🏆 Altın Kâşif", claps: 4 },
    { rank: 5, name: "Mert Yılmaz", xp: 2100, avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80", isMe: false, title: "🌱 Yeni Filiz", claps: 3 },
  ]);

  // Achievement Tab Filters: "all" | "unlocked" | "locked"
  const [achFilter, setAchFilter] = useState<"all" | "unlocked" | "locked">("all");

  const activeXp = userProgress?.xp || 2450;
  const targetXp = 3000;
  const xpPercent = Math.min(100, Math.floor((activeXp / targetXp) * 100));
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (userProgress) {
      setTempDisplayName(userProgress.displayName);
      setTempEmail(userProgress.email);
    }
  }, [userProgress]);

  // Sync avatar to the leaderboard name dynamically
  useEffect(() => {
    setLeaderboard(prev => prev.map(p => {
      if (p.isMe) {
        return {
          ...p,
          name: userProgress?.displayName || "Caner Yıldız",
          avatar: selectedAvatarUrl,
          xp: userProgress?.xp || 2450
        };
      }
      return p;
    }));
  }, [userProgress, selectedAvatarUrl]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Notification actions
  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    triggerToast("Tüm bildirimler okundu olarak işaretlendi.");
  };

  const clearNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const toggleSingleRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  // Clap/Salute leaderboard competitor
  const handleClapCompetitor = (rank: number, name: string) => {
    setLeaderboard(prev => prev.map(item => {
      if (item.rank === rank) {
        return { ...item, claps: item.claps + 1 };
      }
      return item;
    }));
    triggerToast(`${name} tebrik edildi! Topluluk saygısı gönderildi. ✨`);
  };

  // Save Settings Customizations
  const handleSaveSettings = async () => {
    setIsSaving(true);
    const userId = auth.currentUser?.uid || "demo-user-123";

    try {
      // 1. Save profile updates to database/localStorage
      await updateUserProfile(userId, {
        displayName: tempDisplayName,
        email: tempEmail
      });

      // 2. Cache customized avatar url locally
      localStorage.setItem("urbanflora_custom_avatar", selectedAvatarUrl);

      // 3. Trigger refreshing UI components
      if (onRefreshProfile) {
        onRefreshProfile();
      }

      setIsSaving(false);
      setActiveModal("none");
      triggerToast("Profil ayarları başarıyla güncellendi! 🌱");
    } catch (err) {
      console.error(err);
      setIsSaving(false);
      triggerToast("Profil kaydedilirken bir hata oluştu.");
    }
  };

  // Filter achievements data dynamically
  const filteredAchievements = ACHIEVEMENTS_DATA.filter((ach) => {
    if (achFilter === "all") return true;
    
    // For demo/aesthetic purposes: ilk_kesif is unlocked, others locked based on profile levels
    const isUnlocked = ach.id === "ilk_kesif" || (userProgress && userProgress.level > 5 && ach.id === "botanik_meraklisi");
    
    if (achFilter === "unlocked") return isUnlocked;
    if (achFilter === "locked") return !isUnlocked;
    return true;
  });

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-800 pb-28 pt-4 animate-slide-up">
      
      {/* Dynamic Tiny floating notification Toast banner */}
      {toastMessage && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 backdrop-blur-md text-white font-extrabold text-xs px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-850 animate-bounce transition-all duration-300">
          <Sparkles className="w-4 h-4 text-emerald-400 fill-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Profile Header Buttons Bar */}
      <section className="px-4 flex justify-between items-center mb-2">
        <h1 className="text-xl font-black text-slate-800 tracking-tight">Kişisel Arşiv</h1>
        <div className="flex items-center gap-2">
          {/* Notifications Trigger */}
          <button 
            onClick={() => setActiveModal("notifications")}
            className="w-10 h-10 bg-white border border-slate-100 rounded-full flex items-center justify-center relative cursor-pointer hover:bg-slate-50 transition-colors shadow-xs active:scale-95"
            title="Bildirimler"
          >
            <Bell className="w-5 h-5 text-slate-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white font-black text-[9px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Settings Trigger */}
          <button 
            onClick={() => setActiveModal("settings")}
            className="w-10 h-10 bg-white border border-slate-100 rounded-full flex items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors shadow-xs active:scale-95"
            title="Ayarlar"
          >
            <Settings className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </section>

      {/* 1. Header Profile segment */}
      <section className="flex flex-col items-center text-center space-y-3 px-4 pt-1">
        <div className="relative p-1">
          <div className="absolute inset-0 border-3 border-emerald-500 rounded-3xl animate-pulse opacity-25"></div>
          <div className="relative w-28 h-28 rounded-3xl overflow-hidden border-3 border-emerald-500 shadow-2xl">
            <img 
              alt="Kullanıcı Profili" 
              className="w-full h-full object-cover transition-transform hover:scale-105 duration-300"
              src={selectedAvatarUrl} 
            />
          </div>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-950 px-3.5 py-1 rounded-full shadow-lg border border-white flex items-center gap-1.5 whitespace-nowrap text-[10px] font-extrabold uppercase tracking-wider scale-105">
            <Trophy className="w-3.5 h-3.5 fill-amber-950 text-amber-950" />
            Altın Kâşif
          </div>
        </div>
        
        <div className="pt-2">
          <div className="flex items-center justify-center gap-1.5">
            <h2 className="text-xl font-extrabold text-slate-800 leading-tight">
              {userProgress?.displayName || "Caner Yıldız"}
            </h2>
            <Award className="w-5 h-5 text-emerald-600 fill-emerald-100" />
          </div>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1.5 flex items-center justify-center gap-2">
            <span>{userProgress?.email || "caner@example.com"}</span>
            <span className="text-slate-200">•</span>
            <span className="text-emerald-700 bg-emerald-50/70 px-2 py-0.5 rounded-md font-extrabold">SEVİYE {userProgress?.level || 12}</span>
          </p>
        </div>
      </section>

      {/* 2. Bento Stats & Level Progress Gauges */}
      <section className="px-4 grid grid-cols-2 gap-3 mt-6">
        <div className="bg-white p-4.5 border border-slate-100 rounded-2xl flex flex-col justify-between h-28 shadow-sm hover:shadow-md transition-shadow">
          <Compass className="w-5 h-5 text-emerald-600" />
          <div>
            <p className="text-2xl font-black text-slate-800 leading-none">{totalDiscoveriesCount}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1.5">Katalog Türleri</p>
          </div>
        </div>

        <div className="bg-white p-4.5 border border-slate-100 rounded-2xl flex flex-col justify-between h-28 shadow-sm hover:shadow-md transition-shadow">
          <Trophy className="w-5 h-5 text-purple-600 fill-purple-100" />
          <div>
            <p className="text-2xl font-black text-slate-800 leading-none">{userProgress?.badgesCount || "18"}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1.5">Başarı Rozeti</p>
          </div>
        </div>

        {/* XP Slider progress */}
        <div className="col-span-2 bg-white p-5 border border-slate-100 rounded-2xl space-y-3.5 shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mevcut Seviye İlerlemesi</p>
              <p className="text-lg font-black text-slate-800 leading-none">
                {activeXp.toLocaleString()} / {targetXp.toLocaleString()} <span className="text-xs text-slate-400 font-bold uppercase">XP</span>
              </p>
            </div>
            <p className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md">Seviye 13'e Az Kaldı</p>
          </div>
          <div className="h-4 bg-slate-100 rounded-full overflow-hidden shadow-inner p-[2px]">
            <div 
              className="h-full bg-linear-to-r from-emerald-500 to-emerald-700 rounded-full transition-all duration-800"
              style={{ width: `${xpPercent}%` }}
            ></div>
          </div>
        </div>
      </section>

      {/* Leaderboard Fast Access Card */}
      <section className="px-4 mt-6">
        <div 
          onClick={() => setActiveModal("leaderboard")}
          className="w-full bg-emerald-700 text-white p-5 rounded-3xl flex items-center justify-between shadow-xl shadow-emerald-700/10 active:scale-98 transition-all cursor-pointer relative overflow-hidden group"
        >
          <div className="z-10 space-y-2">
            <div className="flex items-center gap-1 px-2.5 py-1 bg-white/20 rounded-full text-[9px] font-bold uppercase tracking-wider w-fit">
              <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              TOPLULUK LİGİ
            </div>
            <h3 className="text-lg font-bold">Haftalık Sıralama</h3>
            <p className="text-xs text-emerald-100 font-medium">Yerel ekoloji severler liginde <strong className="font-extrabold text-amber-300">4.</strong> sıradasın!</p>
          </div>
          <div className="z-10 flex items-center justify-center bg-white/20 p-3 rounded-full border border-white/10 group-hover:bg-white/30 duration-200">
            <ChevronRight className="w-6 h-6 stroke-[3]" />
          </div>
          {/* Background decorative blob */}
          <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-emerald-600 rounded-full blur-2xl opacity-40"></div>
        </div>
      </section>

      {/* 3. Achievements Filter Tabs */}
      <section className="px-4 mt-8 space-y-4">
        <div className="flex justify-between items-center text-slate-800">
          <h3 className="font-extrabold text-md">Başarılar & Madalyalar</h3>
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">{filteredAchievements.length} Rozet</span>
        </div>

        {/* Filter Navigation buttons */}
        <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
          <button 
            type="button" 
            onClick={() => setAchFilter("all")}
            className={`flex-1 text-center py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              achFilter === "all" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Tümü
          </button>
          <button 
            type="button" 
            onClick={() => setAchFilter("unlocked")}
            className={`flex-1 text-center py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              achFilter === "unlocked" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Açılanlar
          </button>
          <button 
            type="button" 
            onClick={() => setAchFilter("locked")}
            className={`flex-1 text-center py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              achFilter === "locked" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Kilitliler
          </button>
        </div>

        {/* Achievements list */}
        {filteredAchievements.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-2xl p-8 text-center text-slate-450 text-xs">
            Seçilen kritere uygun başarım rozeti bulunmamaktadır.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredAchievements.map((ach) => {
              const isNadir = ach.category === "nadir";
              // Demo unlock criteria
              const isUnlocked = ach.id === "ilk_kesif" || (userProgress && userProgress.level > 5 && ach.id === "botanik_meraklisi");
              
              return (
                <div 
                  key={ach.id} 
                  onClick={() => onSelectAchievement(ach.id)}
                  className={`group bg-white p-4.5 rounded-2xl border border-slate-100 shadow-xs flex flex-col items-center text-center space-y-3 cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-300 relative ${
                    isNadir ? "border-amber-400/50 outline-2 bg-amber-50/20" : ""
                  } ${!isUnlocked ? "opacity-60 grayscale bg-slate-50/60" : ""}`}
                >
                  {isNadir && (
                    <span className="absolute top-0 right-0 bg-amber-400 text-amber-950 font-bold text-[8px] uppercase px-2 py-0.5 rounded-bl-xl tracking-wider">
                      Nadir
                    </span>
                  )}
                  
                  <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center text-2.5xl shadow-inner group-hover:bg-slate-100 duration-200">
                    {ach.icon}
                  </div>

                  <div className="space-y-0.5 w-full">
                    <p className="text-xs font-extrabold text-slate-800 leading-snug truncate group-hover:text-emerald-700">
                      {ach.title}
                    </p>
                    <p className="text-[10px] text-slate-400 leading-tight truncate">
                      {isUnlocked ? ach.description : "Kilitli • Seviye Gereksinimi"}
                    </p>
                  </div>

                  <div className="pt-1 w-full">
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${
                      isUnlocked ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"
                    }`}>
                      {isUnlocked ? "Mühürlendi" : "Açılmadı"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Logout Action segment */}
      <section className="px-4 mt-8">
        <button 
          onClick={onLogout}
          className="w-full bg-red-50 text-red-700 hover:bg-red-100 py-4.5 rounded-2xl border border-red-200/50 text-xs font-bold text-center flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Oturumu Kapat (Çıkış Yap)
        </button>
      </section>


      {/* ======================================= */}
      {/* OVERLAY MODAL 1: NOTIFICATIONS HUB     */}
      {/* ======================================= */}
      {activeModal === "notifications" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center">
          <div className="bg-white w-full max-w-lg rounded-t-[32px] max-h-[85vh] overflow-y-auto pb-10 shadow-3xl animate-slide-up border-t border-slate-100">
            {/* Header tab line */}
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto my-4 cursor-pointer" onClick={() => setActiveModal("none")} />
            
            <div className="px-5 py-2 flex justify-between items-center border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-700" />
                <h3 className="text-lg font-black text-slate-800">Bildirim Merkezi</h3>
              </div>
              <div className="flex gap-2">
                {notifications.length > 0 && (
                  <button 
                    onClick={markAllRead}
                    className="text-[11px] font-extrabold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Tümünü Okundu Say
                  </button>
                )}
                <button 
                  onClick={() => setActiveModal("none")}
                  className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full cursor-pointer hover:bg-slate-200"
                >
                  Kapat
                </button>
              </div>
            </div>

            {/* Notification content */}
            <div className="p-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <span className="text-3xl">📭</span>
                  <p className="text-xs font-bold uppercase tracking-wider">Aktif bildirim bulunamadı.</p>
                  <p className="text-[10px] text-slate-400">Yeni bir bitki taradığınızda veya rozet mühürlediğinizde anlık haberdar edileceksiniz.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div 
                    key={n.id}
                    className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col gap-2 relative ${
                      n.read 
                        ? "bg-slate-50/70 border-slate-100 text-slate-500" 
                        : "bg-emerald-500/5 border-emerald-500/10 text-slate-800 shadow-xs"
                    }`}
                  >
                    {/* Unread dot indicator */}
                    {!n.read && (
                      <span className="absolute top-4 right-4 w-2 h-2 bg-emerald-600 rounded-full" />
                    )}

                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-white shadow-xs border border-slate-100/60 flex items-center justify-center text-lg shrink-0">
                        {n.type === "badge" && "🏆"}
                        {n.type === "leaderboard" && "⚡"}
                        {n.type === "verify" && "🌿"}
                        {n.type === "welcome" && "✨"}
                      </div>
                      <div className="space-y-0.5 leading-snug">
                        <h4 className="font-extrabold text-sm text-slate-800 leading-snug">{n.title}</h4>
                        <p className="text-xs text-slate-500 leading-relaxed font-semibold">{n.desc}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider pt-0.5">{n.time}</p>
                      </div>
                    </div>

                    {/* Single action bars */}
                    <div className="flex justify-end gap-3 pt-2 border-t border-slate-100/50 mt-1">
                      <button 
                        onClick={() => toggleSingleRead(n.id)}
                        className="text-[10px] font-bold text-slate-500 hover:text-emerald-700 hover:underline cursor-pointer"
                      >
                        {n.read ? "Okunmadı İşaretle" : "Okundu Olarak İşaretle"}
                      </button>
                      <button 
                        onClick={() => clearNotification(n.id)}
                        className="text-[10px] font-bold text-red-500 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Sil
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mx-4 p-4.5 bg-slate-50 border border-slate-100 rounded-2xl">
              <p className="text-[10px] leading-relaxed font-bold text-slate-400 uppercase tracking-widest mb-1">💡 Bildirim Yapılandırması</p>
              <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                Sistem bildirimleri, GPS şehir haritası ile entegre çalışır. Farklı alanlarda yeni bitkiler keşfettikçe anlık olarak yeni bilgiler alacaksınız.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* OVERLAY MODAL 2: LIVE LEADERBOARD      */}
      {/* ======================================= */}
      {activeModal === "leaderboard" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center">
          <div className="bg-white w-full max-w-lg rounded-t-[32px] max-h-[85vh] overflow-y-auto pb-10 shadow-3xl animate-slide-up border-t border-slate-100">
            {/* Header tab line */}
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto my-4 cursor-pointer" onClick={() => setActiveModal("none")} />
            
            <div className="px-5 py-2 flex justify-between items-center border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-emerald-700" />
                <h3 className="text-lg font-black text-slate-800">Şehir Liderlik Tablosu</h3>
              </div>
              <button 
                onClick={() => setActiveModal("none")}
                className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full cursor-pointer hover:bg-slate-200"
              >
                Kapat
              </button>
            </div>

            {/* Competitor lists */}
            <div className="p-4 space-y-2.5">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Haftalık Lig Sıralaması (Pazar 23:59 Son)</p>
              
              {leaderboard.map((player) => {
                return (
                  <div 
                    key={player.rank}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all duration-350 ${
                      player.isMe 
                        ? "bg-emerald-700 text-white border-emerald-700 shadow-lg scale-[1.02]" 
                        : "bg-white border-slate-100 text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    {/* Rank badges */}
                    <div className="w-7 h-7 rounded-full flex items-center justify-center font-black text-sm shrink-0">
                      {player.rank === 1 && "🥇"}
                      {player.rank === 2 && "🥈"}
                      {player.rank === 3 && "🥉"}
                      {player.rank > 3 && player.rank}
                    </div>

                    {/* Avatar preview */}
                    <img 
                      src={player.avatar} 
                      alt={player.name}
                      className="w-11 h-11 object-cover rounded-xl border border-white/20"
                    />

                    {/* Identity detailed */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <h4 className="font-extrabold text-sm truncate">{player.name}</h4>
                        {player.isMe && (
                          <span className="bg-white text-emerald-900 text-[8px] font-black uppercase px-2 py-0.5 rounded-full border">SEN</span>
                        )}
                      </div>
                      <p className={`text-[10px] font-bold uppercase tracking-wider ${player.isMe ? "text-emerald-250" : "text-slate-400"}`}>
                        {player.title}
                      </p>
                    </div>

                    {/* Score detail */}
                    <div className="text-right shrink-0 pr-1">
                      <p className="text-sm font-black">{player.xp.toLocaleString()} <span className="text-[10px] font-normal uppercase">XP</span></p>
                      
                      {/* Clap active trigger button */}
                      {!player.isMe ? (
                        <button 
                          onClick={() => handleClapCompetitor(player.rank, player.name)}
                          className="mt-1 flex items-center gap-1.5 ml-auto text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 active:scale-90 transition-all cursor-pointer"
                        >
                          👏 <span>{player.claps}</span>
                        </button>
                      ) : (
                        <p className="text-[9px] font-bold text-emerald-100 mt-1 uppercase">👏 {player.claps} Beğeni</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mx-4 p-5 bg-amber-50/50 border border-amber-200/50 rounded-2xl flex items-start gap-2.5">
              <Trophy className="w-5 h-5 text-amber-500 fill-amber-100 shrink-0" />
              <div>
                <h5 className="text-xs font-bold text-amber-900 uppercase tracking-wider">Lig Puan Ödülleri</h5>
                <p className="text-[11px] text-slate-600 leading-relaxed font-semibold mt-1">
                  Sezon bitişinde ilk 3 sırada yer alan kaşifler, Türkiye genel ekoloji şampiyonasına katılım kartı ve +1000 Puan değerinde özel rozet mükafatı elde eder.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* OVERLAY MODAL 3: PROFILE SETTINGS      */}
      {/* ======================================= */}
      {activeModal === "settings" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center">
          <div className="bg-white w-full max-w-lg rounded-t-[32px] max-h-[90vh] overflow-y-auto pb-12 shadow-3xl animate-slide-up border-t border-slate-100">
            {/* Header tab line */}
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto my-4 cursor-pointer" onClick={() => setActiveModal("none")} />
            
            <div className="px-5 py-2 flex justify-between items-center border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-700" />
                <h3 className="text-lg font-black text-slate-800">Profilini Özelleştir</h3>
              </div>
              <button 
                onClick={() => setActiveModal("none")}
                className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full cursor-pointer hover:bg-slate-200"
              >
                İptal
              </button>
            </div>

            {/* Configuration options body */}
            <div className="p-5 space-y-6">
              
              {/* Select avatar selection grid */}
              <div className="space-y-3">
                <label className="text-xs font-extrabold text-slate-500 uppercase tracking-widest block">Avatar Seçimi (Karakter)</label>
                <div className="grid grid-cols-3 gap-3">
                  {AVATAR_OPTIONS.map((opt) => {
                    const isSelected = selectedAvatarUrl === opt.url;
                    return (
                      <div 
                        key={opt.id}
                        onClick={() => setSelectedAvatarUrl(opt.url)}
                        className={`p-1.5 rounded-2xl border-2 transition-all cursor-pointer text-center relative ${
                          isSelected 
                            ? "border-emerald-700 bg-emerald-50" 
                            : "border-slate-100 hover:bg-slate-50"
                        }`}
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden mx-auto border shadow-sm">
                          <img src={opt.url} alt={opt.label} className="w-full h-full object-cover" />
                        </div>
                        <p className="text-[10px] font-bold mt-1.5 truncate text-slate-700">{opt.label}</p>
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 bg-emerald-700 text-white p-0.5 rounded-full shadow-md text-[8px]">
                            ✅
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Input name edit options */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-widest block">Gözükecek İsim (Kâşif İsmi)</label>
                  <input 
                    type="text" 
                    value={tempDisplayName}
                    onChange={(e) => setTempDisplayName(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white focus:outline-emerald-750 px-4 py-3 border border-slate-250/70 rounded-xl text-sm font-bold duration-250"
                    placeholder="İsminizi yazınız"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-widest block">E-Posta Adresi</label>
                  <input 
                    type="email" 
                    value={tempEmail}
                    onChange={(e) => setTempEmail(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white focus:outline-emerald-750 px-4 py-3 border border-slate-250/70 rounded-xl text-sm font-bold duration-250"
                    placeholder="ornek@biyoloji.com"
                  />
                </div>
              </div>

              {/* System Connection Metadata */}
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-2">
                <div className="flex items-center gap-1.5">
                  <Shield className="w-4.5 h-4.5 text-emerald-800" />
                  <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide">Güvenlik ve Veri Yedekleme</span>
                </div>
                <p className="text-[11px] text-slate-650 leading-relaxed font-semibold">
                  Profil verileriniz, oturum açmış olduğunuz Firebase Firestore kentsel koruma veritabanına ya da yerel tarayıcı demo bulutuna anlık senkronizedir. Cihaz değiştirirken de verileriniz korunmaktadır.
                </p>
              </div>

              {/* Primary action handlers */}
              <button 
                type="button" 
                onClick={handleSaveSettings}
                disabled={isSaving || !tempDisplayName.trim()}
                className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-extrabold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all uppercase tracking-wider text-xs active:scale-98"
              >
                {isSaving ? (
                  "Senkronize Ediliyor..."
                ) : (
                  <>
                    <Save className="w-4.5 h-4.5" />
                    DEĞİŞİKLİKLERİ KAYDET
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
