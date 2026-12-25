import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Language, ClinicLocation, ServiceBooking, HealthService, ServiceReferral } from '../types';
import { UI_TEXT } from '../translations';
import { TEBELOPELE_CLINICS, TEBELOPELE_SERVICES } from '../data/healthData';
import { TebelopeleLogo } from './TebelopeleLogo';
import { useAuth } from '../context/AuthContext';
import { saveEscalation, logAuditEvent } from '../firebase/service';
import { Send, Check, Calendar, Phone, MessageCircle, ShieldCheck, ArrowRight, Clock, MapPin, RefreshCw, ChevronRight, Sparkles, FileText } from 'lucide-react';

interface ChatNavigatorProps {
  language: Language;
  onOpenEmergencyModal: () => void;
  onOpenHandover: () => void;
  onBookingConfirmed: (booking: ServiceBooking) => void;
  onReferralConfirmed?: (referral: ServiceReferral) => void;
  externalHandoverTriggered?: boolean;
}

interface InteractiveSelection {
  serviceId: string;
  serviceName: string;
  clinicId: string;
  slot: string;
  confirmedBooking?: ServiceBooking;
  confirmedReferral?: ServiceReferral;
}

// Enhanced dynamic service detection helper
export function detectServiceFromText(text: string): HealthService | null {
  if (!text) return null;
  const lower = text.toLowerCase().trim();

  // 1. Direct ID match
  const directMatch = TEBELOPELE_SERVICES.find(s => s.id === lower);
  if (directMatch) return directMatch;

  // 2. Long-Acting Injectable PrEP (CAB-LA)
  if (
    lower.includes('injectable') ||
    lower.includes('cab-la') ||
    lower.includes('meento ya prep') ||
    lower.includes('injection prep') ||
    lower.includes('cabotegravir')
  ) {
    return TEBELOPELE_SERVICES.find(s => s.id === 'injectable-prep') || null;
  }

  // 3. Post-GBV Care & Emergency Triage
  if (
    lower.includes('gbv') ||
    lower.includes('thubetso') ||
    lower.includes('assault') ||
    lower.includes('rape') ||
    lower.includes('violence') ||
    lower.includes('tirisodikgoka')
  ) {
    return TEBELOPELE_SERVICES.find(s => s.id === 'post-gbv-care') || null;
  }

  // 4. PrEP & PEP Navigation
  if (
    lower.includes('prep') ||
    lower.includes('pep') ||
    lower.includes('thibelo') ||
    lower.includes('prophylaxis') ||
    lower.includes('exposure')
  ) {
    return TEBELOPELE_SERVICES.find(s => s.id === 'prep-pep-navigation') || null;
  }

  // 3. General Wellness & Chronic Disease Screening (NCD)
  if (
    lower.includes('wellness') ||
    lower.includes('sugar') ||
    lower.includes('sukiri') ||
    lower.includes('pressure') ||
    lower.includes('bp') ||
    lower.includes('glucose') ||
    lower.includes('madi') ||
    lower.includes('kgatelelo') ||
    lower.includes('bmi') ||
    lower.includes('chronic')
  ) {
    return TEBELOPELE_SERVICES.find(s => s.id === 'general-wellness-ncd') || null;
  }

  // 4. Psychosocial & Adherence Counselling
  if (
    lower.includes('counsel') ||
    lower.includes('psychosocial') ||
    lower.includes('adherence') ||
    lower.includes('mental') ||
    lower.includes('kgakololo') ||
    lower.includes('maikutlo') ||
    lower.includes('pelo') ||
    lower.includes('tlhaloganyo') ||
    lower.includes('anxiety') ||
    lower.includes('stress') ||
    lower.includes('depression')
  ) {
    return TEBELOPELE_SERVICES.find(s => s.id === 'psychosocial-counselling') || null;
  }

  // 5. Sexual & Reproductive Health & STI Care
  if (
    lower.includes('srh') ||
    lower.includes('sti') ||
    lower.includes('stis') ||
    lower.includes('contraceptive') ||
    lower.includes('cervical') ||
    lower.includes('pap smear') ||
    lower.includes('condom') ||
    lower.includes('family planning') ||
    lower.includes('dikobo') ||
    lower.includes('tsholo') ||
    lower.includes('tsalo') ||
    lower.includes('malwetse a dikobo')
  ) {
    return TEBELOPELE_SERVICES.find(s => s.id === 'srh-sti-screening') || null;
  }

  // 6. Voluntary Medical Male Circumcision (VMMC)
  if (
    lower.includes('vmmc') ||
    lower.includes('circumcision') ||
    lower.includes('rradikobo') ||
    lower.includes('kgaolo') ||
    lower.includes('letlalo')
  ) {
    return TEBELOPELE_SERVICES.find(s => s.id === 'vmmc-guidance') || null;
  }

  // 7. HIV Testing & Counselling / Clinic Inquiries
  if (
    lower.includes('test') ||
    lower.includes('hiv') ||
    lower.includes('htc') ||
    lower.includes('itlhatlhoba') ||
    lower.includes('mogare') ||
    lower.includes('clinic') ||
    lower.includes('tliliniki') ||
    lower.includes('book') ||
    lower.includes('appointment') ||
    lower.includes('nako') ||
    lower.includes('gaborone') ||
    lower.includes('francistown') ||
    lower.includes('maun') ||
    lower.includes('palapye') ||
    lower.includes('selebi') ||
    lower.includes('kasane') ||
    lower.includes('lobatse') ||
    lower.includes('molepolole') ||
    lower.includes('ghanzi')
  ) {
    return TEBELOPELE_SERVICES.find(s => s.id === 'hiv-testing') || null;
  }

  return null;
}

