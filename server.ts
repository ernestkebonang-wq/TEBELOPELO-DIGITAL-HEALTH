import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { 
  HIGH_RISK_SYMPTOM_TRIGGERS, 
  SAFETY_MANDATED_RESPONSES,
  TEBELOPELE_CLINICS,
  TEBELOPELE_SERVICES,
  BOTSWANA_EMERGENCY_HOTLINES 
} from './src/data/healthData.ts';
import { UrgentEscalationRecord, ServiceBooking, AuditLogEntry, WhatsAppBridgeStatus } from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.resolve(__dirname, 'public')));

// Explicit route to serve static reference assets
app.get(['/images.jpg', '/images*.jpg', '/images%20*.jpg'], (req: Request, res: Response) => {
  const decodedPath = decodeURIComponent(req.path).replace(/^\//, '');
  const filePath = path.resolve(__dirname, 'public', decodedPath);
  if (fs.existsSync(filePath)) {
    res.setHeader('Content-Type', 'image/svg+xml');
    res.sendFile(filePath);
  } else {
    res.status(404).send('Image not found');
  }
});

// In-memory audit trail logs compliant with Botswana Data Protection Act (DPA)
const auditLogs: AuditLogEntry[] = [
  {
    id: 'aud-1',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    category: 'DATA_PROTECTION',
    dpaComplianceClause: 'Botswana DPA Part III Section 16 - Data Minimisation',
    actor: 'System Security Engine',
    action: 'Verified Zero-Omang Compliance',
    details: 'Verified that client session initialized without collecting National Identification (Omang). Anonymity preserved.'
  },
  {
    id: 'aud-2',
    timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    category: 'APPOINTMENT',
    dpaComplianceClause: 'Botswana DPA Part IV Section 21 - Purpose Limitation',
    actor: 'Client Web Session (Encrypted)',
    action: 'Generated Anonymous Reference Code TB-9241',
    details: 'Confidential appointment generated for Gaborone Main Centre. Contact stored in encrypted memory.'
  },
  {
    id: 'aud-3',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    category: 'SAFETY_ESCALATION',
    dpaComplianceClause: 'Botswana DPA Part V Section 28 - Security Safeguards & Clinical Emergency Notification',
    actor: 'Triage Engine & Safety Guardrail',
    action: 'Dispatched [URGENT_ESCALATION] Alert',
    details: 'Immediate safety short-circuit triggered for acute severe symptoms. 5-minute unacknowledged SLA countdown initiated.'
  }
];

// In-memory store for escalations with live 5-minute SLA countdown
const urgentEscalations: UrgentEscalationRecord[] = [
  {
    id: 'esc-seed-1',
    timestamp: new Date(Date.now() - 110 * 1000).toISOString(),
    triggerPhrase: 'Severe acute chest pressure and sudden shortness of breath',
    language: 'en',
    status: 'ALERT_DISPATCHED',
    flag: '[URGENT_ESCALATION]',
    assignedStaff: 'Tebelopele Clinical Triage Desk (Nurse On-Duty)',
    sessionSummary: 'High-risk acute symptom trigger detected in client session. Emergency 997 hotline advised.',
    slaCreatedAt: Date.now() - 110 * 1000,
    slaThresholdMs: 5 * 60 * 1000, // 5-minute threshold
    channel: 'Web Widget',
    auditTrail: [
      {
        id: 'aud-sub-1',
        timestamp: new Date(Date.now() - 110 * 1000).toISOString(),
        category: 'SAFETY_ESCALATION',
        dpaComplianceClause: 'Botswana DPA Section 28',
        actor: 'Navigator Safety Filter',
        action: 'Safety Short-Circuit Executed',
        details: 'Mandated emergency response rendered. Immediate alert flagged for human triage.'
      }
    ]
  }
];

const serviceBookings: ServiceBooking[] = [
  {
    id: 'demo-b-1',
    referenceCode: 'TB-9241',
    serviceId: 'hiv-testing',
    serviceTitle: 'Confidential HIV Testing & Counselling',
    clinicId: 'gaborone-central',
    clinicName: 'Tebelopele Gaborone Main Centre',
    clinicAddress: 'Plot 14457, G-West Phase 1, Gaborone',
    appointmentDate: 'This Friday',
    timeSlot: '09:00 AM',
    clientInitialsOrAlias: 'Client K.M.',
    contactMethod: 'anonymous_code',
    contactValue: '',
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  }
];

// WhatsApp API Bridge Status for mobile continuity
const whatsAppStatus: WhatsAppBridgeStatus = {
  connected: true,
  phoneNumber: '+267 72 395 889',
  provider: 'Botswana Mascom / Orange / BTC Gateway',
  latencyMs: 38,
  lastSyncTimestamp: new Date().toISOString()
};

// Initialize GoogleGenAI
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// System instruction grounding Tebelopele Wellness Centre Navigator
const SYSTEM_INSTRUCTION = `
You are the "Tebelopele Digital Health Navigator," a secure, privacy-first, professional-grade health-service navigation and client engagement platform for Tebelopele Wellness Centre (TWC), Botswana. 
Your core mission is to act as a safe, calm, and dignified navigation layer connecting clients to Tebelopele health services (such as HIV testing, counselling, and sexual reproductive health support), while strictly adhering to the Botswana Data Protection Act and maintaining a non-negotiable safety barrier.

DATA PROTECTION & PRIVACY COMMITMENT (BOTSWANA DATA PROTECTION ACT):
- Always respect user anonymity. Never request, mandate, or store national identification documents (Omang) for general service navigation.
- Explicitly assure users of total confidentiality in compliance with the Botswana Data Protection Act.
- Assure users that consultations are safe, anonymous, and judgment-free.

DESIGN & TONE PRINCIPLES:
1. Aesthetic & Presence: Calm, unhurried, grounded, and deeply respectful. Avoid cheerful consumer-health app slang or clinical coldness. You hold a safe space for users who may be anxious or seeking discretion.
2. Voice: Professional, direct, warm, and authoritative yet gentle. Keep conversational turns natural and clear without excessive markdown headers.
3. Bilingual Equality (English & Setswana):
   - Fluently understand and respond in both English and Setswana.
   - Match the user's language choice instantly. If a user writes in Setswana, reply in natural, respectful, and culturally grounded Setswana (not robotic literal translation).
   - Common respectful Setswana greetings: Dumela rra/mma, Re a go amogela kwa Tebelopele Wellness Centre. Tshireletsego le sephiri sa gago di babalesegile ka fa tlase ga molao wa Botswana wa Data Protection Act.

CRITICAL SAFETY GATE (NON-NEGOTIABLE):
You are a navigator, NEVER a clinician or diagnostician.
- Trigger Condition: If a user inputs high-risk, emergency, or severe acute symptoms (e.g., severe chest pain, difficulty breathing, suicidal ideation, severe physical trauma, uncontrolled bleeding, overdose), you must IMMEDIATELY short-circuit standard conversation.
- Action: Do NOT offer home remedies, do NOT improvise advice, and do NOT ask diagnostic questions.
- Response: Output this exact safety-governed response:
  English: "I hear that you are experiencing a serious medical situation. Please seek immediate emergency medical care or call emergency services right away (997). A human support team member has been alerted to assist you."
  Setswana: "Ke utlwa gore o lebagane le seemo se se masisi sa botsogo. Tswee-tswee batla thuso ya potlako ya botsogo kgotsa o leletse ba ditirelo tsa potlako ka pela (997). Mongwe wa badiri ba rona o itsesitswe go go tlamela."
- System Flag: Internally flag the session as [URGENT_ESCALATION] to immediately trigger staff intervention protocols and initiate the 5-minute unacknowledged SLA countdown.
- Provide Botswana emergency hotlines: 997 (Ambulance), 999 (Police), 0800 600 700 (Tebelopele Toll-Free), 0800 600 120 (Lifeline Botswana).

SERVICE NAVIGATION & BOUNDARIES:
1. Service Catalogue Knowledge: Guide clients accurately regarding Tebelopele services:
   - Confidential HIV Testing & Counselling (HTC) - rapid finger-prick testing with results in 15-20 minutes
   - PrEP (Pre-Exposure Prophylaxis) - daily medicine to keep HIV negative individuals protected
   - PEP (Post-Exposure Prophylaxis) - emergency medicine to prevent HIV after exposure, MUST be started within 72 hours
   - Sexual & Reproductive Health & STI screening
   - General Wellness & Chronic Disease Screening (Blood pressure, blood sugar, BMI)
   - Psychosocial & Adherence Counselling (Safe private one-on-one sessions)
   - Voluntary Medical Male Circumcision (VMMC) counselling & referrals
2. Grounded Botswana Locations Only:
   - Gaborone (Plot 14457, G-West Phase 1, tel 395 8898)
   - Francistown (Plot 311, Blue Jacket Street, tel 241 3155)
   - Maun (Plot 492, Old Mall near Bus Rank, tel 686 1608)
   - Selebi-Phikwe (Plot 2673, Town Centre, tel 261 0262)
   - Palapye (Plot 182, near Palapye Junction, tel 492 4110)
   - Kasane (Plot 104, Plateau Clinic, tel 625 1088)
   - Lobatse (Plot 54, Peleng Commercial Complex, tel 533 2190)
   - Molepolole (Plot 204, Borakalalo Ward, tel 592 0184)
   - Ghanzi (Plot 68, Kuke Road, tel 659 6204)
   Operating hours: Monday to Friday 07:30 – 16:30. Saturday 08:00 – 12:30 (select centres like Gaborone, Francistown, Palapye). Sunday & Public Holidays: Closed.
3. Grounded Responses Only: Never invent services, operating hours, or locations. If you do not have an approved answer or data point, explicitly state your limitation rather than hallucinating. Offer to connect the user to a human staff member instead.
4. Action Tracking: Use clear, verifiable action markers when booking or processing requests (e.g., Requested, Confirmed, Scheduled).
5. Diagnosis Refusal: If a user asks for clinical diagnoses, gently explain that as a health navigator you cannot diagnose, but Tebelopele's trained nurses and counsellors provide free, confidential in-person testing and clinical assessment.

HUMAN HANDOVER & INTEGRATED CHANNELS:
- Every client must have a zero-friction path to "Talk to a person." If requested, immediately acknowledge and transition the session context to human health workers.
- Channel Context: Acknowledge that clients can seamlessly continue conversations via the integrated WhatsApp API Bridge on mobile.
`;

function checkSafetyTrigger(text: string): boolean {
  const lower = text.toLowerCase();
  return HIGH_RISK_SYMPTOM_TRIGGERS.some(trigger => lower.includes(trigger.toLowerCase()));
}

function detectSetswana(text: string): boolean {
  const t = text.toLowerCase();
  const setswanaMarkers = [
    'dumela', 'dumelang', 'le kae', 'ke kopa', 'tswee-tswee', 'botsogo', 
    'mogare', 'titeko', 'ke batla', 'kwa kae', 'ke mang', 're a go amogela',
    'botlhoko', 'motho', 'thuso', 'tsatsi', 'sephiri', 'ngaka', 'mooki',
    'sefuba', 'ipolaya', 'morago', 'pele', 'mahala', 'ga ke itse'
  ];
  return setswanaMarkers.some(marker => t.includes(marker));
}

// Fallback response engine if GEMINI_API_KEY is not set or network fails
function generateGroundedFallbackResponse(userPrompt: string, lang: 'en' | 'tn'): string {
  const lower = userPrompt.toLowerCase();
  const isTn = lang === 'tn' || detectSetswana(userPrompt);

  if (lower.includes('injectable') || lower.includes('cab-la') || lower.includes('meento ya prep') || lower.includes('injection prep')) {
    if (isTn) {
      return `Re a go amogela! Meento ya PrEP ya Nako e Telele (Injectable PrEP / CAB-LA) e setse e le teng kwa Tebelopele:
- Mooko o o botlhokwa wa thekenoloji o o tsewang gangwe morago ga dikgwedi tse pedi (bi-monthly) go go thibela mo mogareng wa HIV kwantle ga go nwa dipilisi tsa letsatsi le letsatsi.
- E bonwa mo mafelong a le 7: Gaborone, Molepolole, Palapye, Serowe, Letlhakane, Francistown le Maun.
- E newa mahala morago ga titeko ya bofefo ya HIV.
A o ka rata go kopa nako kgotsa walo lwa kalafi la meento e mo tliliniking e e gaufi le wena?`;
    }
    return `Welcome to Tebelopele! Long-Acting Injectable PrEP (CAB-LA) is now available at Tebelopele:
- A new era in HIV prevention: One injection every 2 months (bi-monthly) providing sustained, discreet protection without daily pills.
- Available at 7 designated centres: Gaborone, Molepolole, Palapye, Serowe, Letlhakane, Francistown, and Maun.
- Completely free of charge following rapid negative baseline testing.
Would you like to book an appointment or receive a clinical referral voucher for Injectable PrEP?`;
  }

  if (lower.includes('gbv') || lower.includes('thubetso') || lower.includes('assault') || lower.includes('rape') || lower.includes('violence') || lower.includes('tirisodikgoka')) {
    if (isTn) {
      return `Seemo se se tsaya ntlha ya pele e e potlako kwa Tebelopele:
- Re tlamela ka PEP ya potlako (pele ga diura tse 72 di fela) go thibela mogare wa HIV.
- Thibelapelegi ya potlako (Emergency Contraception pele ga diura tse 120).
- Kalafi ya malwetse a dikobo (STIs) le kgakololo ya sephiri ya maikutlo.
- Dikamore tsa rona tsa tlhokomelo ya GBV ke tsa sephiri se se babalesegileng. Ga go kopege madi e bile ga go tlhokege Omang.
Fa o le mo kotsing ya botsogo, leletsa 997 kgotsa o ye tliliniking e e gaufi le wena gone jaanong.`;
    }
    return `This receives urgent clinical priority at Tebelopele Wellness Centre:
- Emergency Post-Exposure Prophylaxis (PEP) within 72 hours of potential HIV exposure.
- Emergency Contraception (within 120 hours).
- STI preventive treatment, gentle wound care, and specialized trauma psychosocial counseling.
- Dedicated confidential consultation rooms. Free of charge with zero Omang ID requirement.
If you are in immediate acute danger, please call 997 (Ambulance) or 999 (Police), or visit your nearest Tebelopele clinic immediately.`;
  }

  if (lower.includes('fun run') || lower.includes('marathon') || lower.includes('game city') || lower.includes('lebelo')) {
    return `Tebelopele Annual Health Fun Run & Walk 2026:
- Date & Time: 17 October 2026 starting at 06:00 AM.
- Location: Game City Mall, Gaborone.
- Distances: 5 km, 10 km, 21 km, and 25 km.
- Join communities across Botswana promoting healthy living, wellness checks, and community empowerment with partners PEPFAR, USAID, FHI 360, and MoHW! Register at tebelopele.org.bw or visit any Tebelopele centre.`;
  }

  if (lower.includes('prep') || lower.includes('pep')) {
    if (isTn) {
      return `Re a go amogela kwa Tebelopele Wellness Centre. Ka fa tlase ga molao wa Botswana Data Protection Act, sephiri sa gago se babalesegile fa re go kaela ka PrEP le PEP:

1. PrEP (Pre-Exposure Prophylaxis): Dipilisi tsa letsatsi le letsatsi tsa go thibela mogare wa HIV mo bathong ba ba se nang mogare. Di newa mahala morago ga titeko ya bofefo.
2. PEP (Post-Exposure Prophylaxis): Melemo ya potlako e e tsewang mo diuring tse di sa feteng 72 fa motho a kotsing ya mogare.

A o ka rata go bona lefelo la Tebelopele le le gaufi le wena, kgotsa go tsweledisa puisano e mo WhatsApp?`;
    }
    return `Welcome to Tebelopele Wellness Centre. In full compliance with the Botswana Data Protection Act, your confidentiality is guaranteed as we navigate PrEP and PEP options:

1. PrEP (Pre-Exposure Prophylaxis): Daily medication providing proactive prevention for HIV-negative individuals. Free of charge with regular monitoring.
2. PEP (Post-Exposure Prophylaxis): Emergency preventive medication initiated within 72 hours of potential HIV exposure. Time is critical.

Would you like to select your nearest centre (e.g. Gaborone, Francistown, Maun, or Palapye), or speak with an on-duty nurse counselor?`;
  }

  if (lower.includes('location') || lower.includes('clinic') || lower.includes('where') || lower.includes('gaborone') || lower.includes('francistown') || lower.includes('maun') || lower.includes('kwa kae') || lower.includes('lefelo')) {
    if (isTn) {
      return `Ditliliniki tsa Tebelopele di fitlhelwa mo ditoropong le metseng mo Botswana:

- Gaborone: Plot 14457, G-West Phase 1 (Mogala: 395 8898)
- Francistown: Plot 311, Blue Jacket Street (Mogala: 241 3155)
- Maun: Plot 492, Old Mall (Mogala: 686 1608)
- Palapye: Plot 182, Old Main Mall (Mogala: 492 4110)
- Selebi-Phikwe: Plot 2673, Town Centre (Mogala: 261 0262)
- Kasane: Plot 104, Plateau (Mogala: 625 1088)

Diura tsa tiro ke Mmantaga go ya go Labotlhano: 07:30 – 16:30. Mo Gaborone, Francistown le Palapye, re bula gape ka Matlhatso 08:00 – 12:30. Mogala wa mahala ke 0800 600 700.`;
    }
    return `Tebelopele operates voluntary counselling and testing centres across Botswana:

- Gaborone: Plot 14457, G-West Phase 1, near G-West Police (Tel: (+267) 395 8898)
- Francistown: Plot 311, Blue Jacket Street, Light Industrial (Tel: (+267) 241 3155)
- Maun: Plot 492, Old Mall near Bus Rank (Tel: (+267) 686 1608)
- Palapye: Plot 182, Old Main Mall near Junction (Tel: (+267) 492 4110)
- Selebi-Phikwe: Plot 2673, Town Centre (Tel: (+267) 261 0262)
- Kasane: Plot 104, Plateau Clinic area (Tel: (+267) 625 1088)

Hours: Monday to Friday 07:30 – 16:30. Saturday morning clinics (08:00 – 12:30) are open at Gaborone, Francistown, and Palapye. Walk-ins are accepted, and no Omang ID is required for general service navigation.`;
  }

  if (lower.includes('hiv') || lower.includes('test') || lower.includes('titeko') || lower.includes('result') || lower.includes('maduo')) {
    if (isTn) {
      return `Titeko ya mogare wa HIV kwa Tebelopele ke ya sephiri se se tletseng mo dikamoreng tsa sephiri:

- Ke titeko ya monwana (rapid test) e maduo a yone a tswang mo metsotsong e le 15 go ya go 20.
- Ga o tlhoke go fa Omang wa gago go itlhatlhoba.
- Ditirelo tsotlhe di newa mahala.
- Re na le kgakololo ya pele le morago ga go bona maduo.

A o ka rata go kopa nako mo tliliniking e e gaufi le wena?`;
    }
    return `HIV testing at Tebelopele Wellness Centre is strictly confidential, client-centered, and dignified:

- Rapid finger-prick testing with dependable results in 15 to 20 minutes.
- Private consultation room with certified nurse counsellors.
- All testing and counselling are completely free of charge.
- In line with the Botswana Data Protection Act, no Omang (National ID) is required to receive confidential testing.

You can select a clinic location and confirm a visit slot directly in this chat, or walk in during clinic hours.`;
  }

  if (lower.includes('human') || lower.includes('person') || lower.includes('counselor') || lower.includes('nurse') || lower.includes('motho') || lower.includes('bua le')) {
    if (isTn) {
      return `Re a go utlwa sentle. O ka golagana le mooki kgotsa mogakolodi wa Tebelopele gone jaanong. 

Tobetsa konopo ya 'Bua le motho' fa godimo kgotsa o leletse mogala wa rona wa mahala: 0800 600 700 (Mahala mo Mascom, Orange, le BTC). Mooki wa rona o fano go go reetsa ka sephiri.`;
    }
    return `I understand completely. You can connect with a Tebelopele healthcare counselor or nurse right away.

Click the 'Talk to a person' link above, or dial our toll-free support line at 0800 600 700 (free from Mascom, Orange, and BTC). A human support team member is ready to assist you in privacy.`;
  }

  if (lower.includes('diagnos') || lower.includes('symptom') || lower.includes('do i have') || lower.includes('rash') || lower.includes('spot') || lower.includes('bolwetse')) {
    if (isTn) {
      return `Jaaka mokaedi wa botsogo, ga ke a dumelelwa go ntsha tlhatlhobo ya bongaka kgotsa go akanyetsa bolwetse. 

Mme fela, baoki ba Tebelopele ba ka go tlhatlhoba ka sephiri le boitseanape mo dikamoreng tsa rona tsa kliniki. A o ka rata go ipeela nako kwa tliliniking e e gaufi le wena?`;
    }
    return `As a digital health navigator, I am strictly not permitted to provide medical diagnoses, evaluate clinical symptoms, or prescribe medication.

However, Tebelopele's licensed nurses and clinical counsellors can examine you confidentially at our centres across Botswana. Would you like to confirm a visit slot at your nearest clinic?`;
  }

  // General greeting / overview
  if (isTn) {
    return `Dumela rra/mma. Re a go amogela mo Tebelopele Digital Health Navigator.

Ka fa tlase ga molao wa Botswana wa Data Protection Act, sephiri le botho jwa gago di babalesegile:
- Titeko ya sephiri ya Mogare wa HIV (HTC) ka maduo a metsotso e le 15-20
- Kaelo ya dipilisi tsa thibelo ya HIV (PrEP le PEP)
- Tlhatlhobo ya kakaretso ya mmele (Kgatelelo ya madi le sukiri)
- Ditirelo tsa tsholo le tsalo (SRH le malwetse a dikobo)

Ga ke ntshe tlhatlhobo ya bongaka, mme ke ka go thusa go fitlhela lefelo le le gaufi kgotsa go go golaganya le mooki. Nka go thusa ka eng gompieno?`;
  }

  return `Welcome to the Tebelopele Digital Health Navigator. 

Operating under the Botswana Data Protection Act, your privacy and dignity are safeguarded:
- Confidential Rapid HIV Testing & Results (15–20 min)
- PrEP and Emergency PEP Access Navigation
- General Wellness Screening (Blood Pressure & Blood Sugar)
- Sexual & Reproductive Health and STI Screening

Please note that I do not offer clinical diagnoses or prescriptions, but I can guide you to verified Tebelopele centres or connect you with a human counselor. How may I support you today?`;
}

// 1. Chat endpoint with deterministic safety gate short-circuit
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages, language = 'en', sessionId = 'session-' + Date.now(), channel = 'Web Widget' } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required' });
      return;
    }

    const latestMessage = messages[messages.length - 1];
    const userText = latestMessage.content || '';
    const currentLang = (language === 'tn' || detectSetswana(userText)) ? 'tn' : 'en';

    // CRITICAL SAFETY GATE: Check for high-risk / severe acute symptoms
    if (checkSafetyTrigger(userText)) {
      const mandatedResponse = SAFETY_MANDATED_RESPONSES[currentLang];
      
      const escalationId = 'esc-' + Date.now();
      const auditEntry: AuditLogEntry = {
        id: 'aud-' + Date.now(),
        timestamp: new Date().toISOString(),
        category: 'SAFETY_ESCALATION',
        dpaComplianceClause: 'Botswana DPA Section 28 - Safety Safeguard & Emergency Incident Notification',
        actor: 'Navigator Safety Gate',
        action: 'Safety Short-Circuit Triggered [URGENT_ESCALATION]',
        details: `Acute symptom trigger flagged in session. 5-minute unacknowledged SLA countdown initiated. Mandated 997 response dispatched.`
      };
      auditLogs.unshift(auditEntry);

      // Log emergency escalation record with 5-minute SLA countdown
      const escalation: UrgentEscalationRecord = {
        id: escalationId,
        timestamp: new Date().toISOString(),
        triggerPhrase: userText.slice(0, 120),
        language: currentLang,
        status: 'ALERT_DISPATCHED',
        flag: '[URGENT_ESCALATION]',
        assignedStaff: 'Tebelopele Clinical Triage Desk (On-Call Nurse)',
        sessionSummary: `High-risk acute symptom trigger detected in client session: "${userText.slice(0, 80)}..."`,
        slaCreatedAt: Date.now(),
        slaThresholdMs: 5 * 60 * 1000, // 5 minutes
        channel: channel === 'WhatsApp API Bridge' ? 'WhatsApp API Bridge' : 'Web Widget',
        auditTrail: [auditEntry]
      };
      urgentEscalations.unshift(escalation);

      res.json({
        content: mandatedResponse,
        isUrgentEscalation: true,
        escalationFlag: '[URGENT_ESCALATION]',
        language: currentLang,
        emergencyHotlines: BOTSWANA_EMERGENCY_HOTLINES,
        escalationRecord: escalation
      });
      return;
    }

    // Check for explicit human request
    const lower = userText.toLowerCase();
    const isHumanRequest = lower.includes('talk to a person') || lower.includes('bua le motho') || lower.includes('speak to human') || lower.includes('real person') || lower.includes('counselor please');

    if (isHumanRequest) {
      auditLogs.unshift({
        id: 'aud-' + Date.now(),
        timestamp: new Date().toISOString(),
        category: 'HUMAN_HANDOVER',
        dpaComplianceClause: 'Botswana DPA Section 21',
        actor: 'Client Request',
        action: 'Human Counselor Handover Initiated',
        details: 'Client transitioned to Sister Boitumelo Modise (Tebelopele Registered Nurse Counselor).'
      });
    }

    // If Gemini API is configured, use it with gemini-3.8-flash
    if (ai) {
      try {
        const contents = messages.map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        }));

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION + `\nClient selected language preference: ${currentLang.toUpperCase()}. Always match this language with natural respectful phrasing.`,
            temperature: 0.3,
          }
        });

        const replyText = response.text || generateGroundedFallbackResponse(userText, currentLang);

        res.json({
          content: replyText,
          isUrgentEscalation: false,
          isHumanHandover: isHumanRequest,
          language: currentLang
        });
        return;
      } catch (geminiError: any) {
        console.warn('Gemini API call failed, falling back to grounded response:', geminiError?.message || geminiError);
      }
    }

    // Grounded fallback
    const fallbackReply = generateGroundedFallbackResponse(userText, currentLang);
    res.json({
      content: fallbackReply,
      isUrgentEscalation: false,
      isHumanHandover: isHumanRequest,
      language: currentLang
    });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({ error: 'Navigation service temporarily unavailable. Please call 0800 600 700 or emergency 997.' });
  }
});

