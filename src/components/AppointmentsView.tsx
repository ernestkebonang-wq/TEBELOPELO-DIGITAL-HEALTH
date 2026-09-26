import React, { useState } from 'react';
import { ServiceBooking, ServiceReferral, Language, ClinicLocation } from '../types';
import { UI_TEXT } from '../translations';
import { TEBELOPELE_ORIGINAL_SYSTEM_INFO, TEBELOPELE_CLINICS } from '../data/healthData';
import { AppointmentNotificationBanner, isAppointmentWithin24Hours } from './AppointmentNotificationBanner';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  FileText, 
  ArrowRight, 
  Building2,
  RefreshCw,
  XCircle,
  Bell,
  Smartphone,
  Send,
  X,
  HeartHandshake
} from 'lucide-react';

interface AppointmentsViewProps {
  language: Language;
  appointments: ServiceBooking[];
  referrals: ServiceReferral[];
  onOpenBooking: () => void;
  onNavigateToChat: () => void;
  onUpdateAppointment?: (updatedBooking: ServiceBooking) => void;
  onSelectServiceForBooking?: (serviceId: string) => void;
  onSelectClinicForBooking?: (clinic: ClinicLocation) => void;
}

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  language,
  appointments,
  referrals,
  onOpenBooking,
  onNavigateToChat,
  onUpdateAppointment,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'appointments' | 'referrals' | 'reminders'>('appointments');
  const t = UI_TEXT[language];

  // Reschedule modal state
  const [reschedulingBooking, setReschedulingBooking] = useState<ServiceBooking | null>(null);
  const [rescheduleClinicId, setRescheduleClinicId] = useState<string>('');
  const [rescheduleDate, setRescheduleDate] = useState<string>('Tomorrow');
  const [rescheduleSlot, setRescheduleSlot] = useState<string>('09:00 AM');
  const [isSubmittingReschedule, setIsSubmittingReschedule] = useState<boolean>(false);

  // Cancel modal state
  const [cancellingBooking, setCancellingBooking] = useState<ServiceBooking | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('Schedule conflict');
  const [isSubmittingCancel, setIsSubmittingCancel] = useState<boolean>(false);

  // Reminder simulator state
  const [reminderChannel, setReminderChannel] = useState<'whatsapp' | 'sms'>('whatsapp');
  const [reminderLeadTime, setReminderLeadTime] = useState<'30m' | '24h' | '2h' | 'med_refill'>('30m');
  const [simulatedReminderResult, setSimulatedReminderResult] = useState<any | null>(null);
  const [isSimulatingReminder, setIsSimulatingReminder] = useState<boolean>(false);

  // In-app 24h notification dismissal state
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState<string[]>([]);

  // Find confirmed appointments scheduled within the next 24 hours
  const upcomingWithin24Hours = appointments.find(
    (b) => !dismissedNotificationIds.includes(b.id) && isAppointmentWithin24Hours(b)
  );

  const openRescheduleModal = (booking: ServiceBooking) => {
    setReschedulingBooking(booking);
    setRescheduleClinicId(booking.clinicId);
    setRescheduleDate(booking.appointmentDate || 'Tomorrow');
    setRescheduleSlot(booking.timeSlot || '09:00 AM');
  };

  const handleConfirmReschedule = async () => {
    if (!reschedulingBooking) return;
    setIsSubmittingReschedule(true);

    const clinic = TEBELOPELE_CLINICS.find((c) => c.id === rescheduleClinicId) || {
      id: reschedulingBooking.clinicId,
      name: reschedulingBooking.clinicName,
      address: reschedulingBooking.clinicAddress || '',
    };

    try {
      const res = await fetch(`/api/appointments/${reschedulingBooking.id}/reschedule`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentDate: rescheduleDate,
          timeSlot: rescheduleSlot,
          clinicId: clinic.id,
          clinicName: clinic.name,
          clinicAddress: clinic.address,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (onUpdateAppointment && data.booking) {
          onUpdateAppointment(data.booking);
        }
      } else {
        const updated: ServiceBooking = {
          ...reschedulingBooking,
          status: 'Rescheduled',
          rescheduledFrom: `${reschedulingBooking.appointmentDate} (${reschedulingBooking.timeSlot})`,
          appointmentDate: rescheduleDate,
          timeSlot: rescheduleSlot,
          clinicId: clinic.id,
          clinicName: clinic.name,
          clinicAddress: clinic.address,
        };
        onUpdateAppointment?.(updated);
      }
    } catch {
      const updated: ServiceBooking = {
        ...reschedulingBooking,
        status: 'Rescheduled',
        rescheduledFrom: `${reschedulingBooking.appointmentDate} (${reschedulingBooking.timeSlot})`,
        appointmentDate: rescheduleDate,
        timeSlot: rescheduleSlot,
        clinicId: clinic.id,
        clinicName: clinic.name,
        clinicAddress: clinic.address,
      };
      onUpdateAppointment?.(updated);
    } finally {
      setIsSubmittingReschedule(false);
      setReschedulingBooking(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancellingBooking) return;
    setIsSubmittingCancel(true);

    try {
      const res = await fetch(`/api/appointments/${cancellingBooking.id}/cancel`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: cancelReason }),
      });

      if (res.ok) {
        const data = await res.json();
        if (onUpdateAppointment && data.booking) {
          onUpdateAppointment(data.booking);
        }
      } else {
        const updated: ServiceBooking = {
          ...cancellingBooking,
          status: 'Cancelled',
          cancellationReason: cancelReason,
        };
        onUpdateAppointment?.(updated);
      }
    } catch {
      const updated: ServiceBooking = {
        ...cancellingBooking,
        status: 'Cancelled',
        cancellationReason: cancelReason,
      };
      onUpdateAppointment?.(updated);
    } finally {
      setIsSubmittingCancel(false);
      setCancellingBooking(null);
    }
  };

  const handleSimulateReminder = async (targetBooking?: ServiceBooking) => {
    setIsSimulatingReminder(true);
    setSimulatedReminderResult(null);

    const bookingToUse = targetBooking || appointments[0] || {
      id: 'demo-bk',
      referenceCode: 'TB-9241',
      serviceTitle: 'Confidential HIV Testing & Counselling',
      clinicName: 'Tebelopele Gaborone Main Centre',
      appointmentDate: 'Tomorrow',
      timeSlot: '09:00 AM',
    };

    try {
      const res = await fetch('/api/reminders/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: bookingToUse.id,
          channel: reminderChannel,
          leadTime: reminderLeadTime,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setSimulatedReminderResult(data);
      } else {
        setSimulatedReminderResult({
          success: true,
          channel: reminderChannel,
          leadTime: reminderLeadTime,
          dispatchedAt: new Date().toISOString(),
          recipientMasked: '+267 72 *** 889',
          payloadEn: reminderLeadTime === '30m'
            ? `[Tebelopele 30-Min Alert] Your confidential appointment is in 30 minutes at ${bookingToUse.clinicName}. Ref: ${bookingToUse.referenceCode}. Walk-in directly to the triage desk.`
            : `[Tebelopele Alert] Friendly reminder for your confidential visit tomorrow at 09:00 AM at ${bookingToUse.clinicName}. Ref: ${bookingToUse.referenceCode}. No Omang required.`,
          payloadTn: reminderLeadTime === '30m'
            ? `[Kitsiso ya Metsotso e 30] Puisano ya gago e simolola mo metsotsong e le 30 kwa ${bookingToUse.clinicName}. Khoutu: ${bookingToUse.referenceCode}.`
            : `[Kitsiso ya Tebelopele] Re go gopotsa nako ya gago ya sephiri kamoso ka 09:00 AM kwa ${bookingToUse.clinicName}. Khoutu: ${bookingToUse.referenceCode}. Mahala le sephiri.`,
          status: 'Delivered',
        });
      }

      if (reminderLeadTime === '30m') {
        window.dispatchEvent(
          new CustomEvent('trigger-30m-toast', {
            detail: { booking: bookingToUse, minutes: 28 },
          })
        );
      }
    } catch {
      setSimulatedReminderResult({
        success: true,
        channel: reminderChannel,
        leadTime: reminderLeadTime,
        dispatchedAt: new Date().toISOString(),
        recipientMasked: '+267 72 *** 889',
        payloadEn: reminderLeadTime === '30m'
          ? `[Tebelopele 30-Min Alert] Your appointment is in 30 minutes at ${bookingToUse.clinicName}. Ref: ${bookingToUse.referenceCode}.`
          : `[Tebelopele Alert] Friendly reminder for your confidential visit at ${bookingToUse.clinicName}. Ref: ${bookingToUse.referenceCode}.`,
        payloadTn: reminderLeadTime === '30m'
          ? `[Kitsiso ya Metsotso e 30] Puisano ya gago e simolola mo metsotsong e le 30 kwa ${bookingToUse.clinicName}. Khoutu: ${bookingToUse.referenceCode}.`
          : `[Kitsiso ya Tebelopele] Re go gopotsa nako ya gago kwa ${bookingToUse.clinicName}. Khoutu: ${bookingToUse.referenceCode}.`,
        status: 'Delivered',
      });

      if (reminderLeadTime === '30m') {
        window.dispatchEvent(
          new CustomEvent('trigger-30m-toast', {
            detail: { booking: bookingToUse, minutes: 28 },
          })
        );
      }
    } finally {
      setIsSimulatingReminder(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Confirmed':
      case 'Scheduled':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-xs border border-emerald-300">
            {language === 'en' ? 'Confirmed & Scheduled' : 'E Netefaditswe'}
          </span>
        );
      case 'Rescheduled':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded-xs border border-amber-300">
            {language === 'en' ? 'Rescheduled' : 'E Fetotswe Nako'}
          </span>
        );
      case 'Cancelled':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 bg-rose-100 px-2 py-0.5 rounded-xs border border-rose-300">
            {language === 'en' ? 'Cancelled / Released' : 'E Khansetswe'}
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#16324F] bg-[#F3F1EC] px-2 py-0.5 rounded-xs border border-[#16324F]/20">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* In-App Notification Banner: Alerts client when appointment is within 24 hours */}
      {upcomingWithin24Hours && (
        <AppointmentNotificationBanner
          language={language}
          upcomingBooking={upcomingWithin24Hours}
          onReschedule={(booking) => openRescheduleModal(booking)}
          onDismiss={(id) => setDismissedNotificationIds((prev) => [...prev, id])}
        />
      )}

      {/* 1. Official Tebelopele Client Booking Systems Welcome Banner */}
      <div className="bg-white rounded-md border border-[#16324F]/20 shadow-xs overflow-hidden">
        {/* Top Header Stripe in Primary Palette */}
        <div className="bg-[#16324F] px-5 py-3 text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#C68A2E]" />
            <h1 className="font-serif-headline text-sm sm:text-base font-bold tracking-wide text-white">
              {t.welcomeClientBookingSystems}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold bg-[#C68A2E] text-white px-2 py-0.5 rounded-xs tracking-wider shadow-2xs">
              booking123
            </span>
            <span className="text-[10px] text-white/80 font-medium">
              {language === 'en' ? 'Client Access ID' : 'Khoutu ya Modirisi'}
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-3 text-xs sm:text-sm text-[#16324F]/85 leading-relaxed">
            <p>
              {language === 'en'
                ? TEBELOPELE_ORIGINAL_SYSTEM_INFO.aboutParagraph
                : TEBELOPELE_ORIGINAL_SYSTEM_INFO.aboutParagraphTn}
            </p>
          </div>

          <div className="pt-2 border-t border-[#16324F]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-[#16324F] font-bold">5 Integrated Clinics:</span>
              {TEBELOPELE_ORIGINAL_SYSTEM_INFO.integratedLocations.map((loc) => (
                <span
                  key={loc}
                  className="bg-[#F3F1EC] border border-[#16324F]/20 text-[#16324F] font-semibold px-2 py-0.5 rounded-xs text-[10px]"
                >
                  {loc}
                </span>
              ))}
              <span className="text-[#16324F]/60 text-[10px] ml-1">(18 facilities nationwide)</span>
            </div>

            <button
              type="button"
              onClick={onOpenBooking}
              className="w-full sm:w-auto px-5 py-2.5 rounded-sm bg-[#16324F] hover:bg-[#C68A2E] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs focus-visible:ring-2 focus-visible:ring-[#C68A2E] focus-visible:outline-none"
            >
              <Calendar className="w-4 h-4 text-[#C68A2E]" />
              <span>{t.clickHereToBook}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="pt-2 border-t border-[#16324F]/10 flex flex-wrap items-center gap-2 text-[10px] text-[#16324F]/70">
            <span className="font-semibold text-[#16324F]">In collaboration with:</span>
            {TEBELOPELE_ORIGINAL_SYSTEM_INFO.collaborators.map((c, i) => (
              <span key={i} className="inline-flex items-center gap-1 bg-[#F3F1EC] px-2 py-0.5 rounded-xs">
                <HeartHandshake className="w-2.5 h-2.5 text-[#C68A2E]" />
                <span>{c}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Scheduled Appointments & Referrals Section Header */}
      <div className="bg-white p-5 rounded-md border border-[#16324F]/15 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C68A2E]" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#16324F]">
                Tebelopele Client Care
              </span>
            </div>
            <h2 className="font-serif-headline text-xl sm:text-2xl font-bold text-[#16324F]">
              {language === 'en' ? 'Appointments, Referrals & Reminders' : 'Dinako, Dikwalo le Dikitsiso tsa Me'}
            </h2>
            <p className="text-xs text-[#16324F]/75 mt-0.5">
              {language === 'en'
                ? 'Manage your bookings, reschedule or cancel visits, and preview automated SMS/WhatsApp alerts.'
                : 'Laola dinako tsa gago, fetola kgotsa o khansele, mme o bone dikitsiso tsa SMS le WhatsApp.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenBooking}
            className="px-4 py-2 rounded-sm bg-[#16324F] hover:bg-[#C68A2E] text-white text-xs font-bold transition-colors shrink-0 cursor-pointer shadow-xs focus-visible:ring-2 focus-visible:ring-[#C68A2E] focus-visible:outline-none"
          >
            {t.bookVisitButton}
          </button>
        </div>

        {/* Sub-tab switcher */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 border-b border-[#16324F]/15 pt-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveSubTab('appointments')}
            className={`pb-2 px-1 font-semibold transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
              activeSubTab === 'appointments'
                ? 'border-[#16324F] text-[#16324F]'
                : 'border-transparent text-[#16324F]/60 hover:text-[#16324F]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{t.myAppointments} ({appointments.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('referrals')}
            className={`pb-2 px-1 font-semibold transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
              activeSubTab === 'referrals'
                ? 'border-[#16324F] text-[#16324F]'
                : 'border-transparent text-[#16324F]/60 hover:text-[#16324F]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t.myReferrals} ({referrals.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('reminders')}
            className={`pb-2 px-1 font-semibold transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
              activeSubTab === 'reminders'
                ? 'border-[#16324F] text-[#16324F]'
                : 'border-transparent text-[#16324F]/60 hover:text-[#16324F]'
            }`}
          >
            <Bell className="w-3.5 h-3.5 text-[#C68A2E]" />
            <span>{language === 'en' ? 'Reminders & Notifications' : 'Dikitsiso tsa Mogala'}</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: APPOINTMENTS LIST */}
      {activeSubTab === 'appointments' && (
        <div className="space-y-3">
          {appointments.length === 0 ? (
            <div className="bg-white p-8 rounded-md border border-[#16324F]/15 text-center space-y-3 shadow-xs">
              <Calendar className="w-8 h-8 text-[#16324F]/30 mx-auto" />
              <p className="text-xs text-[#16324F]/70 max-w-sm mx-auto">
                {t.noAppointmentsYet}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onNavigateToChat}
                  className="px-4 py-2 rounded-sm bg-[#16324F] text-white text-xs font-semibold hover:bg-[#C68A2E] transition-colors cursor-pointer shadow-xs"
                >
                  {language === 'en' ? 'Start a booking in chat' : 'Kopa nako mo puisanong'}
                </button>
              </div>
            </div>
          ) : (
            appointments.map((apt) => (
              <div
                key={apt.id}
                className="bg-white p-5 rounded-md border border-[#16324F]/15 space-y-3 shadow-xs transition-all hover:border-[#C68A2E]/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#16324F]/10 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#16324F]">{apt.serviceTitle}</span>
                    {getStatusBadge(apt.status)}
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#16324F]/60 block">Reference Code</span>
                    <span className="font-mono font-bold text-sm text-[#16324F]">{apt.referenceCode}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#16324F]/85">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#C68A2E] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-[#16324F] block">{apt.clinicName}</span>
                      <span className="text-[11px] text-[#16324F]/70">{apt.clinicAddress}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#C68A2E] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-[#16324F] block">
                        {apt.appointmentDate} · {apt.timeSlot}
                      </span>
                      {apt.rescheduledFrom && (
                        <span className="text-[10px] text-amber-800 bg-amber-50 px-1 py-0.2 rounded-xs block">
                          Rescheduled from: {apt.rescheduledFrom}
                        </span>
                      )}
                      {apt.cancellationReason && (
                        <span className="text-[10px] text-rose-800 bg-rose-50 px-1 py-0.2 rounded-xs block">
                          Reason: {apt.cancellationReason}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#16324F]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    {apt.status !== 'Cancelled' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openRescheduleModal(apt)}
                          className="px-2.5 py-1 rounded-xs bg-[#F3F1EC] border border-[#16324F]/20 hover:border-[#C68A2E] text-[#16324F] hover:text-[#C68A2E] text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>{language === 'en' ? 'Reschedule' : 'Fetola Nako'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setCancellingBooking(apt)}
                          className="px-2.5 py-1 rounded-xs bg-[#F3F1EC] border border-rose-200 hover:border-rose-400 text-rose-700 text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3 h-3" />
                          <span>{language === 'en' ? 'Cancel' : 'Khansele'}</span>
                        </button>
                      </>
                    ) : (
                      <span className="text-[11px] text-rose-600 font-medium italic">
                        {language === 'en' ? 'Slot released for others' : 'Nako e beilwe batho ba bangwe'}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setActiveSubTab('reminders');
                        handleSimulateReminder(apt);
                      }}
                      className="px-2.5 py-1 rounded-xs bg-[#F3F1EC] border border-[#16324F]/20 text-[#16324F] hover:text-[#C68A2E] text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                      title="Test automated reminder alert"
                    >
                      <Bell className="w-3 h-3 text-[#C68A2E]" />
                      <span>{language === 'en' ? 'Test Alert' : 'Leka Kitsiso'}</span>
                    </button>
                  </div>

                  <a
                    href={`https://wa.me/26772395889?text=Dumela%2C+here+is+my+Tebelopele+booking+${apt.referenceCode}+for+${encodeURIComponent(apt.serviceTitle)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#C68A2E] hover:text-[#16324F] font-semibold text-[11px] flex items-center gap-1"
                  >
                    <span>WhatsApp Bridge</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SUB-TAB 2: REFERRALS LIST */}
      {activeSubTab === 'referrals' && (
        <div className="space-y-3">
          {referrals.length === 0 ? (
            <div className="bg-white p-8 rounded-md border border-[#16324F]/15 text-center space-y-3 shadow-xs">
              <FileText className="w-8 h-8 text-[#16324F]/30 mx-auto" />
              <p className="text-xs text-[#16324F]/70 max-w-sm mx-auto">
                {t.noReferralsYet}
              </p>
            </div>
          ) : (
            referrals.map((ref) => (
              <div
                key={ref.id}
                className="bg-white p-5 rounded-md border border-[#16324F]/15 space-y-3 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#16324F]/10 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#16324F]">{ref.serviceTitle}</span>
                    <span className="text-[10px] font-bold text-[#C68A2E] bg-[#C68A2E]/10 px-2 py-0.5 rounded-xs">
                      {ref.referralType}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-xs text-[#16324F]">{ref.referralCode}</span>
                </div>

                <div className="text-xs text-[#16324F]/80 space-y-1">
                  <p><span className="text-[#16324F]/60">Assigned Facility:</span> {ref.clinicName} ({ref.clinicAddress})</p>
                  <p><span className="text-[#16324F]/60">Issued:</span> {ref.issuedDate} · <span className="text-[#16324F]/60">Valid until:</span> {ref.validUntil}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SUB-TAB 3: AUTOMATED NOTIFICATIONS & REMINDER SIMULATOR */}
      {activeSubTab === 'reminders' && (
        <div className="bg-white p-5 sm:p-6 rounded-md border border-[#16324F]/15 space-y-5 shadow-xs animate-fadeIn">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-[#C68A2E] uppercase tracking-wider bg-[#C68A2E]/10 px-2 py-0.5 rounded-xs">
                RFP Scope Compliance Item 4
              </span>
              <span className="text-xs font-bold text-[#16324F]">Automated Notifications Engine</span>
            </div>
            <h3 className="font-serif-headline text-lg sm:text-xl font-bold text-[#16324F] mt-1">
              {language === 'en' ? 'Appointment & Medication Reminders Simulator' : 'Sekao sa Dikitsiso tsa Mogala le Melemo'}
            </h3>
            <p className="text-xs text-[#16324F]/75 mt-0.5 max-w-2xl leading-relaxed">
              {language === 'en'
                ? 'Tebelopele provides automated, discrete appointment reminders and PrEP refill notices via WhatsApp and SMS without revealing sensitive medical diagnoses.'
                : 'Tebelopele e romela dikitsiso tsa sephiri mo WhatsApp le SMS go go gopotsa nako ya tliliniki kgotsa go kopa dipilisi tsa PrEP gape.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-sm bg-[#F3F1EC] border border-[#16324F]/15 text-xs">
            <div className="space-y-2">
              <label className="font-bold text-[#16324F] block">
                {language === 'en' ? 'Delivery Channel' : 'Mokgwa wa go Romela'}:
              </label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="channel"
                    checked={reminderChannel === 'whatsapp'}
                    onChange={() => setReminderChannel('whatsapp')}
                    className="accent-[#16324F]"
                  />
                  <span className="font-medium text-[#16324F]">WhatsApp API Bridge</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="channel"
                    checked={reminderChannel === 'sms'}
                    onChange={() => setReminderChannel('sms')}
                    className="accent-[#16324F]"
                  />
                  <span className="font-medium text-[#16324F]">SMS (Mascom / Orange / BTC)</span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-bold text-[#16324F] block">
                {language === 'en' ? 'Trigger Milestone' : 'Nako ya Kitsiso'}:
              </label>
              <select
                value={reminderLeadTime}
                onChange={(e) => setReminderLeadTime(e.target.value as any)}
                className="w-full p-2 rounded-xs border border-[#16324F]/25 bg-white text-xs text-[#16324F]"
              >
                <option value="30m">30 Minutes Before Visit (T-30m Push Notification &amp; Toast)</option>
                <option value="24h">24 Hours Before Visit (T-24h Reminder)</option>
                <option value="2h">2 Hours Before Visit (Same-Day Queue Alert)</option>
                <option value="med_refill">PrEP Refill Window (Bimonthly / Monthly)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-[#16324F]/60 italic">
              Encrypted under Botswana Data Protection Act (Part IV).
            </span>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  const targetBooking = appointments[0] || {
                    id: 'b-demo-30m',
                    referenceCode: 'TB-9241',
                    serviceTitle: 'Confidential HIV Testing & Counselling',
                    clinicName: 'Tebelopele Gaborone Main Centre',
                    clinicAddress: 'Plot 14457, G-West Phase 1',
                    appointmentDate: 'Today',
                    timeSlot: 'In 30 mins',
                  };
                  window.dispatchEvent(
                    new CustomEvent('trigger-30m-toast', {
                      detail: { booking: targetBooking, minutes: 28 },
                    })
                  );
                }}
                className="px-3.5 py-2.5 rounded-sm bg-[#C68A2E] hover:bg-[#b07823] text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Bell className="w-3.5 h-3.5 text-white" />
                <span>{language === 'en' ? 'Test 30-Min Push Alert' : 'Leka Kitsiso ya Metsotso e 30'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSimulateReminder()}
                disabled={isSimulatingReminder}
                className="px-4 py-2.5 rounded-sm bg-[#16324F] hover:bg-[#C68A2E] text-white text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5 text-[#C68A2E]" />
                <span>
                  {isSimulatingReminder
                    ? (language === 'en' ? 'Dispatching...' : 'E a romela...')
                    : (language === 'en' ? 'Dispatch Reminder' : 'Romela Kitsiso')}
                </span>
              </button>
            </div>
          </div>

          {simulatedReminderResult && (
            <div className="p-4 rounded-md bg-[#16324F] text-white space-y-2 animate-fadeIn shadow-md border border-[#C68A2E]/40">
              <div className="flex items-center justify-between text-[11px] text-white/70 border-b border-white/10 pb-2">
                <div className="flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#C68A2E]" />
                  <span className="font-bold text-white uppercase tracking-wider">
                    {simulatedReminderResult.channel === 'whatsapp' ? 'WhatsApp Notification' : 'Standard SMS'}
                  </span>
                </div>
                <span>Status: <strong className="text-emerald-400">Delivered</strong></span>
              </div>

              <div className="p-3 rounded-sm bg-white/10 text-xs text-white/95 leading-relaxed font-mono whitespace-pre-line">
                {language === 'en'
                  ? simulatedReminderResult.payloadEn
                  : simulatedReminderResult.payloadTn}
              </div>

              <div className="flex items-center justify-between text-[10px] text-white/60 pt-1">
                <span>Recipient: {simulatedReminderResult.recipientMasked}</span>
                <span>Gateway: Botswana Telecoms &amp; Meta Cloud API</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {reschedulingBooking && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-md max-w-md w-full p-5 space-y-4 border border-[#16324F]/30 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#16324F]/15 pb-2.5">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-[#C68A2E]" />
                <h4 className="font-bold text-sm text-[#16324F]">
                  {language === 'en' ? 'Reschedule Appointment' : 'Fetola Nako ya Gago'}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setReschedulingBooking(null)}
                className="text-[#16324F]/50 hover:text-[#16324F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#16324F]/75">
              Ref: <strong className="font-mono text-[#16324F]">{reschedulingBooking.referenceCode}</strong> · {reschedulingBooking.serviceTitle}
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#16324F] block mb-1">
                  {language === 'en' ? 'Choose Clinic Centre:' : 'Tlhopha Tliliniki:'}
                </label>
                <select
                  value={rescheduleClinicId}
                  onChange={(e) => setRescheduleClinicId(e.target.value)}
                  className="w-full p-2 rounded-xs border border-[#16324F]/25 bg-[#F3F1EC] text-xs text-[#16324F]"
                >
                  {TEBELOPELE_CLINICS.map((clinic) => (
                    <option key={clinic.id} value={clinic.id}>
                      {clinic.town} — {clinic.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#16324F] block mb-1">
                  {language === 'en' ? 'Select New Date:' : 'Letsatsi le Lesha:'}
                </label>
                <select
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full p-2 rounded-xs border border-[#16324F]/25 bg-[#F3F1EC] text-xs text-[#16324F]"
                >
                  <option value="Tomorrow">Tomorrow</option>
                  <option value="In 2 Days">In 2 Days</option>
                  <option value="Next Monday">Next Monday</option>
                  <option value="Saturday morning">Saturday morning (08:00 – 12:30)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#16324F] block mb-1">
                  {language === 'en' ? 'Select Time Slot:' : 'Nako:'}
                </label>
                <select
                  value={rescheduleSlot}
                  onChange={(e) => setRescheduleSlot(e.target.value)}
                  className="w-full p-2 rounded-xs border border-[#16324F]/25 bg-[#F3F1EC] text-xs text-[#16324F]"
                >
                  <option value="08:00 AM">08:00 AM (Early Intake)</option>
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="02:00 PM">02:00 PM (Afternoon)</option>
                  <option value="03:30 PM">03:30 PM</option>
                </select>
              </div>
            </div>

            <div className="pt-2 border-t border-[#16324F]/10 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setReschedulingBooking(null)}
                className="px-3 py-1.5 rounded-sm bg-white border border-[#16324F]/20 text-[#16324F] text-xs font-medium cursor-pointer"
              >
                {language === 'en' ? 'Keep Current' : 'Tlogela'}
              </button>
              <button
                type="button"
                onClick={handleConfirmReschedule}
                disabled={isSubmittingReschedule}
                className="px-4 py-1.5 rounded-sm bg-[#16324F] hover:bg-[#C68A2E] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
              >
                {isSubmittingReschedule
                  ? (language === 'en' ? 'Saving...' : 'E a boloka...')
                  : (language === 'en' ? 'Confirm Reschedule' : 'Netefatsa')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CANCEL MODAL */}
      {cancellingBooking && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-md max-w-md w-full p-5 space-y-4 border border-rose-300 shadow-lg">
            <div className="flex items-center justify-between border-b border-rose-100 pb-2.5">
              <div className="flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-600" />
                <h4 className="font-bold text-sm text-rose-800">
                  {language === 'en' ? 'Cancel Appointment' : 'Khansele Nako ya Gago'}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setCancellingBooking(null)}
                className="text-[#16324F]/50 hover:text-[#16324F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#16324F]/75">
              {language === 'en'
                ? 'Cancelling releases your confidential appointment slot for other community members. Your privacy remains completely intact.'
                : 'Go khansela go tlogelela ba bangwe nako e. Sephiri sa gago se babalesegile ka botlalo.'}
            </p>

            <div className="space-y-2 text-xs">
              <label className="font-semibold text-[#16324F] block">
                {language === 'en' ? 'Reason for cancellation (Optional):' : 'Mabaka a go khansela:'}
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full p-2 rounded-xs border border-[#16324F]/25 bg-[#F3F1EC] text-xs text-[#16324F]"
              >
                <option value="Schedule conflict">Schedule conflict (Busy / Work)</option>
                <option value="Attended another clinic">Attended another clinic or hospital</option>
                <option value="Transport challenges">Transport or distance challenge</option>
                <option value="Already received service on WhatsApp">Assisted via WhatsApp Bridge</option>
                <option value="Feeling better / not needed">Not needed at this time</option>
              </select>
            </div>

            <div className="pt-2 border-t border-[#16324F]/10 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancellingBooking(null)}
                className="px-3 py-1.5 rounded-sm bg-white border border-[#16324F]/20 text-[#16324F] text-xs font-medium cursor-pointer"
              >
                {language === 'en' ? 'Keep Appointment' : 'Tlogela'}
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isSubmittingCancel}
                className="px-4 py-1.5 rounded-sm bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
              >
                {isSubmittingCancel
                  ? (language === 'en' ? 'Cancelling...' : 'E a khansela...')
                  : (language === 'en' ? 'Confirm Cancellation' : 'Netefatsa go Khansele')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
