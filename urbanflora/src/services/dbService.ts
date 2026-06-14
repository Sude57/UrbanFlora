import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  deleteDoc,
  serverTimestamp,
  getDocFromServer
} from "firebase/firestore";
import { db, auth, OperationType, handleFirestoreError } from "../firebase";
import { UserProgress, Discovery, Favorite } from "../types";

const USERS_COL = "users";
const DISCOVERIES_COL = "discoveries";
const FAVORITES_COL = "favorites";

// Helper to test Firebase Firestore connection as instructed in SKILL.md
export async function validateFirebaseConnection() {
  try {
    const testRef = doc(db, "test", "connection");
    await getDocFromServer(testRef);
  } catch (error) {
    if (error instanceof Error && error.message.includes("client is offline")) {
      console.warn("Firebase client appears to be offline. Verify your region or local connection.");
    }
  }
}

function isDemoUser(userId: string): boolean {
  return userId === "demo-user-123" || userId.startsWith("demo_");
}

// 1. Fetch User Profile
export async function getUserProfile(userId: string): Promise<UserProgress> {
  if (isDemoUser(userId)) {
    const cached = localStorage.getItem("urbanflora_user_profile");
    if (cached) {
      try {
        return JSON.parse(cached) as UserProgress;
      } catch (err) {
        // Fall through
      }
    }
    const defaultProfile: UserProgress = {
      uid: userId,
      displayName: "Caner Yıldız (Demo)",
      email: "caner-demo@example.com",
      level: 12,
      xp: 2450,
      points: 2450,
      badgesCount: 18,
    };
    localStorage.setItem("urbanflora_user_profile", JSON.stringify(defaultProfile));
    return defaultProfile;
  }

  const path = `${USERS_COL}/${userId}`;
  try {
    const userDocRef = doc(db, USERS_COL, userId);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      return snap.data() as UserProgress;
    } else {
      // Create a default initial profile based on their gorgeous mockup designs!
      const defaultProfile: UserProgress = {
        uid: userId,
        displayName: auth.currentUser?.displayName || "Caner Yıldız",
        email: auth.currentUser?.email || "caner@example.com",
        level: 12,
        xp: 2450,
        points: 2450,
        badgesCount: 18,
      };
      await setDoc(userDocRef, defaultProfile);
      return defaultProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    throw error;
  }
}