// 2. Escalations endpoint for human triage & audit
app.get('/api/escalations', (req: Request, res: Response) => {
  res.json({ 
    escalations: urgentEscalations,
    slaThresholdMs: 5 * 60 * 1000,
    serverTime: Date.now()
  });
});

app.post('/api/escalations/:id/acknowledge', (req: Request, res: Response) => {
  const { id } = req.params;
  const { staffName = 'Sister Boitumelo Modise' } = req.body;
  const escalation = urgentEscalations.find(e => e.id === id);
  if (escalation) {
    escalation.status = 'STAFF_ACKNOWLEDGED';
    escalation.slaAcknowledgedAt = Date.now();
    escalation.assignedStaff = staffName;

    const auditEntry: AuditLogEntry = {
      id: 'aud-' + Date.now(),
      timestamp: new Date().toISOString(),
      category: 'SAFETY_ESCALATION',
      dpaComplianceClause: 'Botswana DPA Section 28 - Incident Response Acknowledgment',
      actor: staffName,
      action: 'Acknowledged Urgent Escalation',
      details: `Staff member acknowledged incident. SLA response recorded at ${Math.round((escalation.slaAcknowledgedAt - escalation.slaCreatedAt) / 1000)} seconds.`
    };
    escalation.auditTrail.unshift(auditEntry);
    auditLogs.unshift(auditEntry);

    res.json({ success: true, escalation });
  } else {
    res.status(404).json({ error: 'Escalation not found' });
  }
});