export const ChatNavigator: React.FC<ChatNavigatorProps> = ({
  language,
  onOpenEmergencyModal,
  onOpenHandover,
  onBookingConfirmed,
  onReferralConfirmed,
  externalHandoverTriggered,
}) => {
  const t = UI_TEXT[language];
  const { user } = useAuth();

  // Sentence case suggestions (no all caps)
  const suggestionsEn = [
    'Tell me about Injectable PrEP (CAB-LA).',
    'Where are the 18 clinic locations?',
    'I want to test for HIV.',
    'Tebelopele Fun Run 2026',
    'General wellness (BP & sugar)',
    'I need confidential counselling.',
  ];

  const suggestionsTn = [
    'Meento ya PrEP (CAB-LA) e bereka jang?',
    'Ditliliniki tse 18 di fa kae?',
    'Ke batla go itlhatlhobela HIV.',
    'Lebelo la Boitekanelo 2026',
    'Tlhatlhobo ya madi le sukiri',
    'Ke kopa kgakololo ya sephiri.',
  ];

  const activeSuggestions = language === 'en' ? suggestionsEn : suggestionsTn;

  const initialGreetingEn = `Dumela, welcome to the Tebelopele Navigator.

Operating under the Botswana Data Protection Act, your privacy and dignity are safeguarded:
- Confidential Rapid HIV Testing & Results (15–20 min)
- PrEP and Emergency PEP Access Navigation
- General Wellness Screening (Blood Pressure & Blood Sugar)
- Sexual & Reproductive Health Care
- Psychosocial & Adherence Counselling
- Voluntary Medical Male Circumcision

No Omang (National ID) is required for general service navigation. Tap a service below to view clinic locations and availability hours, or type your inquiry:`;

  const initialGreetingTn = `Dumela rra/mma, re a go amogela mo Tebelopele Navigator.

Ka fa tlase ga molao wa Botswana wa Data Protection Act, sephiri le tlotlo ya gago di babalesegile:
- Titeko ya sephiri ya Mogare wa HIV (HTC)
- Kaelo ya dipilisi tsa thibelo (PrEP le PEP)
- Tlhatlhobo ya kakaretso ya botsogo (madi le sukiri)
- Ditirelo tsa tsholo le tsalo
- Kgakololo ya maikutlo le tshireletso
- Thuto ya kgaolo ya letlalo (VMMC)

Ga o tlhoke go fa Omang wa gago go tsaya kaelo. Tlhopha tirelo fa tlase go bona mafelo a ditliliniki le diura tsa tiro, kgotsa o kwale potso ya gago:`;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      role: 'assistant',
      content: language === 'en' ? initialGreetingEn : initialGreetingTn,
      timestamp: 'Just now',
    },
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Track per-message interactive location & time slot selection state
  const [interactiveSelections, setInteractiveSelections] = useState<Record<string, InteractiveSelection>>({});

  // Filter for clinic locations list in the interactive box (e.g. 'all', 'Gaborone', 'Francistown', etc.)
  const [clinicTownFilter, setClinicTownFilter] = useState<string>('all');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, interactiveSelections]);

  // Handle external "Talk to a person" clicks
  useEffect(() => {
    if (externalHandoverTriggered) {
      handleTriggerHandover();
    }
  }, [externalHandoverTriggered]);

  const handleTriggerHandover = () => {
    const transitionMsg: ChatMessage = {
      id: 'trans-' + Date.now(),
      role: 'system',
      isTransitionNotice: true,
      content: t.connectedWithCounselor,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const counselorMsg: ChatMessage = {
      id: 'couns-' + (Date.now() + 1),
      role: 'counselor',
      counselorName: 'Sister Boitumelo Modise',
      content:
        language === 'en'
          ? "Dumela. I am Sister Boitumelo Modise, registered nurse counselor with Tebelopele. You have my full attention in total confidence under the Botswana Data Protection Act. How may I support you today?"
          : "Dumela rra/mma. Ke nna Mooki Boitumelo Modise wa Tebelopele. Sephiri sa gago se babalesegile ka botlalo ka fa tlase ga molao wa Data Protection Act. Nka go thusa ka eng mo nakong eno?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, transitionMsg, counselorMsg]);

    logAuditEvent({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      category: 'HUMAN_HANDOVER',
      dpaComplianceClause: 'Botswana DPA Section 21',
      actor: 'Client Request',
      action: 'Human Counselor Handover Initiated',
      details: 'Client transitioned to Sister Boitumelo Modise (Tebelopele Registered Nurse Counselor).',
    });
  };

  // Dynamically select a service from interactive buttons or chips
  const handleSelectService = (serviceId: string, existingMessageId?: string) => {
    const service = TEBELOPELE_SERVICES.find((s) => s.id === serviceId) || TEBELOPELE_SERVICES[0];
    const serviceName = language === 'en' ? service.titleEn : service.titleTn;

    // If an existing message is already showing the interactive box, update its service
    if (existingMessageId && interactiveSelections[existingMessageId]) {
      setInteractiveSelections((prev) => ({
        ...prev,
        [existingMessageId]: {
          ...prev[existingMessageId],
          serviceId: service.id,
          serviceName,
        },
      }));
      return;
    }

    // Otherwise, generate a prompt and assistant response for this service
    const userMsgText =
      language === 'en'
        ? `I would like to explore ${service.titleEn}.`
        : `Ke rata go itse ka ${service.titleTn}.`;

    handleSendMessage(userMsgText, service);
  };

  const handleSendMessage = async (textToSend?: string, overrideService?: HealthService) => {
    const query = (textToSend || inputValue).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: 'usr-' + Date.now(),
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsLoading(true);

    const lower = query.toLowerCase();

    // If client triggers human handover in message
    if (lower.includes('talk to a person') || lower.includes('bua le motho') || lower.includes('human')) {
      setIsLoading(false);
      handleTriggerHandover();
      return;
    }

    // Dynamically detect which health service the client is selecting
    const detectedService = overrideService || detectServiceFromText(query);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: m.content,
          })),
          language,
        }),
      });

      const data = await response.json();

      // Persist safety escalations and handover events to Firestore
      if (data.isUrgentEscalation && data.escalationRecord && user?.uid) {
        try {
          await saveEscalation(data.escalationRecord, user.uid);
          await logAuditEvent({
            id: `aud-${Date.now()}`,
            timestamp: new Date().toISOString(),
            category: 'SAFETY_ESCALATION',
            dpaComplianceClause: 'Botswana DPA Section 28 - Safety Safeguard & Emergency Incident Notification',
            actor: 'Navigator Safety Gate',
            action: 'Safety Short-Circuit Triggered [URGENT_ESCALATION]',
            details: 'Acute symptom trigger flagged in session. 5-minute unacknowledged SLA countdown initiated. Mandated 997 response dispatched.',
          });
        } catch (err) {
          console.warn('Failed to persist escalation to Firestore:', err);
        }
      } else if (data.isHumanHandover) {
        logAuditEvent({
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          category: 'HUMAN_HANDOVER',
          dpaComplianceClause: 'Botswana DPA Section 21',
          actor: 'Client Request',
          action: 'Human Counselor Handover Initiated',
          details: 'Client transitioned to Sister Boitumelo Modise (Tebelopele Registered Nurse Counselor).',
        });
      }

      const newMsgId = 'ast-' + Date.now();
      const assistantMsg: ChatMessage = {
        id: newMsgId,
        role: 'assistant',
        content: data.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isUrgentEscalation: data.isUrgentEscalation,
        interactiveServiceId: detectedService ? detectedService.id : undefined,
        detectedServiceName: detectedService
          ? language === 'en'
            ? detectedService.titleEn
            : detectedService.titleTn
          : undefined,
      };

      if (detectedService) {
        // Initialize default interactive selection for this message
        setInteractiveSelections((prev) => ({
          ...prev,
          [newMsgId]: {
            serviceId: detectedService.id,
            serviceName: language === 'en' ? detectedService.titleEn : detectedService.titleTn,
            clinicId: TEBELOPELE_CLINICS[0].id,
            slot: 'Tomorrow at 09:00 AM',
          },
        }));
      }

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      // Offline fallback with dynamic service guidance
      const newMsgId = 'ast-' + Date.now();
      const fallbackService = detectedService || TEBELOPELE_SERVICES[0];

      const assistantMsg: ChatMessage = {
        id: newMsgId,
        role: 'assistant',
        content:
          language === 'en'
            ? `Tebelopele provides confidential, client-centered ${fallbackService.titleEn} free of charge across Botswana. Please review the clinic locations and their availability hours below to schedule a visit:`
            : `Tebelopele e tlamela ka ${fallbackService.titleTn} ka sephiri le tlotlo mahala mo Botswana. Tlhopha tliliniki le diura tsa yone tsa tiro fa tlase go rulaganya nako:`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        interactiveServiceId: fallbackService.id,
        detectedServiceName: language === 'en' ? fallbackService.titleEn : fallbackService.titleTn,
      };

      setInteractiveSelections((prev) => ({
        ...prev,
        [newMsgId]: {
          serviceId: fallbackService.id,
          serviceName: language === 'en' ? fallbackService.titleEn : fallbackService.titleTn,
          clinicId: TEBELOPELE_CLINICS[0].id,
          slot: 'Tomorrow at 09:00 AM',
        },
      }));

      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectClinic = (messageId: string, clinicId: string) => {
    setInteractiveSelections((prev) => {
      const current = prev[messageId] || {
        serviceId: 'hiv-testing',
        serviceName: 'Confidential HIV Testing & Counselling',
        clinicId: TEBELOPELE_CLINICS[0].id,
        slot: 'Tomorrow at 09:00 AM',
      };
      const clinic = TEBELOPELE_CLINICS.find((c) => c.id === clinicId) || TEBELOPELE_CLINICS[0];
      const slots = getClinicSlots(clinic);
      return {
        ...prev,
        [messageId]: {
          ...current,
          clinicId,
          slot: slots[0] || 'Tomorrow at 08:30 AM',
        },
      };
    });
  };

  const handleSelectSlot = (messageId: string, slot: string) => {
    setInteractiveSelections((prev) => {
      const current = prev[messageId] || {
        serviceId: 'hiv-testing',
        serviceName: 'Confidential HIV Testing & Counselling',
        clinicId: TEBELOPELE_CLINICS[0].id,
        slot: 'Tomorrow at 09:00 AM',
      };
      return {
        ...prev,
        [messageId]: {
          ...current,
          slot,
        },
      };
    });
  };

  const handleResetConfirmation = (messageId: string) => {
    setInteractiveSelections((prev) => {
      const current = prev[messageId];
      if (!current) return prev;
      return {
        ...prev,
        [messageId]: {
          ...current,
          confirmedBooking: undefined,
          confirmedReferral: undefined,
        },
      };
    });
  };

  const handleConfirmReferral = async (messageId: string) => {
    const selection = interactiveSelections[messageId] || {
      serviceId: 'prep-pep-navigation',
      serviceName: 'PrEP & PEP Access Navigation',
      clinicId: TEBELOPELE_CLINICS[0].id,
      slot: 'Tomorrow at 09:00 AM',
    };

    const clinic = TEBELOPELE_CLINICS.find((c) => c.id === selection.clinicId) || TEBELOPELE_CLINICS[0];
    const refCode = `REF-BOTS-${Math.floor(1000 + Math.random() * 9000)}`;

    const today = new Date();
    const validUntilDate = new Date();
    validUntilDate.setDate(today.getDate() + 30);

    const newReferral: ServiceReferral = {
      id: 'ref-' + Date.now(),
      referralCode: refCode,
      serviceTitle: selection.serviceName,
      clinicName: clinic.name,
      clinicAddress: clinic.address,
      issuedDate: today.toISOString().split('T')[0],
      validUntil: validUntilDate.toISOString().split('T')[0],
      status: 'Active',
      referralType:
        selection.serviceId === 'prep-pep-navigation'
          ? 'Clinical Linkage'
          : selection.serviceId === 'general-wellness-ncd'
          ? 'Lab Fast-Track'
          : 'Specialist Consultation',
    };

    // Transition this message's interactive state to Confirmed Referral
    setInteractiveSelections((prev) => ({
      ...prev,
      [messageId]: {
        ...selection,
        confirmedReferral: newReferral,
        confirmedBooking: undefined,
      },
    }));

    if (onReferralConfirmed) {
      onReferralConfirmed(newReferral);
    }
  };

  const handleConfirmAppointment = async (messageId: string) => {
    const selection = interactiveSelections[messageId] || {
      serviceId: 'hiv-testing',
      serviceName: 'Confidential HIV Testing & Counselling',
      clinicId: TEBELOPELE_CLINICS[0].id,
      slot: 'Tomorrow at 09:00 AM',
    };

    const clinic = TEBELOPELE_CLINICS.find((c) => c.id === selection.clinicId) || TEBELOPELE_CLINICS[0];
    const refCode = `TB-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: ServiceBooking = {
      id: 'bk-' + Date.now(),
      referenceCode: refCode,
      serviceId: selection.serviceId,
      serviceTitle: selection.serviceName,
      clinicId: clinic.id,
      clinicName: clinic.name,
      clinicAddress: clinic.address,
      appointmentDate: selection.slot.includes('Saturday') ? 'Saturday morning' : 'Tomorrow',
      timeSlot: selection.slot,
      clientInitialsOrAlias: 'Client',
      contactMethod: 'anonymous_code',
      status: 'Confirmed', // Action Marker: Confirmed
      createdAt: new Date().toISOString(),
    };

    // Transition this message's interactive state to Confirmed
    setInteractiveSelections((prev) => ({
      ...prev,
      [messageId]: {
        ...selection,
        confirmedBooking: newBooking,
      },
    }));

    onBookingConfirmed(newBooking);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Get available slots for a given clinic location based on hours
  const getClinicSlots = (clinic: ClinicLocation) => {
    const hasSaturday = !clinic.hoursSaturday.toLowerCase().includes('closed');
    if (hasSaturday) {
      return [
        'Tomorrow at 08:30 AM',
        'Tomorrow at 10:00 AM',
        'Tomorrow at 01:30 PM',
        'Tomorrow at 03:00 PM',
        'Saturday at 08:30 AM',
        'Saturday at 10:30 AM',
      ];
    }
    return [
      'Tomorrow at 08:30 AM',
      'Tomorrow at 10:00 AM',
      'Tomorrow at 11:30 AM',
      'Tomorrow at 01:30 PM',
      'Tomorrow at 03:00 PM',
    ];
  };

  // Filter clinics based on town filter
  const filteredClinics =
    clinicTownFilter === 'all'
      ? TEBELOPELE_CLINICS
      : TEBELOPELE_CLINICS.filter((c) => c.town.toLowerCase() === clinicTownFilter.toLowerCase());

  // Distinct town list for filter pills
  const availableTowns = ['all', ...Array.from(new Set(TEBELOPELE_CLINICS.map((c) => c.town)))];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[540px] max-w-4xl mx-auto bg-white rounded-md border border-[#7A1A53]/20 shadow-xs overflow-hidden">
      {/* Channel & DPA Status Bar with Tebelopele Plum/Orange Brand Theme */}
      <div className="px-4 py-2 bg-[#FAF7F5] border-b border-[#7A1A53]/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#222220]/75">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-[#7A1A53]" />
          <span className="font-medium">{t.dpaCompliance}</span>
        </div>

        <div className="flex items-center gap-1.5 text-[#E87722] font-semibold">
          <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
          <span>{t.whatsAppBridge}</span>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#FDFBF9]">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isUrgent = msg.isUrgentEscalation;
          const isCounselor = msg.role === 'counselor';
          const isTransition = msg.isTransitionNotice;
          const isWelcomeMsg = msg.id === 'msg-welcome';

          // 1. Transition notice block: "You're now connected with a Tebelopele team member"
          if (isTransition) {
            return (
              <div
                key={msg.id}
                className="my-3 p-3.5 rounded-sm bg-[#7A1A53]/5 border-l-4 border-[#E87722] text-xs space-y-1 animate-fadeIn shadow-2xs"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#E87722]" />
                  <p className="font-semibold text-[#7A1A53] text-xs">{msg.content}</p>
                </div>
                <p className="text-[#222220]/70 text-[11px] pl-4">{t.connectedSubtext}</p>
              </div>
            );
          }

          // 2. Counselor message (human nurse)
          if (isCounselor) {
            return (
              <div key={msg.id} className="flex flex-col items-start max-w-full">
                <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-[#222220]/60">
                  <span className="font-semibold text-[#7A1A53]">{msg.counselorName}</span>
                  <span className="text-[#E87722] font-medium">· Nurse Counselor</span>
                  <span>· {msg.timestamp}</span>
                </div>
                <div className="rounded-sm p-4 text-xs leading-relaxed max-w-[88%] sm:max-w-[80%] bg-white text-[#222220] border border-[#7A1A53]/15 shadow-2xs">
                  {msg.content}
                </div>
              </div>
            );
          }

          const selection = interactiveSelections[msg.id];
          const selectedClinic =
            TEBELOPELE_CLINICS.find((c) => c.id === selection?.clinicId) || TEBELOPELE_CLINICS[0];
          const availableSlots = getClinicSlots(selectedClinic);
          const isBookingConfirmed = !!selection?.confirmedBooking;
          const isReferralConfirmed = !!selection?.confirmedReferral;
          const isConfirmed = isBookingConfirmed || isReferralConfirmed;
          const confirmedBooking = selection?.confirmedBooking;
          const confirmedReferral = selection?.confirmedReferral;
          const currentServiceName = selection?.serviceName || msg.detectedServiceName || 'Confidential Health Service';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-full`}
            >
              {/* Sender label and subtle timestamp */}
              <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-[#222220]/55">
                <span className="font-medium text-[#222220]/80">
                  {isUser ? (language === 'en' ? 'You' : 'Wena') : 'Tebelopele Navigator'}
                </span>
                <span>·</span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message Body: User gets Plum #7A1A53; Assistant gets White with clean border */}
              <div
                className={`rounded-sm px-4 py-3 text-xs leading-relaxed max-w-[92%] sm:max-w-[85%] whitespace-pre-line shadow-2xs ${
                  isUser
                    ? 'bg-[#7A1A53] text-white'
                    : isUrgent
                    ? 'bg-[#B23A3A]/10 text-[#222220] border border-[#B23A3A]/30'
                    : 'bg-white text-[#222220] border border-[#7A1A53]/15'
                }`}
              >
                {/* Brand watermarking on welcome */}
                {isWelcomeMsg && (
                  <div className="mb-2 pb-2 border-b border-[#7A1A53]/10 flex items-center justify-between">
                    <TebelopeleLogo size="sm" variant="horizontal" />
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#E87722] bg-[#E87722]/10 px-2 py-0.5 rounded-xs">
                      Official Health Portal
                    </span>
                  </div>
                )}

                {msg.content}

                {/* If urgent escalation message, render direct emergency call buttons */}
                {isUrgent && (
                  <div className="mt-3 pt-3 border-t border-[#B23A3A]/20 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#B23A3A]" />
                      <span className="font-semibold text-xs text-[#B23A3A]">
                        Emergency medical care required (997)
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href="tel:997"
                        className="px-3 py-1.5 rounded-sm bg-[#B23A3A] text-white font-medium text-xs flex items-center gap-1.5 shadow-xs"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call 997 (Ambulance)</span>
                      </a>
                      <button
                        type="button"
                        onClick={onOpenEmergencyModal}
                        className="px-3 py-1.5 rounded-sm bg-white border border-[#222220]/20 text-[#222220] text-xs font-medium cursor-pointer"
                      >
                        View all emergency numbers
                      </button>
                    </div>
                  </div>
                )}

                {/* Interactive Service Options in Initial Welcome Message */}
                {isWelcomeMsg && (
                  <div className="mt-3.5 pt-3 border-t border-[#7A1A53]/15 space-y-2">
                    <p className="text-[11px] font-semibold text-[#7A1A53]">
                      {language === 'en'
                        ? 'Select a health service to view clinic locations & hours:'
                        : 'Tlhopha tirelo ya botsogo go bona mafelo a ditliliniki le diura:'}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {TEBELOPELE_SERVICES.map((srv) => (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => handleSelectService(srv.id)}
                          className="p-2.5 rounded-sm bg-[#FAF7F5] hover:bg-white border border-[#7A1A53]/15 hover:border-[#E87722] text-left text-xs transition-all flex items-center justify-between cursor-pointer group focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:outline-none shadow-2xs"
                        >
                          <div>
                            <span className="font-semibold text-[#7A1A53] group-hover:text-[#E87722] block leading-snug">
                              {language === 'en' ? srv.titleEn : srv.titleTn}
                            </span>
                            <span className="text-[10px] text-[#222220]/60">
                              {srv.cost} · {srv.durationMinutes} min
                            </span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-[#E87722] shrink-0 ml-1.5 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Interactive Service Location & Time Slot Selection transitioning into Confirmation */}
              {msg.interactiveServiceId && (
                <div className="mt-3 w-full max-w-[94%] sm:max-w-[88%] p-4 bg-white rounded-md border border-[#7A1A53]/20 space-y-3.5 shadow-xs">
                  {isBookingConfirmed && confirmedBooking ? (
                    /* -----------------------------------------------------------
                       CONFIRMATION STATE WITH TEBELOPELE ORANGE/GOLD DELIBERATE DIVIDER
                       ----------------------------------------------------------- */
                    <div className="space-y-3 text-xs text-[#222220] animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-xs">
                          Action Marker: Confirmed & Scheduled
                        </span>
                        <span className="font-mono font-bold text-xs text-[#7A1A53]">
                          {confirmedBooking.referenceCode}
                        </span>
                      </div>

                      <h4 className="font-serif-headline text-base font-semibold text-[#7A1A53]">
                        {t.confirmedBookingBanner}
                      </h4>

                      {/* THE ONE DELIBERATE VISUAL MOMENT:
                          Two short horizontal rules in Tebelopele Orange #E87722 and Sun Gold #FABE28 */}
                      <div
                        className="flex flex-col items-center justify-center gap-1 my-3 select-none"
                        aria-hidden="true"
                      >
                        <span className="w-12 h-0.5 bg-[#E87722] rounded-full" />
                        <span className="w-6 h-0.5 bg-[#FABE28] rounded-full" />
                      </div>

                      {/* Confirmed Appointment Details Card */}
                      <div className="p-3.5 bg-[#FDFBF9] rounded-sm border border-[#7A1A53]/15 space-y-2">
                        <div className="text-xs pb-1 border-b border-[#7A1A53]/10 flex items-center justify-between">
                          <span className="text-[#222220]/60">
                            {language === 'en' ? 'Service confirmed:' : 'Tirelo e e netefaditsweng:'}
                          </span>
                          <span className="font-bold text-[#7A1A53]">{confirmedBooking.serviceTitle}</span>
                        </div>

                        <div className="flex items-start gap-2 pt-1">
                          <MapPin className="w-4 h-4 text-[#E87722] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-[#7A1A53] block">
                              {confirmedBooking.clinicName}
                            </span>
                            <span className="text-[11px] text-[#222220]/70">
                              {confirmedBooking.clinicAddress || 'Tebelopele Centre'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 pt-1 border-t border-[#7A1A53]/10">
                          <Clock className="w-4 h-4 text-[#E87722] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-[#7A1A53] block">
                              {confirmedBooking.timeSlot}
                            </span>
                            <span className="text-[11px] text-[#222220]/70">
                              {language === 'en'
                                ? 'Confidential intake in private room'
                                : 'Puisano ya sephiri mo kamoreng e e faphegileng'}
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#7A1A53]/10 text-center">
                          <span className="text-[11px] text-[#222220]/60 block">
                            {t.referenceCodeLabel}:
                          </span>
                          <span className="font-mono font-bold text-lg text-[#7A1A53] tracking-widest block py-0.5">
                            {confirmedBooking.referenceCode}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-[#222220]/65 text-center">
                        {t.confirmedDividerNote}
                      </p>

                      {/* WhatsApp Bridge Button */}
                      <div className="pt-1 space-y-2">
                        <a
                          href={`https://wa.me/26772395889?text=Dumela%2C+confirming+my+visit+for+${encodeURIComponent(confirmedBooking.serviceTitle)}+with+reference+code+${confirmedBooking.referenceCode}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-3 rounded-sm bg-[#7A1A53] hover:bg-[#E87722] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <MessageCircle className="w-4 h-4 text-emerald-400" />
                          <span>Send Confirmation to WhatsApp Bridge</span>
                          <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleResetConfirmation(msg.id)}
                          className="w-full py-1.5 text-[11px] text-[#7A1A53] hover:text-[#E87722] flex items-center justify-center gap-1 cursor-pointer font-medium"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>
                            {language === 'en' ? 'Change centre or time slot' : 'Fetola lefelo kgotsa nako'}
                          </span>
                        </button>
                      </div>
                    </div>
                  ) : isReferralConfirmed && confirmedReferral ? (
                    /* -----------------------------------------------------------
                       REFERRAL CONFIRMATION STATE WITH UNIQUE DOUBLE-RULE DIVIDER
                       ----------------------------------------------------------- */
                    <div className="space-y-3 text-xs text-[#222220] animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-xs border border-amber-300">
                          Action Marker: Referral Issued & Verified
                        </span>
                        <span className="font-mono font-bold text-xs text-[#7A1A53]">
                          {confirmedReferral.referralCode}
                        </span>
                      </div>

                      <h4 className="font-serif-headline text-base font-semibold text-[#7A1A53]">
                        {language === 'en'
                          ? 'Official Tebelopele Clinical Referral Slip'
                          : 'Walo lwa Kalafi lwa Tebelopele lo lo Netefaditsweng'}
                      </h4>

                      {/* THE ONE DELIBERATE VISUAL MOMENT:
                          Two short horizontal rules in Tebelopele Orange #E87722 and Sun Gold #FABE28 */}
                      <div
                        className="flex flex-col items-center justify-center gap-1 my-3 select-none"
                        aria-hidden="true"
                      >
                        <span className="w-12 h-0.5 bg-[#E87722] rounded-full" />
                        <span className="w-6 h-0.5 bg-[#FABE28] rounded-full" />
                      </div>

                      {/* Confirmed Referral Details Card */}
                      <div className="p-3.5 bg-[#FDFBF9] rounded-sm border border-[#7A1A53]/15 space-y-2">
                        <div className="text-xs pb-1 border-b border-[#7A1A53]/10 flex items-center justify-between">
                          <span className="text-[#222220]/60">
                            {language === 'en' ? 'Clinical service:' : 'Tirelo ya kalafi:'}
                          </span>
                          <span className="font-bold text-[#7A1A53]">{confirmedReferral.serviceTitle}</span>
                        </div>

                        <div className="text-xs pb-1 border-b border-[#7A1A53]/10 flex items-center justify-between">
                          <span className="text-[#222220]/60">
                            {language === 'en' ? 'Referral pathway:' : 'Mofuta wa walo:'}
                          </span>
                          <span className="font-semibold text-[#E87722] bg-[#FAF7F5] px-2 py-0.5 rounded-xs border border-[#7A1A53]/15">
                            {confirmedReferral.referralType}
                          </span>
                        </div>

                        <div className="flex items-start gap-2 pt-1">
                          <MapPin className="w-4 h-4 text-[#E87722] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-[#7A1A53] block">
                              {confirmedReferral.clinicName}
                            </span>
                            <span className="text-[11px] text-[#222220]/70">
                              {confirmedReferral.clinicAddress}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 pt-1 border-t border-[#7A1A53]/10">
                          <Clock className="w-4 h-4 text-[#E87722] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-[#7A1A53] block">
                              {language === 'en' ? 'Validity Period' : 'Nako e e letleletsweng'}
                            </span>
                            <span className="text-[11px] text-[#222220]/70">
                              {language === 'en'
                                ? `Issued on ${confirmedReferral.issuedDate} · Valid for 30 days until ${confirmedReferral.validUntil}`
                                : `E ntshitswe ka ${confirmedReferral.issuedDate} · E fela ka ${confirmedReferral.validUntil}`}
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#7A1A53]/10 text-center">
                          <span className="text-[11px] text-[#222220]/60 block">
                            {language === 'en' ? 'Referral Voucher Code' : 'Khoutu ya Walo lwa Kalafi'}:
                          </span>
                          <span className="font-mono font-bold text-lg text-[#7A1A53] tracking-widest block py-0.5">
                            {confirmedReferral.referralCode}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-[#222220]/65 text-center">
                        {language === 'en'
                          ? 'Present this digital referral voucher at triage or reception for expedited, confidential intake. Protected under Botswana Data Protection Act.'
                          : 'Bontsha khoutu e ya walo lwa kalafi fa o goroga kwa tliliniking go thusiwa ka bofefo le sephiri.'}
                      </p>

                      {/* WhatsApp Bridge Button */}
                      <div className="pt-1 space-y-2">
                        <a
                          href={`https://wa.me/26772395889?text=Dumela%2C+here+is+my+Tebelopele+referral+code+${confirmedReferral.referralCode}+for+${encodeURIComponent(confirmedReferral.serviceTitle)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-3 rounded-sm bg-[#7A1A53] hover:bg-[#E87722] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <MessageCircle className="w-4 h-4 text-emerald-400" />
                          <span>Save Referral to WhatsApp Bridge</span>
                          <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleResetConfirmation(msg.id)}
                          className="w-full py-1.5 text-[11px] text-[#7A1A53] hover:text-[#E87722] flex items-center justify-center gap-1 cursor-pointer font-medium"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>
                            {language === 'en' ? 'Change centre or service' : 'Fetola lefelo kgotsa tirelo'}
                          </span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* -----------------------------------------------------------
                       DYNAMICALLY DETECTED SERVICE & INTERACTIVE CLINIC BUTTONS
                       WITH AVAILABILITY HOURS AS SUB-LABELS
                       ----------------------------------------------------------- */
                    <div className="space-y-3.5">
                      {/* Detected Service Badge & Interactive Switcher */}
                      <div className="space-y-2 border-b border-[#7A1A53]/15 pb-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-[#7A1A53] bg-[#FAF7F5] px-2.5 py-1 rounded-sm border border-[#7A1A53]/20 shadow-2xs">
                              {language === 'en' ? 'Selected Service:' : 'Tirelo e o e tlhophileng:'} {currentServiceName}
                            </span>
                            <span className="text-[10px] text-[#E87722] font-bold uppercase tracking-wider">Free / Mahala</span>
                          </div>
                          <span className="text-[10px] text-[#7A1A53] font-medium">
                            {language === 'en' ? 'Tap clinic to select hours' : 'Tobetsa tliliniki go tlhopha diura'}
                          </span>
                        </div>

                        {/* Quick Service Switcher Chips in Tebelopele Brand Colors */}
                        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                          <span className="text-[10px] text-[#222220]/55 shrink-0">
                            {language === 'en' ? 'Switch service:' : 'Fetola tirelo:'}
                          </span>
                          {TEBELOPELE_SERVICES.map((srv) => {
                            const isCurrent = (selection?.serviceId || msg.interactiveServiceId) === srv.id;
                            const title = language === 'en' ? srv.titleEn.split('(')[0].trim() : srv.titleTn.split('(')[0].trim();
                            return (
                              <button
                                key={srv.id}
                                type="button"
                                onClick={() => handleSelectService(srv.id, msg.id)}
                                className={`text-[10px] px-2.5 py-1 rounded-xs transition-colors shrink-0 cursor-pointer ${
                                  isCurrent
                                    ? 'bg-[#7A1A53] text-white font-semibold'
                                    : 'bg-[#FAF7F5] hover:bg-white border border-[#7A1A53]/15 text-[#222220]'
                                }`}
                              >
                                {title}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Clinic Location Buttons with Availability Hours as Sub-Labels */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="block text-xs font-semibold text-[#7A1A53]">
                            {language === 'en'
                              ? 'Interactive clinic location options (tap to choose):'
                              : 'Mafelo a ditliliniki a o ka a tlhophang (tobetsa go tlhopha):'}
                          </label>

                          {/* Quick Town Filter Pills */}
                          <div className="flex items-center gap-1 text-[10px]">
                            <span className="text-[#222220]/50">Town:</span>
                            <select
                              value={clinicTownFilter}
                              onChange={(e) => setClinicTownFilter(e.target.value)}
                              className="bg-white border border-[#7A1A53]/25 rounded-xs text-[10px] px-2 py-0.5 text-[#7A1A53] font-medium focus:outline-hidden focus:border-[#E87722]"
                            >
                              <option value="all">All Centres ({TEBELOPELE_CLINICS.length})</option>
                              {availableTowns.filter((t) => t !== 'all').map((town) => (
                                <option key={town} value={town}>
                                  {town}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* List of Interactive Clinic Location Buttons */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {filteredClinics.map((clinic) => {
                            const isSelected = (selection?.clinicId || TEBELOPELE_CLINICS[0].id) === clinic.id;
                            const isSaturdayOpen = !clinic.hoursSaturday.toLowerCase().includes('closed');

                            return (
                              <button
                                key={clinic.id}
                                type="button"
                                onClick={() => handleSelectClinic(msg.id, clinic.id)}
                                aria-pressed={isSelected}
                                className={`p-3 text-left rounded-sm border transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:outline-none flex flex-col justify-between ${
                                  isSelected
                                    ? 'border-[#7A1A53] bg-[#FAF7F5] text-[#7A1A53] shadow-xs ring-1 ring-[#7A1A53]'
                                    : 'border-[#7A1A53]/15 bg-white hover:bg-[#FAF7F5]/60 text-[#222220]'
                                }`}
                              >
                                <div>
                                  {/* Primary Header: Town Badge & Selection Indicator */}
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-bold text-[#7A1A53] flex items-center gap-1.5">
                                      <MapPin className="w-3.5 h-3.5 text-[#E87722] shrink-0" />
                                      <span>{clinic.town}</span>
                                    </span>
                                    {isSelected ? (
                                      <span className="flex items-center gap-1 text-[10px] font-bold text-[#7A1A53] bg-[#7A1A53]/10 px-1.5 py-0.5 rounded-xs">
                                        <Check className="w-3 h-3 text-[#7A1A53]" />
                                        <span>Selected</span>
                                      </span>
                                    ) : (
                                      <span className="w-3.5 h-3.5 rounded-full border border-[#7A1A53]/30" />
                                    )}
                                  </div>

                                  {/* Clinic Full Name & Address Sub-Labels */}
                                  <p className="text-[11px] font-semibold text-[#7A1A53] leading-tight mb-1">
                                    {clinic.name}
                                  </p>
                                  <p className="text-[10px] text-[#222220]/65 leading-tight mb-2 line-clamp-1">
                                    {clinic.address}
                                  </p>

                                  {/* Availability Hours as Prominent Sub-Labels */}
                                  <div className="space-y-1 text-[11px] text-[#222220]/75 border-t border-[#7A1A53]/10 pt-1.5">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[#222220]/60 text-[10px] flex items-center gap-1">
                                        <Clock className="w-2.5 h-2.5 text-[#E87722]" />
                                        <span>{language === 'en' ? 'Weekdays:' : 'Mmantaga – Labotlhano:'}</span>
                                      </span>
                                      <span className="font-medium text-[#7A1A53] text-[10px]">
                                        {clinic.hoursWeekdays}
                                      </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                      <span className="text-[#222220]/60 text-[10px] flex items-center gap-1">
                                        <Calendar className="w-2.5 h-2.5 text-[#E87722]" />
                                        <span>{language === 'en' ? 'Saturday:' : 'Matlhatso:'}</span>
                                      </span>
                                      <span
                                        className={`font-semibold text-[10px] ${
                                          isSaturdayOpen ? 'text-emerald-700' : 'text-[#222220]/50'
                                        }`}
                                      >
                                        {clinic.hoursSaturday}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {/* Intake Status & Phone Sub-Label */}
                                <div className="mt-2.5 pt-1.5 border-t border-[#7A1A53]/10 flex items-center justify-between text-[10px]">
                                  <span className="text-[#E87722] font-semibold">
                                    {clinic.walkInAccepted
                                      ? language === 'en'
                                        ? 'Walk-ins accepted'
                                        : 'O ka itekela fela'
                                      : language === 'en'
                                      ? 'Appointment booking'
                                      : 'Peeletso ya nako'}
                                  </span>
                                  <span className="text-[#222220]/50">{clinic.phone}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 2. Respective Tappable Time Slot Buttons for the Selected Clinic */}
                      <div className="space-y-1.5 pt-2 border-t border-[#7A1A53]/10">
                        <div className="flex items-center justify-between">
                          <label className="block text-[11px] font-semibold text-[#7A1A53]">
                            {language === 'en'
                              ? `Available time slots for ${selectedClinic.name}:`
                              : `Dinako tse di teng kwa ${selectedClinic.name}:`}
                          </label>
                          <span className="text-[10px] text-[#222220]/60">
                            {selectedClinic.hoursSaturday.toLowerCase().includes('closed')
                              ? language === 'en'
                                ? 'Weekdays only'
                                : 'Mmantaga – Labotlhano fela'
                              : language === 'en'
                              ? 'Weekdays & Saturday'
                              : 'Mmantaga – Matlhatso'}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {availableSlots.map((slot) => {
                            const isSlotSelected = (selection?.slot || availableSlots[0]) === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => handleSelectSlot(msg.id, slot)}
                                className={`px-2.5 py-1.5 rounded-sm text-xs font-medium border transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:outline-none ${
                                  isSlotSelected
                                    ? 'bg-[#7A1A53] text-white border-[#7A1A53] font-semibold shadow-2xs'
                                    : 'bg-white text-[#222220] border-[#7A1A53]/20 hover:bg-[#FAF7F5]'
                                }`}
                              >
                                <Clock className="w-3 h-3 inline mr-1 text-[#E87722]" />
                                <span>{slot}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 3. Action Available Moment: Confirm Appointment or Issue Digital Referral */}
                      <div className="pt-2 border-t border-[#7A1A53]/10 flex flex-col sm:flex-row gap-2">
                        <button
                          type="button"
                          onClick={() => handleConfirmAppointment(msg.id)}
                          className="flex-1 py-2.5 px-4 rounded-sm bg-[#E87722] hover:bg-[#d06416] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:outline-none"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>
                            {language === 'en'
                              ? `Confirm appointment (${selection?.slot || availableSlots[0]})`
                              : `Netefatsa nako (${selection?.slot || availableSlots[0]})`}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleConfirmReferral(msg.id)}
                          className="py-2.5 px-3.5 rounded-sm bg-white hover:bg-[#FAF7F5] border border-[#7A1A53]/30 hover:border-[#7A1A53] text-[#7A1A53] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs focus-visible:ring-2 focus-visible:ring-[#7A1A53] focus-visible:outline-none"
                          title={language === 'en' ? 'Generate official digital referral voucher' : 'Kopa walo lwa kalafi lwa tliliniki'}
                        >
                          <FileText className="w-3.5 h-3.5 text-[#7A1A53]" />
                          <span>
                            {language === 'en' ? 'Issue Referral Slip' : 'Kopa Walo lwa Kalafi'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-[#222220]/60 text-xs px-2 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E87722] animate-ping" />
            <span>
              {language === 'en'
                ? 'Tebelopele Navigator is responding...'
                : 'Mokaedi o a araba...'}
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested question chips (strictly sentence case) */}
      <div className="px-4 py-2 bg-[#FAF7F5] border-t border-[#7A1A53]/10 overflow-x-auto">
        <div className="flex items-center gap-2 whitespace-nowrap text-xs">
          {activeSuggestions.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(prompt)}
              className="px-3 py-1.5 rounded-sm bg-white hover:bg-[#FAF7F5] border border-[#7A1A53]/20 text-[#7A1A53] font-medium text-xs transition-colors shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:outline-none shadow-2xs"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form & Quiet Action Row */}
      <div className="p-3 sm:p-4 bg-white border-t border-[#7A1A53]/15">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex gap-2"
        >
          <textarea
            rows={1}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t.chatPlaceholder}
            className="flex-1 resize-none rounded-sm border border-[#7A1A53]/25 p-2.5 text-xs text-[#222220] placeholder:text-[#222220]/40 focus:outline-hidden focus:border-[#E87722] leading-normal"
          />

          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="px-4 py-2 rounded-sm bg-[#7A1A53] hover:bg-[#E87722] disabled:bg-[#222220]/10 disabled:text-[#222220]/40 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#E87722] focus-visible:outline-none shadow-2xs"
          >
            <Send className="w-3.5 h-3.5 inline mr-1" />
            <span>{t.sendMessage}</span>
          </button>
        </form>

        <div className="flex items-center justify-between text-[11px] text-[#222220]/55 mt-2 px-1">
          <span>{t.anonymousGuarantee}</span>
          <button
            type="button"
            onClick={onOpenHandover}
            className="text-[#E87722] hover:text-[#7A1A53] hover:underline font-semibold cursor-pointer"
          >
            {t.talkToPerson}
          </button>
        </div>
      </div>
    </div>
  );
};
