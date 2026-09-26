import React from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../translations';
import { BOTSWANA_EMERGENCY_HOTLINES } from '../data/healthData';
import { Phone, X, AlertTriangle } from 'lucide-react';

interface EmergencyNumbersModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const EmergencyNumbersModal: React.FC<EmergencyNumbersModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const t = UI_TEXT[language];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#7A1A53]/30 backdrop-blur-xs">
      <div className="bg-white w-full max-w-lg rounded-md border border-[#7A1A53]/25 shadow-xl p-5 sm:p-6 space-y-4 text-[#222220]">
        <div className="flex items-start justify-between gap-3 border-b border-[#7A1A53]/15 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B23A3A] animate-pulse" />
              <h3 className="font-serif-headline text-lg font-bold text-[#7A1A53]">
                {t.emergencyModalTitle}
              </h3>
            </div>
            <p className="text-xs text-[#222220]/75 mt-1">
              {t.emergencySubtext}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[#222220]/60 hover:text-[#7A1A53] hover:bg-[#7A1A53]/5 transition-colors focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:outline-none cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {BOTSWANA_EMERGENCY_HOTLINES.map((hotline) => (
            <div
              key={hotline.number}
              className={`p-3 rounded-md border flex items-center justify-between gap-3 transition-colors ${
                hotline.isPrimary
                  ? 'bg-[#FAF7F5] border-[#E87722]/30 shadow-2xs'
                  : 'bg-white border-[#7A1A53]/15'
              }`}
            >
              <div>
                <div className="flex items-baseline gap-2">
                  <span className={`font-mono font-bold text-sm ${hotline.number === '997' ? 'text-[#B23A3A]' : 'text-[#7A1A53]'}`}>
                    {hotline.number}
                  </span>
                  <span className="text-xs font-semibold text-[#222220]">
                    {language === 'en' ? hotline.nameEn : hotline.nameTn}
                  </span>
                </div>
                <p className="text-[11px] text-[#222220]/65 mt-0.5">
                  {language === 'en' ? hotline.descriptionEn : hotline.descriptionTn}
                </p>
              </div>

              <a
                href={`tel:${hotline.number.replace(/\s+/g, '')}`}
                className={`shrink-0 px-3.5 py-1.5 rounded-sm text-white text-xs font-bold flex items-center gap-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:outline-none shadow-2xs ${
                  hotline.number === '997'
                    ? 'bg-[#B23A3A] hover:bg-[#8f2727]'
                    : 'bg-[#7A1A53] hover:bg-[#E87722]'
                }`}
              >
                <Phone className="w-3 h-3" />
                <span>Call</span>
              </a>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[#7A1A53]/15 flex items-center justify-between text-xs text-[#222220]/60">
          <span>Tebelopele Wellness Centre Crisis Bridge</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-sm bg-[#7A1A53]/10 hover:bg-[#7A1A53]/20 text-[#7A1A53] font-semibold text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