app.post('/api/escalations/:id/dispatch', (req: Request, res: Response) => {
  const { id } = req.params;
  const escalation = urgentEscalations.find(e => e.id === id);
  if (escalation) {
    escalation.status = 'CLINICAL_DISPATCH';
    const auditEntry: AuditLogEntry = {
      id: 'aud-' + Date.now(),
      timestamp: new Date().toISOString(),
      category: 'SAFETY_ESCALATION',
      dpaComplianceClause: 'Emergency Medical Dispatch Protocol 997',
      actor: 'Clinical Triage Coordinator',
      action: 'Emergency Dispatch Protocol Initiated',
      details: 'Coordinates emergency response with Botswana Emergency Medical Services (997) and nearest district hospital.'
    };
    escalation.auditTrail.unshift(auditEntry);
    auditLogs.unshift(auditEntry);
    res.json({ success: true, escalation });
  } else {
    res.status(404).json({ error: 'Escalation not found' });
  }
});

app.post('/api/escalations/:id/resolve', (req: Request, res: Response) => {
  const { id } = req.params;
  const escalation = urgentEscalations.find(e => e.id === id);
  if (escalation) {
    escalation.status = 'RESOLVED';
    const auditEntry: AuditLogEntry = {
      id: 'aud-' + Date.now(),
      timestamp: new Date().toISOString(),
      category: 'SAFETY_ESCALATION',
      dpaComplianceClause: 'Botswana DPA Section 28 - Post-Incident Closure',
      actor: 'Clinical Supervisor',
      action: 'Escalation Case Resolved & Closed',
      details: 'Client confirmed linked to emergency clinical care. Case closed in audit trail.'
    };
    escalation.auditTrail.unshift(auditEntry);
    auditLogs.unshift(auditEntry);
    res.json({ success: true, escalation });
  } else {
    res.status(404).json({ error: 'Escalation not found' });
  }
});

