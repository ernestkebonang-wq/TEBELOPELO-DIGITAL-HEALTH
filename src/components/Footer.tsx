import React from 'react';
import { Language, NavTab } from '../types';
import { TebelopeleLogo } from './TebelopeleLogo';
import { ShieldCheck, Phone, Globe, MapPin, HeartHandshake, Award } from 'lucide-react';

interface FooterProps {
  language: Language;
  onOpenEmergencyModal: () => void;
  onOpenHandover: () => void;
  onNavigateToTab?: (tab: NavTab) => void;
}

export const Footer: React.FC<FooterProps> = ({
  language,
  onOpenEmergencyModal,
  onOpenHandover,
  onNavigateToTab,
}) => {
  return (
    <footer className="mt-auto border-t border-[#16324F]/15 bg-white text-[#16324F] transition-colors">
      {/* Top Accent Line */}
      <div className="h-1 bg-gradient-to-r from-[#16324F] via-[#C68A2E] to-[#16324F]" />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-6 border-b border-[#16324F]/10">
          {/* Col 1: Official Logo & Organization Info */}
          <div className="space-y-3 md:col-span-1">
            <TebelopeleLogo size="md" variant="full" />
            <p className="text-xs text-[#16324F]/80 leading-relaxed">
              {language === 'en'
                ? "Botswana's leading non-governmental community health service delivery organization with over two decades of experience in HIV prevention, testing, treatment, and integrated primary health care."
                : "Mokgatlho o o eteletseng pele mo Botswana mo ditirelong tsa botsogo tsa setshaba, o o nang le dingwaga tse di fetang masome a mabedi mo thibelong ya HIV, titeko, kalafi le tlhokomelo ya botsogo."}
            </p>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#16324F]">
              <ShieldCheck className="w-4 h-4 text-[#C68A2E]" />
              <span>Botswana Data Protection Act Compliant</span>
            </div>

            {onNavigateToTab && (
              <div className="pt-1 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => onNavigateToTab('about')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16324F] hover:text-[#C68A2E] underline underline-offset-2 cursor-pointer transition-colors text-left"
                >
                  <Award className="w-3.5 h-3.5 text-[#C68A2E]" />
                  <span>About Tebelopele (20+ Years Heritage)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateToTab('proposal')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16324F] hover:text-[#C68A2E] underline underline-offset-2 cursor-pointer transition-colors text-left"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C68A2E]" />
                  <span>RFP Tender Proposal Dossier (Oct 2026)</span>
                </button>
              </div>
            )}
          </div>

          {/* Col 2: Official Headquarters (Directly from RFP) */}
          <div className="space-y-2 text-xs">
            <h5 className="font-bold text-[#16324F] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C68A2E]" />
              <span>{language === 'en' ? 'Headquarters' : 'Ofisi Kgolo'}</span>
            </h5>
            <div className="text-[#16324F]/80 space-y-1 leading-relaxed">
              <p className="font-medium text-[#16324F]">Tebelopele Wellness Centre (TWC)</p>
              <p>Plot 39, Unit 4</p>
              <p>Gaborone International Commerce Park</p>
              <p>Private Bag 112, Gaborone, Botswana</p>
              <p className="pt-1 font-semibold text-[#16324F]">Tel: (+267) 395 8014 / 395 8898</p>
            </div>
          </div>

          {/* Col 3: Direct Lines & Emergency */}
          <div className="space-y-2 text-xs">
            <h5 className="font-bold text-[#16324F] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#C68A2E]" />
              <span>{language === 'en' ? 'Helplines & Support' : 'Megala ya Thuso'}</span>
            </h5>
            <div className="space-y-1.5 text-[#16324F]/80">
              <div className="p-2 rounded-xs bg-[#F3F1EC] border border-[#16324F]/15">
                <span className="text-[10px] text-[#16324F]/70 block">Tebelopele Toll-Free Line:</span>
                <a
                  href="tel:0800600700"
                  className="font-bold text-sm text-[#16324F] hover:text-[#C68A2E] transition-colors"
                >
                  0800 600 700
                </a>
                <span className="text-[10px] text-[#16324F]/70 block mt-0.5">Free from BTC, Mascom &amp; Orange</span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px]">Emergency Ambulance:</span>
                <button
                  type="button"
                  onClick={onOpenEmergencyModal}
                  className="font-bold text-[#B23A3A] hover:underline cursor-pointer"
                >
                  Dial 997
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px]">Human Counselor:</span>
                <button
                  type="button"
                  onClick={onOpenHandover}
                  className="font-semibold text-[#C68A2E] hover:text-[#16324F] transition-colors cursor-pointer"
                >
                  {language === 'en' ? 'Talk to a person' : 'Bua le motho'}
                </button>
              </div>
            </div>
          </div>

          {/* Col 4: Digital Health Navigation & Web Portal */}
          <div className="space-y-2 text-xs">
            <h5 className="font-bold text-[#16324F] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#C68A2E]" />
              <span>{language === 'en' ? 'Online & Privacy' : 'Maranyane le Sephiri'}</span>
            </h5>
            <div className="space-y-1.5 text-[#16324F]/80">
              <a
                href="https://www.tebelopele.org.bw"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#16324F] hover:text-[#C68A2E] flex items-center gap-1 transition-colors"
              >
                <span>www.tebelopele.org.bw</span>
              </a>
              <p className="text-[11px] leading-relaxed text-[#16324F]/75">
                {language === 'en'
                  ? 'Digital Health and Client Engagement Platform developed for anonymous, confidential health navigation without requiring National Identity (Omang).'
                  : 'Sefala sa maranyane sa botsogo sa go kaela baagi ka sephiri kwa ntle ga go tlhoka Omang.'}
              </p>
              <div className="pt-1 flex items-center gap-1 text-[11px] text-[#16324F]">
                <HeartHandshake className="w-3.5 h-3.5 text-[#C68A2E]" />
                <span>Working with MoH &amp; NAHPA Botswana</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#16324F]/70">
          <div>
            <span>© {new Date().getFullYear()} Tebelopele Wellness Centre (TWC) · All rights reserved.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-[#16324F]">Gaborone International Commerce Park</span>
            <span>·</span>
            <span>Plot 39, Unit 4, Private Bag 112, Gaborone</span>
            <span>·</span>
            <span className="font-mono text-[#16324F]">3958014</span>
          </div>
        </div>
      </div>

      {/* Base Solid Deep Navy Strip */}
      <div className="bg-[#16324F] py-2 px-4 text-center text-white text-[11px] font-medium tracking-wide">
        <span>Tebelopele Wellness Centre · AI-Enabled Digital Health and Client Engagement Platform</span>
      </div>
    </footer>
  );
};
