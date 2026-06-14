import React, { useState } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInAnonymously,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { auth } from "../firebase";
import { Leaf, AlertTriangle, Sparkles, LogIn, User } from "lucide-react";

interface LoginProps {
  onLoginSuccess: (uid: string) => void;
  onDemoLogin: () => void;
}

export default function Login({ onLoginSuccess, onDemoLogin }: LoginProps) {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      if (activeTab === "login") {
        const credentials = await signInWithEmailAndPassword(auth, email, password);
        onLoginSuccess(credentials.user.uid);
      } else {
        const credentials = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(credentials.user, {
          displayName: displayName || "Kâşif Osman",
        });
        onLoginSuccess(credentials.user.uid);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        setErrorMsg("E-posta veya şifre hatalı.");
      } else if (err.code === "auth/email-already-in-use") {
        setErrorMsg("Bu e-posta adresi zaten kullanımda.");
      } else if (err.code === "auth/weak-password") {
        setErrorMsg("Şifre en az 6 karakter olmalıdır.");
      } else if (err.code === "auth/operation-not-allowed") {
        setErrorMsg("Hata: Firebase projenizde 'E-posta/Şifre' (Email/Password) sağlayıcısı etkinleştirilmemiş. Firebase Console -> Authentication -> Sign-in method sekmesine rücu ederek 'Email/Password' sağlayıcısını etkinleştirmeniz (Enable) gerekmektedir.");
      } else {
        setErrorMsg(err.message || "Giriş yapılırken veya kayıt olunurken bir hata oluştu.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setErrorMsg("");
    setLoading(true);
    try {
      const credentials = await signInAnonymously(auth);
      await updateProfile(credentials.user, {
        displayName: "Misafir Kâşif",
      });
      onLoginSuccess(credentials.user.uid);
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/operation-not-allowed") {
        setErrorMsg("Hata: Firebase projenizde 'Anonim' (Anonymous) girişi etkinleştirilmemiş. Firebase Console -> Authentication -> Sign-in method sekmesinden 'Anonymous' sağlayıcısını aktif hale getirmelisiniz.");
      } else {
        setErrorMsg("Misafir girişi sırasında sorun oluştu.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const credentials = await signInWithPopup(auth, provider);
      onLoginSuccess(credentials.user.uid);
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/popup-blocked") {
        setErrorMsg("Tarayıcınız pencere açılmasını engelledi. Lütfen pop-up engelleyicisini kapatıp tekrar deneyin.");
      } else {
        setErrorMsg("Google girişi başarısız: " + (err.message || err.code));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-emerald-100 via-rose-50 to-amber-100 flex items-center justify-center p-4 text-slate-800 relative overflow-hidden">
      
      {/* Decorative floral circles on the background screen */}
      <div className="absolute top-10 left-10 text-7xl select-none opacity-20 animate-gentle-sway">🌸</div>
      <div className="absolute bottom-10 right-10 text-7xl select-none opacity-20 animate-bounce">🪻</div>
      <div className="absolute top-1/2 right-12 text-6xl select-none opacity-10 animate-gentle-sway">🌼</div>
      <div className="absolute bottom-1/3 left-12 text-6xl select-none opacity-10">🌿</div>

      <div className="w-full max-w-md bg-white/95 rounded-2xl shadow-2xl border border-emerald-100/50 overflow-hidden animate-fade-in z-10">
        
        {/* Header gradient banner with botanical photo underlay */}
        <div className="px-8 py-10 bg-emerald-800 text-white relative overflow-hidden">
          {/* Floral Photo underlay */}
          <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-35" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1516251193007-45ef944ab0c6?auto=format&fit=crop&w=600&q=80')" }}></div>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-800/80 to-emerald-950/95"></div>

          <div className="flex items-center gap-3 relative z-10">
            <div className="p-2.5 bg-white/20 rounded-2xl border border-white/10">
              <Leaf className="w-8 h-8 text-emerald-300 fill-emerald-300 animate-gentle-sway" />
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.25em] text-emerald-200 font-extrabold flex items-center gap-1">
                <span>URBANFLORA</span>
                <span>•</span>
                <span className="text-pink-300">🌸 Çiçekli Bahar</span>
              </p>
              <h1 className="text-2xl font-black tracking-tight mt-0.5">Hoş geldin, Doğa Kâşifi!</h1>
            </div>
          </div>
          <p className="text-xs text-emerald-100/90 mt-4 leading-relaxed font-semibold relative z-10">
            Şehir genelindeki rengarenk çiçekleri, bitki ve ağaçları tarayıp, veri tabanına kaydederek kişisel botanik arşivini büyüt. 🏵️
          </p>
        </div>

        <div className="px-8 py-8 space-y-6">
          {/* Firebase Alert Info */}
          <div className="bg-amber-50 border border-amber-200/50 rounded-2xl p-4 flex flex-col gap-2.5">
            <div className="flex gap-2 text-amber-800">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <div className="text-xs font-bold leading-relaxed">
                Firebase İzin Çözüm Rehberi
              </div>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed font-semibold">
              Görüntüye göre Firebase Console'da <strong className="text-amber-900">Sign-in method</strong> değiştirmek için sahip (Owner) izniniz bulunmuyor. Bu durum son derece normaldir! Engelleri aşmak için <strong className="text-emerald-800">etkinleştirilmiş olan Google Girişi'ni</strong> ya da <strong className="text-emerald-800">Hızlı Demo Modu</strong>'nu kullanabilirsiniz:
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-extrabold py-3 border border-slate-200 shadow-sm rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-[0.98]"
              >
                <img src="https://lh3.googleusercontent.com/COxitSg0gWnC0O0s6GAqgocMhU961a868LHmct-wwJH_4_IFuK3sD99G9T4V8T8cUnN6" alt="Google" className="w-4 h-4" />
                Google ile Giriş Yap
              </button>
              
              <button
                type="button"
                onClick={onDemoLogin}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold py-3.5 shadow-lg shadow-emerald-700/15 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4 text-emerald-250 fill-emerald-250 animate-pulse" />
                Hızlı Demo Modu ile Başla (Kurulumsuz)
              </button>
            </div>
          </div>

          {/* Toggle Tab */}
          <div className="flex bg-slate-100 p-1 rounded-full">
            <button
              onClick={() => { setActiveTab("login"); setErrorMsg(""); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition-transform active:scale-95 ${
                activeTab === "login" 
                  ? "bg-white text-emerald-800 shadow-md" 
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              Giriş Yap
            </button>
            <button
              onClick={() => { setActiveTab("signup"); setErrorMsg(""); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition-transform active:scale-95 ${
                activeTab === "signup" 
                  ? "bg-white text-emerald-800 shadow-md" 
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              Üye Ol
            </button>
          </div>

          {errorMsg && (
            <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-xl border border-red-200">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleCredentialsSubmit} className="space-y-4">
            {activeTab === "signup" && (
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Ad Soyad</label>
                <input
                  type="text"
                  placeholder="Caner Yıldız"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">E-posta</label>
              <input
                type="email"
                placeholder="caner@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Şifre</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold py-3.5 shadow-lg shadow-emerald-600/20 active:scale-[0.98] transition-transform flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? "İşlem yapılıyor..." : activeTab === "login" ? "Giriş Yap" : "Hesap Oluştur"}
            </button>
          </form>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-xs text-slate-400 font-bold uppercase tracking-wider">veya</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <button
            onClick={handleGuestLogin}
            disabled={loading}
            className="w-full rounded-xl bg-slate-100 hover:bg-slate-200 text-emerald-800 font-bold py-3.5 active:scale-[0.98] transition-transform text-sm text-center flex items-center justify-center gap-2 cursor-pointer"
          >
            Misafir / Hızlı Keşif Olarak Gir
          </button>
        </div>
      </div>
    </div>
  );
}