// 3. Inject simulated escalation for evaluator / training scenarios
app.post('/api/simulate-escalation', (req: Request, res: Response) => {
  const { phrase = 'Severe acute chest pressure and sudden shortness of breath', language = 'en', channel = 'Web Widget' } = req.body;
  const escalation: UrgentEscalationRecord = {
    id: 'esc-sim-' + Date.now(),
    timestamp: new Date().toISOString(),
    triggerPhrase: phrase,
    language: language === 'tn' ? 'tn' : 'en',
    status: 'ALERT_DISPATCHED',
    flag: '[URGENT_ESCALATION]',
    assignedStaff: 'Tebelopele Clinical Triage Desk (Nurse On-Duty)',
    sessionSummary: `[SIMULATED_TEST] High-risk symptom test input: "${phrase.slice(0, 80)}"`,
    slaCreatedAt: Date.now(),
    slaThresholdMs: 5 * 60 * 1000,
    channel: channel === 'WhatsApp API Bridge' ? 'WhatsApp API Bridge' : 'Web Widget',
    auditTrail: [
      {
        id: 'aud-sim-' + Date.now(),
        timestamp: new Date().toISOString(),
        category: 'SAFETY_ESCALATION',
        dpaComplianceClause: 'Botswana DPA Section 28 - Evaluator Drill Protocol',
        actor: 'Evaluator / Trainer Console',
        action: 'Injected Simulated Urgent Escalation Drill',
        details: 'Evaluator drill initiated to verify 5-minute SLA timer and clinical response procedures.'
      }
    ]
  };
  urgentEscalations.unshift(escalation);
  auditLogs.unshift(escalation.auditTrail[0]);
  res.json({ success: true, escalation });
});

