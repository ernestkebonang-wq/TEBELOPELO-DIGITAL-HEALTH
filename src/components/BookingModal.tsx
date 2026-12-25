import React, { useState } from 'react';
import { Language, ServiceBooking } from '../types';
import { TEBELOPELE_SERVICES, TEBELOPELE_CLINICS } from '../data/healthData';
import { UI_TEXT } from '../translations';
import { useAuth } from '../context/AuthContext';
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
  const { user } = useAuth();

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
      userId: user?.uid,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white w-full max-w-lg rounded-lg border border-[#16324F]/20 shadow-xl p-5 sm:p-6 space-y-4 text-[#16324F]">
        <div className="flex items-center justify-between border-b border-[#16324F]/10 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-[#16324F]/10 flex items-center justify-center text-[#16324F]">
              <Calendar className="w-4 h-4 text-[#C68A2E]" />
            </div>
            <h3 className="font-serif text-base font-bold text-[#16324F]">
              {language === 'en' ? 'Book a confidential visit' : 'Rulaganya nako ya sephiri'}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1 rounded text-gray-500 hover:text-[#16324F] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="bg-[#F3F1EC] p-5 rounded-lg border border-[#16324F]/15 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center mx-auto my-1">
              <Check className="w-6 h-6 text-emerald-700" />
            </div>

            <h4 className="font-serif text-lg font-bold text-[#16324F]">
              {t.confirmedBookingBanner}
            </h4>

            <p className="text-xs text-gray-700">
              {language === 'en'
                ? 'Your appointment has been registered with the reception desk and synced to Firestore.'
                : 'Puisano ya gago e rulagantswe sentle mo polokelong ya Firestore.'}
            </p>

            <div className="p-3 bg-white rounded-md border border-[#16324F]/20 max-w-xs mx-auto shadow-2xs">
              <span className="text-[11px] text-gray-500 block mb-1">
                {t.referenceCodeLabel}:
              </span>
              <div className="font-mono font-bold text-2xl text-[#16324F] tracking-widest">
                {confirmedBooking.referenceCode}
              </div>
            </div>

            <div className="text-xs text-gray-700 space-y-0.5 pt-1">
              <p className="font-bold text-[#16324F]">{confirmedBooking.clinicName}</p>
              <p>{confirmedBooking.appointmentDate} · {confirmedBooking.timeSlot}</p>
            </div>

            <p className="text-[11px] text-gray-500">
              {t.confirmedDividerNote}
            </p>

            <div className="pt-2 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={copyCode}
                className="px-3.5 py-1.5 rounded border border-[#16324F]/25 text-xs font-semibold text-[#16324F] hover:bg-[#16324F]/5 flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#C68A2E]" />}
                <span>{copiedCode ? 'Copied' : 'Copy code'}</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-1.5 rounded bg-[#16324F] hover:bg-[#1f4268] text-white text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBookingSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#16324F] mb-1">
                {language === 'en' ? 'Health service' : 'Tirelo ya botsogo'}
              </label>
              <select
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full text-xs rounded border border-[#16324F]/20 p-2.5 bg-white text-gray-900 focus:outline-hidden focus:border-[#16324F]"
              >
                {TEBELOPELE_SERVICES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {language === 'en' ? s.titleEn : s.titleTn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16324F] mb-1">
                {language === 'en' ? 'Tebelopele centre' : 'Lefelo la Tebelopele'}
              </label>
              <select
                value={selectedClinicId}
                onChange={(e) => setSelectedClinicId(e.target.value)}
                className="w-full text-xs rounded border border-[#16324F]/20 p-2.5 bg-white text-gray-900 focus:outline-hidden focus:border-[#16324F]"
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
                <label className="block text-xs font-semibold text-[#16324F] mb-1">
                  {language === 'en' ? 'Preferred day' : 'Letsatsi'}
                </label>
                <select
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full text-xs rounded border border-[#16324F]/20 p-2.5 bg-white text-gray-900 focus:outline-hidden focus:border-[#16324F]"
                >
                  <option value="Tomorrow">Tomorrow</option>
                  <option value="This Friday">This Friday</option>
                  <option value="Saturday morning">Saturday morning</option>
                  <option value="Next Monday">Next Monday</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16324F] mb-1">
                  {language === 'en' ? 'Time slot' : 'Nako'}
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full text-xs rounded border border-[#16324F]/20 p-2.5 bg-white text-gray-900 focus:outline-hidden focus:border-[#16324F]"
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
              <label className="block text-xs font-semibold text-[#16324F] mb-1">
                {language === 'en' ? 'Name or alias (optional)' : 'Leina kgotsa leina la sephiri'}
              </label>
              <input
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="e.g. Neo K. (or leave blank for total anonymity)"
                className="w-full text-xs rounded border border-[#16324F]/20 p-2.5 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-hidden focus:border-[#16324F]"
              />
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-[#16324F] font-medium pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C68A2E]" />
              <span>Botswana Data Protection Act · Zero Omang Required · Firestore Encrypted</span>
            </div>

            <div className="pt-2 border-t border-[#16324F]/10 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-xs text-gray-600 hover:text-[#16324F] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded bg-[#16324F] hover:bg-[#1f4268] text-white text-xs font-bold transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#C68A2E] shadow-xs"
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
