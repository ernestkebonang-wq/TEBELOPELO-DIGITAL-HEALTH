import React from 'react';
import { ServiceBooking, Language } from '../types';
import { 
  Bell, 
  Clock, 
  MapPin, 
  ArrowRight, 
  X, 
  Calendar, 
  ShieldCheck, 
  AlertCircle 
} from 'lucide-react';

interface AppointmentNotificationBannerProps {
  language: Language;
  upcomingBooking: ServiceBooking;
  onNavigateToAppointments?: () => void;
  onReschedule?: (booking: ServiceBooking) => void;
  onDismiss?: (bookingId: string) => void;
  variant?: 'prominent' | 'compact';
}

/**
 * Checks if a booking is scheduled within the next 24 hours.
 */
export function isAppointmentWithin24Hours(booking: ServiceBooking): boolean {
  if (!booking || booking.status === 'Cancelled') return false;

  const dateStr = (booking.appointmentDate || '').trim().toLowerCase();

  // Keyword matches
  if (
    dateStr.includes('today') || 
    dateStr.includes('tomorrow') || 
    dateStr.includes('24h') || 
    dateStr.includes('within 24')
  ) {
    return true;
  }

  // Parse ISO or standard calendar date
  const parsed = new Date(booking.appointmentDate);
  if (!isNaN(parsed.getTime())) {
    const now = new Date();
    if (booking.timeSlot) {
      const match = booking.timeSlot.match(/(\d+):(\d+)\s*(AM|PM)?/i);
      if (match) {
        let hours = parseInt(match[1], 10);
        const mins = parseInt(match[2], 10);
        const meridian = match[3]?.toUpperCase();
        if (meridian === 'PM' && hours < 12) hours += 12;
        if (meridian === 'AM' && hours === 12) hours = 0;
        parsed.setHours(hours, mins, 0, 0);
      }
    }
    const diffMs = parsed.getTime() - now.getTime();
    // From 2 hours in the past (visit in progress) to 24 hours in the future
    if (diffMs >= -2 * 60 * 60 * 1000 && diffMs <= 24 * 60 * 60 * 1000) {
      return true;
    }
  }

  return false;
}

export const AppointmentNotificationBanner: React.FC<AppointmentNotificationBannerProps> = ({
  language,
  upcomingBooking,
  onNavigateToAppointments,
  onReschedule,
  onDismiss,
  variant = 'prominent',
}) => {
  if (!upcomingBooking) return null;

  return (
    <aside 
      aria-label="Upcoming appointment notification"
      className="relative overflow-hidden rounded-md border-2 border-[#C68A2E] bg-gradient-to-r from-[#16324F] via-[#1A3B5D] to-[#16324F] text-white p-4 sm:p-5 shadow-md animate-fadeIn"
    >
      {/* Decorative accent background flare */}
      <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-[#C68A2E]/15 blur-xl pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Icon & Appointment Details */}
        <div className="flex items-start gap-3 min-w-0">
          <div className="p-2.5 rounded-sm bg-[#C68A2E] text-white shadow-2xs shrink-0 mt-0.5 relative">
            <Bell className="w-5 h-5 animate-bounce" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-[#16324F]" />
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-[#C68A2E] text-[#16324F] px-2 py-0.5 rounded-xs shadow-2xs">
                {language === 'en' ? 'Within 24 Hours' : 'Pele ga Diura tse 24'}
              </span>
              <span className="text-[11px] font-mono font-semibold bg-white/15 px-2 py-0.5 rounded-xs text-[#F3F1EC]">
                {language === 'en' ? 'Ref:' : 'Khoutu:'} {upcomingBooking.referenceCode}
              </span>
              <span className="text-[10px] text-emerald-300 flex items-center gap-1 font-semibold">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>{language === 'en' ? 'Confirmed Visit' : 'E Netefaditswe'}</span>
              </span>
            </div>

            <h3 className="font-serif-headline text-sm sm:text-base font-bold text-white leading-snug truncate">
              {upcomingBooking.serviceTitle}
            </h3>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#F3F1EC]/90 pt-0.5">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-[#C68A2E] shrink-0" />
                <span>
                  {upcomingBooking.appointmentDate} · {upcomingBooking.timeSlot}
                </span>
              </span>

              <span className="flex items-center gap-1.5 font-medium truncate">
                <MapPin className="w-3.5 h-3.5 text-[#C68A2E] shrink-0" />
                <span className="truncate">{upcomingBooking.clinicName}</span>
              </span>
            </div>

            <p className="text-[11px] text-[#F3F1EC]/75 leading-tight pt-0.5">
              {language === 'en'
                ? 'Please arrive 10 minutes prior to your time slot. No Omang or ID required.'
                : 'Tsweetswee goroga metsotso e le 10 pele ga nako ya gago. Ga go tlhokege Omang.'}
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {onReschedule && (
            <button
              type="button"
              onClick={() => onReschedule(upcomingBooking)}
              className="px-3 py-1.5 rounded-xs border border-white/30 text-white hover:bg-white/10 text-xs font-semibold transition-colors cursor-pointer"
            >
              {language === 'en' ? 'Reschedule' : 'Fetola nako'}
            </button>
          )}

          {onNavigateToAppointments && (
            <button
              type="button"
              onClick={onNavigateToAppointments}
              className="px-3.5 py-1.5 rounded-xs bg-[#C68A2E] hover:bg-[#b07823] text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <span>{language === 'en' ? 'View Details' : 'Bona Dintlha'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {onDismiss && (
            <button
              type="button"
              onClick={() => onDismiss(upcomingBooking.id)}
              className="p-1.5 rounded-xs text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer ml-1"
              title={language === 'en' ? 'Dismiss alert' : 'Tswala kitsiso'}
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