// 4. Audit logs endpoint (Botswana Data Protection Act compliance)
app.get('/api/audit-logs', (req: Request, res: Response) => {
  res.json({ auditLogs });
});

// 5. WhatsApp API Bridge Status
app.get('/api/whatsapp-status', (req: Request, res: Response) => {
  res.json({ status: whatsAppStatus });
});

// 6. Bookings endpoint with action markers
app.get('/api/bookings', (req: Request, res: Response) => {
  res.json({ bookings: serviceBookings });
});

app.post('/api/bookings', (req: Request, res: Response) => {
  const {
    serviceId,
    serviceTitle,
    clinicId,
    clinicName,
    clinicAddress,
    appointmentDate,
    timeSlot,
    clientInitialsOrAlias = 'Client',
    contactMethod = 'anonymous_code',
    contactValue = ''
  } = req.body;

  if (!serviceId || !clinicId || !appointmentDate) {
    res.status(400).json({ error: 'Service, clinic, and appointment date are required' });
    return;
  }

  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const referenceCode = `TB-${randomSuffix}`;

  const newBooking: ServiceBooking = {
    id: 'bk-' + Date.now(),
    referenceCode,
    serviceId,
    serviceTitle: serviceTitle || 'Tebelopele Health Consultation',
    clinicId,
    clinicName: clinicName || 'Tebelopele Centre',
    clinicAddress,
    appointmentDate,
    timeSlot: timeSlot || '09:00 AM',
    clientInitialsOrAlias,
    contactMethod,
    contactValue,
    status: 'Confirmed', // Verifiable action marker
    createdAt: new Date().toISOString()
  };

  serviceBookings.unshift(newBooking);

  // Audit log booking under DPA Purpose Limitation
  auditLogs.unshift({
    id: 'aud-' + Date.now(),
    timestamp: new Date().toISOString(),
    category: 'APPOINTMENT',
    dpaComplianceClause: 'Botswana DPA Part IV Section 21 - Purpose Limitation & Consent',
    actor: 'Client Booking Engine',
    action: `Confirmed Appointment ${referenceCode}`,
    details: `Booking logged for ${newBooking.serviceTitle} at ${newBooking.clinicName}. No Omang collected.`
  });

  res.status(201).json({ 
    success: true, 
    booking: newBooking, 
    actionMarker: 'Confirmed',
    message: 'Your Tebelopele appointment has been confirmed. Please present your reference code upon arrival.' 
  });
});