// 2. Update User Profile
export async function updateUserProfile(userId: string, data: Partial<UserProgress>): Promise<void> {
  if (isDemoUser(userId)) {
    const profile = await getUserProfile(userId);
    const updated = { ...profile, ...data };
    localStorage.setItem("urbanflora_user_profile", JSON.stringify(updated));
    return;
  }

  const path = `${USERS_COL}/${userId}`;
  try {
    const userDocRef = doc(db, USERS_COL, userId);
    await updateDoc(userDocRef, data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// 3. Increment XP / Points
export async function addXPAndPoints(userId: string, xpDelta: number, pointsDelta: number): Promise<UserProgress> {
  const profile = await getUserProfile(userId);
  let newXp = profile.xp + xpDelta;
  let newPoints = profile.points + pointsDelta;
  let newLevel = profile.level;

  // Let's create a sweet simple level-up threshold of 3000 XP
  if (newXp >= 3000) {
    newLevel += 1;
    newXp = newXp % 3000; // roll over
  }

  const updated: Partial<UserProgress> = {
    xp: newXp,
    points: newPoints,
    level: newLevel,
  };

  await updateUserProfile(userId, updated);
  return { ...profile, ...updated };
}

// 4. Fetch User Discoveries
export async function getUserDiscoveries(userId: string): Promise<Discovery[]> {
  if (isDemoUser(userId)) {
    const cached = localStorage.getItem("urbanflora_discoveries");
    if (cached) {
      try {
        return JSON.parse(cached) as Discovery[];
      } catch (err) {
        return [];
      }
    }
    return [];
  }

  try {
    const q = query(collection(db, DISCOVERIES_COL), where("userId", "==", userId));
    const snap = await getDocs(q);
    const list: Discovery[] = [];
    snap.forEach((doc) => {
      list.push(doc.data() as Discovery);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, DISCOVERIES_COL);
    throw error;
  }
}

// 5. Add a Discovery
export async function addPlantDiscovery(
  userId: string, 
  plantId: string, 
  plantName: string, 
  latinName: string,
  category: string,
  locationName: string,
  photoUrl: string,
  latitude: number = 41.0082,
  longitude: number = 28.9784
): Promise<Discovery> {
  const discoveryId = `${userId}_${plantId}_${Date.now()}`;
  const path = `${DISCOVERIES_COL}/${discoveryId}`;
  
  const newDiscovery: Discovery = {
    id: discoveryId,
    userId,
    plantId,
    plantName,
    latinName,
    category,
    locationName,
    latitude,
    longitude,
    discoveredAt: new Date().toISOString(),
    photoUrl,
  };

  if (isDemoUser(userId)) {
    const list = await getUserDiscoveries(userId);
    list.push(newDiscovery);
    localStorage.setItem("urbanflora_discoveries", JSON.stringify(list));
    await addXPAndPoints(userId, 150, 150);
    return newDiscovery;
  }

  try {
    await setDoc(doc(db, DISCOVERIES_COL, discoveryId), newDiscovery);
    
    // Reward points and experience!
    await addXPAndPoints(userId, 150, 150);
    
    return newDiscovery;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

// 6. Delete a Discovery
export async function deletePlantDiscovery(userId: string, discoveryId: string): Promise<void> {
  if (isDemoUser(userId)) {
    const list = await getUserDiscoveries(userId);
    const updated = list.filter(item => item.id !== discoveryId);
    localStorage.setItem("urbanflora_discoveries", JSON.stringify(updated));
    return;
  }

  const path = `${DISCOVERIES_COL}/${discoveryId}`;
  try {
    // Check ownership first
    const docRef = doc(db, DISCOVERIES_COL, discoveryId);
    const snap = await getDoc(docRef);
    if (snap.exists() && snap.data().userId === userId) {
      await deleteDoc(docRef);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

// 7. Get user favorites
export async function getUserFavorites(userId: string): Promise<Favorite[]> {
  if (isDemoUser(userId)) {
    const cached = localStorage.getItem("urbanflora_favorites");
    if (cached) {
      try {
        return JSON.parse(cached) as Favorite[];
      } catch (err) {
        return [];
      }
    }
    return [];
  }

  try {
    const q = query(collection(db, FAVORITES_COL), where("userId", "==", userId));
    const snap = await getDocs(q);
    const list: Favorite[] = [];
    snap.forEach((doc) => {
      list.push(doc.data() as Favorite);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, FAVORITES_COL);
    throw error;
  }
}

// 8. Toggle Favorite
export async function toggleFavoritePlant(userId: string, plantId: string): Promise<boolean> {
  const favId = `${userId}_${plantId}`;
  const path = `${FAVORITES_COL}/${favId}`;

  if (isDemoUser(userId)) {
    const list = await getUserFavorites(userId);
    const exists = list.some(item => item.plantId === plantId);
    if (exists) {
      const updated = list.filter(item => item.plantId !== plantId);
      localStorage.setItem("urbanflora_favorites", JSON.stringify(updated));
      return false;
    } else {
      const newFav: Favorite = {
        id: favId,
        userId,
        plantId,
        addedAt: new Date().toISOString()
      };
      list.push(newFav);
      localStorage.setItem("urbanflora_favorites", JSON.stringify(list));
      return true;
    }
  }

  try {
    const docRef = doc(db, FAVORITES_COL, favId);
    const snap = await getDoc(docRef);
    
    if (snap.exists()) {
      // Unfavorite
      await deleteDoc(docRef);
      return false;
    } else {
      // Favorite
      const newFav: Favorite = {
        id: favId,
        userId,
        plantId,
        addedAt: new Date().toISOString()
      };
      await setDoc(docRef, newFav);
      return true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}
