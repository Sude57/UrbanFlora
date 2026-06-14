import React, { useState, useEffect } from "react";
import { Plant, Favorite } from "../types";
import { PLANTS_DATA } from "../data/plants";
import { 
  ChevronLeft, 
  Heart, 
  MapPin, 
  ShieldAlert, 
  Droplet, 
  Sun, 
  Wind, 
  Compass, 
  Check, 
  PlusCircle, 
  PlusSquare,
  BookmarkPlus
} from "lucide-react";
import { toggleFavoritePlant, addPlantDiscovery } from "../services/dbService";
import { auth } from "../firebase";

interface PlantDetailProps {
  plantId: string;
  userFavorites: Favorite[];
  onBack: () => void;
  onRefreshFavorites: () => void;
  onRefreshStats: () => void;
}

export default function PlantDetail({ plantId, userFavorites, onBack, onRefreshFavorites, onRefreshStats }: PlantDetailProps) {
  const currentPlant = PLANTS_DATA.find(p => p.id === plantId) || PLANTS_DATA[0];
  const [isFav, setIsFav] = useState<boolean>(false);
  const [addingState, setAddingState] = useState<"idle" | "adding" | "added">("idle");
  const [xpPointsAlert, setXpPointsAlert] = useState<boolean>(false);

  useEffect(() => {
    const isSavedInFavorites = userFavorites.some(f => f.plantId === currentPlant.id);
    setIsFav(isSavedInFavorites);
  }, [userFavorites, currentPlant]);

  const handleToggleFavorite = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    
    // Toggle favorite state in Firestore live database!
    const toggledResult = await toggleFavoritePlant(userId, currentPlant.id);
    setIsFav(toggledResult);
    onRefreshFavorites();
  };

  const handleAddToCollection = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    setAddingState("adding");
    try {
      // Add discovery into Firestore live database!
      await addPlantDiscovery(
        userId,
        currentPlant.id,
        currentPlant.name,
        currentPlant.latinName,
        currentPlant.category,
        currentPlant.defaultLocation.split(",")[0],
        currentPlant.imageUrl
      );

      setAddingState("added");
      setXpPointsAlert(true);
      onRefreshStats();
    } catch (err) {
      console.error(err);
      setAddingState("idle");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-36 relative animate-slide-up">
      
      {/* 1. Header Hero section */}
      <section className="relative w-full h-[50vh]">
        <img 
          alt={currentPlant.name} 
          className="w-full h-full object-cover" 
          src={currentPlant.imageUrl} 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70"></div>

        <header className="absolute top-16 left-0 right-0 px-4 flex justify-between items-center z-20">
          <button 
            onClick={onBack}
            className="w-11 h-11 bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white active:scale-90 transition-transform cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6 stroke-[3]" />
          </button>
          <button 
            onClick={handleToggleFavorite}
            className="w-11 h-11 bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white active:scale-90 transition-transform cursor-pointer"
          >
            <Heart className={`w-5 h-5 transition-colors ${isFav ? "fill-pink-500 text-pink-500" : "text-white"}`} />
          </button>
        </header>

        <div className="absolute bottom-10 left-4 z-20 flex items-center gap-2 text-white/95">
          <MapPin className="w-4.5 h-4.5 text-emerald-400 fill-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-wider">{currentPlant.defaultLocation}</span>
        </div>
      </section>

      {/* 2. Rollup Content Details Card */}
      <main className="relative z-30 -mt-6 bg-white rounded-t-[32px] px-5 pt-8 pb-32 min-h-[50vh] shadow-2xl border-t border-slate-100 max-w-lg mx-auto space-y-6">
        
        {/* drag handle graphic */}
        <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto" />

        {/* Title details */}
        <div className="space-y-4">
          <div className="flex justify-between items-start gap-4">
            <div>
              <h1 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">
                {currentPlant.name}
              </h1>
              <p className="text-sm font-semibold text-emerald-700 italic mt-1 font-mono">
                {currentPlant.latinName}
              </p>
            </div>
            <span className="px-3.5 py-1 bg-emerald-50 text-emerald-800 font-extrabold text-xs rounded-full uppercase tracking-wider shrink-0 shadow-xs border border-emerald-100/50">
              {currentPlant.rarityBadge}
            </span>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {currentPlant.tags.map((tag) => (
              <span key={tag} className="bg-slate-100 text-slate-600 text-[10px] font-extrabold px-3 py-1.5 rounded-lg border border-slate-200/30">
                {tag}
              </span>
            ))}
            <span className="bg-red-50 text-red-700 text-[10px] font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1 border border-red-100">
              <ShieldAlert className="w-3.5 h-3.5" />
              {currentPlant.toxicityText.includes("toxic") || currentPlant.toxicityText.includes("Zararlı") ? "Zararlı" : "Zararsız"}
            </span>
          </div>
        </div>

        {/* Bento Requirements grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-blue-50/50 border border-blue-100 p-3.5 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5">
            <Droplet className="w-5.5 h-5.5 text-blue-500 fill-blue-100" />
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600/70">Sulama</p>
              <p className="text-xs font-black text-blue-900 mt-0.5">{currentPlant.wateringText}</p>
            </div>
          </div>
          
          <div className="bg-amber-50/50 border border-amber-100 p-3.5 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5">
            <Sun className="w-5.5 h-5.5 text-amber-500 fill-amber-100" />
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600/70">Işık</p>
              <p className="text-xs font-black text-amber-900 mt-0.5">{currentPlant.lightText}</p>
            </div>
          </div>

          <div className="bg-emerald-50/50 border border-emerald-100 p-3.5 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5">
            <Wind className="w-5.5 h-5.5 text-emerald-500 fill-emerald-100" />
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600/70">Nem</p>
              <p className="text-xs font-black text-emerald-900 mt-0.5">{currentPlant.humidityText}</p>
            </div>
          </div>
        </div>

        {/* Detailed Botanical Summary stats */}
        <div className="space-y-4">
          <div className="space-y-2">
            <h2 className="text-md font-black text-slate-800">Bitki Hakkında</h2>
            <p className="text-sm text-slate-500 leading-relaxed font-medium">
              {currentPlant.description}
            </p>
          </div>

          {currentPlant.habitat && (
            <div className="space-y-2">
              <h2 className="text-md font-black text-slate-800">Doğal Yaşam Alanı</h2>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">
                {currentPlant.habitat}
              </p>
            </div>
          )}

          {currentPlant.whereToSee && (
            <div className="space-y-2">
              <h2 className="text-md font-black text-slate-800 font-sans">Şehirde Nerelerde Görülür?</h2>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">
                {currentPlant.whereToSee}
              </p>
            </div>
          )}
        </div>

        {xpPointsAlert && (
          <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center justify-between text-xs font-bold animate-pulse">
            <span>Tebrikler! Keşif veri tabanına mühürlendi ve +150 XP profilinize eklendi!</span>
            <button onClick={() => setXpPointsAlert(false)} className="underline cursor-pointer ml-2">Kapat</button>
          </div>
        )}

      </main>

      {/* Floating Sticky footer buttons */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-slate-100 z-40 pb-safe">
        <div className="max-w-lg mx-auto flex gap-3">
          <button 
            onClick={handleAddToCollection}
            disabled={addingState !== "idle"}
            className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-wider shadow-lg shadow-emerald-700/10 active:scale-98 transition-transform flex justify-center items-center gap-2 cursor-pointer"
          >
            {addingState === "idle" && (
              <>
                <BookmarkPlus className="w-5 h-5 text-emerald-200 fill-emerald-250" />
                KOLEKSİYONUMA EKLE (+150 XP)
              </>
            )}
            {addingState === "adding" && "Veri Tabanına İşleniyor..."}
            {addingState === "added" && (
              <>
                <Check className="w-5 h-5 text-emerald-200 stroke-[3]" />
                BAŞARIYLA EKLENDİ!
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
}