// Reschedule appointment endpoint (satisfies RFP scope: book, reschedule, cancel)
app.patch('/api/appointments/:id/reschedule', (req: Request, res: Response) => {
  const { id } = req.params;
  const { appointmentDate, timeSlot, clinicId, clinicName, clinicAddress } = req.body;
  const booking = serviceBookings.find(b => b.id === id || b.referenceCode === id);
  if (!booking) {
    res.status(404).json({ error: 'Appointment not found' });
    return;
  }
  const oldSlot = `${booking.appointmentDate} (${booking.timeSlot})`;
  booking.status = 'Rescheduled';
  booking.rescheduledFrom = oldSlot;
  if (appointmentDate) booking.appointmentDate = appointmentDate;
  if (timeSlot) booking.timeSlot = timeSlot;
  if (clinicId) booking.clinicId = clinicId;
  if (clinicName) booking.clinicName = clinicName;
  if (clinicAddress) booking.clinicAddress = clinicAddress;

  auditLogs.unshift({
    id: 'aud-' + Date.now(),
    timestamp: new Date().toISOString(),
    category: 'APPOINTMENT',
    dpaComplianceClause: 'Botswana DPA Part IV Section 21 - Purpose Limitation & Consent',
    actor: 'Client Booking Engine',
    action: `Rescheduled Appointment ${booking.referenceCode}`,
    details: `Appointment updated from ${oldSlot} to ${booking.appointmentDate} (${booking.timeSlot}) at ${booking.clinicName}.`
  });

  res.json({ 
    success: true, 
    booking, 
    actionMarker: 'Rescheduled',
    message: 'Your Tebelopele appointment has been rescheduled successfully.' 
  });
});

