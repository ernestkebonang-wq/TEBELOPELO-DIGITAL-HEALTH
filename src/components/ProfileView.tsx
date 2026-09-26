import React, { useState } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../translations';
import { ShieldCheck, Globe, Trash2, CheckCircle2 } from 'lucide-react';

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
  const [clearedNotice, setClearedNotice] = useState(false);

  const handleClear = () => {
    onClearSession();
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-white p-5 sm:p-6 rounded-md border border-[#7A1A53]/20 space-y-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E87722]" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A1A53]">
              Tebelopele Wellness Centre · Client Security
            </span>
          </div>
          <h2 className="font-serif-headline text-xl sm:text-2xl font-bold text-[#7A1A53]">
            {t.profileTitle}
          </h2>
          <p className="text-xs text-[#222220]/70 mt-0.5">
            {t.profileSubtext}
          </p>
        </div>

        {/* Privacy assurance block */}
        <div className="p-4 bg-[#FAF7F5] rounded-md border border-[#7A1A53]/15 space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E87722]" />
            <span className="font-bold text-xs text-[#7A1A53]">
              {language === 'en' ? 'Confidentiality & Omang-free guarantee' : 'Tshireletso ya sephiri le Omang'}
            </span>
          </div>
          <p className="text-xs text-[#222220]/75 leading-relaxed">
            {t.dataRetentionNote}
          </p>
        </div>

        {/* Language setting */}
        <div className="pt-3 border-t border-[#7A1A53]/15 space-y-2">
          <label className="block text-xs font-semibold text-[#7A1A53]">
            <Globe className="w-3.5 h-3.5 inline mr-1 text-[#E87722]" />
            {t.languagePreference}
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-[#7A1A53] text-white border-[#7A1A53] shadow-2xs'
                  : 'bg-white text-[#222220] border-[#7A1A53]/20 hover:bg-[#FAF7F5]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('tn')}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
                language === 'tn'
                  ? 'bg-[#7A1A53] text-white border-[#7A1A53] shadow-2xs'
                  : 'bg-white text-[#222220] border-[#7A1A53]/20 hover:bg-[#FAF7F5]'
              }`}
            >
              Setswana
            </button>
          </div>
        </div>

        {/* Local session clear */}
        <div className="pt-3 border-t border-[#7A1A53]/15 space-y-2">
          <label className="block text-xs font-semibold text-[#7A1A53]">
            {language === 'en' ? 'Session data management' : 'Tsamaiso ya puisano'}
          </label>
          <p className="text-xs text-[#222220]/65">
            {language === 'en'
              ? 'Wipe the active conversation history from this browser cache immediately.'
              : 'Phimola dipuisano tsa gago mo sesebeluseng se ka ponyo ya leitlho.'}
          </p>
          <button
            type="button"
            onClick={handleClear}
            className="px-3.5 py-1.5 rounded-sm border border-[#7A1A53]/25 text-xs font-semibold text-[#7A1A53] hover:bg-[#7A1A53]/10 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#E87722]" />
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
    </div>
  );
};
