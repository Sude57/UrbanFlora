import React, { useEffect, useRef, useState } from "react";
import { PLANTS_DATA } from "../data/plants";
import { 
  Compass, 
  Layers, 
  Plus, 
  Minus, 
  MapPin, 
  Search, 
  SlidersHorizontal, 
  Flame, 
  Eye, 
  ChevronRight, 
  ChevronDown 
} from "lucide-react";

interface MapExplorerProps {
  onSelectPlant: (plantId: string) => void;
}

export default function MapExplorer({ onSelectPlant }: MapExplorerProps) {
  const [filter, setFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLayerSatellite, setIsLayerSatellite] = useState<boolean>(false);
  const [isHeatmapActive, setIsHeatmapActive] = useState<boolean>(false);
  const [selectedMapPlant, setSelectedMapPlant] = useState<any>(PLANTS_DATA[0]);
  const [isCardDismissed, setIsCardDismissed] = useState<boolean>(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  // Setup Leaflet Map directly via unpkg to avoid compiling errors
  useEffect(() => {
    // 1. Injected styles for Leaflet
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    // 2. Load Leaflet script
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => {
      if (!mapContainerRef.current) return;
      const L = (window as any).L;
      if (!L) return;

      // Create map
      const mapObj = L.map(mapContainerRef.current, {
        center: [41.0082, 28.9784], // Istanbul, Kadıkey area
        zoom: 14,
        zoomControl: false,
        attributionControl: false
      });

      leafletMapRef.current = mapObj;

      // Base layer
      const baseTile = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        maxZoom: 19
      });
      baseTile.addTo(mapObj);

      // Create Custom icons
      const createCustomIcon = (iconHtml: string) => {
        return L.divIcon({
          html: `<div class="w-10 h-10 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-lg text-white" style="background: linear-gradient(135deg, #007f33, #006326);">${iconHtml}</div>`,
          className: "",
          iconSize: [40, 40],
          iconAnchor: [20, 20]
        });
      };

      // Add user location dot
      L.marker([41.0082, 28.9784], {
        icon: L.divIcon({
          html: `<div class="w-6 h-6 rounded-full bg-blue-600 border-4 border-white shadow-lg animate-pulse"></div>`,
          className: "",
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
      }).addTo(mapObj);

      // Add plants markers
      const sampleMarkers = [
        { lat: 41.0120, lng: 28.9760, plant: PLANTS_DATA[6] }, // Dogu Cinari
        { lat: 41.0050, lng: 28.9830, plant: PLANTS_DATA[4] }, // Japon Kiraz Cicegi
        { lat: 41.0095, lng: 28.9850, plant: PLANTS_DATA[0] }, // Devetabani
        { lat: 41.0065, lng: 28.9710, plant: PLANTS_DATA[3] }, // Anadolu Meneksesi
        { lat: 41.0040, lng: 28.9750, plant: PLANTS_DATA[5] }, // Lavanta
        { lat: 41.0040, lng: 28.9700, plant: PLANTS_DATA[2] }, // Pasa Kilici
      ];

      sampleMarkers.forEach((item) => {
        const marker = L.marker([item.lat, item.lng], {
          icon: createCustomIcon(item.plant.emoji)
        }).addTo(mapObj);

        marker.on("click", () => {
          setSelectedMapPlant(item.plant);
          setIsCardDismissed(false);
          mapObj.flyTo([item.lat, item.lng], 15, { duration: 1 });
        });

        markersRef.current.push({
          markerObj: marker,
          category: item.plant.category,
          name: item.plant.name
        });
      });
    };

    document.head.appendChild(script);

    return () => {
      document.head.removeChild(link);
      document.head.removeChild(script);
    };
  }, []);

  // Filter markers list based on type
  useEffect(() => {
    if (!leafletMapRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    markersRef.current.forEach((item) => {
      const matchFilter = filter === "all" || item.category === filter;
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (matchFilter && matchSearch) {
        item.markerObj.addTo(leafletMapRef.current);
      } else {
        leafletMapRef.current.removeLayer(item.markerObj);
      }
    });
  }, [filter, searchQuery]);

  const handleZoomIn = () => {
    if (leafletMapRef.current) leafletMapRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (leafletMapRef.current) leafletMapRef.current.zoomOut();
  };

  const handleMyLocation = () => {
    if (leafletMapRef.current) {
      leafletMapRef.current.flyTo([41.0082, 28.9784], 15, { duration: 1.5 });
    }
  };

  const toggleLayer = () => {
    if (!leafletMapRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    setIsLayerSatellite(!isLayerSatellite);
    if (!isLayerSatellite) {
      // Switch to Satellite
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19
      }).addTo(leafletMapRef.current);
    } else {
      // Standard Map View
      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        maxZoom: 19
      }).addTo(leafletMapRef.current);
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden text-slate-800">
      {/* Map Container */}
      <div ref={mapContainerRef} className="absolute inset-0 z-0 bg-slate-100" />

      {/* Top Search Overlay */}
      <div className="absolute top-16 left-0 right-0 px-4 pt-4 z-10 space-y-3 pointer-events-none">
        
        {/* Search layout */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/50 p-3.5 flex items-center gap-3 pointer-events-auto">
          <Search className="w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Bitki veya konum ara..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent flex-1 outline-none text-sm font-medium border-none p-0 focus:ring-0 focus:outline-none"
          />
          <button className="p-2 bg-emerald-50 text-emerald-700 rounded-xl hover:bg-emerald-100 transition-colors cursor-pointer">
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none pointer-events-auto">
          {[
            { id: "all", label: "Hepsi", icon: "🌱" },
            { id: "tree", label: "Ağaçlar", icon: "🌳" },
            { id: "flower", label: "Çiçekler", icon: "🌸" },
            { id: "shrub", label: "Çalılar", icon: "🌾" },
            { id: "rare", label: "Nadirlikler", icon: "👑" }
          ].map(chip => (
            <button
              key={chip.id}
              onClick={() => setFilter(chip.id)}
              className={`chip flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs border cursor-pointer active:scale-95 ${
                filter === chip.id 
                  ? "bg-emerald-700 text-white border-emerald-700 shadow-md shadow-emerald-700/10" 
                  : "bg-white/90 text-slate-600 border-slate-200/50 hover:bg-white"
              }`}
            >
              <span>{chip.icon}</span>
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Floating control buttons on the right side */}
      <div className="absolute right-4 top-44 z-10 flex flex-col gap-3">
        <button 
          onClick={toggleLayer}
          className={`p-3 rounded-2xl bg-white/90 backdrop-blur-md shadow-lg border border-slate-200 active:scale-95 transition-transform flex items-center justify-center cursor-pointer ${isLayerSatellite ? "bg-emerald-700 text-white" : "text-slate-600 hover:text-slate-800"}`}
        >
          <Layers className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setIsHeatmapActive(!isHeatmapActive)}
          className={`p-3 rounded-2xl bg-white/90 backdrop-blur-md shadow-lg border border-slate-200 active:scale-95 transition-transform flex items-center justify-center cursor-pointer ${isHeatmapActive ? "bg-amber-600 text-white border-amber-600" : "text-slate-600 hover:text-slate-800"}`}
        >
          <Flame className="w-5 h-5" />
        </button>
        <button 
          onClick={handleZoomIn}
          className="p-3 rounded-2xl bg-white/90 backdrop-blur-md shadow-lg border border-slate-200 active:scale-95 transition-transform flex items-center justify-center text-slate-600 hover:text-slate-800 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
        <button 
          onClick={handleZoomOut}
          className="p-3 rounded-2xl bg-white/90 backdrop-blur-md shadow-lg border border-slate-200 active:scale-95 transition-transform flex items-center justify-center text-slate-600 hover:text-slate-800 cursor-pointer"
        >
          <Minus className="w-5 h-5" />
        </button>
      </div>

      {/* My Location FAB */}
      <button 
        onClick={handleMyLocation}
        className="absolute bottom-52 right-4 z-10 p-4 rounded-full bg-white shadow-2xl border border-slate-200/50 hover:bg-slate-50 transition-colors active:scale-95 flex items-center justify-center text-emerald-700 cursor-pointer"
      >
        <Compass className="w-6 h-6 animate-pulse" />
      </button>

      {/* Left statistics info */}
      <div className="absolute left-4 top-44 z-10">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3 shadow-md border border-slate-200/50 flex items-center gap-2">
          <div className="p-1 bg-emerald-100 rounded-lg text-emerald-700">
            <MapPin className="w-4 h-4 fill-emerald-600" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">YAKINDA</p>
            <p className="text-xs font-extrabold text-slate-700 leading-tight">24 Tür</p>
          </div>
        </div>
      </div>

      {/* Bottom plant details sheet */}
      {selectedMapPlant && !isCardDismissed && (
        <div className="absolute bottom-24 left-4 right-4 z-10 bg-white/95 backdrop-blur-xl border border-slate-200/50 rounded-2xl p-4 shadow-2xl flex flex-col gap-3 max-w-lg mx-auto transition-transform origin-bottom duration-300">
          
          {/* Drag indicator to dismiss card */}
          <div 
            onClick={() => setIsCardDismissed(true)}
            className="w-10 h-1 bg-slate-300 hover:bg-slate-400 rounded-full mx-auto cursor-pointer" 
          />

          <div className="flex gap-4 items-center mt-1">
            <img 
              src={selectedMapPlant.imageUrl} 
              alt={selectedMapPlant.name}
              className="w-16 h-16 object-cover rounded-xl shadow-sm"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold text-[9px] rounded-full uppercase tracking-wider">
                  {selectedMapPlant.rarityBadge}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Yakınında</span>
              </div>
              <h3 className="font-extrabold text-base text-slate-800 truncate leading-tight">
                {selectedMapPlant.name}
              </h3>
              <p className="text-xs text-slate-400 italic truncate mt-0.5">
                {selectedMapPlant.latinName}
              </p>
            </div>
            <button 
              onClick={() => onSelectPlant(selectedMapPlant.id)}
              className="w-10 h-10 bg-emerald-700 text-white rounded-full flex items-center justify-center hover:bg-emerald-800 transition-colors shadow-lg active:scale-95 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex gap-2">
            <div className="flex-1 bg-slate-50 px-3 py-2 rounded-xl flex items-center gap-1.5 border border-slate-100">
              <span>{selectedMapPlant.emoji}</span>
              <span className="text-[10.5px] text-slate-500 font-bold uppercase truncate">{selectedMapPlant.category}</span>
            </div>
            <div className="flex-1 bg-slate-50 px-3 py-2 rounded-xl flex items-center gap-1.5 border border-slate-100">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-[10.5px] text-slate-500 font-bold uppercase truncate">{selectedMapPlant.distance}</span>
            </div>
          </div>
        </div>
      )}

      {selectedMapPlant && isCardDismissed && (
        <button 
          onClick={() => setIsCardDismissed(false)}
          className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10 bg-white/90 backdrop-blur-md px-4 py-2 border border-slate-200/50 rounded-full text-xs font-bold text-emerald-800 shadow-xl flex items-center gap-1 hover:bg-white active:scale-95 cursor-pointer"
        >
          <ChevronDown className="w-4 h-4 rotate-180" /> Haritadaki Detayları Aç
        </button>
      )}

    </div>
  );
}
