export interface Plant {
  id: string; // e.g. "devetabani"
  name: string; // e.g. "Deve Tabanı"
  latinName: string; // e.g. "Monstera Deliciosa"
  category: "tree" | "flower" | "shrub" | "rare";
  rarityBadge: string; // e.g. "Nadir", "Popüler", "Dayanıklı"
  emoji: string; // e.g. "🌳"
  imageUrl: string;
  defaultLocation: string; // e.g. "Kadıköy Moda Parkı, 450m"
  distance: string; // e.g. "450m"
  tags: string[]; // e.g. ["#HavaTemizleyici", "#GenişYapraklı"]
  wateringIcon: string; // e.g. "water_drop"
  wateringText: string; // e.g. "Haftada 1"
  lightIcon: string; // e.g. "light_mode"
  lightText: string; // e.g. "Yarı Gölge"
  humidityIcon: string; // e.g. "air"
  humidityText: string; // e.g. "Yüksek"
  description: string;
  toxicityText: string; // e.g. "Evcil Hayvana Zararlı"
  habitat: string; // Tropical rainforest
  whereToSee: string; // Modern cafes, etc.
}

export interface UserProgress {
  uid: string;
  displayName: string;
  email: string;
  level: number;
  xp: number;
  points: number;
  badgesCount: number;
}

export interface Discovery {
  id: string;
  userId: string;
  plantId: string;
  plantName: string;
  latinName: string;
  category: string;
  locationName: string;
  latitude: number;
  longitude: number;
  discoveredAt: string;
  photoUrl: string;
}

export interface Favorite {
  id: string;
  userId: string;
  plantId: string;
  addedAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // e.g. "🌱", "🌿"
  category: "bronz" | "gümüs" | "altin" | "nadir";
  requiredCount: number;
  xpReward: number;
  unlockedText: string;
}
