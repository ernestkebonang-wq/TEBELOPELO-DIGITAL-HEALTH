import React, { useState } from 'react';
import { HealthService, ClinicLocation, Language } from '../types';
import { TEBELOPELE_SERVICES, TEBELOPELE_CLINICS } from '../data/healthData';
import { UI_TEXT } from '../translations';
import { 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Phone, 
  ArrowRight, 
  Check, 
  HeartHandshake, 
  Pill, 
  HeartPulse, 
  Activity, 
  MessageSquareHeart, 
  Stethoscope, 
  Calendar,
  Syringe,
  AlertOctagon,
  FileImage,
  X,
  Info,
  Search
} from 'lucide-react';

interface ServiceCatalogueProps {
  language: Language;
  onSelectServiceForBooking: (service: HealthService) => void;
  onSelectClinicForBooking: (clinic: ClinicLocation) => void;
  onNavigateToChatWithQuery: (query: string) => void;
}

export const ServiceCatalogue: React.FC<ServiceCatalogueProps> = ({
  language,
  onSelectServiceForBooking,
  onSelectClinicForBooking,
  onNavigateToChatWithQuery,
}) => {
  const t = UI_TEXT[language];
  const [viewMode, setViewMode] = useState<'services' | 'clinics'>('services');
  const [selectedTown, setSelectedTown] = useState<string>('all');
  const [serviceSearchQuery, setServiceSearchQuery] = useState<string>('');
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<string>('all');
  const [selectedGraphicModal, setSelectedGraphicModal] = useState<'prep' | 'services_map' | null>(null);

  const towns = ['all', ...Array.from(new Set(TEBELOPELE_CLINICS.map((c) => c.town)))];

  const filteredClinics = TEBELOPELE_CLINICS.filter(
    (c) => selectedTown === 'all' || c.town === selectedTown
  );

  const serviceCategories = [
    { id: 'all', labelEn: 'All Services', labelTn: 'Ditirelo Tsotlhe' },
    { id: 'hiv', labelEn: 'HIV Testing & Linkage', labelTn: 'Titeko ya HIV' },
    { id: 'prevention', labelEn: 'PrEP & Prevention', labelTn: 'PrEP le Thibelo' },
    { id: 'srh', labelEn: 'Sexual & Reproductive Health', labelTn: 'Botsogo jwa Tshalo' },
    { id: 'wellness', labelEn: 'Wellness & NCD Screenings', labelTn: 'Tekanyetso ya Botsogo' },
    { id: 'counselling', labelEn: 'Counseling & Mental Health', labelTn: 'Kgakololo ya Maikutlo' },
  ];

  const filteredServices = TEBELOPELE_SERVICES.filter((service) => {
    const matchesCategory =
      selectedServiceCategory === 'all' || service.category === selectedServiceCategory;
    const q = serviceSearchQuery.toLowerCase().trim();
    if (!q) return matchesCategory;

    const title = (language === 'en' ? service.titleEn : service.titleTn).toLowerCase();
    const desc = (language === 'en' ? service.descriptionEn : service.descriptionTn).toLowerCase();
    const category = service.category.toLowerCase();
    const id = service.id.toLowerCase();
    const cost = service.cost.toLowerCase();

    return (
      matchesCategory &&
      (title.includes(q) ||
        desc.includes(q) ||
        category.includes(q) ||
        id.includes(q) ||
        cost.includes(q))
    );
  });

  const getServiceIcon = (serviceId: string, categoryId: string) => {
    if (serviceId === 'injectable-prep') {
      return <Syringe className="w-5 h-5 text-[#E87722]" />;
    }
    if (serviceId === 'post-gbv-care') {
      return <AlertOctagon className="w-5 h-5 text-[#7A1A53]" />;
    }
    switch (categoryId) {
      case 'hiv':
        return <ShieldCheck className="w-5 h-5 text-[#E87722]" />;
      case 'prevention':
        return <Pill className="w-5 h-5 text-[#E87722]" />;
      case 'srh':
        return <HeartPulse className="w-5 h-5 text-[#E87722]" />;
      case 'wellness':
        return <Activity className="w-5 h-5 text-[#E87722]" />;
      case 'counselling':
        return <MessageSquareHeart className="w-5 h-5 text-[#E87722]" />;
      default:
        return <Stethoscope className="w-5 h-5 text-[#E87722]" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header & Section Switcher */}
      <div className="bg-white p-5 rounded-md border border-[#16324F]/15 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C68A2E]" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#16324F]">
                Tebelopele Wellness Centre (TWC)
              </span>
            </div>
            <h2 className="font-serif-headline text-xl sm:text-2xl font-bold text-[#16324F]">
              {t.serviceCatalogueTitle}
            </h2>
            <p className="text-xs text-[#16324F]/75 mt-0.5 max-w-2xl">
              {t.serviceCatalogueSubtext}
            </p>
          </div>

          <div className="flex items-center gap-1 bg-[#F3F1EC] p-1 rounded-sm border border-[#16324F]/15 text-xs self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('services')}
              className={`px-3 py-1.5 rounded-sm font-semibold transition-all cursor-pointer ${
                viewMode === 'services'
                  ? 'bg-[#16324F] text-white shadow-2xs'
                  : 'text-[#16324F]/70 hover:text-[#16324F]'
              }`}
            >
              {language === 'en' ? 'Health services' : 'Ditirelo tsa botsogo'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('clinics')}
              className={`px-3 py-1.5 rounded-sm font-semibold transition-all cursor-pointer ${
                viewMode === 'clinics'
                  ? 'bg-[#16324F] text-white shadow-2xs'
                  : 'text-[#16324F]/70 hover:text-[#16324F]'
              }`}
            >
              {language === 'en' ? 'Centres & hours' : 'Mafelo le diura'}
            </button>
          </div>
        </div>
      </div>

      {/* Services Grid with Interactive Search and Category Filter */}
      {viewMode === 'services' && (
        <div className="space-y-4">
          {/* Search & Category Filter Bar */}
          <div className="bg-white p-4 rounded-md border border-[#16324F]/15 space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Search Input Field */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#16324F]/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={serviceSearchQuery}
                  onChange={(e) => setServiceSearchQuery(e.target.value)}
                  placeholder={
                    language === 'en'
                      ? 'Search health services by name, category, or treatment (e.g., Injectable PrEP, HIV, STI, TB)...'
                      : 'Batla ditirelo ka leina kgotsa setlhopha (sekai: Meento ya PrEP, HIV, STI, TB)...'
                  }
                  className="w-full pl-9 pr-9 py-2.5 rounded-sm border border-[#16324F]/25 bg-[#F3F1EC]/40 text-xs text-[#16324F] placeholder-[#16324F]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16324F]/30 transition-all shadow-2xs"
                  aria-label="Search health services"
                />
                {serviceSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setServiceSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#16324F]/50 hover:text-[#16324F] cursor-pointer"
                    title="Clear search"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Count Badge */}
              <div className="text-[11px] font-semibold text-[#16324F]/75 px-2.5 py-1.5 bg-[#F3F1EC] rounded-xs border border-[#16324F]/10 self-start sm:self-auto shrink-0">
                <span>
                  {language === 'en'
                    ? `${filteredServices.length} of ${TEBELOPELE_SERVICES.length} services`
                    : `Ditirelo di le ${filteredServices.length} mo go ${TEBELOPELE_SERVICES.length}`}
                </span>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#16324F]/60 shrink-0 mr-1">
                {language === 'en' ? 'Category:' : 'Setlhopha:'}
              </span>
              {serviceCategories.map((cat) => {
                const isSelected = selectedServiceCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedServiceCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-xs text-[11px] font-semibold transition-all shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#16324F] text-white shadow-2xs'
                        : 'bg-[#F3F1EC] hover:bg-white text-[#16324F] border border-[#16324F]/15'
                    }`}
                  >
                    {language === 'en' ? cat.labelEn : cat.labelTn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results List or Empty State */}
          {filteredServices.length === 0 ? (
            <div className="bg-white p-8 rounded-md border border-[#16324F]/15 text-center space-y-3 shadow-xs">
              <Search className="w-8 h-8 text-[#16324F]/30 mx-auto" />
              <h3 className="font-bold text-sm text-[#16324F]">
                {language === 'en' ? 'No health services match your search' : 'Ga go ditirelo tse di tshwanang le tseo'}
              </h3>
              <p className="text-xs text-[#16324F]/70 max-w-sm mx-auto">
                {language === 'en'
                  ? `We couldn't find any service matching "${serviceSearchQuery}". Try checking for spelling or choose a different category.`
                  : `Ga re a bona sepe se se tsamaisanang le "${serviceSearchQuery}". Leka go tlhopha setlhopha se sengwe.`}
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setServiceSearchQuery('');
                    setSelectedServiceCategory('all');
                  }}
                  className="px-3.5 py-1.5 rounded-sm bg-[#16324F] text-white text-xs font-semibold hover:bg-[#C68A2E] transition-colors cursor-pointer shadow-xs"
                >
                  {language === 'en' ? 'Reset search and view all services' : 'Bontsha ditirelo tsotlhe gape'}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  className="bg-white p-5 rounded-md border border-[#16324F]/15 space-y-4 flex flex-col justify-between shadow-xs hover:border-[#C68A2E] hover:shadow-sm transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="w-9 h-9 rounded-sm bg-[#F3F1EC] border border-[#16324F]/15 flex items-center justify-center">
                        {getServiceIcon(service.id, service.category)}
                      </div>
                      <div className="flex items-center gap-2">
                        {service.id === 'injectable-prep' && (
                          <span className="font-bold text-[#16324F] bg-[#C68A2E]/20 border border-[#C68A2E]/40 text-[9px] uppercase px-1.5 py-0.5 rounded-xs">
                            Bi-Monthly / 7 Centres
                          </span>
                        )}
                        {service.id === 'post-gbv-care' && (
                          <span className="font-bold text-[#16324F] bg-[#16324F]/10 border border-[#16324F]/30 text-[9px] uppercase px-1.5 py-0.5 rounded-xs">
                            Urgent 24/7 Priority
                          </span>
                        )}
                        <span className="font-bold text-[#C68A2E] text-[11px] uppercase tracking-wide">
                          {service.cost}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-[#16324F]/60">
                          <Clock className="w-3 h-3 text-[#16324F]" />
                          <span>{service.durationMinutes} min</span>
                        </span>
                      </div>
                    </div>

                    <h3 className="font-serif-headline text-base font-bold text-[#16324F] leading-snug">
                      {language === 'en' ? service.titleEn : service.titleTn}
                    </h3>

                    <p className="text-xs text-[#16324F]/80 leading-relaxed">
                      {language === 'en' ? service.descriptionEn : service.descriptionTn}
                    </p>

                    <div className="p-2.5 bg-[#F3F1EC] rounded-sm border border-[#16324F]/10 text-[11px] text-[#16324F]/80 space-y-0.5">
                      <span className="font-semibold text-[#16324F] block">
                        {language === 'en' ? 'Confidentiality guarantee:' : 'Tshireletso ya sephiri:'}
                      </span>
                      <span>
                        {language === 'en' ? service.confidentialityNoteEn : service.confidentialityNoteTn}
                      </span>
                    </div>

                    {/* Scoped Static Reference Graphics Links */}
                    {service.id === 'injectable-prep' && (
                      <button
                        type="button"
                        onClick={() => setSelectedGraphicModal('prep')}
                        className="w-full py-1.5 px-2.5 rounded-xs bg-[#F3F1EC] border border-[#C68A2E]/50 hover:bg-white text-[#16324F] text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileImage className="w-3.5 h-3.5 text-[#C68A2E]" />
                        <span>{language === 'en' ? 'View Official PrEP Reference Graphic' : 'Bona Setshwantsho sa Meento ya PrEP'}</span>
                      </button>
                    )}

                    {service.id === 'hiv-testing' && (
                      <button
                        type="button"
                        onClick={() => setSelectedGraphicModal('services_map')}
                        className="w-full py-1.5 px-2.5 rounded-xs bg-[#F3F1EC] border border-[#C68A2E]/50 hover:bg-white text-[#16324F] text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileImage className="w-3.5 h-3.5 text-[#C68A2E]" />
                        <span>{language === 'en' ? 'View Official Services Reference Graphic' : 'Bona Setshwantsho sa Ditirelo le Mmapa'}</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#16324F]/10">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[11px] text-[#16324F]/70 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>
                          {service.walkInFriendly
                            ? language === 'en' ? 'Walk-in welcome' : 'O ka tla fela'
                            : language === 'en' ? 'Booking required' : 'Peeletso e a tlhokega'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigateToChatWithQuery(service.id)}
                        className="text-[#C68A2E] hover:text-[#16324F] font-semibold text-[11px] flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>{language === 'en' ? 'Ask in chat' : 'Botsa mo puisanong'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectServiceForBooking(service)}
                      className="w-full py-2 px-3 rounded-sm bg-[#16324F] hover:bg-[#C68A2E] text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <span>{t.bookVisitButton}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 
        CLINIC LOCATIONS DIRECTORY:
        Clean placeholder location cards with address/hours text only.
        Building exterior photo is explicitly withheld until confirmed.
      */}
      {viewMode === 'clinics' && (
        <div className="space-y-4">
          {/* Town Filter Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span className="font-semibold text-[#16324F] shrink-0 mr-1 text-[11px]">
              {language === 'en' ? 'Filter by Town:' : 'Tlhopha Toropo:'}
            </span>
            {towns.map((town) => (
              <button
                key={town}
                type="button"
                onClick={() => setSelectedTown(town)}
                className={`px-2.5 py-1 rounded-sm text-xs transition-colors cursor-pointer ${
                  selectedTown === town
                    ? 'bg-[#16324F] text-white font-semibold shadow-2xs'
                    : 'bg-[#F3F1EC] hover:bg-white text-[#16324F] border border-[#16324F]/15'
                }`}
              >
                {town === 'all' ? (language === 'en' ? 'All Towns' : 'Ditoropo tsotlhe') : town}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClinics.map((clinic) => {
              const isSaturdayOpen = !clinic.hoursSaturday.toLowerCase().includes('closed');

              return (
                <div
                  key={clinic.id}
                  className="bg-white p-5 rounded-md border border-[#16324F]/15 space-y-3.5 flex flex-col justify-between shadow-xs hover:border-[#C68A2E] transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#16324F] bg-[#16324F]/8 px-2 py-0.5 rounded-xs flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#C68A2E]" />
                        <span>{clinic.town}</span>
                      </span>
                      <span className="text-[10px] text-[#16324F]/60">{clinic.district}</span>
                    </div>

                    <h3 className="font-serif-headline text-base font-bold text-[#16324F] leading-snug">
                      {clinic.name}
                    </h3>

                    <p className="text-xs text-[#16324F]/75 flex items-start gap-1.5 leading-relaxed">
                      <span>{clinic.address}</span>
                    </p>

                    {/* Clean Placeholder Location Card Hours */}
                    <div className="p-3 bg-[#F3F1EC] rounded-sm border border-[#16324F]/10 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#16324F]/70 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#C68A2E]" />
                          <span>{language === 'en' ? 'Mon – Fri:' : 'Mmant – Labotlh:'}</span>
                        </span>
                        <span className="font-semibold text-[#16324F]">{clinic.hoursWeekdays}</span>
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#16324F]/70 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-[#C68A2E]" />
                          <span>{language === 'en' ? 'Saturday:' : 'Matlhatso:'}</span>
                        </span>
                        <span
                          className={`font-semibold ${
                            isSaturdayOpen ? 'text-emerald-700' : 'text-[#16324F]/50'
                          }`}
                        >
                          {clinic.hoursSaturday}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#16324F]/10">
                        <span className="text-[#16324F]/70">Intake Policy:</span>
                        <span className="font-medium text-[#C68A2E]">
                          {clinic.walkInAccepted
                            ? language === 'en'
                              ? 'Walk-ins accepted'
                              : 'O ka itekela fela'
                            : language === 'en'
                            ? 'Appointment booking'
                            : 'Peeletso ya nako'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#16324F]/75 pt-1">
                      <span className="flex items-center gap-1 font-medium text-[#16324F]">
                        <Phone className="w-3 h-3 text-[#C68A2E]" />
                        <span>{clinic.phone}</span>
                      </span>
                      <span className="text-[10px] text-[#16324F]/50">Toll-free: {clinic.tollFree}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#16324F]/10">
                    <button
                      type="button"
                      onClick={() => onSelectClinicForBooking(clinic)}
                      className="w-full py-2 px-3 rounded-sm bg-[#16324F] hover:bg-[#C68A2E] text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <span>{language === 'en' ? 'Schedule at this centre' : 'Buka mo sentareng e'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 
        MODAL A: TEBELOPELE_SERVICE_GRAPHIC_1 (images.jpg)
        Embedded WHOLE, at full resolution, never cropped or resized in a way that cuts off text.
        Placed inside the relevant Knowledge/Service detail content only as a static reference image.
      */}
      {selectedGraphicModal === 'prep' && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-lg max-w-3xl w-full p-5 sm:p-6 space-y-4 border border-[#16324F]/30 shadow-2xl my-6">
            <div className="flex items-center justify-between border-b border-[#16324F]/15 pb-3">
              <div className="flex items-center gap-2">
                <Syringe className="w-5 h-5 text-[#C68A2E]" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C68A2E] block">
                    TEBELOPELE_SERVICE_GRAPHIC_1 · Official Branded Reference
                  </span>
                  <h3 className="font-serif-headline text-base sm:text-lg font-bold text-[#16324F]">
                    Long-Acting Injectable PrEP (CAB-LA) Service Graphic
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGraphicModal(null)}
                className="text-[#16324F]/60 hover:text-[#16324F] p-1 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* STATIC REFERENCE IMAGE: Embed WHOLE at full resolution, never cropped */}
            <div className="bg-[#FAF7F5] p-3 rounded-md border border-[#16324F]/15 flex items-center justify-center">
              <img
                src="/tebelopele-prep-poster.svg"
                alt="TEBELOPELE_SERVICE_GRAPHIC_1: Injectable PrEP is available at Tebelopele. Long-acting HIV prevention offered at Gaborone, Molepolole, Palapye, Serowe, Letlhakane, Francistown, Maun."
                className="w-full max-w-xl h-auto object-contain mx-auto rounded-sm"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images.jpg';
                }}
              />
            </div>

            {/* Service Detail Context */}
            <div className="p-4 rounded-sm bg-[#F3F1EC] border border-[#16324F]/15 text-xs text-[#16324F]/85 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-[#16324F]">
                <Info className="w-4 h-4 text-[#C68A2E]" />
                <span>Clinical Rollout Information:</span>
              </div>
              <p className="leading-relaxed">
                As detailed in the official graphic above, Tebelopele provides long-acting injectable antiretroviral protection given once every 2 months (CAB-LA). Currently operational at 7 designated centres across Botswana: <strong>Gaborone, Molepolole, Palapye, Serowe, Letlhakane, Francistown, and Maun</strong>.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#16324F]/10">
              <button
                type="button"
                onClick={() => setSelectedGraphicModal(null)}
                className="px-4 py-2 rounded-sm bg-[#16324F] hover:bg-[#C68A2E] text-white text-xs font-semibold cursor-pointer"
              >
                Close Reference
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 
        MODAL B: TEBELOPELE_SERVICE_GRAPHIC_2 (images (5).jpg)
        Embedded WHOLE, at full resolution, never cropped or resized in a way that cuts off text.
        Placed inside the relevant Knowledge/Service detail content only as a static reference image.
      */}
      {selectedGraphicModal === 'services_map' && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-lg max-w-3xl w-full p-5 sm:p-6 space-y-4 border border-[#16324F]/30 shadow-2xl my-6">
            <div className="flex items-center justify-between border-b border-[#16324F]/15 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#C68A2E]" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C68A2E] block">
                    TEBELOPELE_SERVICE_GRAPHIC_2 · Official Branded Reference
                  </span>
                  <h3 className="font-serif-headline text-base sm:text-lg font-bold text-[#16324F]">
                    "Know Your Health" 18 Facilities &amp; Services Reference Graphic
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGraphicModal(null)}
                className="text-[#16324F]/60 hover:text-[#16324F] p-1 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* STATIC REFERENCE IMAGE: Embed WHOLE at full resolution, never cropped */}
            <div className="bg-[#FAF7F5] p-3 rounded-md border border-[#16324F]/15 flex items-center justify-center">
              <img
                src="/tebelopele-health-map.svg"
                alt="TEBELOPELE_SERVICE_GRAPHIC_2: Know Your Health - Free and confidential health services available at Tebelopele Wellness Center. Services offered: Health screening, Counselling, Testing services across 18 centres in Botswana."
                className="w-full max-w-xl h-auto object-contain mx-auto rounded-sm"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images (5).jpg';
                }}
              />
            </div>

            {/* Service Detail Context */}
            <div className="p-4 rounded-sm bg-[#F3F1EC] border border-[#16324F]/15 text-xs text-[#16324F]/85 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-[#16324F]">
                <Info className="w-4 h-4 text-[#C68A2E]" />
                <span>Integrated Services &amp; National Footprint:</span>
              </div>
              <p className="leading-relaxed">
                As displayed on the official graphic map, Tebelopele provides free, voluntary, and anonymous testing, syndromic STI screening, family planning, and psychosocial counseling across all districts of Botswana. Zero Omang required.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#16324F]/10">
              <button
                type="button"
                onClick={() => setSelectedGraphicModal(null)}
                className="px-4 py-2 rounded-sm bg-[#16324F] hover:bg-[#C68A2E] text-white text-xs font-semibold cursor-pointer"
              >
                Close Reference
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
