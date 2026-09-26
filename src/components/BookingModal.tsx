import React, { useState } from 'react';
import { Language, ServiceBooking } from '../types';
import { TEBELOPELE_SERVICES, TEBELOPELE_CLINICS } from '../data/healthData';
import { UI_TEXT } from '../translations';
import { X, Calendar, Check, Copy, ShieldCheck } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  initialServiceId?: string;
  initialClinicId?: string;
  onBookingComplete?: (booking: ServiceBooking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  language,
  initialServiceId,
  initialClinicId,
  onBookingComplete,
}) => {
  const t = UI_TEXT[language];

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId || TEBELOPELE_SERVICES[0].id
  );
  const [selectedClinicId, setSelectedClinicId] = useState<string>(
    initialClinicId || TEBELOPELE_CLINICS[0].id
  );
  const [appointmentDate, setAppointmentDate] = useState<string>('Tomorrow');
  const [timeSlot, setTimeSlot] = useState<string>('09:00 AM');
  const [alias, setAlias] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<ServiceBooking | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  const timeSlots = ['08:00 AM', '09:00 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM'];

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const srv = TEBELOPELE_SERVICES.find((s) => s.id === selectedServiceId);
    const cln = TEBELOPELE_CLINICS.find((c) => c.id === selectedClinicId);

    const newBooking: ServiceBooking = {
      id: 'bk-' + Date.now(),
      referenceCode: `TB-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceId: selectedServiceId,
      serviceTitle: language === 'en' ? srv?.titleEn || 'HIV Consultation' : srv?.titleTn || 'Titeko ya HIV',
      clinicId: selectedClinicId,
      clinicName: cln?.name || 'Tebelopele Centre',
      clinicAddress: cln?.address,
      appointmentDate,
      timeSlot,
      clientInitialsOrAlias: alias.trim() || 'Client',
      contactMethod: 'anonymous_code',
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    try {
      await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBooking),
      });
    } catch {
      // Local fallback
    }

    setConfirmedBooking(newBooking);
    if (onBookingComplete) onBookingComplete(newBooking);
    setIsSubmitting(false);
  };

  const copyCode = () => {
    if (confirmedBooking) {
      navigator.clipboard.writeText(confirmedBooking.referenceCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleClose = () => {
    setConfirmedBooking(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#7A1A53]/30 backdrop-blur-xs">
      <div className="bg-white w-full max-w-lg rounded-md border border-[#7A1A53]/25 shadow-xl p-5 sm:p-6 space-y-4 text-[#222220]">
        <div className="flex items-center justify-between border-b border-[#7A1A53]/15 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-sm bg-[#7A1A53]/10 flex items-center justify-center text-[#7A1A53]">
              <Calendar className="w-4 h-4 text-[#E87722]" />
            </div>
            <h3 className="font-serif-headline text-base font-bold text-[#7A1A53]">
              {language === 'en' ? 'Book a confidential visit' : 'Rulaganya nako ya sephiri'}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1 rounded text-[#222220]/60 hover:text-[#7A1A53] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="bg-[#FAF7F5] p-5 rounded-md border border-[#7A1A53]/15 text-center space-y-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto my-1">
              <Check className="w-5 h-5 text-emerald-700" />
            </div>

            <h4 className="font-serif-headline text-lg font-bold text-[#7A1A53]">
              {t.confirmedBookingBanner}
            </h4>

            <p className="text-xs text-[#222220]/75">
              {language === 'en'
                ? 'Your appointment has been registered with the reception desk.'
                : 'Puisano ya gago e rulagantswe sentle.'}
            </p>

            <div className="p-3 bg-white rounded-md border border-[#7A1A53]/20 max-w-xs mx-auto shadow-2xs">
              <span className="text-[11px] text-[#222220]/60 block mb-1">
                {t.referenceCodeLabel}:
              </span>
              <div className="font-mono font-bold text-xl text-[#7A1A53] tracking-widest">
                {confirmedBooking.referenceCode}
              </div>
            </div>

            <div className="text-xs text-[#222220]/80 space-y-0.5 pt-1">
              <p className="font-bold text-[#7A1A53]">{confirmedBooking.clinicName}</p>
              <p>{confirmedBooking.appointmentDate} · {confirmedBooking.timeSlot}</p>
            </div>

            <p className="text-[11px] text-[#222220]/60">
              {t.confirmedDividerNote}
            </p>

            <div className="pt-2 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={copyCode}
                className="px-3 py-1.5 rounded-sm border border-[#7A1A53]/25 text-xs font-semibold text-[#7A1A53] hover:bg-[#7A1A53]/5 flex items-center gap-1 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy code'}</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-1.5 rounded-sm bg-[#7A1A53] text-white text-xs font-semibold hover:bg-[#E87722] transition-colors cursor-pointer shadow-2xs"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBookingSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#7A1A53] mb-1">
                {language === 'en' ? 'Health service' : 'Tirelo ya botsogo'}
              </label>
              <select
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full text-xs rounded-sm border border-[#7A1A53]/20 p-2.5 bg-white text-[#222220] focus:outline-hidden focus:border-[#E87722]"
              >
                {TEBELOPELE_SERVICES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {language === 'en' ? s.titleEn : s.titleTn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#7A1A53] mb-1">
                {language === 'en' ? 'Tebelopele centre' : 'Lefelo la Tebelopele'}
              </label>
              <select
                value={selectedClinicId}
                onChange={(e) => setSelectedClinicId(e.target.value)}
                className="w-full text-xs rounded-sm border border-[#7A1A53]/20 p-2.5 bg-white text-[#222220] focus:outline-hidden focus:border-[#E87722]"
              >
                {TEBELOPELE_CLINICS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.town} — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#7A1A53] mb-1">
                  {language === 'en' ? 'Preferred day' : 'Letsatsi'}
                </label>
                <select
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full text-xs rounded-sm border border-[#7A1A53]/20 p-2.5 bg-white text-[#222220] focus:outline-hidden focus:border-[#E87722]"
                >
                  <option value="Tomorrow">Tomorrow</option>
                  <option value="This Friday">This Friday</option>
                  <option value="Saturday morning">Saturday morning</option>
                  <option value="Next Monday">Next Monday</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#7A1A53] mb-1">
                  {language === 'en' ? 'Time slot' : 'Nako'}
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full text-xs rounded-sm border border-[#7A1A53]/20 p-2.5 bg-white text-[#222220] focus:outline-hidden focus:border-[#E87722]"
                >
                  {timeSlots.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#7A1A53] mb-1">
                {language === 'en' ? 'Name or alias (optional)' : 'Leina kgotsa leina la sephiri'}
              </label>
              <input
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="e.g. Neo K. (or leave blank for total anonymity)"
                className="w-full text-xs rounded-sm border border-[#7A1A53]/20 p-2.5 bg-white text-[#222220] placeholder:text-[#222220]/40 focus:outline-hidden focus:border-[#E87722]"
              />
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-[#7A1A53] font-medium pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E87722]" />
              <span>Botswana Data Protection Act · No Omang required</span>
            </div>

            <div className="pt-2 border-t border-[#7A1A53]/15 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-xs text-[#222220]/70 hover:text-[#7A1A53] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-sm bg-[#E87722] hover:bg-[#d06416] text-white text-xs font-bold transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:outline-none shadow-xs"
              >
                {language === 'en' ? 'Confirm visit' : 'Netefatsa nako'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
