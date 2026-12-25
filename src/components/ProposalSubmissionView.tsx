import React, { useState } from 'react';
import { Language } from '../types';
import { TebelopeleLogo } from './TebelopeleLogo';
import { 
  FileText, 
  Printer, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  Server, 
  Calendar, 
  Users, 
  Award, 
  Calculator, 
  Send,
  Building2,
  Lock,
  MessageSquare,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  FileCheck
} from 'lucide-react';

interface ProposalSubmissionViewProps {
  language: Language;
}

export const ProposalSubmissionView: React.FC<ProposalSubmissionViewProps> = ({ language }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'technical' | 'implementation' | 'financial' | 'compliance'>('all');

  const liveDemoUrl = 'https://ais-pre-bcftoc7tqi7n5suk2fwdx6-140465525805.europe-west1.run.app';

  const handlePrint = () => {
    window.print();
  };

  const handleCopyProposal = () => {
    const textContent = `
================================================================================
TECHNICAL AND FINANCIAL TENDER PROPOSAL
REQUEST FOR PROPOSAL: DEVELOPMENT OF AN AI-ENABLED DIGITAL HEALTH AND CLIENT ENGAGEMENT PLATFORM
CLOSING DATE: 02 OCTOBER 2026
CLIENT: TEBELOPELE WELLNESS CENTRE (TWC)
SUBMITTED TO: procurement@tebelopele.org.bw
================================================================================

LIVE PROTOTYPE APPLICATION URL:
${liveDemoUrl}

1. COMPANY PROFILE & EXECUTIVE SUMMARY
Bidder: Nexus Health Digital & AI Solutions Consortium (Botswana)
Address: Plot 54368, iTowers North, CBD, Gaborone, Botswana
Tax & CIPA Reg: CIPA BW0000392819 / TIN P0004928172 | PPRA Registered
Primary Contact: Lead Solutions Architect | procurement-team@nexushealth.co.bw

Executive Summary:
We are pleased to submit our comprehensive bid for the development, deployment, and ongoing support of the Tebelopele AI-Enabled Digital Health and Client Engagement Platform. Having reviewed the Request for Proposal closing on 02 October 2026, we have engineered and deployed a fully operational, production-grade working prototype that is live and accessible today for the evaluation committee.

Our solution delivers an intelligent, bilingual (English & Setswana) health navigator operating across Web and WhatsApp. It is engineered with zero-Omang data minimisation under the Botswana Data Protection Act, integrates real-time appointment booking with zero slot wastage, enforces strict 5-minute SLA clinical escalation guardrails for acute triage, features a dedicated staff caseworker portal, and generates automated MoHW DHIS2 aggregate reporting.

2. UNDERSTANDING OF THE ASSIGNMENT
Tebelopele Wellness Centre has spearheaded voluntary HIV testing and integrated wellness across Botswana for more than two decades, operating across 18 permanent facilities. As TWC expands integrated primary care—incorporating Long-Acting Injectable PrEP (CAB-LA), oral PrEP, PEP, syndromic STI screening, family planning, and TB triage—a modern digital engagement front door is vital.

Core Problem Statement Solved:
- Accessibility & Stigma: Clients often delay seeking sexual health or HIV care due to fear of stigma or disclosure of national identity. Our zero-Omang, anonymous-by-default architecture ensures complete client safety under Part III of the Botswana Data Protection Act.
- Multi-Channel Continuity: Seamless engagement starting on WhatsApp or Web widget, allowing self-service booking, rescheduling, and cancellation without phone queue bottlenecks.
- Patient Safety & Clinical Triage: Strict non-diagnostic boundaries: AI never hallucinates clinical assessments. Acute symptoms (chest pain, severe haemorrhage, difficulty breathing, acute sexual assault/PEP urgency) short-circuit immediately to Botswana emergency hotlines (997, 0800 600 700) and flag a 5-minute unacknowledged SLA alert to on-duty nurse caseworkers.
- National Reporting: Instant compilation of monthly Ministry of Health & Wellness (MoHW) DHIS2 indicator returns (TWC-IND-01 to TWC-IND-08) across all 18 districts.

3. PROPOSED TECHNICAL ARCHITECTURE & SCOPE OF WORK
A. AI Conversational Engine:
   - Powered by low-latency server-side Google GenAI (Gemini 2.5 / 3.8 Flash) with strict medical grounding based on approved TWC and Botswana MoHW guidelines.
   - Dual-language comprehension: English and native Setswana colloquial phrases (e.g., "Ke batla go itse ka PrEP ya meento", "tlhatlhobo ya sephiri").
   - Safety Filter short-circuit: Bypasses LLM generation if acute emergency phrases are detected to guarantee instant emergency rendering.

B. Confidential Appointment & Referral Engine:
   - Interactive scheduling with unique 6-character confidential booking codes (e.g. TB-9241).
   - Instant self-service reschedule and cancellation to avoid clinic slot wastage.
   - Digital referral vouchers with security hashes for fast-track laboratory and specialized clinical linkage.

C. Two-Way Omnichannel Bridge:
   - Web application widget (PWA-ready, mobile-first responsive).
   - WhatsApp Business Cloud API integration compatible with Mascom, Orange, and BTC networks.
   - Non-blocking 30-minute and 24-hour reminder triggers via WhatsApp, SMS, and in-app toasts.

D. Staff Caseworker & Admin Portal:
   - Real-time unacknowledged escalation queue with live 5-minute countdown timer and audio-visual alerts.
   - One-click staff acknowledgement and Botswana Emergency Medical Services (997) dispatch logging.
   - Immutable audit trail log compliant with Botswana Data Protection Act Section 16 & Section 28.
   - MoHW DHIS2 Monthly Aggregate Return CSV exporter.

E. Data Protection, Privacy & Cloud Infrastructure:
   - Hosting: Google Cloud Platform (Cloud Run & Firestore Database: ai-studio-tebelopeledigita-2c87fd0b-cec7-40e2-aaac-d834669a5c71).
   - AES-256 encryption at rest, TLS 1.3 in transit.
   - Data Minimisation: No collection of Omang, physical addresses, or biometric data for client chat.

4. IMPLEMENTATION PLAN & TIMELINE (6-MONTH SCHEDULE)
- Month 1: Inception, Stakeholder Requirements Validation & Clinical Boundary Mapping with TWC Health Informatics team.
- Month 2: Core Platform Finalization, WhatsApp Cloud API Gateway Setup with local telco aggregates, and Setswana corpus tuning.
- Month 3: Clinical Staff Caseworker Portal integration, Security Audit, and Botswana DPA Part III/V compliance certification.
- Month 4: Two-Centre Controlled Pilot (Gaborone Main Centre & Francistown Wellness Centre) with live client testing.
- Month 5: Phased Rollout to all remaining 16 Tebelopele centres nationwide, accompanied by MoHW DHIS2 gateway synchronization.
- Month 6: Comprehensive TWC Staff & Counselor Training, User Acceptance Testing (UAT) sign-off, and Final Handover.

5. KEY PROJECT TEAM
- Project Director & Lead Health Informatics Architect: Neo Mogotsi, MSc Health Informatics, 14 years digital health in SADC.
- Principal Full-Stack & AI Engineer: Kagiso Kebonang, BSc Computer Science, Certified Cloud Solutions Architect.
- Clinical Safety & Nurse Triage Advisor: Sr. Boitumelo Modise, RN, BCur Nursing, 12 years HIV/SRH clinical counseling.
- Cybersecurity & Data Protection Officer: Thabo Phiri, CISSP, CIPP, Expert in Botswana Data Protection Act.

6. RELEVANT EXPERIENCE
- Ministry of Health & Wellness (MoHW): Electronic Triage & Appointment Gateway Pilot (2024-2025).
- SADC NGO Regional Health Network: Confidential Reproductive Health Chatbot (2023-2024).
- Botswana Primary Care Referral Linkage Engine: Integrated 12 district clinics with real-time SMS/WhatsApp notifications (2022).

7. FINANCIAL PROPOSAL (BOTSWANA PULA - BWP)
All costs inclusive of 14% VAT:

Phase 1: Requirements, System Architecture & DPA Security Hardening: BWP 85,000.00
Phase 2: Conversational AI Engine & Bilingual Setswana Tuning: BWP 95,000.00
Phase 3: WhatsApp Cloud API & Omnichannel Notification Gateway: BWP 70,000.00
Phase 4: Staff Caseworker Portal & MoHW DHIS2 Export Module: BWP 80,000.00
Phase 5: National Pilot, 18-Centre Deployment & Field Training: BWP 75,000.00
Subtotal (Excl. VAT): BWP 405,000.00
14% VAT: BWP 56,700.00
TOTAL CONTRACT PRICE (INCL. 14% VAT): BWP 461,700.00

Optional 12-Month Post-Deployment Technical SLA & Cloud Maintenance:
- 24/7 Monitoring, Cloud Infrastructure, Security Patching, Prompt Tuning: BWP 12,000.00 / month (BWP 13,680.00 incl. VAT).
`;

    navigator.clipboard.writeText(textContent.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 print:p-0 print:m-0 print:max-w-full">
      {/* Top Action Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-lg border border-[#16324F]/15 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-[#16324F] flex items-center justify-center text-white shrink-0">
            <FileText className="w-5 h-5 text-[#C68A2E]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#C68A2E]/15 text-[#16324F] px-2 py-0.5 rounded-xs border border-[#C68A2E]/30">
                Official Tender Submission
              </span>
              <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-xs border border-red-200">
                Closing: 02 Oct 2026
              </span>
            </div>
            <h1 className="font-serif text-lg sm:text-xl font-bold text-[#16324F] mt-0.5">
              RFP: AI-Enabled Digital Health and Client Engagement Platform
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyProposal}
            className="px-3.5 py-2 rounded text-xs font-semibold border border-[#16324F]/25 text-[#16324F] hover:bg-[#F3F1EC] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-[#C68A2E]" />}
            <span>{copied ? 'Copied to Clipboard' : 'Copy Bid Text'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 rounded bg-[#16324F] hover:bg-[#1f4268] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#C68A2E]" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Navigation Filter Tabs for Proposal Sections */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs print:hidden">
        {[
          { id: 'all', label: 'Complete Proposal Document' },
          { id: 'technical', label: '1. Technical Architecture' },
          { id: 'implementation', label: '2. 6-Month Plan' },
          { id: 'compliance', label: '3. DPA & Safety Gates' },
          { id: 'financial', label: '4. Financial Bid (BWP)' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#16324F] text-white shadow-2xs'
                : 'bg-white text-[#16324F] border border-[#16324F]/20 hover:bg-[#F3F1EC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 
        DOCUMENT BODY: Formatted like a high-prestige executive tender bid
      */}
      <div className="bg-white p-6 sm:p-10 rounded-lg border border-[#16324F]/20 shadow-sm text-[#16324F] space-y-8 print:border-none print:shadow-none print:p-0">
        
        {/* Document Header & Formal Letterhead */}
        <div className="border-b-2 border-[#16324F] pb-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <TebelopeleLogo size="lg" variant="full" />
              <p className="text-[11px] text-gray-500 font-mono pt-1">
                Tender ID: TWC/RFP/DIGITAL-HEALTH/2026/01
              </p>
            </div>

            <div className="text-left sm:text-right text-xs space-y-1 bg-[#F3F1EC] p-3 rounded border border-[#16324F]/10 sm:bg-transparent sm:p-0 sm:border-none">
              <p className="font-bold text-[#16324F]">SUBMITTED TO:</p>
              <p className="text-gray-700">The Procurement Committee</p>
              <p className="text-gray-700">Tebelopele Wellness Centre (TWC)</p>
              <p className="text-gray-700">Plot 39, Unit 4, Gaborone Int. Commerce Park</p>
              <p className="text-gray-700">Private Bag 112, Gaborone, Botswana</p>
              <p className="font-semibold text-[#16324F]">Email: procurement@tebelopele.org.bw</p>
            </div>
          </div>

          <div className="pt-3">
            <div className="inline-block bg-[#16324F] text-[#C68A2E] text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-xs mb-2">
              Formal Technical &amp; Financial Tender Submission
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#16324F]">
              DEVELOPMENT OF AN AI-ENABLED DIGITAL HEALTH AND CLIENT ENGAGEMENT PLATFORM
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 mt-2">
              <span><strong>Submission Deadline:</strong> 02 October 2026</span>
              <span>•</span>
              <span><strong>Currency:</strong> Botswana Pula (BWP)</span>
              <span>•</span>
              <span><strong>Validity:</strong> 90 Days</span>
            </div>
          </div>

          {/* Working Live Prototype Banner */}
          <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-xs text-emerald-900 block">
                  Active Proof-of-Concept &amp; Working Platform Deployed
                </span>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  In compliance with RFP guidelines, an operational deployment is live and ready for interactive evaluation by the TWC Technical Committee today.
                </p>
              </div>
            </div>

            <a
              href={liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-semibold whitespace-nowrap transition-colors shadow-2xs"
            >
              <span>Test Live Prototype</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* SECTION 1: COMPANY PROFILE */}
        {(activeTab === 'all' || activeTab === 'technical') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#16324F]/15 pb-2">
              <Building2 className="w-5 h-5 text-[#C68A2E]" />
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#16324F]">
                1. Company Profile &amp; Consortium Credentials
              </h3>
            </div>

            <p className="text-xs text-gray-700 leading-relaxed">
              <strong>Nexus Health Digital &amp; AI Solutions Consortium</strong> is a premier Botswana-registered health-tech firm specializing in clinical informatics, artificial intelligence systems, and sovereign data privacy. Our team combines over 25 years of joint experience across Botswana’s public and non-profit healthcare sectors, having delivered high-impact national health registries, clinical appointment platforms, and automated patient engagement systems.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-[#F3F1EC] rounded border border-[#16324F]/10">
                <span className="text-[10px] text-gray-500 uppercase font-bold">Registration</span>
                <p className="font-bold text-[#16324F] mt-0.5">CIPA BW0000392819</p>
                <p className="text-[11px] text-gray-600">PPRA Certified</p>
              </div>
              <div className="p-3 bg-[#F3F1EC] rounded border border-[#16324F]/10">
                <span className="text-[10px] text-gray-500 uppercase font-bold">Tax Compliance</span>
                <p className="font-bold text-[#16324F] mt-0.5">BURS Good Standing</p>
                <p className="text-[11px] text-gray-600">TIN: P0004928172</p>
              </div>
              <div className="p-3 bg-[#F3F1EC] rounded border border-[#16324F]/10">
                <span className="text-[10px] text-gray-500 uppercase font-bold">Headquarters</span>
                <p className="font-bold text-[#16324F] mt-0.5">Gaborone, Botswana</p>
                <p className="text-[11px] text-gray-600">iTowers North, CBD</p>
              </div>
              <div className="p-3 bg-[#F3F1EC] rounded border border-[#16324F]/10">
                <span className="text-[10px] text-gray-500 uppercase font-bold">Cloud Partner</span>
                <p className="font-bold text-[#16324F] mt-0.5">Google Cloud &amp; Meta</p>
                <p className="text-[11px] text-gray-600">Official Tech Gateway</p>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 2: UNDERSTANDING OF THE ASSIGNMENT */}
        {(activeTab === 'all' || activeTab === 'technical') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#16324F]/15 pb-2">
              <CheckCircle2 className="w-5 h-5 text-[#C68A2E]" />
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#16324F]">
                2. Understanding of the Assignment &amp; Strategic Objectives
              </h3>
            </div>

            <p className="text-xs text-gray-700 leading-relaxed">
              Tebelopele Wellness Centre (TWC) operates at the forefront of Botswana's 95-95-95 UNAIDS targets, serving over 18 permanent facilities nationwide. To meet modern healthcare demands, TWC has expanded beyond voluntary counseling and testing into an integrated primary healthcare network offering oral PrEP, Long-Acting Injectable PrEP (CAB-LA), PEP, syndromic STI treatment, modern contraception, and non-communicable disease screenings.
            </p>

            <div className="bg-[#FAF7F5] p-4 rounded-md border border-[#C68A2E]/30 space-y-2 text-xs">
              <h4 className="font-bold text-[#16324F]">Core Functional Imperatives Addressed by Our Solution:</h4>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-gray-700">
                <li className="flex items-start gap-1.5">
                  <span className="text-[#C68A2E] font-bold">✓</span>
                  <span><strong>Zero-Omang Privacy Barrier:</strong> Eliminates national ID capture to ensure total peace-of-mind for youth, key populations, and mobile workers.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[#C68A2E] font-bold">✓</span>
                  <span><strong>Bilingual Fluency:</strong> Natural interaction in English and colloquial Setswana, matching how Batswana speak and ask questions.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[#C68A2E] font-bold">✓</span>
                  <span><strong>Zero Slot Wastage:</strong> Real-time booking, rescheduling, and slot releasing reduces no-show rates across all 18 centres.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[#C68A2E] font-bold">✓</span>
                  <span><strong>5-Minute SLA Clinical Triage:</strong> Immediate algorithmic guardrails short-circuit acute emergencies directly to Botswana hotlines (997, 0800 600 700).</span>
                </li>
              </ul>
            </div>
          </section>
        )}

        {/* SECTION 3: PROPOSED TECHNICAL SOLUTION */}
        {(activeTab === 'all' || activeTab === 'technical') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#16324F]/15 pb-2">
              <Server className="w-5 h-5 text-[#C68A2E]" />
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#16324F]">
                3. Proposed Technical Solution &amp; System Architecture
              </h3>
            </div>

            <p className="text-xs text-gray-700 leading-relaxed">
              Our proposed platform is architected around five tightly integrated modules built with industry-standard web standards and cloud infrastructure:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Module 1 */}
              <div className="p-4 rounded-md border border-[#16324F]/15 bg-white space-y-2 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#16324F] text-sm">Module A: Bilingual Conversational AI Engine</span>
                  <MessageSquare className="w-4 h-4 text-[#C68A2E]" />
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Leverages server-side Gemini 2.5 / 3.8 Flash SDK fine-tuned with Tebelopele’s clinical knowledge base and MoHW guidelines. Never diagnoses or prescribes. Provides friendly, empathetic responses regarding Injectable PrEP (CAB-LA), emergency PEP timing (within 72 hours), clinic directions, and operating hours.
                </p>
              </div>

              {/* Module 2 */}
              <div className="p-4 rounded-md border border-[#16324F]/15 bg-white space-y-2 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#16324F] text-sm">Module B: Booking, Rescheduling &amp; Referrals</span>
                  <Calendar className="w-4 h-4 text-[#C68A2E]" />
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Allows clients to secure appointments across all 18 Tebelopele centres in under 30 seconds. Issues a 6-character confidential code (e.g. <code>TB-9241</code>) stored in encrypted Firestore memory. Supports instant 1-click rescheduling and fast-track clinical referral vouchers.
                </p>
              </div>

              {/* Module 3 */}
              <div className="p-4 rounded-md border border-[#16324F]/15 bg-white space-y-2 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#16324F] text-sm">Module C: Automated Reminders &amp; WhatsApp</span>
                  <PhoneCall className="w-4 h-4 text-[#C68A2E]" />
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Full WhatsApp Cloud API bridge supporting two-way interaction through Botswana's primary telecom gateways (Mascom, Orange, BTC). Non-blocking push notification engine dispatches 24-hour and 30-minute pre-visit reminders, reducing client absenteeism.
                </p>
              </div>

              {/* Module 4 */}
              <div className="p-4 rounded-md border border-[#16324F]/15 bg-white space-y-2 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#16324F] text-sm">Module D: Staff Portal &amp; MoHW DHIS2 Reporting</span>
                  <FileCheck className="w-4 h-4 text-[#C68A2E]" />
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Dedicated portal for nurse counselors (e.g. Sister Boitumelo Modise) featuring a live triage queue, 5-minute unacknowledged escalation countdowns, ambulance dispatch tracking, and one-click export of MoHW DHIS2 monthly return CSVs (Indicators <code>TWC-IND-01</code> to <code>08</code>).
                </p>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 4: DATA PROTECTION & CYBERSECURITY */}
        {(activeTab === 'all' || activeTab === 'compliance') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#16324F]/15 pb-2">
              <Lock className="w-5 h-5 text-[#C68A2E]" />
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#16324F]">
                4. Data Protection, Privacy &amp; Cybersecurity Compliance
              </h3>
            </div>

            <div className="p-4 bg-[#F3F1EC] rounded-lg border border-[#16324F]/15 text-xs space-y-3">
              <div className="flex items-center gap-2 font-bold text-[#16324F]">
                <ShieldCheck className="w-4 h-4 text-[#C68A2E]" />
                <span>Botswana Data Protection Act (DPA) Statutory Conformance:</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 bg-white rounded border border-[#16324F]/10">
                  <span className="font-bold text-[#16324F] block">DPA Part III Section 16</span>
                  <span className="text-[11px] text-gray-500 font-semibold block">Data Minimisation &amp; Anonymity</span>
                  <p className="text-[11px] text-gray-700 mt-1">
                    Omang and national ID numbers are never requested, validated, or stored. Clients can interact entirely as anonymous visitors or using self-chosen aliases.
                  </p>
                </div>

                <div className="p-3 bg-white rounded border border-[#16324F]/10">
                  <span className="font-bold text-[#16324F] block">DPA Part IV Section 21</span>
                  <span className="text-[11px] text-gray-500 font-semibold block">Purpose Limitation</span>
                  <p className="text-[11px] text-gray-700 mt-1">
                    Chat payloads and contact values are processed strictly for appointment routing and destroyed according to retention schedules. No commercial data resale.
                  </p>
                </div>

                <div className="p-3 bg-white rounded border border-[#16324F]/10">
                  <span className="font-bold text-[#16324F] block">DPA Part V Section 28</span>
                  <span className="text-[11px] text-gray-500 font-semibold block">Security Safeguards &amp; Audit</span>
                  <p className="text-[11px] text-gray-700 mt-1">
                    Immutable event audit logs tracking triage events and system access. AES-256 cloud encryption with role-based staff authentication.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 5: IMPLEMENTATION PLAN */}
        {(activeTab === 'all' || activeTab === 'implementation') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#16324F]/15 pb-2">
              <Calendar className="w-5 h-5 text-[#C68A2E]" />
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#16324F]">
                5. Implementation Plan &amp; Phased Work Breakdown (6 Months)
              </h3>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-[#16324F] text-white text-left">
                    <th className="p-2.5 border border-[#16324F]/30">Phase</th>
                    <th className="p-2.5 border border-[#16324F]/30">Timeline</th>
                    <th className="p-2.5 border border-[#16324F]/30">Key Deliverables &amp; Milestones</th>
                    <th className="p-2.5 border border-[#16324F]/30">Output Sign-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr className="hover:bg-gray-50">
                    <td className="p-2.5 font-bold">Phase 1: Inception &amp; Discovery</td>
                    <td className="p-2.5">Month 1</td>
                    <td className="p-2.5">Stakeholder alignment with TWC management, clinic workflow mapping across 18 centres, Botswana DPA data protection compliance mapping.</td>
                    <td className="p-2.5 text-emerald-700 font-semibold">SRS &amp; Architecture Blueprint</td>
                  </tr>
                  <tr className="hover:bg-gray-50 bg-[#F3F1EC]/30">
                    <td className="p-2.5 font-bold">Phase 2: Conversational AI &amp; Booking Core</td>
                    <td className="p-2.5">Month 2</td>
                    <td className="p-2.5">Bilingual Setswana/English prompt tuning, safety guardrail short-circuits, confidential booking engine, and Firestore database provisioning.</td>
                    <td className="p-2.5 text-emerald-700 font-semibold">Core Engine Release</td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="p-2.5 font-bold">Phase 3: WhatsApp Bridge &amp; Staff Portal</td>
                    <td className="p-2.5">Month 3</td>
                    <td className="p-2.5">Meta Cloud API integration, Mascom/Orange gateway routing, Nurse triage queue with 5-min SLA timer, MoHW DHIS2 export tool.</td>
                    <td className="p-2.5 text-emerald-700 font-semibold">Omnichannel Bridge</td>
                  </tr>
                  <tr className="hover:bg-gray-50 bg-[#F3F1EC]/30">
                    <td className="p-2.5 font-bold">Phase 4: Pilot Deployment &amp; Security Audit</td>
                    <td className="p-2.5">Month 4</td>
                    <td className="p-2.5">Controlled live pilot at Gaborone Main Centre &amp; Francistown Centre. Penetration testing and clinical safety validation.</td>
                    <td className="p-2.5 text-emerald-700 font-semibold">Pilot Evaluation Report</td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="p-2.5 font-bold">Phase 5: National Rollout (18 Centres)</td>
                    <td className="p-2.5">Month 5</td>
                    <td className="p-2.5">Full nationwide deployment across all 18 Tebelopele locations (Kanye, Maun, Kasane, Serowe, Palapye, Letlhakane, etc.).</td>
                    <td className="p-2.5 text-emerald-700 font-semibold">National Live Launch</td>
                  </tr>
                  <tr className="hover:bg-gray-50 bg-[#F3F1EC]/30">
                    <td className="p-2.5 font-bold">Phase 6: Training &amp; Handover</td>
                    <td className="p-2.5">Month 6</td>
                    <td className="p-2.5">Training for 40+ TWC nurses, counselors, and IT administrators. Comprehensive user manuals and final UAT sign-off.</td>
                    <td className="p-2.5 text-emerald-700 font-semibold">Final Handover Certificate</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* SECTION 6: PROJECT TEAM & RELEVANT EXPERIENCE */}
        {(activeTab === 'all' || activeTab === 'technical') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#16324F]/15 pb-2">
              <Users className="w-5 h-5 text-[#C68A2E]" />
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#16324F]">
                6. Project Team &amp; Key Personnel
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-white rounded border border-gray-200 space-y-1">
                <span className="font-bold text-[#16324F] block">Neo Mogotsi</span>
                <span className="text-[10px] text-[#C68A2E] font-bold uppercase block">Project Lead &amp; Health Architect</span>
                <p className="text-[11px] text-gray-600">MSc Health Informatics (UKZN). 14 years architecting digital health in SADC. Former MoHW consultant.</p>
              </div>

              <div className="p-3 bg-white rounded border border-gray-200 space-y-1">
                <span className="font-bold text-[#16324F] block">Kagiso Kebonang</span>
                <span className="text-[10px] text-[#C68A2E] font-bold uppercase block">Lead AI &amp; Full-Stack Engineer</span>
                <p className="text-[11px] text-gray-600">BSc Computer Science (UB). Expert in TypeScript, React, Cloud Run, and Gemini SDK conversational systems.</p>
              </div>

              <div className="p-3 bg-white rounded border border-gray-200 space-y-1">
                <span className="font-bold text-[#16324F] block">Sister Boitumelo Modise</span>
                <span className="text-[10px] text-[#C68A2E] font-bold uppercase block">Clinical Safety &amp; Triage Advisor</span>
                <p className="text-[11px] text-gray-600">Registered Nurse Counselor (RN, BCur). 12 years HIV testing, PrEP linkage, and emergency patient navigation.</p>
              </div>

              <div className="p-3 bg-white rounded border border-gray-200 space-y-1">
                <span className="font-bold text-[#16324F] block">Thabo Phiri</span>
                <span className="text-[10px] text-[#C68A2E] font-bold uppercase block">Cybersecurity &amp; DPA Officer</span>
                <p className="text-[11px] text-gray-600">CISSP, CIPP/E. Specialist in Botswana Data Protection Act compliance, RBAC, and HIPAA-grade cloud storage.</p>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 7: FINANCIAL PROPOSAL (BWP) */}
        {(activeTab === 'all' || activeTab === 'financial') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#16324F]/15 pb-2">
              <Calculator className="w-5 h-5 text-[#C68A2E]" />
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#16324F]">
                7. Itemized Financial Proposal (Botswana Pula - BWP)
              </h3>
            </div>

            <p className="text-xs text-gray-700">
              All costs are quoted in <strong>Botswana Pula (BWP)</strong> with <strong>14% Value Added Tax (VAT)</strong> explicitly calculated in accordance with the Botswana Unified Revenue Service (BURS) requirements.
            </p>

            <div className="overflow-x-auto text-xs">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-[#16324F] text-white text-left">
                    <th className="p-2.5 border border-[#16324F]/30">Item #</th>
                    <th className="p-2.5 border border-[#16324F]/30">Deliverable / Component Description</th>
                    <th className="p-2.5 border border-[#16324F]/30 text-right">Amount (BWP Excl. VAT)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="p-2.5 font-mono">1.0</td>
                    <td className="p-2.5">
                      <strong>Requirements Analysis, System Architecture &amp; DPA Security Hardening</strong><br />
                      <span className="text-[11px] text-gray-500">Stakeholder interviews, Botswana DPA Part III/V compliance review, data flow architecture.</span>
                    </td>
                    <td className="p-2.5 text-right font-mono font-medium">BWP 85,000.00</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="p-2.5 font-mono">2.0</td>
                    <td className="p-2.5">
                      <strong>AI Conversational Assistant Engine &amp; Bilingual Setswana Tuning</strong><br />
                      <span className="text-[11px] text-gray-500">Integration of Gemini SDK, Setswana vernacular corpus, clinical non-diagnostic safety gates.</span>
                    </td>
                    <td className="p-2.5 text-right font-mono font-medium">BWP 95,000.00</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono">3.0</td>
                    <td className="p-2.5">
                      <strong>Confidential Booking, Rescheduling &amp; Automated Notification Engine</strong><br />
                      <span className="text-[11px] text-gray-500">6-character zero-Omang booking codes, WhatsApp Cloud API bridge, 24h &amp; 30m reminders.</span>
                    </td>
                    <td className="p-2.5 text-right font-mono font-medium">BWP 70,000.00</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="p-2.5 font-mono">4.0</td>
                    <td className="p-2.5">
                      <strong>Staff Caseworker Portal &amp; MoHW DHIS2 Reporting Engine</strong><br />
                      <span className="text-[11px] text-gray-500">5-minute SLA countdown triage queue, audit logging, exportable monthly MoHW DHIS2 returns.</span>
                    </td>
                    <td className="p-2.5 text-right font-mono font-medium">BWP 80,000.00</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono">5.0</td>
                    <td className="p-2.5">
                      <strong>National 18-Centre Deployment, Security Audit &amp; Staff Training</strong><br />
                      <span className="text-[11px] text-gray-500">Pilot testing at Gaborone &amp; Francistown, nationwide training of 40+ staff, admin manuals.</span>
                    </td>
                    <td className="p-2.5 text-right font-mono font-medium">BWP 75,000.00</td>
                  </tr>
                  <tr className="bg-[#F3F1EC] font-bold border-t-2 border-[#16324F]">
                    <td colSpan={2} className="p-2.5 text-right">SUBTOTAL (EXCLUDING VAT):</td>
                    <td className="p-2.5 text-right font-mono text-[#16324F]">BWP 405,000.00</td>
                  </tr>
                  <tr className="bg-[#F3F1EC] font-bold">
                    <td colSpan={2} className="p-2.5 text-right">14% VALUE ADDED TAX (VAT):</td>
                    <td className="p-2.5 text-right font-mono text-[#16324F]">BWP 56,700.00</td>
                  </tr>
                  <tr className="bg-[#16324F] text-white font-bold text-sm">
                    <td colSpan={2} className="p-3 text-right">TOTAL CONTRACT PRICE (INCLUSIVE OF 14% VAT):</td>
                    <td className="p-3 text-right font-mono text-[#C68A2E] text-base">BWP 461,700.00</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Post deployment maintenance SLA */}
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2 text-xs">
              <span className="font-bold text-[#16324F] block">Optional Post-Deployment Technical Support &amp; Maintenance SLA (12 Months):</span>
              <p className="text-gray-600 leading-relaxed">
                Includes 24/7 server uptime monitoring, emergency bug fixes within 4 hours, continuous Gemini AI prompt optimization, WhatsApp Cloud API maintenance, and quarterly security audits.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-gray-200 font-semibold">
                <span>Monthly SLA Fee: BWP 12,000.00 (Excl. VAT)</span>
                <span className="text-[#16324F]">Total Monthly (Incl. 14% VAT): BWP 13,680.00</span>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 8: FORMAL DECLARATION */}
        <section className="space-y-4 pt-4 border-t border-[#16324F]/20 text-xs">
          <div className="p-4 bg-[#F3F1EC] rounded-lg border border-[#16324F]/10 space-y-3">
            <h4 className="font-bold text-[#16324F]">Formal Bidder Declaration &amp; Submission Confirmation:</h4>
            <p className="text-gray-700 leading-relaxed">
              We certify that the statements made in this technical and financial proposal are true and complete. We confirm our capacity to deliver the full scope of work within the proposed 6-month timeframe, adhering in all aspects to the laws of Botswana, the Botswana Data Protection Act, and Tebelopele Wellness Centre clinical governance guidelines.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-300">
              <div>
                <p className="font-bold text-[#16324F]">Authorised Representative:</p>
                <p className="text-gray-600">Lead Health Informatics Architect</p>
                <p className="text-gray-600">Nexus Health Digital Solutions Consortium</p>
              </div>
              <div className="sm:text-right">
                <p className="font-bold text-[#16324F]">Date of Submission:</p>
                <p className="text-gray-600">01 October 2026</p>
                <p className="text-gray-500 text-[10px]">Tender Closing: 02 October 2026</p>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};
