import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { 
  AppUserProfile, 
  getUserProfile, 
  createOrUpdateProfile, 
  updateUserLanguagePreference,
  loginWithEmail, 
  registerStaffOrClient, 
  logOutUser 
} from '../firebase/service';
import { Language, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  profile: AppUserProfile | null;
  isStaff: boolean;
  isAdmin: boolean;
  loading: boolean;
  loginEmail: (email: string, pass: string) => Promise<void>;
  registerEmail: (email: string, pass: string, name: string, role?: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  setLanguagePref: (lang: Language) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  isStaff: false,
  isAdmin: false,
  loading: true,
  loginEmail: async () => {},
  registerEmail: async () => {},
  logout: async () => {},
  setLanguagePref: async () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        // Automatically start anonymous session (Zero-Omang policy)
        try {
          const anonCred = await signInAnonymously(auth);
          currentUser = anonCred.user;
        } catch (err) {
          console.warn('Anonymous sign-in error:', err);
        }
      }

      setUser(currentUser);

      if (currentUser) {
        // Fetch or bootstrap profile in Firestore
        let userProf = await getUserProfile(currentUser.uid);
        if (!userProf) {
          const newProf: AppUserProfile = {
            uid: currentUser.uid,
            role: 'client',
            displayName: currentUser.displayName || (currentUser.isAnonymous ? 'Anonymous Client' : 'Client'),
            isAnonymous: currentUser.isAnonymous,
            preferredLanguage: 'en',
            email: currentUser.email || undefined,
            createdAt: new Date().toISOString()
          };
          await createOrUpdateProfile(newProf);
          userProf = newProf;
        }
        setProfile(userProf);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const u = await loginWithEmail(email, pass);
      const prof = await getUserProfile(u.uid);
      setProfile(prof);
    } finally {
      setLoading(false);
    }
  };

  const registerEmail = async (email: string, pass: string, name: string, role: UserRole = 'client') => {
    setLoading(true);
    try {
      const u = await registerStaffOrClient(email, pass, name, role);
      const prof = await getUserProfile(u.uid);
      setProfile(prof);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await logOutUser();
    } finally {
      setLoading(false);
    }
  };

  const setLanguagePref = async (lang: Language) => {
    if (!user) return;
    setProfile((prev) => prev ? { ...prev, preferredLanguage: lang } : null);
    await updateUserLanguagePreference(user.uid, lang);
  };

  const isStaff = profile?.role === 'staff' || profile?.role === 'admin';
  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isStaff,
        isAdmin,
        loading,
        loginEmail,
        registerEmail,
        logout,
        setLanguagePref
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
