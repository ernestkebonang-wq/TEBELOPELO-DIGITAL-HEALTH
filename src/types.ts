export type Language = 'en' | 'tn';

export type NavTab = 'chat' | 'services' | 'appointments' | 'profile' | 'about' | 'proposal';

export type AppMode = 'client' | 'staff';

export type UserRole = 'client' | 'staff' | 'admin';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'counselor';
  content: string;
  timestamp: string;
  isUrgentEscalation?: boolean;
  isHumanHandover?: boolean;
  isTransitionNotice?: boolean; // "You're now connected with a Tebelopele team member"
  counselorName?: string;
  suggestedPrompts?: string[];
  interactiveServiceId?: string; // e.g. 'hiv-testing' to show location + hours options
  detectedServiceName?: string;
  confirmedBooking?: ServiceBooking; // Triggers the deliberate visual moment (two short rules)
  whatsAppBridgePrompt?: boolean;
}

export interface ClinicLocation {
  id: string;
  name: string;
  town: string;
  district: string;
  address: string;
  phone: string;
  tollFree: string;
  hoursWeekdays: string;
  hoursSaturday: string;
  hoursSunday: string;
  walkInAccepted: boolean;
  servicesOffered: string[];
  notes?: string;
}

export interface HealthService {
  id: string;
  titleEn: string;
  titleTn: string;
  category: 'hiv' | 'prevention' | 'wellness' | 'counselling' | 'srh';
  descriptionEn: string;
  descriptionTn: string;
  confidentialityNoteEn: string;
  confidentialityNoteTn: string;
  durationMinutes: number;
  cost: string; // e.g., "Free / Mahala"
  walkInFriendly: boolean;
  preparationNoteEn: string;
  preparationNoteTn: string;
}

export interface ServiceBooking {
  id: string;
  userId?: string;
  referenceCode: string; // e.g. "TB-8492"
  serviceId: string;
  serviceTitle: string;
  clinicId: string;
  clinicName: string;
  clinicAddress?: string;
  appointmentDate: string;
  timeSlot: string;
  clientInitialsOrAlias: string;
  contactMethod: 'sms' | 'whatsapp' | 'call' | 'anonymous_code';
  contactValue?: string;
  status: 'Requested' | 'Confirmed' | 'Scheduled' | 'Rescheduled' | 'Cancelled';
  cancellationReason?: string;
  rescheduledFrom?: string;
  reminderPreferences?: {
    whatsapp: boolean;
    sms: boolean;
    inApp: boolean;
    leadTime: '24h' | '2h' | 'both';
  };
  createdAt: string;
}

export interface ServiceReferral {
  id: string;
  userId?: string;
  referralCode: string;
  serviceTitle: string;
  clinicName: string;
  clinicAddress: string;
  issuedDate: string;
  validUntil: string;
  status: 'Active' | 'Redeemed' | 'Pending' | 'Expired';
  referralType: 'Clinical Linkage' | 'Lab Fast-Track' | 'Specialist Consultation';
}

export interface AuditLogEntry {
  id: string;
  userId?: string;
  timestamp: string;
  category: 'SAFETY_ESCALATION' | 'DATA_PROTECTION' | 'HUMAN_HANDOVER' | 'APPOINTMENT';
  dpaComplianceClause: string;
  actor: string;
  action: string;
  details: string;
}

export interface UrgentEscalationRecord {
  id: string;
  userId?: string;
  timestamp: string;
  triggerPhrase: string;
  language: Language;
  status: 'ALERT_DISPATCHED' | 'STAFF_ACKNOWLEDGED' | 'CLINICAL_DISPATCH' | 'RESOLVED';
  flag: '[URGENT_ESCALATION]';
  assignedStaff?: string;
  sessionSummary: string;
  resolutionNotes?: string;
  slaCreatedAt: number;
  slaThresholdMs: number; // 5 minutes = 300,000ms
  slaAcknowledgedAt?: number;
  channel: 'Web Widget' | 'WhatsApp API Bridge';
  updatedAt?: string;
  auditTrail?: AuditLogEntry[];
}

export interface WhatsAppBridgeStatus {
  connected: boolean;
  phoneNumber: string;
  provider: 'Botswana Mascom / Orange / BTC Gateway';
  latencyMs: number;
  lastSyncTimestamp: string;
}
