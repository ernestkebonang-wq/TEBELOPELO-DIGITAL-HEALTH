import React, { useState } from 'react';
import { Language } from '../types';
import { TebelopeleLogo } from './TebelopeleLogo';
import { 
  ShieldCheck, 
  HeartHandshake, 
  Award, 
  Users, 
  ArrowLeft, 
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  Search,
  Syringe,
  AlertOctagon,
  Clock,
  MapPin,
  Phone,
  Sparkles
} from 'lucide-react';

interface AboutTebelopeleViewProps {
  language: Language;
  onBackToNavigator: () => void;
}

interface FAQItem {
  id: string;
  category: 'services' | 'privacy' | 'prep' | 'emergency' | 'access';
  questionEn: string;
  questionTn: string;
  answerEn: string;
  answerTn: string;
  highlightsEn?: string[];
  highlightsTn?: string[];
  icon: React.ReactNode;
}

/**
 * Visually Contained FAQ Accordion Component
 * Uses the Tebelopele brand color palette:
 * - Primary text and accents: #16324F
 * - Background: #F3F1EC
 * - Warm Gold / Amber highlight: #C68A2E
 */
export const AboutTebelopeleFAQ: React.FC<{ language: Language }> = ({ language }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>('faq-1');

  const faqItems: FAQItem[] = [
    {
      id: 'faq-1',
      category: 'services',
      questionEn: 'What health services are offered at Tebelopele Wellness Centres?',
      questionTn: 'Ke ditirelo dife tsa botsogo tse di bonwang kwa ditliliniking tsa Tebelopele?',
      answerEn: 'Tebelopele provides integrated primary healthcare and sexual reproductive health services across 18 centres in Botswana. These include rapid confidential HIV screening, Oral PrEP and Long-Acting Injectable PrEP (CAB-LA), emergency Post-Exposure Prophylaxis (PEP), syndromic STI screening & treatment, modern family planning and dual protection, TB triage & preventative therapy (TPT), non-communicable disease screening (Blood Pressure & Glucose), and supportive psychosocial counselling.',
      answerTn: 'Tebelopele e fana ka ditirelo tse di kopantsweng tsa botsogo le tsa kamano ya bong mo ditliliniking tse 18 mo Botswana. Di akaretsa tlhatlhobo ya sephiri ya HIV, PrEP ya dipilisi le ya meento ya nako e telele (CAB-LA), PEP ya potlako, kalafi ya malwetse a tlhakanelodikobo (STIs), dithulaganyo tsa thibelapelegi, titeko ya TB le melemo ya tshireletso, le tekanyetso ya madi le sukiri mo mmeleng.',
      highlightsEn: [
        'Free rapid HIV screening with same-day confidential results',
        'Long-Acting Injectable PrEP (CAB-LA) and daily oral PrEP options',
        'Syndromic STI care, pregnancy testing, and modern contraception',
        'TB screening and preventative therapy (TPT)'
      ],
      highlightsTn: [
        'Tlhatlhobo ya bofefo ya HIV ka dipholo tsa letsatsi leo',
        'Meento ya PrEP (CAB-LA) le dipilisi tsa letsatsi le letsatsi',
        'Kalafi ya malwetse a dikobo le dithuso tsa thibelapelegi',
        'Titeko ya kgotlholo e tona (TB) le melemo ya tshireletso'
      ],
      icon: <HelpCircle className="w-4 h-4 text-[#16324F]" />
    },
    {
      id: 'faq-2',
      category: 'privacy',
      questionEn: 'Do I need an Omang (National ID) or passport to receive care at Tebelopele?',
      questionTn: 'A ke tlhoka Omang kgotsa passport go ka bona thuso ya kalafi kwa Tebelopele?',
      answerEn: 'Strictly NO. Tebelopele operates under the Botswana Data Protection Act with a strict zero-Omang policy. You do not need an Omang, passport, residence permit, or any identity card to receive testing, counselling, PrEP, PEP, or sexual health care. Clients may use an alias, initials, or an anonymous booking code.',
      answerTn: 'Nnyaa le eseng. Tebelopele e sala morago molao wa Botswana Data Protection Act mme ga e kope Omang. Ga go tlhokege Omang, lokwalo lwa mesepele (passport), kgotsa sepe sa boitshupo go bona ditirelo tsa botsogo. O ka dirisa leina la itirelo kgotsa khoutu ya sephiri fela.',
      highlightsEn: [
        '100% anonymous & confidential client intake',
        'Zero requirement to present Omang or national ID',
        'Acoustically isolated private consultation rooms ensuring total privacy'
      ],
      highlightsTn: [
        'Ditirelo tsa sephiri se se feletseng kwantle ga go botswa boitshupo',
        'Ga o tlhoke go supa Omang le e seng',
        'Diphaposi tsa sephiri tse di sireletsegileng'
      ],
      icon: <ShieldCheck className="w-4 h-4 text-[#16324F]" />
    },
    {
      id: 'faq-3',
      category: 'services',
      questionEn: 'Are Tebelopele consultations, tests, and medications really 100% free of charge?',
      questionTn: 'A mme ruri ditirelo le melemo ya Tebelopele ke tsa mahala ka botlalo?',
      answerEn: 'Yes. All consultations, rapid tests, condoms, PrEP medications, PEP courses, STI treatments, and health screenings at all 18 Tebelopele Wellness Centres are 100% free of charge to all community members, made possible through partnerships with the Ministry of Health and Wellness (MoHW), PEPFAR, USAID, and ACHAP Global Fund.',
      answerTn: 'Ee ruri. Ditlhatlhobo tsotlhe, dipilisi le meento ya PrEP, PEP, melemo ya STIs, le dikgakololo tsa baoki kwa mafelong a le 18 a Tebelopele ke tsa mahala ka botlalo ka tshegetso ya Lephata la Botsogo (MoHW), PEPFAR, USAID le ACHAP.',
      highlightsEn: [
        'Zero consultation fees, prescription charges, or clinic card costs',
        'Accessible to youth, men, women, and non-citizens alike',
        'Supported by national public health partnerships'
      ],
      highlightsTn: [
        'Ga go rekwisewe sepe, ga go madi a karata kgotsa a ngaka',
        'E bulegetse banana, banna, bomme le batho ba dinaga tse dingwe',
        'E emetswe ka botlalo ke ditumalano tsa botsogo jwa setshaba'
      ],
      icon: <HeartHandshake className="w-4 h-4 text-[#C68A2E]" />
    },
    {
      id: 'faq-4',
      category: 'prep',
      questionEn: 'How does Long-Acting Injectable PrEP (CAB-LA) work and where is it available?',
      questionTn: 'Meento ya PrEP (CAB-LA) e bereka jang mme e bonwa kae?',
      answerEn: 'Injectable PrEP uses Cabotegravir (CAB-LA), an intramuscular injection administered once every 2 months (bimonthly) following an initial baseline negative test. It delivers continuous, high-efficacy protection against HIV without the burden of daily pills. It is currently available at 7 Tebelopele centres: Gaborone (G-West Phase 1), Molepolole, Palapye, Serowe, Letlhakane, Francistown, and Maun.',
      answerTn: 'Moento wa PrEP o dirisa molemo wa Cabotegravir (CAB-LA) o o tsenngwang mo lesheng gangwe morago ga dikgwedi tse pedi morago ga titeko ya HIV. O fa tshireletso e e kwa godimo kwantle ga go nwa dipilisi letsatsi le letsatsi. O bonwa mo ditoropong tse di supa: Gaborone, Molepolole, Palapye, Serowe, Letlhakane, Francistown le Maun.',
      highlightsEn: [
        'Administered once every 2 months (6 injections per year)',
        'Eliminates pill fatigue and anxiety regarding missed doses',
        'Discreet, confidential clinical administration'
      ],
      highlightsTn: [
        'Moento gangwe mo dikgweding tse 2 (ga 6 ka ngwaga)',
        'Ga o tlhoke go nwa dipilisi letsatsi le letsatsi',
        'E sireletsegile e bile ke ya sephiri se se tiileng'
      ],
      icon: <Syringe className="w-4 h-4 text-[#16324F]" />
    },
    {
      id: 'faq-5',
      category: 'emergency',
      questionEn: 'What is Tebelopele’s protocol for Post-GBV Care and emergency exposure (PEP)?',
      questionTn: 'Tebelopele e tlamela jang motho yo o lebaganeng le tirisodikgoka (GBV) kgotsa kotsi ya mogare (PEP)?',
      answerEn: 'Tebelopele treats Post-GBV care and sexual assault as acute clinical emergencies. Clients receive emergency Post-Exposure Prophylaxis (PEP within 72 hours of potential exposure), emergency contraception (within 120 hours), preventative STI treatment, empathetic trauma-informed counseling, and expedited clinical linkages without requiring police reports or Omang.',
      answerTn: 'Seemo sa GBV se tseelwa kwa godimo ka bofefo jo bo tlhokegang. Motho o newa PEP ya potlako pele ga diura tse 72 di fela, thibelapelegi ya potlako (pele ga diura tse 120), kalafi ya go thibela STIs, le kgakololo e e ritibatsang maikutlo kwa ntle ga go tlhoka pego ya sepodisi kgotsa Omang.',
      highlightsEn: [
        'PEP must be initiated within 72 hours of exposure',
        'Emergency contraception effective up to 120 hours',
        'Acoustically isolated private consultation rooms',
        'Immediate referral or 997 ambulance coordination if physically injured'
      ],
      highlightsTn: [
        'PEP e tshwanetse go simololwa pele ga diura tse 72',
        'Thibelapelegi ya potlako pele ga diura tse 120',
        'Diphaposi tsa sephiri se se babalesegileng',
        'Thulaganyo ya potlako ya bophepa kgotsa 997 fa go na le dikobalo'
      ],
      icon: <AlertOctagon className="w-4 h-4 text-[#16324F]" />
    },
    {
      id: 'faq-6',
      category: 'access',
      questionEn: 'Can I visit a clinic as a walk-in without booking an appointment?',
      questionTn: 'A nka itekela fela kwa tliliniking kwantle ga go beela nako pele?',
      answerEn: 'Yes! Walk-in clients are always welcome at all 18 Tebelopele Wellness Centres during weekday hours (07:30 – 16:30) and Saturday mornings (08:00 – 12:30). If you prefer expedited intake, you can also generate a confidential reference code online or reschedule directly in the portal.',
      answerTn: 'Ee! O ka itekela fela kwa go nngwe le nngwe ya ditliliniki tse 18 tsa Tebelopele ka nako ya tiro (07:30 – 16:30 Mmantaga go ya Labotlhano) le Matlhatso mo mosong (08:00 – 12:30). Fa o batla go bona thuso ka pela, o ka itirela khoutu ya peeletso ya nako mo maranyaneng.',
      highlightsEn: [
        'Monday to Friday: 07:30 – 16:30 nationwide',
        'Saturday Morning Clinic: 08:00 – 12:30 for working individuals',
        'Optional online booking with 1-click reschedule or cancellation'
      ],
      highlightsTn: [
        'Mmantaga go ya Labotlhano: 07:30 – 16:30 naga ka bophara',
        'Matlhatso mo mosong: 08:00 – 12:30',
        'Peeletso ya nako mo maranyaneng le kgonagalo ya go fetola nako'
      ],
      icon: <Clock className="w-4 h-4 text-[#16324F]" />
    },
    {
      id: 'faq-7',
      category: 'access',
      questionEn: 'Where are the 18 Tebelopele Wellness Centres located across Botswana?',
      questionTn: 'Dintlha tse 18 tsa Tebelopele di bonwa kae mo Botswana?',
      answerEn: 'Tebelopele operates 18 permanent facilities in urban centres, major towns, and rural districts: Gaborone (Main Centre in G-West Phase 1 & BBS Mall), Francistown (Blue Jacket St), Molepolole (Borakalalo Ward), Kanye (Makaba Ward), Lobatse, Jwaneng, Palapye, Serowe, Mahalapye, Selebi Phikwe, Letlhakane, Maun, Kasane, Ghanzi, Tsabong, Charleshill, and Gumare.',
      answerTn: 'Tebelopele e na le mafelo a le 18 mo ditoropong le metsing: Gaborone (G-West Phase 1 & BBS Mall), Francistown, Molepolole, Kanye, Lobatse, Jwaneng, Palapye, Serowe, Mahalapye, Selebi Phikwe, Letlhakane, Maun, Kasane, Ghanzi, Tsabong, Charleshill, le Gumare.',
      highlightsEn: [
        'Covering South East, Central, North East, North West, Kweneng, and Kgalagadi districts',
        'Strategic rural, peri-urban, and urban locations',
        'Integrated with the Ministry of Health primary referral network'
      ],
      highlightsTn: [
        'E anamye le dikgaolo tsotlhe tsa Botswana',
        'E gaufi le baagi mo metseng le ditoropong',
        'E tshwaragane le ditiro tsa Lephata la Botsogo'
      ],
      icon: <MapPin className="w-4 h-4 text-[#16324F]" />
    },
    {
      id: 'faq-8',
      category: 'access',
      questionEn: 'How can I speak directly with a Tebelopele nurse or counselor right now?',
      questionTn: 'Nka bua jang le mooki kgotsa mogakolodi wa Tebelopele gone jaanong?',
      answerEn: 'You can reach Tebelopele through multiple free and confidential channels: Call our Toll-Free Helpline at 0800 600 700 (free from BTC, Mascom, and Orange), call the Gaborone Headquarters at (+267) 395 8014 / 395 8898, connect directly through the WhatsApp Bridge (+267 72395889), or click "Talk to a person" in this web platform for immediate human escalation.',
      answerTn: 'O ka buisana le rona mahala ka ditsela tse di farologaneng: Leletsa mogala wa mahala wa 0800 600 700 (BTC, Mascom, Orange), letsetsa Ofisi Kgolo ka (+267) 395 8014, dirisa WhatsApp Bridge (+267 72395889), kgotsa o tobetse "Bua le motho" mo sefaleng se sa maranyane.',
      highlightsEn: [
        'National Toll-Free: 0800 600 700 (Free of charge)',
        'WhatsApp Helpline: (+267) 72 395 889',
        'Dedicated human counselor handover with 5-minute triage SLA'
      ],
      highlightsTn: [
        'Mogala wa mahala: 0800 600 700',
        'WhatsApp ya Thuso: (+267) 72 395 889',
        'Kgokagano ya bofefo le mogakolodi wa motho'
      ],
      icon: <Phone className="w-4 h-4 text-[#C68A2E]" />
    }
  ];

  // Filtering
  const filteredFaqs = faqItems.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesCategory;

    const question = language === 'en' ? item.questionEn.toLowerCase() : item.questionTn.toLowerCase();
    const answer = language === 'en' ? item.answerEn.toLowerCase() : item.answerTn.toLowerCase();
    return matchesCategory && (question.includes(query) || answer.includes(query));
  });

  const categories = [
    { id: 'all', labelEn: 'All Questions', labelTn: 'Dipotso Tsotlhe' },
    { id: 'services', labelEn: 'Health Services', labelTn: 'Ditirelo tsa Botsogo' },
    { id: 'privacy', labelEn: 'Privacy & Omang', labelTn: 'Sephiri le Omang' },
    { id: 'prep', labelEn: 'Injectable PrEP', labelTn: 'Meento ya PrEP' },
    { id: 'emergency', labelEn: 'Post-GBV & PEP', labelTn: 'GBV le PEP' },
    { id: 'access', labelEn: 'Centres & Hours', labelTn: 'Mafelo le Diura' },
  ];

  const toggleAccordion = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="rounded-lg border-2 border-[#16324F]/20 bg-[#F3F1EC] p-5 sm:p-7 shadow-xs space-y-6">
      {/* FAQ Header using #16324F and #C68A2E */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#16324F]/15 pb-4">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C68A2E]" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#16324F] bg-[#16324F]/10 px-2 py-0.5 rounded-xs">
              {language === 'en' ? 'Frequently Asked Questions' : 'Dipotso tse di Botswang Gantsi'}
            </span>
          </div>
          <h2 className="font-serif-headline text-lg sm:text-2xl font-bold text-[#16324F]">
            {language === 'en' ? 'Common Questions About Tebelopele Services' : 'Dikarabo tsa Ditirelo tsa Tebelopele'}
          </h2>
          <p className="text-xs text-[#16324F]/75 mt-0.5 max-w-2xl leading-relaxed">
            {language === 'en'
              ? 'Find quick, confidential answers about free health check-ups, zero-Omang privacy, Injectable PrEP, and clinic access across Botswana.'
              : 'Bona dikarabo tsa bofefo ka ditirelo tsa mahala, tshireletso ya sephiri ya go tlhoka Omang, le meento ya PrEP mo Botswana.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#16324F] bg-white px-3 py-1.5 rounded-sm border border-[#16324F]/20 self-start sm:self-auto shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#C68A2E]" />
          <span>{language === 'en' ? '100% Free & Confidential' : 'Mahala le Sephiri'}</span>
        </div>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="space-y-3">
        {/* Search bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#16324F]/60 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'en' ? 'Search questions (e.g. Omang, Injectable PrEP, PEP, fees, centres)...' : 'Batla dipotso (sekai: Omang, meento ya PrEP, nako, ditliliniki)...'}
            className="w-full pl-9 pr-4 py-2.5 rounded-sm border border-[#16324F]/25 bg-white text-xs text-[#16324F] placeholder-[#16324F]/50 focus:outline-none focus:ring-2 focus:ring-[#16324F]/30 shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#16324F]/60 hover:text-[#16324F] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xs text-[11px] font-semibold transition-all shrink-0 cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-[#16324F] text-white shadow-2xs'
                  : 'bg-white border border-[#16324F]/20 text-[#16324F] hover:bg-[#F3F1EC]'
              }`}
            >
              {language === 'en' ? cat.labelEn : cat.labelTn}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion FAQ List */}
      <div className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-md border border-[#16324F]/20 space-y-2">
            <HelpCircle className="w-8 h-8 text-[#16324F]/40 mx-auto" />
            <p className="text-xs text-[#16324F]/75">
              {language === 'en' ? 'No matching questions found.' : 'Ga go na dipotso tse di tshwanang le tseo.'}
            </p>
            <button
              type="button"
              onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}
              className="text-xs font-bold text-[#C68A2E] hover:underline cursor-pointer"
            >
              {language === 'en' ? 'Reset search and view all' : 'Bontsha tsotlhe gape'}
            </button>
          </div>
        ) : (
          filteredFaqs.map((faq) => {
            const isExpanded = expandedId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-white rounded-md border border-[#16324F]/20 overflow-hidden transition-all shadow-2xs hover:border-[#16324F]/40"
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleAccordion(faq.id)}
                  className="w-full p-4 text-left flex items-start justify-between gap-3 cursor-pointer hover:bg-[#F3F1EC]/30 transition-colors"
                  aria-expanded={isExpanded}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 rounded-xs bg-[#F3F1EC] border border-[#16324F]/15 shrink-0 mt-0.5">
                      {faq.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-xs sm:text-sm text-[#16324F] leading-snug">
                        {language === 'en' ? faq.questionEn : faq.questionTn}
                      </h3>
                      <span className="text-[10px] text-[#C68A2E] uppercase font-semibold tracking-wider block mt-0.5">
                        {faq.category.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className={`p-1 rounded-full text-[#16324F] transition-transform duration-200 shrink-0 ${isExpanded ? 'rotate-180 text-[#C68A2E]' : ''}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {/* Accordion Content */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-[#16324F]/15 bg-[#F3F1EC]/40 text-xs text-[#16324F]/90 space-y-3 animate-fadeIn">
                    <p className="leading-relaxed">
                      {language === 'en' ? faq.answerEn : faq.answerTn}
                    </p>

                    {/* Key Highlights Bullet points */}
                    {faq.highlightsEn && (
                      <div className="p-3 rounded-xs bg-white border border-[#16324F]/15 space-y-1.5">
                        <span className="font-bold text-[11px] text-[#16324F] block">
                          {language === 'en' ? 'Key Takeaways:' : 'Dintlha tsa Botlhokwa:'}
                        </span>
                        <ul className="space-y-1 text-[11px] text-[#16324F]/85">
                          {(language === 'en' ? faq.highlightsEn : faq.highlightsTn || []).map((highlight, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-[#C68A2E] font-bold">✓</span>
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Hotline Support Box inside the FAQ Panel */}
      <div className="p-4 rounded-md bg-[#16324F] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div>
          <h4 className="font-bold text-xs sm:text-sm text-[#C68A2E]">
            {language === 'en' ? 'Have a question not covered here?' : 'A o na le potso e nngwe gape?'}
          </h4>
          <p className="text-[11px] text-white/85 mt-0.5">
            {language === 'en'
              ? 'Our health counselors are available for confidential, free phone and online guidance.'
              : 'Bagakolodi ba rona ba botsogo ba emetse go go tlamela ka sephiri le mahala.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="tel:0800600700"
            className="px-3.5 py-1.5 rounded-sm bg-[#C68A2E] hover:bg-[#b07823] text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>0800 600 700</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export const AboutTebelopeleView: React.FC<AboutTebelopeleViewProps> = ({
  language,
  onBackToNavigator,
}) => {
  return (
    <div className="space-y-6">
      {/* Top back navigation bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToNavigator}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white border border-[#16324F]/20 text-[#16324F] hover:bg-[#F3F1EC] text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#C68A2E]" />
          <span>{language === 'en' ? 'Back to Health Navigator' : 'Boela kwa Kaelong'}</span>
        </button>
        <span className="text-[11px] text-[#16324F]/60">
          Institutional Governance &amp; Trust Context
        </span>
      </div>

      {/* 
        VISUALLY CONTAINED "ABOUT TEBELOPELE" PANEL:
        Contained by a clear visual boundary (a distinct card with its own background)
        so Tebelopele's own yellow/orange brand treatment is applied ONLY inside this section,
        and never bleeds into or clashes with the app's primary interface palette (#16324F / #F3F1EC / #C68A2E).
      */}
      <div className="rounded-lg border-2 border-[#E87722]/30 bg-[#FFFDF9] shadow-sm overflow-hidden">
        {/* Contained Header Banner with Tebelopele Yellow/Orange/Plum Identity */}
        <div className="bg-gradient-to-r from-[#7A1A53] via-[#E87722] to-[#FABE28] p-6 sm:p-8 text-white">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-semibold text-white">
              <TebelopeleLogo size="sm" variant="mark" />
              <span>{language === 'en' ? 'About Tebelopele Wellness Centre (TWC)' : 'Ka ga Tebelopele Wellness Centre'}</span>
            </div>

            <h1 className="font-serif-headline text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {language === 'en'
                ? 'Over Two Decades of Integrated Community Health Leadership'
                : 'Dingwaga tse di Fetang Masome a Mabedi tsa Boeteledipele jwa Botsogo'}
            </h1>

            <p className="text-sm sm:text-base text-white/95 leading-relaxed max-w-2xl font-medium">
              {language === 'en'
                ? "Botswana's premier non-governmental community health service delivery organization, dedicated to equitable, client-centered HIV prevention, care, sexual reproductive health, and integrated primary care."
                : "Mokgatlho o mogolo wa setshaba mo Botswana o o tlamelang ka ditirelo tsa botsogo, o itebagantse le thibelo ya HIV, tlhokomelo le boitekanelo jwa botlhe."}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-white/90">
              <span className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="w-4 h-4 text-[#FABE28]" />
                <span>Non-Governmental Organization (NGO)</span>
              </span>
              <span className="flex items-center gap-1.5 font-bold">
                <Users className="w-4 h-4 text-[#FABE28]" />
                <span>18 Facilities Nationwide</span>
              </span>
              <span className="flex items-center gap-1.5 font-bold">
                <HeartHandshake className="w-4 h-4 text-[#FABE28]" />
                <span>MoHW, NAHPA, PEPFAR &amp; USAID Partner</span>
              </span>
            </div>
          </div>
        </div>

        {/* Inside the Contained Panel: Brand Core & Mission */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Mission & Purpose */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-md bg-[#FFF9F2] border border-[#E87722]/20 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#E87722]">Our Mission</span>
              <h3 className="font-bold text-[#7A1A53] text-sm">Client-Centered Wellness</h3>
              <p className="text-[#222220]/80 leading-relaxed">
                To empower individuals, couples, and vulnerable communities across Botswana with free, non-judgmental, confidential health information and integrated services.
              </p>
            </div>

            <div className="p-4 rounded-md bg-[#FFF9F2] border border-[#E87722]/20 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#E87722]">Our Vision</span>
              <h3 className="font-bold text-[#7A1A53] text-sm">Wellness For All. Always.</h3>
              <p className="text-[#222220]/80 leading-relaxed">
                A healthy, resilient Botswana where every individual accesses quality primary healthcare, modern HIV prevention (including Injectable PrEP), and sexual health services without stigma.
              </p>
            </div>

            <div className="p-4 rounded-md bg-[#FFF9F2] border border-[#E87722]/20 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#E87722]">Our Heritage</span>
              <h3 className="font-bold text-[#7A1A53] text-sm">Pioneering Testing Since 2000</h3>
              <p className="text-[#222220]/80 leading-relaxed">
                Established as Botswana's pioneer voluntary counselling and testing network, Tebelopele has expanded into a national primary healthcare network across 18 permanent facilities.
              </p>
            </div>
          </div>

          {/* 
            REAL OUTREACH & LAUNCH EVENT PHOTOS:
            TEBELOPELE_EVENT_PHOTO_1, _2, _3
            Displayed strictly as general trust/context content inside this contained section.
          */}
          <div className="space-y-4 pt-4 border-t border-[#E87722]/20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#E87722] bg-[#E87722]/10 px-2 py-0.5 rounded-xs">
                  Institutional Evidence &amp; Community Reach
                </span>
                <h2 className="font-serif-headline text-lg sm:text-xl font-bold text-[#7A1A53] mt-1">
                  Community Engagement &amp; Health Leadership in Action
                </h2>
                <p className="text-xs text-[#222220]/75">
                  Authentic photographic records from Tebelopele launch milestones and frontline community outreach campaigns.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              {/* TEBELOPELE_EVENT_PHOTO_1: tebelopele-event-milestone.svg */}
              <div className="space-y-3 bg-white p-4 rounded-md border border-[#E87722]/20 shadow-2xs flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="overflow-hidden rounded-sm border border-[#E87722]/30 bg-[#FAF7F5]">
                    <img
                      src="/tebelopele-event-milestone.svg"
                      alt="Tebelopele 20-Year Milestone & Leadership Launch"
                      className="w-full h-56 object-cover"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/images (3).jpg';
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#E87722] uppercase tracking-wider pt-1">
                    <Award className="w-3.5 h-3.5" />
                    <span>TEBELOPELE_EVENT_PHOTO_1</span>
                  </div>
                  <h3 className="font-bold text-xs text-[#7A1A53] leading-snug">
                    Institutional Milestone &amp; Leadership Launch
                  </h3>
                  <p className="text-[11px] text-[#222220]/75 leading-relaxed">
                    Tebelopele leadership standing before the official branded backdrop with the sunburst logo and motto <em>"Wellness For All. Then, Now, Always."</em> celebrating two decades of national impact.
                  </p>
                </div>
                <div className="pt-2 border-t border-[#E87722]/10 text-[10px] text-[#222220]/60">
                  Context: Institutional governance &amp; civil society stewardship.
                </div>
              </div>

              {/* TEBELOPELE_EVENT_PHOTO_2: tebelopele-clinical-outreach.svg */}
              <div className="space-y-3 bg-white p-4 rounded-md border border-[#E87722]/20 shadow-2xs flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="overflow-hidden rounded-sm border border-[#E87722]/30 bg-[#FAF7F5]">
                    <img
                      src="/tebelopele-clinical-outreach.svg"
                      alt="Tebelopele Clinical Outreach & Healthcare Worker Engagement"
                      className="w-full h-56 object-cover"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/images (6).jpg';
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#E87722] uppercase tracking-wider pt-1">
                    <Users className="w-3.5 h-3.5" />
                    <span>TEBELOPELE_EVENT_PHOTO_2</span>
                  </div>
                  <h3 className="font-bold text-xs text-[#7A1A53] leading-snug">
                    Clinical Outreach &amp; Healthcare Worker Engagement
                  </h3>
                  <p className="text-[11px] text-[#222220]/75 leading-relaxed">
                    Tebelopele accredited nurse clinician addressing community members on integrated primary healthcare services, supported by official roll-up banners detailing MoHW, PEPFAR, and USAID partnerships.
                  </p>
                </div>
                <div className="pt-2 border-t border-[#E87722]/10 text-[10px] text-[#222220]/60">
                  Context: Clinical capacity building &amp; frontline health education.
                </div>
              </div>

              {/* TEBELOPELE_EVENT_PHOTO_3: tebelopele-mobile-clinic.svg */}
              <div className="space-y-3 bg-white p-4 rounded-md border border-[#E87722]/20 shadow-2xs flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="overflow-hidden rounded-sm border border-[#E87722]/30 bg-[#FAF7F5]">
                    <img
                      src="/tebelopele-mobile-clinic.svg"
                      alt="Tebelopele Community Mobile Service Delivery & Confidential Consultation"
                      className="w-full h-56 object-cover"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/images (7).jpg';
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#E87722] uppercase tracking-wider pt-1">
                    <HeartHandshake className="w-3.5 h-3.5" />
                    <span>TEBELOPELE_EVENT_PHOTO_3</span>
                  </div>
                  <h3 className="font-bold text-xs text-[#7A1A53] leading-snug">
                    Community Mobile Service Delivery &amp; Confidential Care
                  </h3>
                  <p className="text-[11px] text-[#222220]/75 leading-relaxed">
                    On-site community engagement tent with Tebelopele branded consultation desk, where healthcare workers provide rapid screening, supportive counseling, and non-judgmental navigation.
                  </p>
                </div>
                <div className="pt-2 border-t border-[#E87722]/10 text-[10px] text-[#222220]/60">
                  Context: Mobile service delivery &amp; reaching underserved communities.
                </div>
              </div>
            </div>
          </div>

          {/* Privacy & Ethical Commitments */}
          <div className="p-4 rounded-md bg-[#FFF9F2] border border-[#E87722]/20 space-y-2 text-xs">
            <h4 className="font-bold text-[#7A1A53] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#E87722]" />
              <span>Commitment to Ethical Community Care &amp; Data Protection</span>
            </h4>
            <p className="text-[#222220]/80 leading-relaxed">
              In accordance with the <strong>Botswana Data Protection Act</strong> and national clinical guidelines, Tebelopele guarantees that health inquiries, testing results, and service bookings remain strictly confidential. Photography in clinical consultation areas is prohibited to safeguard patient dignity; the event images above represent authorized institutional and public outreach forums only.
            </p>
          </div>

          {/* 
            VISUALLY CONTAINED FAQ ACCORDION COMPONENT
            Matches branding constraints:
            - Contained within its own panel
            - Primary #16324F for text and accents
            - #F3F1EC for background
            - #C68A2E for warm highlights
          */}
          <AboutTebelopeleFAQ language={language} />
        </div>
      </div>
    </div>
  );
};
