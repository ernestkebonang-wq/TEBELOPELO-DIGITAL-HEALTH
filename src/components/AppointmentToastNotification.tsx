import React, { useEffect, useState, useRef } from 'react';
import { ServiceBooking, Language } from '../types';
import { 
  Bell, 
  Clock, 
  MapPin, 
  ArrowRight, 
  X, 
  ShieldCheck, 
  Volume2, 
  VolumeX, 
  Compass, 
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface AppointmentToastNotificationProps {
  language: Language;
  appointments: ServiceBooking[];
  onNavigateToAppointments: () => void;
}

export interface ToastAlertData {
  id: string;
  booking: ServiceBooking;
  minutesRemaining: number;
  triggeredAt: number;
}

/**
 * Gentle two-tone notification chime synthesized with Web Audio API.
 * Ensures zero external audio asset dependencies and instant playback.
 */
export function playNotificationChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // First tone (D5 - 587 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now);
    gain1.gain.setValueAtTime(0.12, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.28);

    // Second tone (A5 - 880 Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now + 0.14);
    gain2.gain.setValueAtTime(0.15, now + 0.14);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.14);
    osc2.stop(now + 0.55);
  } catch {
    // Audio context may be restricted by autoplay policy
  }
}

/**
 * Triggers a browser native Web Notification if supported and permitted.
 */
export async function triggerBrowserPushNotification(
  title: string, 
  options?: NotificationOptions
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  try {
    if (Notification.permission === 'granted') {
      new Notification(title, options);
      return true;
    } else if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        new Notification(title, options);
        return true;
      }
    }
  } catch {
    // Native notification may fail in strict sandbox iframes
  }
  return false;
}

/**
 * Calculates whether an appointment time is within 30 minutes of the current time.
 */
export function check30MinuteWindow(booking: ServiceBooking): { isWithin30Mins: boolean; minutesRemaining: number } {
  if (!booking || booking.status === 'Cancelled') {
    return { isWithin30Mins: false, minutesRemaining: -1 };
  }

  const dateStr = (booking.appointmentDate || '').toLowerCase().trim();
  
  // Explicit test tag or 30-min identifier
  if (dateStr.includes('30m') || dateStr.includes('30 min') || dateStr.includes('in 30')) {
    return { isWithin30Mins: true, minutesRemaining: 28 };
  }

  const now = new Date();
  let targetDate: Date | null = null;

  if (dateStr === 'today' || dateStr.includes('today')) {
    targetDate = new Date();
  } else if (dateStr === 'tomorrow') {
    targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 1);
  } else {
    const parsed = new Date(booking.appointmentDate);
    if (!isNaN(parsed.getTime())) {
      targetDate = parsed;
    }
  }

  if (targetDate && booking.timeSlot) {
    const timeMatch = booking.timeSlot.match(/(\d+):(\d+)\s*(AM|PM)?/i);
    if (timeMatch) {
      let hours = parseInt(timeMatch[1], 10);
      const minutes = parseInt(timeMatch[2], 10);
      const meridiem = timeMatch[3]?.toUpperCase();
      if (meridiem === 'PM' && hours < 12) hours += 12;
      if (meridiem === 'AM' && hours === 12) hours = 0;
      targetDate.setHours(hours, minutes, 0, 0);

      const diffMs = targetDate.getTime() - now.getTime();
      const diffMins = Math.round(diffMs / (60 * 1000));

      // Active 30-minute window: from 0 to 30 minutes away (with 5-minute grace during reception intake)
      if (diffMins >= -5 && diffMins <= 30) {
        return { isWithin30Mins: true, minutesRemaining: Math.max(0, diffMins) };
      }
    }
  }

  return { isWithin30Mins: false, minutesRemaining: -1 };
}

