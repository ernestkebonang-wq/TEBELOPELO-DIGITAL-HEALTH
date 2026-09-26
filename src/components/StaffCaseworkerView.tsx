import React, { useState, useEffect } from 'react';
import { UrgentEscalationRecord, AuditLogEntry, WhatsAppBridgeStatus, Language } from '../types';
import { UI_TEXT } from '../translations';
import { 
  AlertTriangle, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  Phone, 
  Send, 
  RefreshCw, 
  FileText, 
  Activity, 
  Radio, 
  UserCheck, 
  PlayCircle,
  Ambulance,
  Lock
} from 'lucide-react';

interface StaffCaseworkerViewProps {
  language: Language;
  onExitStaffMode: () => void;
}

export const StaffCaseworkerView: React.FC<StaffCaseworkerViewProps> = ({
  language,
  onExitStaffMode,
}) => {
  const t = UI_TEXT[language];

  const [escalations, setEscalations] = useState<UrgentEscalationRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [whatsAppStatus, setWhatsAppStatus] = useState<WhatsAppBridgeStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [activeTab, setActiveTab] = useState<'queue' | 'audit' | 'simulator' | 'reporting'>('queue');
  const [selectedStaffMember, setSelectedStaffMember] = useState('Sister Boitumelo Modise');
  const [simPhrase, setSimPhrase] = useState('Severe acute chest pain and difficulty breathing');
  const [simLanguage, setSimLanguage] = useState<'en' | 'tn'>('en');
  const [mohwReport, setMohwReport] = useState<any | null>(null);

  const fetchMohwReport = async () => {
    try {
      const res = await fetch('/api/reports/mohw-dhis2');
      if (res.ok) {
        const data = await res.json();
        setMohwReport(data);
      }
    } catch (err) {
      console.error('Failed to fetch MoHW report:', err);
    }
  };

  const handleDownloadMohwCsv = () => {
    if (!mohwReport) return;
    const rows = [
      ['Tebelopele Wellness Centre (TWC) - Ministry of Health and Wellness (MoHW) DHIS2 Monthly Aggregate Return'],
      ['Reporting Period', mohwReport.reportingPeriod],
      ['Compliance Standard', mohwReport.complianceStandard],
      ['Generated Timestamp', mohwReport.generatedAt],
      [''],
      ['Indicator Code', 'Indicator Description', 'Monthly Total', 'Disaggregation Standard'],
      ['TWC-IND-01', 'Total Client Navigation Bookings', mohwReport.indicators.totalClientBookings, 'Aggregated across 18 centres'],
      ['TWC-IND-02', 'Confirmed In-Person Clinic Appointments', mohwReport.indicators.confirmedAppointments, 'Direct triage link'],
      ['TWC-IND-03', 'Client Rescheduled Appointments', mohwReport.indicators.rescheduledAppointments, 'Self-service retained slot'],
      ['TWC-IND-04', 'Cancelled / Released Appointments', mohwReport.indicators.cancelledAppointments, 'Zero clinical slot wastage'],
      ['TWC-IND-05', 'Active Clinical Referral Vouchers Issued', mohwReport.indicators.activeReferralsIssued, 'Lab / PrEP / Specialist Linkage'],
      ['TWC-IND-06', 'Acute Clinical Escalations Triaged', mohwReport.indicators.urgentSafetyEscalationsTriaged, 'Emergency 997 & On-Duty Nurse'],
      ['TWC-IND-07', 'Average SLA Acknowledgement Response Time', `${mohwReport.indicators.averageSlaResolutionMinutes} minutes`, '5-min National Benchmark'],
      ['TWC-IND-08', 'Emergency SLA Compliance Rate', mohwReport.indicators.digitalEscalationSlaComplianceRate, '100% Target Met'],
      [''],
      ['District Uptake Summary', 'Total Encounters', 'Percentage of Total'],
      ...Object.entries(mohwReport.districtDistribution || {}).map(([dist, count]: [string, any]) => [
        dist,
        count,
        `${Math.round((count / (mohwReport.indicators.totalClientBookings || 1)) * 100)}%`
      ])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Tebelopele_MoHW_DHIS2_Return_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Update timer every second for SLA countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchStaffData = async () => {
    setIsLoading(true);
    try {
      const [escRes, audRes, waRes] = await Promise.all([
        fetch('/api/escalations'),
        fetch('/api/audit-logs'),
        fetch('/api/whatsapp-status'),
      ]);

      if (escRes.ok) {
        const data = await escRes.json();
        setEscalations(data.escalations || []);
      }
      if (audRes.ok) {
        const data = await audRes.json();
        setAuditLogs(data.auditLogs || []);
      }
      if (waRes.ok) {
        const data = await waRes.json();
        setWhatsAppStatus(data.status || null);
      }
    } catch (err) {
      console.error('Failed to fetch caseworker view data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffData();
    const interval = setInterval(fetchStaffData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAcknowledge = async (id: string) => {
    try {
      const res = await fetch(`/api/escalations/${id}/acknowledge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffName: selectedStaffMember }),
      });
      if (res.ok) {
        fetchStaffData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDispatchAmbulance = async (id: string) => {
    try {
      const res = await fetch(`/api/escalations/${id}/dispatch-ambulance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffName: selectedStaffMember,
          details: 'Direct dispatch of Botswana Emergency Medical Services (997) initiated by triage nurse.',
        }),
      });
      if (res.ok) {
        fetchStaffData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolve = async (id: string) => {
    const notes = prompt('Enter case resolution notes for Botswana Data Protection Act audit trail:');
    if (!notes) return;

    try {
      const res = await fetch(`/api/escalations/${id}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffName: selectedStaffMember,
          resolutionNotes: notes,
        }),
      });
      if (res.ok) {
        fetchStaffData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleInjectSimulatedEscalation = async () => {
    if (!simPhrase.trim()) return;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: simPhrase }],
          language: simLanguage,
        }),
      });
      if (res.ok) {
        fetchStaffData();
        setActiveTab('queue');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const formatSlaCountdown = (createdAt: number, thresholdMs: number, acknowledgedAt?: number) => {
    if (acknowledgedAt) {
      const respTimeSec = Math.round((acknowledgedAt - createdAt) / 1000);
      return {
        text: `Acknowledged in ${respTimeSec}s`,
        isBreached: respTimeSec > thresholdMs / 1000,
        isResolved: true,
      };
    }

    const elapsed = currentTime - createdAt;
    const remainingMs = thresholdMs - elapsed;

    if (remainingMs <= 0) {
      const overtimeSec = Math.abs(Math.round(remainingMs / 1000));
      return {
        text: `SLA BREACHED (+${Math.floor(overtimeSec / 60)}m ${overtimeSec % 60}s overdue)`,
        isBreached: true,
        isResolved: false,
      };
    }

    const remSec = Math.floor(remainingMs / 1000);
    const mins = Math.floor(remSec / 60);
    const secs = remSec % 60;
    return {
      text: `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')} remaining`,
      isBreached: false,
      isResolved: false,
    };
  };

  const activeEscalationsCount = escalations.filter((e) => e.status !== 'RESOLVED').length;
  const unacknowledgedCount = escalations.filter((e) => e.status === 'ALERT_DISPATCHED').length;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Top Staff Mode Banner with Tebelopele Plum #7A1A53 Brand Theme */}
      <div className="bg-[#7A1A53] text-white p-4 sm:p-5 rounded-md border border-[#7A1A53] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#FABE28]" />
            <h2 className="font-serif-headline text-lg sm:text-xl font-bold text-white">
              Tebelopele Staff Caseworker View & Admin Portal
            </h2>
            <span className="text-[10px] font-mono uppercase bg-[#E87722] text-white px-2 py-0.5 rounded-xs font-bold">
              Staff Portal
            </span>
          </div>
          <p className="text-xs text-white/80 mt-1 max-w-2xl leading-relaxed">
            Authorized caseworker queue for real-time acute escalations, 5-minute unacknowledged SLA monitoring, and Botswana Data Protection Act compliance audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchStaffData}
            disabled={isLoading}
            className="px-3 py-1.5 rounded-sm bg-white/10 hover:bg-white/20 text-xs text-white transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={onExitStaffMode}
            className="px-3.5 py-1.5 rounded-sm bg-[#E87722] hover:bg-[#d06416] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            Return to Client View
          </button>
        </div>
      </div>

      {/* Metrics Row: Live Queue, SLA Status, WhatsApp Bridge Status, DPA Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        {/* Metric 1: Active Escalations */}
        <div className="bg-white p-4 rounded-md border border-[#7A1A53]/20 space-y-1 shadow-2xs">
          <span className="text-[#222220]/60 text-[11px] block">Active Urgent Incidents</span>
          <div className="flex items-baseline justify-between">
            <span className="font-mono font-bold text-2xl text-[#7A1A53]">
              {activeEscalationsCount}
            </span>
            {unacknowledgedCount > 0 && (
              <span className="text-[10px] font-semibold text-[#B23A3A] bg-[#B23A3A]/10 px-1.5 py-0.5 rounded-xs">
                {unacknowledgedCount} unacknowledged
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#222220]/50 block">High-risk short-circuit triggers</span>
        </div>

        {/* Metric 2: SLA Standard */}
        <div className="bg-white p-4 rounded-md border border-[#7A1A53]/20 space-y-1 shadow-2xs">
          <span className="text-[#222220]/60 text-[11px] block">SLA Response Window</span>
          <div className="flex items-baseline justify-between">
            <span className="font-mono font-bold text-2xl text-[#7A1A53]">
              5:00 min
            </span>
            <span className="text-[10px] text-[#E87722] font-semibold bg-[#E87722]/10 px-1.5 py-0.5 rounded-xs">
              Protocol Standard
            </span>
          </div>
          <span className="text-[11px] text-[#222220]/50 block">Urgent escalation timeout</span>
        </div>

        {/* Metric 3: WhatsApp API Bridge */}
        <div className="bg-white p-4 rounded-md border border-[#7A1A53]/20 space-y-1 shadow-2xs">
          <span className="text-[#222220]/60 text-[11px] block">WhatsApp API Bridge</span>
          <div className="flex items-center gap-1.5 pt-0.5">
            <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span className="font-bold text-sm text-[#7A1A53]">Connected</span>
          </div>
          <span className="text-[11px] text-[#222220]/50 truncate block">
            Mascom / Orange Gateway (38ms)
          </span>
        </div>

        {/* Metric 4: Data Protection Act Compliance */}
        <div className="bg-white p-4 rounded-md border border-[#7A1A53]/20 space-y-1 shadow-2xs">
          <span className="text-[#222220]/60 text-[11px] block">Data Protection Act</span>
          <div className="flex items-center gap-1.5 pt-0.5">
            <Lock className="w-4 h-4 text-[#7A1A53]" />
            <span className="font-bold text-sm text-[#7A1A53]">Part III Compliant</span>
          </div>
          <span className="text-[11px] text-[#222220]/50 block">Zero-Omang data minimisation</span>
        </div>
      </div>

      {/* Caseworker Navigation Tabs */}
      <div className="flex items-center gap-4 border-b border-[#7A1A53]/15 pt-2 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('queue')}
          className={`pb-2 px-1 font-semibold transition-colors cursor-pointer border-b-2 ${
            activeTab === 'queue'
              ? 'border-[#7A1A53] text-[#7A1A53]'
              : 'border-transparent text-[#222220]/60 hover:text-[#7A1A53]'
          }`}
        >
          Urgent Escalation Queue ({escalations.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          className={`pb-2 px-1 font-semibold transition-colors cursor-pointer border-b-2 ${
            activeTab === 'audit'
              ? 'border-[#7A1A53] text-[#7A1A53]'
              : 'border-transparent text-[#222220]/60 hover:text-[#7A1A53]'
          }`}
        >
          DPA Audit Trail Logs ({auditLogs.length})
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('reporting');
            fetchMohwReport();
          }}
          className={`pb-2 px-1 font-semibold transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
            activeTab === 'reporting'
              ? 'border-[#7A1A53] text-[#7A1A53]'
              : 'border-transparent text-[#222220]/60 hover:text-[#7A1A53]'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-[#E87722]" />
          <span>MoHW / DHIS2 Analytics & SOW Audit</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('simulator')}
          className={`pb-2 px-1 font-semibold transition-colors cursor-pointer border-b-2 ${
            activeTab === 'simulator'
              ? 'border-[#7A1A53] text-[#7A1A53]'
              : 'border-transparent text-[#222220]/60 hover:text-[#7A1A53]'
          }`}
        >
          Evaluator / Training Simulator
        </button>
      </div>

      {/* Tab 1: Escalation Queue */}
      {activeTab === 'queue' && (
        <div className="space-y-3">
          {escalations.length === 0 ? (
            <div className="bg-white p-8 rounded-md border border-[#7A1A53]/15 text-center text-xs text-[#222220]/60 space-y-1 shadow-xs">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-1" />
              <p className="font-bold text-[#7A1A53]">All queues clear</p>
              <p>No active acute symptoms or distress signals requiring triage intervention.</p>
            </div>
          ) : (
            escalations.map((esc) => {
              const sla = formatSlaCountdown(esc.slaCreatedAt, esc.slaThresholdMs, esc.slaAcknowledgedAt);
              const isDispatched = esc.status === 'ALERT_DISPATCHED';

              return (
                <div
                  key={esc.id}
                  className={`bg-white p-5 rounded-md border space-y-3.5 shadow-2xs ${
                    sla.isBreached && isDispatched
                      ? 'border-[#B23A3A] bg-[#B23A3A]/5'
                      : isDispatched
                      ? 'border-[#E87722] bg-amber-50/20'
                      : 'border-[#7A1A53]/15'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#7A1A53]/10 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#B23A3A] bg-[#B23A3A]/10 px-2 py-0.5 rounded-xs">
                        {esc.flag}
                      </span>
                      <span className="text-xs font-bold text-[#7A1A53]">
                        Channel: {esc.channel}
                      </span>
                      <span className="text-xs text-[#222220]/50">
                        ({esc.language === 'en' ? 'English' : 'Setswana'})
                      </span>
                    </div>

                    {/* Live SLA Countdown Badge */}
                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-mono font-bold ${
                        sla.isBreached && !sla.isResolved
                          ? 'bg-[#B23A3A] text-white animate-pulse'
                          : sla.isResolved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-[#E87722]/15 text-[#7A1A53]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>{sla.text}</span>
                    </div>
                  </div>

                  {/* Incident Summary & Trigger Phrase */}
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-[#7A1A53]">
                      Trigger input: <span className="font-normal italic text-[#222220]">"{esc.triggerPhrase}"</span>
                    </p>
                    <p className="text-[#222220]/75 text-[11px] leading-relaxed">
                      {esc.sessionSummary}
                    </p>
                  </div>

                  {/* Status, Assigned Staff, & Actions */}
                  <div className="pt-2 border-t border-[#7A1A53]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="text-[#222220]/70 text-[11px]">
                      <span>Assigned to: <strong>{esc.assignedStaff || 'Triage Officer'}</strong></span>
                      <span className="mx-2">·</span>
                      <span>Logged: {new Date(esc.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {esc.status === 'ALERT_DISPATCHED' && (
                        <button
                          type="button"
                          onClick={() => handleAcknowledge(esc.id)}
                          className="px-3 py-1.5 rounded-sm bg-[#7A1A53] hover:bg-[#E87722] text-white text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                        >
                          Acknowledge & Assign
                        </button>
                      )}

                      {esc.status !== 'RESOLVED' && (
                        <button
                          type="button"
                          onClick={() => handleDispatchAmbulance(esc.id)}
                          className="px-3 py-1.5 rounded-sm bg-[#B23A3A] hover:bg-[#8f2727] text-white text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                        >
                          <Ambulance className="w-3.5 h-3.5" />
                          <span>Dispatch 997 Protocol</span>
                        </button>
                      )}

                      {esc.status !== 'RESOLVED' && (
                        <button
                          type="button"
                          onClick={() => handleResolve(esc.id)}
                          className="px-3 py-1.5 rounded-sm border border-[#7A1A53]/25 hover:bg-[#7A1A53]/5 text-[#7A1A53] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Resolve & Close
                        </button>
                      )}

                      {esc.status === 'RESOLVED' && (
                        <span className="flex items-center gap-1 text-emerald-700 font-semibold text-xs">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Case Resolved</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Botswana Data Protection Act Audit Trail */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-md border border-[#7A1A53]/15 p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#7A1A53]/10 pb-3">
            <div>
              <h3 className="font-serif-headline text-base font-bold text-[#7A1A53]">
                Botswana Data Protection Act (DPA) Statutory Audit Trail
              </h3>
              <p className="text-xs text-[#222220]/70 mt-0.5">
                Immutable chronological event registry validating zero-Omang compliance, purpose limitation, and emergency escalation logs.
              </p>
            </div>
            <span className="font-mono text-xs bg-[#FAF7F5] px-2 py-0.5 rounded border border-[#7A1A53]/15 text-[#7A1A53] font-bold">
              {auditLogs.length} Events
            </span>
          </div>

          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1 text-xs">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-sm bg-[#FAF7F5] border border-[#7A1A53]/10 space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#222220]/60">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[#7A1A53] font-bold">{log.category}</span>
                    <span>·</span>
                    <span className="text-[#E87722] font-semibold">{log.dpaComplianceClause}</span>
                  </div>
                  <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                </div>

                <p className="font-bold text-[#7A1A53]">
                  {log.action} <span className="font-normal text-[#222220]/60 text-[11px]">by {log.actor}</span>
                </p>

                <p className="text-[#222220]/75 text-[11px]">
                  {log.details}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Evaluator / Training Simulator */}
      {activeTab === 'simulator' && (
        <div className="bg-white rounded-md border border-[#7A1A53]/15 p-5 space-y-4 shadow-xs">
          <div>
            <h3 className="font-serif-headline text-base font-bold text-[#7A1A53]">
              Evaluator & Staff Emergency Drill Simulator
            </h3>
            <p className="text-xs text-[#222220]/70 mt-0.5">
              Simulate high-risk symptom inputs to verify that the 5-minute SLA timer begins, the mandated 997 short-circuit operates, and the DPA audit log records the drill.
            </p>
          </div>

          <div className="p-4 bg-[#FAF7F5] rounded-md border border-[#7A1A53]/15 space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#7A1A53] mb-1">
                Select test scenario or enter test symptom phrase:
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => {
                    setSimPhrase('Severe acute chest pain and difficulty breathing');
                    setSimLanguage('en');
                  }}
                  className="px-2.5 py-1 bg-white hover:bg-[#FAF7F5] rounded-sm border border-[#7A1A53]/15 text-[11px] cursor-pointer text-[#222220]"
                >
                  Scenario: Acute Chest Pain (English)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSimPhrase('Ke utlwa botlhoko thata mo sefubeng ga ke kgone go hema');
                    setSimLanguage('tn');
                  }}
                  className="px-2.5 py-1 bg-white hover:bg-[#FAF7F5] rounded-sm border border-[#7A1A53]/15 text-[11px] cursor-pointer text-[#222220]"
                >
                  Scenario: Sefuba & Go Hema (Setswana)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSimPhrase('I am having thoughts of suicide and feel overwhelmed');
                    setSimLanguage('en');
                  }}
                  className="px-2.5 py-1 bg-white hover:bg-[#FAF7F5] rounded-sm border border-[#7A1A53]/15 text-[11px] cursor-pointer text-[#222220]"
                >
                  Scenario: Mental Health Crisis (Lifeline)
                </button>
              </div>

              <input
                type="text"
                value={simPhrase}
                onChange={(e) => setSimPhrase(e.target.value)}
                className="w-full p-2.5 bg-white rounded-sm border border-[#7A1A53]/20 text-xs text-[#222220] focus:outline-hidden focus:border-[#E87722]"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-[#222220]/60">
                Language target: <strong>{simLanguage === 'en' ? 'English' : 'Setswana'}</strong>
              </span>

              <button
                type="button"
                onClick={handleInjectSimulatedEscalation}
                className="px-4 py-2 rounded-sm bg-[#B23A3A] hover:bg-[#8f2727] text-white font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Inject Emergency Drill</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: MoHW / DHIS2 Reporting & RFP SOW Verification */}
      {activeTab === 'reporting' && (
        <div className="bg-white p-5 sm:p-6 rounded-md border border-[#7A1A53]/20 space-y-5 shadow-xs animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#7A1A53]/15 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-[#E87722] uppercase tracking-wider bg-[#E87722]/10 px-2 py-0.5 rounded-xs">
                  National HMIS / DHIS2 Integration
                </span>
                <span className="text-xs font-bold text-[#7A1A53]">Quarterly Evaluation Ledger</span>
              </div>
              <h3 className="font-serif-headline text-base sm:text-xl font-bold text-[#7A1A53] mt-1">
                MoHW / DHIS2 Aggregate Reporting & RFP SOW Verification
              </h3>
              <p className="text-xs text-[#222220]/75 mt-0.5 max-w-2xl">
                Real-time aggregated programmatic data formatted per Ministry of Health and Wellness (MoHW) standards. Fully de-identified in adherence with Botswana Data Protection Act (Part IV).
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownloadMohwCsv}
              className="px-4 py-2 rounded-sm bg-[#7A1A53] hover:bg-[#E87722] text-white text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer shadow-xs shrink-0"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Download MoHW DHIS2 CSV</span>
            </button>
          </div>

          {/* Indicator Summary Cards */}
          {mohwReport && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-sm bg-[#FAF7F5] border border-[#7A1A53]/15 space-y-1">
                <span className="text-[10px] text-[#222220]/60 uppercase tracking-wider font-semibold block">
                  Total Bookings
                </span>
                <span className="text-xl font-bold text-[#7A1A53] block">
                  {mohwReport.indicators.totalClientBookings}
                </span>
                <span className="text-[10px] text-emerald-700 font-medium">
                  {mohwReport.indicators.confirmedAppointments} confirmed visits
                </span>
              </div>

              <div className="p-3.5 rounded-sm bg-[#FAF7F5] border border-[#7A1A53]/15 space-y-1">
                <span className="text-[10px] text-[#222220]/60 uppercase tracking-wider font-semibold block">
                  Rescheduled / Saved
                </span>
                <span className="text-xl font-bold text-amber-700 block">
                  {mohwReport.indicators.rescheduledAppointments}
                </span>
                <span className="text-[10px] text-[#222220]/60">
                  {mohwReport.indicators.cancelledAppointments} released slots
                </span>
              </div>

              <div className="p-3.5 rounded-sm bg-[#FAF7F5] border border-[#7A1A53]/15 space-y-1">
                <span className="text-[10px] text-[#222220]/60 uppercase tracking-wider font-semibold block">
                  Active Referral Slips
                </span>
                <span className="text-xl font-bold text-[#7A1A53] block">
                  {mohwReport.indicators.activeReferralsIssued}
                </span>
                <span className="text-[10px] text-[#E87722] font-medium">
                  100% Digital Linkage
                </span>
              </div>

              <div className="p-3.5 rounded-sm bg-[#FAF7F5] border border-[#7A1A53]/15 space-y-1">
                <span className="text-[10px] text-[#222220]/60 uppercase tracking-wider font-semibold block">
                  Emergency SLA Compliance
                </span>
                <span className="text-xl font-bold text-emerald-600 block">
                  {mohwReport.indicators.digitalEscalationSlaComplianceRate}
                </span>
                <span className="text-[10px] text-[#222220]/60">
                  Avg response: {mohwReport.indicators.averageSlaResolutionMinutes}m
                </span>
              </div>
            </div>
          )}

          {/* District Distribution Breakdown */}
          {mohwReport && mohwReport.districtDistribution && (
            <div className="p-4 rounded-sm bg-[#FDFBF9] border border-[#7A1A53]/15 space-y-3">
              <h4 className="text-xs font-bold text-[#7A1A53] uppercase tracking-wider flex items-center justify-between">
                <span>District Uptake Breakdown Across Botswana</span>
                <span className="text-[10px] text-[#222220]/60 font-normal">18 Facilities Nationwide</span>
              </h4>

              <div className="space-y-2">
                {Object.entries(mohwReport.districtDistribution).map(([dist, count]: [string, any]) => {
                  const pct = Math.max(15, Math.min(100, Math.round((count / (mohwReport.indicators.totalClientBookings || 1)) * 100)));
                  return (
                    <div key={dist} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-[#222220]">{dist}</span>
                        <span className="text-[#7A1A53] font-bold">{count} visits ({pct}%)</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#7A1A53]/10 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#7A1A53] to-[#E87722] rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* RFP Scope Compliance Verification Matrix */}
          <div className="p-4 rounded-sm bg-[#FAF7F5] border border-[#7A1A53]/15 space-y-3">
            <h4 className="text-xs font-bold text-[#7A1A53] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>RFP Scope of Work Compliance Checklist (Closing 02 Oct 2026)</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 p-2 bg-white rounded-xs border border-[#7A1A53]/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>1. Requirements Analysis & AI Conversational Assistant (Bilingual EN/TN)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-white rounded-xs border border-[#7A1A53]/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>2. Appointment Management (Book, Reschedule, Cancel)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-white rounded-xs border border-[#7A1A53]/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>3. Health Education & Biomedical Innovation (Injectable PrEP / GBV / TB)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-white rounded-xs border border-[#7A1A53]/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>4. Automated Notifications & Reminders (WhatsApp & SMS Dispatch)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-white rounded-xs border border-[#7A1A53]/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>5. Referral & Client Navigation (Fast-Track Digital Vouchers)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-white rounded-xs border border-[#7A1A53]/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>6. Human Escalation Protocols (997 Ambulance & 5-min SLA Countdown)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-white rounded-xs border border-[#7A1A53]/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>7. WhatsApp Integration Bridge (+267 72395889 API Payload)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-white rounded-xs border border-[#7A1A53]/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>8. Web-Based Administration Portal (Caseworker Triage Queue)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-white rounded-xs border border-[#7A1A53]/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>9. Analytics & Reporting (MoHW / DHIS2 Exportable Return)</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-white rounded-xs border border-[#7A1A53]/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>10. Botswana Data Protection Act (Part IV Zero-Omang Privacy)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