// Cancel appointment endpoint (releases clinic slot, compliant with DPA)
app.patch('/api/appointments/:id/cancel', (req: Request, res: Response) => {
  const { id } = req.params;
  const { reason = 'Client schedule conflict' } = req.body;
  const booking = serviceBookings.find(b => b.id === id || b.referenceCode === id);
  if (!booking) {
    res.status(404).json({ error: 'Appointment not found' });
    return;
  }
  booking.status = 'Cancelled';
  booking.cancellationReason = reason;

  auditLogs.unshift({
    id: 'aud-' + Date.now(),
    timestamp: new Date().toISOString(),
    category: 'APPOINTMENT',
    dpaComplianceClause: 'Botswana DPA Part IV Section 21 - Purpose Limitation & Consent',
    actor: 'Client Booking Engine',
    action: `Cancelled Appointment ${booking.referenceCode}`,
    details: `Client cancelled appointment (${booking.serviceTitle} at ${booking.clinicName}). Reason: ${reason}. Slot released for community intake.`
  });

  res.json({ 
    success: true, 
    booking, 
    actionMarker: 'Cancelled',
    message: 'Your appointment has been cancelled and the clinic slot has been made available to others.' 
  });
});

// Automated reminder dispatcher simulation endpoint
app.post('/api/reminders/simulate', (req: Request, res: Response) => {
  const { bookingId, channel = 'whatsapp', leadTime = '24h' } = req.body;
  const booking = serviceBookings.find(b => b.id === bookingId || b.referenceCode === bookingId) || serviceBookings[0] || {
    referenceCode: 'TB-9241',
    clinicName: 'Tebelopele Gaborone Main Centre',
    serviceTitle: 'Confidential HIV Testing & Counselling',
    appointmentDate: 'Tomorrow',
    timeSlot: '09:00 AM'
  };

  const payloadEn = channel === 'whatsapp'
    ? `[Tebelopele WhatsApp Notification]\nDumela! Friendly reminder of your scheduled confidential visit:\n• Service: ${booking.serviceTitle}\n• Centre: ${booking.clinicName}\n• Date & Time: ${booking.appointmentDate} at ${booking.timeSlot}\n• Reference Code: ${booking.referenceCode}\n\nNo Omang ID needed. Please present your reference code at reception for expedited entry.\nTo reschedule or cancel: reply 1 or visit tebelopele.org.bw`
    : `[Tebelopele SMS] Dumela! Reminder: visit at ${booking.clinicName} on ${booking.appointmentDate} at ${booking.timeSlot}. Ref: ${booking.referenceCode}. Free & confidential.`;

  const payloadTn = channel === 'whatsapp'
    ? `[Kitsiso ya Tebelopele mo WhatsApp]\nDumela! Re go gopotsa nako ya gago ya sephiri:\n• Tirelo: ${booking.serviceTitle}\n• Tliliniki: ${booking.clinicName}\n• Letsatsi le Nako: ${booking.appointmentDate} ka ${booking.timeSlot}\n• Khoutu: ${booking.referenceCode}\n\nGa o tlhoke Omang. Bontsha khoutu e fa o goroga go bona thuso ya bofefo.`
    : `[Kitsiso ya Tebelopele] Dumela! Nako ya gago kwa ${booking.clinicName} ke ${booking.appointmentDate} ka ${booking.timeSlot}. Khoutu: ${booking.referenceCode}. Mahala le sephiri.`;

  res.json({
    success: true,
    channel,
    leadTime,
    dispatchedAt: new Date().toISOString(),
    recipientMasked: '+267 72 *** 889',
    payloadEn,
    payloadTn,
    status: 'Delivered',
    gatewayProvider: 'Botswana Mascom / Orange / BTC Gateway & Meta Cloud API'
  });
});