export const AppointmentToastNotification: React.FC<AppointmentToastNotificationProps> = ({
  language,
  appointments,
  onNavigateToAppointments,
}) => {
  const [activeToast, setActiveToast] = useState<ToastAlertData | null>(null);
  const [hasAcknowledged, setHasAcknowledged] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  // Track notified bookings to prevent repetitive alerts
  const notifiedBookingIdsRef = useRef<Set<string>>(new Set());

  // Periodically evaluate appointments for 30-minute proximity
  useEffect(() => {
    const evaluateUpcoming = () => {
      for (const booking of appointments) {
        if (booking.status === 'Cancelled') continue;
        if (notifiedBookingIdsRef.current.has(booking.id)) continue;

        const { isWithin30Mins, minutesRemaining } = check30MinuteWindow(booking);
        if (isWithin30Mins) {
          triggerToastForBooking(booking, minutesRemaining);
          notifiedBookingIdsRef.current.add(booking.id);
          break;
        }
      }
    };

    evaluateUpcoming();
    const interval = setInterval(evaluateUpcoming, 15000);
    return () => clearInterval(interval);
  }, [appointments]);

  const triggerToastForBooking = (booking: ServiceBooking, minutesRemaining: number) => {
    const alertData: ToastAlertData = {
      id: booking.id,
      booking,
      minutesRemaining,
      triggeredAt: Date.now(),
    };

    setActiveToast(alertData);
    setHasAcknowledged(false);

    // 1. Play audio chime
    if (soundEnabled) {
      playNotificationChime();
    }

    // 2. Trigger native browser push alert
    const pushTitle = language === 'en'
      ? `Tebelopele: Appointment in ${minutesRemaining} minutes`
      : `Tebelopele: Puisano mo metsotsong e le ${minutesRemaining}`;
    
    const pushBody = `${booking.serviceTitle} at ${booking.clinicName}. Ref: ${booking.referenceCode}.`;

    triggerBrowserPushNotification(pushTitle, {
      body: pushBody,
      icon: '/favicon.ico',
      tag: `twc-30m-${booking.id}`,
    });
  };

  const handleRequestPermission = async () => {
    if ('Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setBrowserPermission(perm);
      } catch {
        // Fallback
      }
    }
  };

  // Listen for manual trigger events from tests
  useEffect(() => {
    const handleManualTrigger = (e: CustomEvent) => {
      const targetBooking = e.detail?.booking || appointments[0];
      if (targetBooking) {
        triggerToastForBooking(targetBooking, e.detail?.minutes || 30);
      }
    };

    window.addEventListener('trigger-30m-toast' as any, handleManualTrigger);
    return () => {
      window.removeEventListener('trigger-30m-toast' as any, handleManualTrigger);
    };
  }, [appointments, language, soundEnabled]);

  if (!activeToast) return null;

  const { booking, minutesRemaining } = activeToast;

  return (
    <div 
      role="alert"
      aria-live="assertive"
      className="fixed top-4 right-4 z-50 max-w-sm sm:max-w-md w-[calc(100vw-2rem)] animate-slideInRight"
    >
      <div className="rounded-lg border-2 border-[#C68A2E] bg-[#16324F] text-white shadow-2xl overflow-hidden backdrop-blur-md">
        {/* Top Gold Progress Wave Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#C68A2E] via-[#FABE28] to-[#C68A2E] animate-pulse" />

        <div className="p-4 sm:p-5 space-y-3">
          {/* Header row: Badge, Time chip, Sound toggle, Dismiss */}
          <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="p-1.5 rounded-sm bg-[#C68A2E] text-white shadow-2xs shrink-0">
                <Bell className="w-4 h-4 animate-bounce" />
              </span>
              <div className="flex flex-col">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C68A2E]">
                  {language === 'en' ? 'T-30 Minute Alert' : 'Kitsiso ya Metsotso e 30'}
                </span>
                <span className="text-xs font-bold text-white flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#C68A2E]" />
                  <span>
                    {minutesRemaining <= 0
                      ? language === 'en' ? 'Appointment starting now' : 'Puisano e simolola jaanong'
                      : language === 'en' ? `Starting in ~${minutesRemaining} minutes` : `E simolola mo metsotsong e le ~${minutesRemaining}`}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-1 rounded-xs text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title={soundEnabled ? 'Mute notification chimes' : 'Unmute notification chimes'}
                aria-label="Toggle chime sound"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-[#C68A2E]" /> : <VolumeX className="w-4 h-4 text-white/50" />}
              </button>

              <button
                type="button"
                onClick={() => setActiveToast(null)}
                className="p-1 rounded-xs text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Dismiss toast"
                aria-label="Dismiss toast"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body: Service & Clinic Details */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-serif-headline text-sm font-bold text-white leading-snug truncate">
                {booking.serviceTitle}
              </h4>
              <span className="font-mono text-[10px] font-bold bg-[#C68A2E]/25 text-[#FABE28] px-2 py-0.5 rounded-xs border border-[#C68A2E]/40 shrink-0">
                {booking.referenceCode}
              </span>
            </div>

            <div className="space-y-1 text-xs text-[#F3F1EC]/90">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#C68A2E] shrink-0 mt-0.5" />
                <span className="leading-tight">
                  <strong className="text-white">{booking.clinicName}</strong>
                  {booking.clinicAddress ? ` · ${booking.clinicAddress}` : ''}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[#F3F1EC]/75">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  {language === 'en'
                    ? 'Check in with your reference code. No Omang needed.'
                    : 'Supa khoutu ya gago fela fa o goroga. Ga go tlhokege Omang.'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-1 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setHasAcknowledged(true);
                setTimeout(() => setActiveToast(null), 1500);
              }}
              className={`px-3 py-1.5 rounded-xs text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                hasAcknowledged 
                  ? 'bg-emerald-700 text-white' 
                  : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
              }`}
            >
              {hasAcknowledged ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{language === 'en' ? 'Acknowledged' : 'E amogetswe'}</span>
                </>
              ) : (
                <>
                  <Compass className="w-3.5 h-3.5 text-[#C68A2E]" />
                  <span>{language === 'en' ? "I'm on my way" : 'Ke mo tseleng'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveToast(null);
                onNavigateToAppointments();
              }}
              className="px-3.5 py-1.5 rounded-xs bg-[#C68A2E] hover:bg-[#b07823] text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer ml-auto"
            >
              <span>{language === 'en' ? 'View Details' : 'Bona Dintlha'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Browser push permission helper prompt if not yet granted */}
          {browserPermission === 'default' && (
            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-[#FABE28]">
              <span>Enable native browser alerts?</span>
              <button
                type="button"
                onClick={handleRequestPermission}
                className="underline font-bold text-white hover:text-[#FABE28] cursor-pointer"
              >
                Allow
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
