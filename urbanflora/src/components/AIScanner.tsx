import React, { useState } from "react";
import { PLANTS_DATA } from "../data/plants";
import { addPlantDiscovery } from "../services/dbService";
import { auth } from "../firebase";
import { 
  Camera, 
  RotateCw, 
  Sparkles, 
  Image, 
  Scan, 
  Check, 
  AlertCircle,
  HelpCircle
} from "lucide-react";

interface AIScannerProps {
  onNavigationToTab: (tab: string) => void;
  onRefreshStats: () => void;
}

export default function AIScanner({ onNavigationToTab, onRefreshStats }: AIScannerProps) {
  const [selectedPlant, setSelectedPlant] = useState<any>(PLANTS_DATA[0]);
  const [scanningState, setScanningState] = useState<"idle" | "capturing" | "analyzing" | "completed">("idle");
  const [customLocationName, setLocationName] = useState<string>("Caferağa, Kadıköy");
  const [errorMsg, setErrorMsg] = useState("");

  const handleStartScan = async () => {
    setScanningState("capturing");
    
    // Play sweet capture flash trigger
    setTimeout(() => {
      setScanningState("analyzing");
    }, 1200);

    // Simulate smart AI botanical extraction analysis
    setTimeout(async () => {
      try {
        const userId = auth.currentUser?.uid;
        if (!userId) {
          setErrorMsg("Keşfi kaydetmek için lütfen giriş yapın veya misafir oturumu açın.");
          setScanningState("idle");
          return;
        }

        // Write discovery directly to Firestore live database!
        await addPlantDiscovery(
          userId,
          selectedPlant.id,
          selectedPlant.name,
          selectedPlant.latinName,
          selectedPlant.category,
          customLocationName || "Yakın Parklar, Kadıköy",
          selectedPlant.imageUrl
        );

        setScanningState("completed");
        
        // Refresh values globally (XP level indicators)
        onRefreshStats();
      } catch (err: any) {
        console.error(err);
        setErrorMsg("Keşif kaydedilirken veri tabanı hatası oluştu.");
        setScanningState("idle");
      }
    }, 3800);
  };

  const handleReset = () => {
    setScanningState("idle");
    setErrorMsg("");
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black text-white font-sans">
      
      {/* 1. Camera Viewfinder Background */}
      <div className="absolute inset-0 z-0 select-none">
        <img 
          src={selectedPlant.imageUrl} 
          alt={selectedPlant.name}
          className="w-full h-full object-cover brightness-75 transition-all duration-700"
        />
        {/* Dark overlay blur when analyzing */}
        {(scanningState === "analyzing" || scanningState === "completed") && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-all" />
        )}
      </div>

      {/* 2. Holographic UI Ring & Scanline overlays */}
      {scanningState === "idle" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="relative w-72 h-72 rounded-full border-4 border-dashed border-emerald-400/40 animate-[spin_10s_linear_infinite]" />
          <div className="absolute w-80 h-80 rounded-full border border-emerald-400/20 animate-pulse" />
          <div className="absolute left-6 right-6 h-0.5 bg-linear-to-r from-transparent via-emerald-400 to-transparent animate-[bounce_4s_infinite]" />
        </div>
      )}

      {scanningState === "analyzing" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="relative w-80 h-80 rounded-full border-4 border-dotted border-emerald-500 animate-spin" />
          <div className="absolute w-12 h-12 bg-emerald-500/20 rounded-full animate-ping" />
        </div>
      )}

      {/* 3. Main Controls Header */}
      <header className="absolute top-16 left-0 right-0 px-4 py-3 z-20 flex justify-between items-center pointer-events-auto bg-gradient-to-b from-black/80 to-transparent">
        <button 
          onClick={() => onNavigationToTab("home")}
          className="w-11 h-11 flex items-center justify-center bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-transform active:scale-90 cursor-pointer"
        >
          <span className="text-xl font-bold">✕</span>
        </button>

        <div className="bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 flex items-center gap-1.5 shadow-sm text-xs font-bold uppercase tracking-wider">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          AI Canlı Tarama
        </div>

        <button className="w-11 h-11 flex items-center justify-center bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-transform active:scale-95 cursor-pointer">
          <RotateCw className="w-5 h-5" />
        </button>
      </header>

      {/* 4. Dropdown Picker overlay for selecting test plants to scan */}
      {scanningState === "idle" && (
        <div className="absolute top-32 left-4 right-4 z-20 pointer-events-auto">
          <div className="bg-black/80 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl max-w-sm mx-auto space-y-2.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Taranacak Flora Yaprağı:
              </label>
              <select 
                value={selectedPlant.id}
                onChange={(e) => {
                  const item = PLANTS_DATA.find(p => p.id === e.target.value);
                  if (item) setSelectedPlant(item);
                }}
                className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 outline-none"
              >
                {PLANTS_DATA.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.latinName})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Konum Belirleme:
              </label>
              <input 
                type="text"
                placeholder="Caferağa, Kadıköy"
                value={customLocationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="absolute inset-x-4 top-1/3 z-30 bg-red-950/80 text-red-200 border border-red-800/50 p-4 rounded-2xl max-w-sm mx-auto text-sm leading-relaxed text-center flex flex-col gap-2 pointer-events-auto">
          <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
          <p>{errorMsg}</p>
          <button onClick={handleReset} className="mt-2 bg-red-800 py-1.5 px-3 rounded-lg text-white font-bold cursor-pointer">
            Yeniden Dene
          </button>
        </div>
      )}

      {/* 5. Central Action capture triggers */}
      {scanningState === "idle" && (
        <div className="absolute bottom-52 left-0 right-0 z-20 flex justify-center items-center pointer-events-auto">
          <button 
            onClick={handleStartScan}
            className="w-20 h-20 bg-white hover:bg-slate-100 rounded-full border-4 border-emerald-500/55 shadow-2xl flex items-center justify-center p-1 active:scale-95 transition-transform duration-200 cursor-pointer"
          >
            <div className="w-full h-full rounded-full border-2 border-black/10 flex items-center justify-center bg-white text-emerald-800">
              <Camera className="w-7 h-7 fill-emerald-100" />
            </div>
          </button>
        </div>
      )}

      {/* 6. Analyzing Overlay Drawer */}
      {scanningState === "analyzing" && (
        <div className="absolute inset-x-4 bottom-28 z-20 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-2xl max-w-sm mx-auto flex flex-col gap-4 animate-slide-up">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl animate-pulse">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-md font-bold text-white uppercase tracking-wider">AI Analiz Ediyor...</h3>
              <p className="text-xs text-slate-400 mt-0.5">Bitkinin damar, kenar ve pigment yapıları süzülüyor.</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full animate-[shimmer_2s_infinite]" style={{ width: "70%" }}></div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">
              <div className="bg-slate-850 p-2 rounded-xl border border-white/5">YAPRAK YAPISI</div>
              <div className="bg-slate-850 p-2 rounded-xl border border-white/5">RENK PALETİ</div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Success state summary */}
      {scanningState === "completed" && (
        <div className="absolute inset-x-4 bottom-28 z-20 bg-slate-900/95 backdrop-blur-xl border border-emerald-500/40 rounded-3xl p-6 shadow-2xl max-w-sm mx-auto flex flex-col gap-4 text-center items-center animate-slide-up">
          <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center text-white text-3xl shadow-lg shadow-emerald-500/30">
            <Check className="w-8 h-8 stroke-[3]" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-white">Botanikte Yeni Keşif!</h3>
            <p className="text-sm font-bold text-emerald-400">{selectedPlant.name}</p>
            <p className="text-xs text-slate-400 italic">({selectedPlant.latinName})</p>
          </div>

          <div className="w-full bg-emerald-950/40 border border-emerald-900/50 p-3.5 rounded-2xl space-y-1">
            <p className="text-xs font-bold text-emerald-300 flex items-center justify-center gap-1">
              <Sparkles className="w-4.5 h-4.5 text-purple-400 fill-purple-400" />
              Tebrikler! +150 XP Kazandın!
            </p>
            <p className="text-[10px] text-slate-400">Veri tabanınıza başarıyla mühürlendi.</p>
          </div>

          <div className="flex gap-2 w-full mt-2">
            <button 
              onClick={handleReset}
              className="flex-1 bg-slate-800 hover:bg-slate-700 py-3 rounded-xl border border-white/10 text-xs font-bold font-sans uppercase tracking-wider cursor-pointer"
            >
              YENİDEN TARA
            </button>
            <button 
              onClick={() => onNavigationToTab("collection")}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 py-3 rounded-xl text-xs font-bold font-sans uppercase tracking-wider cursor-pointer"
            >
              KOLEKSİYONUM
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
