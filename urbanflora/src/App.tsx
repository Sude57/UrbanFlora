import React, { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import { 
  getUserProfile, 
  getUserDiscoveries, 
  getUserFavorites, 
  validateFirebaseConnection 
} from "./services/dbService";
import { UserProgress, Discovery, Favorite } from "./types";

// Import custom modular screens
import Login from "./components/Login";
import Home from "./components/Home";
import MapExplorer from "./components/MapExplorer";
import AIScanner from "./components/AIScanner";
import Collection from "./components/Collection";
import Profile from "./components/Profile";
import PlantDetail from "./components/PlantDetail";
import AchievementDetail from "./components/AchievementDetail";

// Lucide Icons
import { 
  Home as HomeIcon, 
  Map as MapIcon, 
  Scan, 
  Grid, 
  User, 
  Leaf, 
  Loader2 
} from "lucide-react";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [demoUser, setDemoUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  
  // Custom navigation counters
  const [activeTab, setActiveTab] = useState<string>("home");
  const [selectedPlantId, setSelectedPlantId] = useState<string | null>(null);
  const [selectedAchievementId, setSelectedAchievementId] = useState<string | null>(null);

  // Firestore Live database states
  const [userProfile, setUserProfile] = useState<UserProgress | null>(null);
  const [userDiscoveries, setUserDiscoveries] = useState<Discovery[]>([]);
  const [userFavorites, setUserFavorites] = useState<Favorite[]>([]);
  const [dbLoading, setDbLoading] = useState<boolean>(false);

  // Combine real user and demo user session
  const activeUser = user || demoUser;

  // Connection testing inside React hook as instructed in SKILL.md
  useEffect(() => {
    validateFirebaseConnection();

    // Check if there is a cached demo login session
    const savedDemo = localStorage.getItem("urbanflora_demo_user");
    if (savedDemo) {
      try {
        const parsed = JSON.parse(savedDemo);
        setDemoUser(parsed);
        refreshAllUserData(parsed.uid);
      } catch (err) {
        localStorage.removeItem("urbanflora_demo_user");
      }
    }
  }, []);

  // 1. Firebase Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      
      if (currentUser) {
        // Clear demo account if browser is logged into real Firebase Auth
        setDemoUser(null);
        localStorage.removeItem("urbanflora_demo_user");
        
        setDbLoading(true);
        try {
          await refreshAllUserData(currentUser.uid);
        } catch (err) {
          console.error("Error fetching live user database records: ", err);
        } finally {
          setDbLoading(false);
        }
      } else {
        // Reset states if neither are authenticated
        const savedDemo = localStorage.getItem("urbanflora_demo_user");
        if (!savedDemo) {
          setUserProfile(null);
          setUserDiscoveries([]);
          setUserFavorites([]);
          setActiveTab("home");
          setSelectedPlantId(null);
          setSelectedAchievementId(null);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const refreshAllUserData = async (uid: string) => {
    try {
      const profile = await getUserProfile(uid);
      const discoveries = await getUserDiscoveries(uid);
      const favorites = await getUserFavorites(uid);
      
      setUserProfile(profile);
      setUserDiscoveries(discoveries);
      setUserFavorites(favorites);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRefreshStats = async () => {
    if (activeUser) {
      await refreshAllUserData(activeUser.uid);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("SignOut error:", err);
    }
    // Clean all user states synchronously to guarantee instant return to login screen!
    setUser(null);
    setDemoUser(null);
    setUserProfile(null);
    setUserDiscoveries([]);
    setUserFavorites([]);
    
    // Clear all local session caches
    localStorage.removeItem("urbanflora_demo_user");
    localStorage.removeItem("urbanflora_user_profile");
    localStorage.removeItem("urbanflora_discoveries");
    localStorage.removeItem("urbanflora_favorites");
    localStorage.removeItem("urbanflora_custom_avatar");
    
    // Reset any open sub-views or detailing tabs
    setSelectedPlantId(null);
    setSelectedAchievementId(null);
    setActiveTab("home");
  };

  // Switch tabs & reset detailing sub-views
  const handleNavigateToTab = (tabName: string) => {
    setActiveTab(tabName);
    setSelectedPlantId(null);
    setSelectedAchievementId(null);
  };

  const handleSelectPlant = (plantId: string) => {
    setSelectedPlantId(plantId);
    setSelectedAchievementId(null);
  };

  const handleSelectAchievement = (achievementId: string) => {
    setSelectedAchievementId(achievementId);
    setSelectedPlantId(null);
  };

  // Loading indicator overlay
  if (authLoading || (activeUser && dbLoading && !userProfile)) {
    return (
      <div className="min-h-screen bg-linear-to-br from-emerald-50 to-emerald-100 flex flex-col items-center justify-center text-emerald-800 gap-4">
        <div className="p-4 bg-white shadow-2xl rounded-full animate-bounce">
          <Leaf className="w-12 h-12 text-emerald-600 fill-emerald-500" />
        </div>
        <div className="flex items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <p className="font-extrabold text-sm uppercase tracking-widest text-emerald-900 leading-none">
            Botanolog Yükleniyor...
          </p>
        </div>
      </div>
    );
  }

  // 1. Render login screen if unauthenticated
  if (!activeUser) {
    return (
      <Login 
        onLoginSuccess={(uid) => refreshAllUserData(uid)} 
        onDemoLogin={() => {
          const mockUser = {
            uid: "demo-user-123",
            displayName: "Caner Yıldız (Demo)",
            email: "caner-demo@example.com",
            isDemo: true
          };
          setDemoUser(mockUser);
          localStorage.setItem("urbanflora_demo_user", JSON.stringify(mockUser));
          refreshAllUserData("demo-user-123");
        }}
      />
    );
  }

  // 2. Resolve view screens dynamically
  const renderTabContent = () => {
    if (selectedPlantId) {
      return (
        <PlantDetail 
          plantId={selectedPlantId} 
          userFavorites={userFavorites}
          onBack={() => setSelectedPlantId(null)}
          onRefreshFavorites={() => activeUser && refreshAllUserData(activeUser.uid)}
          onRefreshStats={handleRefreshStats}
        />
      );
    }

    if (selectedAchievementId) {
      return (
        <AchievementDetail 
          achievementId={selectedAchievementId}
          onBack={() => setSelectedAchievementId(null)}
          onNavigateToTab={handleNavigateToTab}
        />
      );
    }

    switch (activeTab) {
      case "home":
        return (
          <Home 
            userProgress={userProfile} 
            userDiscoveries={userDiscoveries}
            onNavigateToTab={handleNavigateToTab}
            onSelectPlant={handleSelectPlant}
          />
        );
      case "map":
        return <MapExplorer onSelectPlant={handleSelectPlant} />;
      case "scan":
        return (
          <AIScanner 
            onNavigationToTab={handleNavigateToTab} 
            onRefreshStats={handleRefreshStats}
          />
        );
      case "collection":
        return (
          <Collection 
            userProgress={userProfile} 
            userDiscoveries={userDiscoveries}
            userFavorites={userFavorites}
            onSelectPlant={handleSelectPlant}
          />
        );
      case "profile":
        return (
          <Profile 
            userProgress={userProfile}
            totalDiscoveriesCount={142 + userDiscoveries.length}
            onSelectAchievement={handleSelectAchievement}
            onLogout={handleLogout}
            onRefreshProfile={handleRefreshStats}
          />
        );
      default:
        return null;
    }
  };

  // Check if active detail screen needs to hide navigation bar
  const isDetailsOpen = selectedPlantId !== null || selectedAchievementId !== null || activeTab === "scan";

  return (
    <div className="min-h-screen bg-gradient-to-tr from-emerald-100/60 via-amber-50/40 to-rose-100/50 font-sans text-slate-800 relative overflow-x-hidden">
      
      {/* Decorative desktop-only floating botanic ornaments on the margins */}
      <div className="hidden xl:block absolute left-10 top-20 pointer-events-none select-none text-center">
        <span className="text-6xl animate-gentle-sway block">🌿</span>
        <span className="text-xs font-black text-emerald-800/40 tracking-widest uppercase mt-2 block">Kentsel Doğa</span>
      </div>
      <div className="hidden xl:block absolute right-12 top-24 pointer-events-none select-none text-center">
        <span className="text-6xl animate-bounce block">🌸</span>
        <span className="text-xs font-black text-pink-700/40 tracking-widest uppercase mt-2 block">Sakura Zamanı</span>
      </div>
      <div className="hidden xl:block absolute left-16 bottom-32 pointer-events-none select-none">
        <span className="text-5xl animate-gentle-sway block text-emerald-600/30">🪻</span>
      </div>
      <div className="hidden xl:block absolute right-16 bottom-20 pointer-events-none select-none">
        <span className="text-5xl animate-pulse block text-amber-500/30">🌻</span>
      </div>

      {/* Dynamic Content Panel */}
      <main className="w-full max-w-lg mx-auto bg-botanic-garden min-h-screen shadow-2xl relative border-x border-emerald-105/30">
        {renderTabContent()}
      </main>

      {/* Navigation Shell (Navbar matches mockups: home, map, big scan button, collection, profile) */}
      {!isDetailsOpen && (
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-50 flex justify-around items-center px-4 pb-safe h-20 bg-white/95 backdrop-blur-xl border-t border-slate-100 rounded-t-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
          {/* Home */}
          <button 
            onClick={() => handleNavigateToTab("home")}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all cursor-pointer ${
              activeTab === "home" 
                ? "text-emerald-700 bg-emerald-50 fill-emerald-50 px-4 py-1.5" 
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <HomeIcon className="w-5.5 h-5.5" />
            <span className="text-[10px] font-bold mt-1 tracking-wider uppercase">Keşif</span>
          </button>

          {/* Map */}
          <button 
            onClick={() => handleNavigateToTab("map")}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all cursor-pointer ${
              activeTab === "map" 
                ? "text-emerald-700 bg-emerald-50 fill-emerald-50 px-4 py-1.5" 
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <MapIcon className="w-5.5 h-5.5" />
            <span className="text-[10px] font-bold mt-1 tracking-wider uppercase">Harita</span>
          </button>

          {/* Scan Central Central Button */}
          <div className="relative -top-5">
            <button 
              onClick={() => handleNavigateToTab("scan")}
              className="w-16 h-16 bg-emerald-700 hover:bg-emerald-800 text-white rounded-full shadow-2xl flex items-center justify-center border-4 border-white active:scale-95 transition-transform cursor-pointer relative"
            >
              <Scan className="w-6.5 h-6.5 stroke-[2.5]" />
              <div className="absolute inset-0 rounded-full border-2 border-emerald-500 animate-ping opacity-25" />
            </button>
          </div>

          {/* Collection */}
          <button 
            onClick={() => handleNavigateToTab("collection")}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all cursor-pointer ${
              activeTab === "collection" 
                ? "text-emerald-700 bg-emerald-50 fill-emerald-50 px-4 py-1.5" 
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <Grid className="w-5.5 h-5.5" />
            <span className="text-[10px] font-bold mt-1 tracking-wider uppercase">Arşiv</span>
          </button>

          {/* Profile */}
          <button 
            onClick={() => handleNavigateToTab("profile")}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all cursor-pointer ${
              activeTab === "profile" 
                ? "text-emerald-700 bg-emerald-50 fill-emerald-50 px-4 py-1.5" 
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <User className="w-5.5 h-5.5" />
            <span className="text-[10px] font-bold mt-1 tracking-wider uppercase">Profil</span>
          </button>
        </nav>
      )}

    </div>
  );
}
