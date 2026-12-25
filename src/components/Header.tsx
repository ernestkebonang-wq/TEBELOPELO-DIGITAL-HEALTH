import React from 'react';
import { Language, NavTab, AppMode } from '../types';
import { UI_TEXT } from '../translations';
import { TebelopeleLogo } from './TebelopeleLogo';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, UserCheck, ShieldAlert, PhoneCall, LogOut, User, Key, Stethoscope } from 'lucide-react';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  appMode: AppMode;
  onToggleAppMode: () => void;
  onOpenHandover: () => void;
  onOpenEmergencyModal: () => void;
  onOpenAuthModal: () => void;
  onQuickExit: () => void;
  unacknowledgedEscalationsCount?: number;
  hasAppointmentWithin24Hours?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  activeTab,
  onTabChange,
  appMode,
  onToggleAppMode,
  onOpenHandover,
  onOpenEmergencyModal,
  onOpenAuthModal,
  onQuickExit,
  unacknowledgedEscalationsCount = 0,
  hasAppointmentWithin24Hours = false,
}) => {
  const t = UI_TEXT[language];
  const { user, profile, isStaff } = useAuth();

  const navItems: Array<{ id: NavTab; label: string }> = [
    { id: 'chat', label: t.navChat },
    { id: 'services', label: t.navServices },
    { id: 'appointments', label: t.navAppointments },
    { id: 'proposal', label: t.navProposal },
    { id: 'about', label: language === 'en' ? 'About TWC' : 'Ka ga TWC' },
    { id: 'profile', label: t.navProfile },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#16324F]/15 shadow-2xs">
      {/* Top Graphic Wave Stripe: Primary Deep Navy, Gold, Warm Accent */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#16324F] via-[#C68A2E] to-[#16324F]" />

      <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-y-2.5 gap-x-4">
        {/* Left: Actual Tebelopele Logo + Sub-title */}
        <div className="flex items-center gap-3 min-w-0">
          <TebelopeleLogo size="md" variant="full" />
          <div className="hidden lg:block h-6 w-px bg-[#16324F]/15" />
          <div className="hidden lg:flex flex-col">
            <span className="text-[11px] font-semibold text-[#16324F] tracking-wide">
              {language === 'en' ? 'Digital Health & Client Engagement' : 'Kaelo ya Maranyane ya Botsogo'}
            </span>
            <span className="text-[10px] text-[#16324F]/70 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-[#C68A2E]" />
              <span>{t.statusLine}</span>
            </span>
          </div>
        </div>

        {/* Center: Navigation items */}
        {appMode === 'client' ? (
          <nav className="flex items-center gap-1 order-3 sm:order-2 w-full sm:w-auto justify-center sm:justify-start border-t sm:border-t-0 border-[#16324F]/10 pt-2 sm:pt-0">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#C68A2E] focus-visible:outline-hidden flex items-center gap-1.5 ${
                    isActive
                      ? 'text-[#16324F] font-bold bg-[#16324F]/8 border-b-2 border-[#C68A2E]'
                      : 'text-[#16324F]/75 hover:text-[#16324F] hover:bg-[#16324F]/5'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'appointments' && hasAppointmentWithin24Hours && (
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C68A2E] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C68A2E]"></span>
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="flex items-center gap-2 order-3 sm:order-2 w-full sm:w-auto justify-center sm:justify-start border-t sm:border-t-0 border-[#16324F]/10 pt-2 sm:pt-0">
            <span className="text-xs font-semibold text-[#16324F] bg-[#C68A2E]/15 px-2.5 py-1 rounded-sm border border-[#C68A2E]/40 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#C68A2E]" />
              <span>Staff Caseworker & Admin Portal Active</span>
            </span>
          </div>
        )}

        {/* Right utility cluster: Dual-mode toggle, Auth, Handover, Emergency, Language, Quick exit */}
        <div className="flex items-center gap-2 sm:gap-2.5 text-xs order-2 sm:order-3">
          {/* Dual-Mode Toggle: Client Navigator vs Staff Caseworker */}
          <button
            type="button"
            onClick={onToggleAppMode}
            className={`px-2.5 py-1 rounded-sm border text-[11px] font-medium transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#C68A2E] focus-visible:outline-hidden ${
              appMode === 'staff'
                ? 'bg-[#16324F] text-white border-[#16324F] font-semibold shadow-2xs'
                : 'bg-white hover:bg-[#16324F]/5 text-[#16324F] border-[#16324F]/25'
            }`}
            title="Toggle between Client Navigator and Staff Portal"
          >
            {appMode === 'staff' ? t.clientViewToggle : t.staffViewToggle}
            {appMode === 'client' && unacknowledgedEscalationsCount > 0 && (
              <span className="ml-1 px-1 py-0.2 bg-[#B23A3A] text-white rounded-full text-[9px] font-bold">
                {unacknowledgedEscalationsCount}
              </span>
            )}
          </button>

          {/* Auth Button */}
          <button
            type="button"
            onClick={onOpenAuthModal}
            className={`px-2 py-1 rounded-sm border text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1 ${
              isStaff
                ? 'bg-[#C68A2E]/15 text-[#16324F] border-[#C68A2E]/50 font-semibold'
                : 'bg-white text-[#16324F]/80 border-[#16324F]/20 hover:bg-[#16324F]/5'
            }`}
            title={user?.isAnonymous ? 'Sign in as Staff or view session' : `Signed in as ${profile?.displayName}`}
          >
            {isStaff ? (
              <Stethoscope className="w-3 h-3 text-[#C68A2E]" />
            ) : (
              <User className="w-3 h-3 text-[#16324F]" />
            )}
            <span className="hidden md:inline">
              {user?.isAnonymous ? 'Zero-Omang' : profile?.displayName?.split(' ')[0] || 'Account'}
            </span>
          </button>

          {/* Always-visible plain text link: Talk to a person (in client mode) */}
          {appMode === 'client' && (
            <button
              type="button"
              onClick={onOpenHandover}
              className="text-[#C68A2E] hover:text-[#16324F] font-medium transition-colors cursor-pointer underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-[#C68A2E] focus-visible:outline-hidden hidden sm:inline"
            >
              {t.talkToPerson}
            </button>
          )}

          {/* Emergency numbers link (modal trigger) */}
          <button
            type="button"
            onClick={onOpenEmergencyModal}
            className="text-[#16324F] hover:text-[#B23A3A] font-medium transition-colors cursor-pointer underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-[#C68A2E] focus-visible:outline-hidden"
          >
            {t.emergencyLink}
          </button>

          {/* Bilingual Switcher: English / Setswana */}
          <div className="flex items-center text-xs text-[#16324F]/70 border-l border-[#16324F]/15 pl-1.5 sm:pl-2">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-1.5 py-0.5 rounded-xs transition-colors cursor-pointer focus-visible:ring-1 focus-visible:ring-[#C68A2E] ${
                language === 'en'
                  ? 'font-bold text-[#16324F] bg-[#16324F]/10'
                  : 'hover:text-[#16324F]'
              }`}
            >
              EN
            </button>
            <span className="text-[#16324F]/30">|</span>
            <button
              type="button"
              onClick={() => onLanguageChange('tn')}
              className={`px-1.5 py-0.5 rounded-xs transition-colors cursor-pointer focus-visible:ring-1 focus-visible:ring-[#C68A2E] ${
                language === 'tn'
                  ? 'font-bold text-[#16324F] bg-[#16324F]/10'
                  : 'hover:text-[#16324F]'
              }`}
            >
              TN
            </button>
          </div>

          {/* Quick exit: Immediate escape, top-right, no confirmation */}
          <button
            type="button"
            onClick={onQuickExit}
            className="px-2 py-1 rounded-sm bg-[#B23A3A]/10 hover:bg-[#B23A3A] text-[#B23A3A] hover:text-white font-medium text-[11px] transition-colors cursor-pointer border border-[#B23A3A]/30 focus-visible:ring-2 focus-visible:ring-[#B23A3A] focus-visible:outline-hidden flex items-center gap-1"
            title="Immediately leaves this page for privacy"
          >
            <LogOut className="w-3 h-3" />
            <span className="hidden sm:inline">{t.quickExit}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
