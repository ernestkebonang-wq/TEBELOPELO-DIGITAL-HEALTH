import React, { useState } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../translations';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Globe, Trash2, CheckCircle2, User, Key, Database, RefreshCw, Stethoscope } from 'lucide-react';
import { AuthModal } from './AuthModal';

interface ProfileViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onClearSession: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  language,
  onLanguageChange,
  onClearSession,
}) => {
  const t = UI_TEXT[language];
  const { user, profile, isStaff, logout, setLanguagePref } = useAuth();
  const [clearedNotice, setClearedNotice] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleClear = () => {
    onClearSession();
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  };

  const handleLanguageChange = async (lang: Language) => {
    onLanguageChange(lang);
    await setLanguagePref(lang);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-white p-5 sm:p-6 rounded-lg border border-[#16324F]/15 space-y-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C68A2E]" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#16324F]">
              Tebelopele Wellness Centre · Identity & Data Protection
            </span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#16324F]">
            {t.profileTitle}
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            {t.profileSubtext}
          </p>
        </div>

        {/* Firebase Authentication & Cloud Storage Card */}
        <div className="p-4 bg-[#F3F1EC]/60 rounded-lg border border-[#16324F]/15 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[#C68A2E]" />
              <span className="font-bold text-xs text-[#16324F]">
                Firebase Firestore & Authentication Status
              </span>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
              Live Cloud Connected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-white rounded border border-[#16324F]/10 space-y-1">
              <span className="text-gray-500 text-[10px] uppercase font-semibold">Current Identity</span>
              <p className="font-bold text-[#16324F]">
                {user?.isAnonymous 
                  ? 'Zero-Omang Anonymous Client' 
                  : `${profile?.displayName || 'Registered User'} (${profile?.role?.toUpperCase()})`}
              </p>
              <p className="text-[10px] text-gray-500 truncate">
                UID: {user?.uid || 'Initializing...'}
              </p>
            </div>

            <div className="p-3 bg-white rounded border border-[#16324F]/10 space-y-1">
              <span className="text-gray-500 text-[10px] uppercase font-semibold">Access Privilege</span>
              <p className="font-bold text-[#16324F]">
                {isStaff ? 'Clinical Staff / Nurse Triage' : 'Client Access (Private)'}
              </p>
              <p className="text-[10px] text-gray-500">
                DB: ai-studio-tebelopeledigita
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="px-3.5 py-1.5 bg-[#16324F] hover:bg-[#1f4268] text-white text-xs font-semibold rounded shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Key className="w-3.5 h-3.5 text-[#C68A2E]" />
              <span>{user?.isAnonymous ? 'Manage Authentication / Staff Sign-In' : 'Switch Account / Manage Credentials'}</span>
            </button>

            {!user?.isAnonymous && (
              <button
                type="button"
                onClick={logout}
                className="px-3 py-1.5 border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-medium rounded transition-colors cursor-pointer"
              >
                Switch to Anonymous Zero-Omang
              </button>
            )}
          </div>
        </div>

        {/* Privacy assurance block */}
        <div className="p-4 bg-[#F8F9FA] rounded-lg border border-[#16324F]/10 space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C68A2E]" />
            <span className="font-bold text-xs text-[#16324F]">
              {language === 'en' ? 'Botswana DPA Part III & Omang-free guarantee' : 'Tshireletso ya sephiri le Omang'}
            </span>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed">
            {t.dataRetentionNote}
          </p>
        </div>

        {/* Language setting */}
        <div className="pt-3 border-t border-[#16324F]/10 space-y-2">
          <label className="block text-xs font-semibold text-[#16324F]">
            <Globe className="w-3.5 h-3.5 inline mr-1 text-[#C68A2E]" />
            {t.languagePreference}
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleLanguageChange('en')}
              className={`px-3 py-1.5 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-[#16324F] text-white border-[#16324F]'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange('tn')}
              className={`px-3 py-1.5 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                language === 'tn'
                  ? 'bg-[#16324F] text-white border-[#16324F]'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              Setswana
            </button>
          </div>
        </div>

        {/* Local session clear */}
        <div className="pt-3 border-t border-[#16324F]/10 space-y-2">
          <label className="block text-xs font-semibold text-[#16324F]">
            {language === 'en' ? 'Session data management' : 'Tsamaiso ya puisano'}
          </label>
          <p className="text-xs text-gray-600">
            {language === 'en'
              ? 'Wipe the active conversation history and appointments cache from this browser.'
              : 'Phimola dipuisano le ditaelo tsa gago mo sesebeluseng se ka ponyo ya leitlho.'}
          </p>
          <button
            type="button"
            onClick={handleClear}
            className="px-3.5 py-1.5 rounded border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-500" />
            <span>{t.clearSessionData}</span>
          </button>

          {clearedNotice && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold pt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.sessionCleared}</span>
            </div>
          )}
        </div>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        language={language}
      />
    </div>
  );
};