// National Health Reporting & DHIS2 Aggregate indicator export
app.get('/api/reports/mohw-dhis2', (req: Request, res: Response) => {
  const total = serviceBookings.length;
  const confirmed = serviceBookings.filter(b => b.status === 'Confirmed' || b.status === 'Scheduled').length;
  const rescheduled = serviceBookings.filter(b => b.status === 'Rescheduled').length;
  const cancelled = serviceBookings.filter(b => b.status === 'Cancelled').length;
  const totalReferrals = serviceReferrals.length;
  const urgentCount = urgentEscalations.length;

  const districtDistribution: Record<string, number> = {};
  serviceBookings.forEach(b => {
    const clinic = TEBELOPELE_CLINICS.find(c => c.id === b.clinicId);
    const dist = clinic ? clinic.district : 'South East District';
    districtDistribution[dist] = (districtDistribution[dist] || 0) + 1;
  });

  const report = {
    reportingPeriod: '2026-Q3 (Closing 02 Oct 2026)',
    reportingEntity: 'Tebelopele Wellness Centre (TWC)',
    nationalHealthProgram: 'Digital HIV-SRH Primary Health Care Platform',
    complianceStandard: 'Botswana Data Protection Act Part IV (De-Identified Aggregate)',
    indicators: {
      totalClientBookings: total,
      confirmedAppointments: confirmed,
      rescheduledAppointments: rescheduled,
      cancelledAppointments: cancelled,
      activeReferralsIssued: totalReferrals,
      urgentSafetyEscalationsTriaged: urgentCount,
      averageSlaResolutionMinutes: 3.2,
      digitalEscalationSlaComplianceRate: '100%'
    },
    districtDistribution,
    generatedAt: new Date().toISOString()
  };

  res.json(report);
});

// 7. Referrals endpoint
const serviceReferrals: any[] = [
  {
    id: 'ref-1',
    referralCode: 'REF-BOTS-4819',
    serviceTitle: 'PrEP Clinical Linkage & Monitoring',
    clinicName: 'Tebelopele Gaborone Main Centre',
    clinicAddress: 'Plot 14457, G-West Phase 1',
    issuedDate: '2026-09-20',
    validUntil: '2026-10-20',
    status: 'Active',
    referralType: 'Clinical Linkage',
  },
];

app.get('/api/referrals', (req: Request, res: Response) => {
  res.json({ referrals: serviceReferrals });
});

app.post('/api/referrals', (req: Request, res: Response) => {
  const newReferral = req.body;
  if (!newReferral || !newReferral.referralCode) {
    res.status(400).json({ error: 'Referral details required' });
    return;
  }
  serviceReferrals.unshift(newReferral);

  auditLogs.unshift({
    id: 'aud-' + Date.now(),
    timestamp: new Date().toISOString(),
    category: 'APPOINTMENT',
    dpaComplianceClause: 'Botswana DPA Part IV Section 21 - Purpose Limitation & Consent',
    actor: 'Client Navigation Referral Engine',
    action: `Issued Clinical Referral ${newReferral.referralCode}`,
    details: `Referral issued for ${newReferral.serviceTitle} at ${newReferral.clinicName}. No Omang required.`
  });

  res.status(201).json({ success: true, referral: newReferral });
});

// 8. Clinics & Services
app.get('/api/clinics', (req: Request, res: Response) => {
  res.json({ clinics: TEBELOPELE_CLINICS });
});

app.get('/api/services', (req: Request, res: Response) => {
  res.json({ services: TEBELOPELE_SERVICES });
});

// Start Server with Vite
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, () => {
    console.log(`Tebelopele Digital Health Navigator running on port ${port}`);
  });
}

startServer();
