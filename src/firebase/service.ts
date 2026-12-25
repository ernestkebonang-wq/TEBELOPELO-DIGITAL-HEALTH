import {
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { auth, db } from './config';
import { TEBELOPELE_CLINICS } from '../data/healthData';
import {
  ServiceBooking,
  ServiceReferral,
  UrgentEscalationRecord,
  AuditLogEntry,
  UserRole,
  Language,
} from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface AppUserProfile {
  uid: string;
  role: UserRole;
  displayName: string;
  isAnonymous: boolean;
  preferredLanguage: Language;
  email?: string;
  createdAt: string;
}

export interface MohwDhis2Report {
  reportingPeriod: string;
  reportingEntity: string;
  nationalHealthProgram: string;
  complianceStandard: string;
  indicators: {
    totalClientBookings: number;
    confirmedAppointments: number;
    rescheduledAppointments: number;
    cancelledAppointments: number;
    activeReferralsIssued: number;
    urgentSafetyEscalationsTriaged: number;
    averageSlaResolutionMinutes: number;
    digitalEscalationSlaComplianceRate: string;
  };
  districtDistribution: Record<string, number>;
  generatedAt: string;
}

function cleanDocId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
}

function clampString(value: string | undefined, maxLen: number, fallback = ''): string {
  const s = typeof value === 'string' ? value : fallback;
  return s.slice(0, maxLen);
}

function stripUndefined<T extends Record<string, any>>(obj: T): Partial<T> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as Partial<T>;
}

// ---------------- Auth & User Profiles ----------------
export async function ensureAnonymousUser(): Promise<User> {
  if (auth.currentUser) {
    return auth.currentUser;
  }
  const credential = await signInAnonymously(auth);
  return credential.user;
}

export async function loginWithEmail(email: string, pass: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email, pass);
  return cred.user;
}

export async function registerStaffOrClient(
  email: string,
  pass: string,
  displayName: string,
  role: UserRole = 'client'
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email, pass);
  const user = cred.user;

  const profile = stripUndefined({
    uid: user.uid,
    role: role === 'admin' ? 'staff' : role,
    displayName: clampString(
      displayName || (role === 'staff' ? 'Clinic Nurse Counselor' : 'Client'),
      100
    ),
    isAnonymous: false,
    preferredLanguage: 'en' as Language,
    email: user.email ? clampString(user.email, 150) : undefined,
    createdAt: new Date().toISOString(),
  });

  try {
    await setDoc(doc(db, 'users', user.uid), profile);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`);
  }
  return user;
}

export async function logOutUser(): Promise<void> {
  await signOut(auth);
  await signInAnonymously(auth);
}

export async function getUserProfile(uid: string): Promise<AppUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      return snap.data() as AppUserProfile;
    }
    return null;
  } catch (err) {
    console.warn('Could not fetch user profile:', err);
    return null;
  }
}

export async function createOrUpdateProfile(
  profile: Partial<AppUserProfile> & { uid: string }
): Promise<void> {
  const path = `users/${profile.uid}`;
  const safeData = stripUndefined({
    uid: profile.uid,
    role: profile.role || 'client',
    displayName: profile.displayName !== undefined ? clampString(profile.displayName, 100) : 'Client',
    isAnonymous: profile.isAnonymous ?? true,
    preferredLanguage: profile.preferredLanguage || 'en',
    email: profile.email !== undefined ? clampString(profile.email, 150) : undefined,
    createdAt: clampString(profile.createdAt || new Date().toISOString(), 64),
  });

  try {
    await setDoc(doc(db, 'users', profile.uid), safeData, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateUserLanguagePreference(uid: string, lang: Language): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), { preferredLanguage: lang });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ---------------- Appointments ----------------
export async function saveAppointment(booking: ServiceBooking, userId: string): Promise<void> {
  const cleanId = cleanDocId(booking.id);
  const path = `appointments/${cleanId}`;
  const allowedStatus = ['Requested', 'Confirmed', 'Scheduled', 'Rescheduled', 'Cancelled', 'Completed'];
  const status = allowedStatus.includes(booking.status) ? booking.status : 'Confirmed';
  const allowedContactMethods = ['sms', 'whatsapp', 'call', 'anonymous_code'];
  const contactMethod = allowedContactMethods.includes(booking.contactMethod)
    ? booking.contactMethod
    : 'anonymous_code';

  const appointmentDoc = stripUndefined({
    id: cleanId,
    userId,
    referenceCode: clampString(booking.referenceCode, 32, 'TB-0000'),
    serviceId: clampString(booking.serviceId, 64, 'hiv-testing'),
    serviceTitle: clampString(booking.serviceTitle, 160, 'Tebelopele Health Consultation'),
    clinicId: clampString(booking.clinicId, 64, 'gaborone-central'),
    clinicName: clampString(booking.clinicName, 160, 'Tebelopele Centre'),
    clinicAddress: booking.clinicAddress ? clampString(booking.clinicAddress, 256) : undefined,
    appointmentDate: clampString(booking.appointmentDate, 64, 'Tomorrow'),
    timeSlot: clampString(booking.timeSlot, 64, '09:00 AM'),
    clientInitialsOrAlias: clampString(booking.clientInitialsOrAlias || 'Client', 64),
    contactMethod,
    contactValue: booking.contactValue !== undefined ? clampString(booking.contactValue, 128) : undefined,
    status,
    rescheduledFrom: booking.rescheduledFrom ? clampString(booking.rescheduledFrom, 128) : undefined,
    cancellationReason: booking.cancellationReason ? clampString(booking.cancellationReason, 256) : undefined,
    createdAt: clampString(booking.createdAt || new Date().toISOString(), 64),
    updatedAt: new Date().toISOString(),
  });

  try {
    await setDoc(doc(db, 'appointments', cleanId), appointmentDoc);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateAppointment(
  appointmentId: string,
  updates: Partial<ServiceBooking>
): Promise<void> {
  const cleanId = cleanDocId(appointmentId);
  const path = `appointments/${cleanId}`;

  // Only include fields permitted by Firestore update security rule
  const payload = stripUndefined({
    appointmentDate: updates.appointmentDate !== undefined ? clampString(updates.appointmentDate, 64) : undefined,
    timeSlot: updates.timeSlot !== undefined ? clampString(updates.timeSlot, 64) : undefined,
    clinicId: updates.clinicId !== undefined ? clampString(updates.clinicId, 64) : undefined,
    clinicName: updates.clinicName !== undefined ? clampString(updates.clinicName, 160) : undefined,
    clinicAddress: updates.clinicAddress !== undefined ? clampString(updates.clinicAddress, 256) : undefined,
    status: updates.status,
    rescheduledFrom: updates.rescheduledFrom !== undefined ? clampString(updates.rescheduledFrom, 128) : undefined,
    cancellationReason: updates.cancellationReason !== undefined ? clampString(updates.cancellationReason, 256) : undefined,
    updatedAt: new Date().toISOString(),
  });

  try {
    await updateDoc(doc(db, 'appointments', cleanId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteAppointment(appointmentId: string): Promise<void> {
  const cleanId = cleanDocId(appointmentId);
  const path = `appointments/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'appointments', cleanId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeToAppointments(
  userId: string,
  isStaffMember: boolean,
  callback: (bookings: ServiceBooking[]) => void
) {
  const colRef = collection(db, 'appointments');
  const q = isStaffMember
    ? query(colRef, limit(100))
    : query(colRef, where('userId', '==', userId), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ServiceBooking[] = [];
      snapshot.forEach((d) => items.push(d.data() as ServiceBooking));
      items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      callback(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'appointments');
    }
  );
}

// ---------------- Escalations ----------------
export async function saveEscalation(
  escalation: UrgentEscalationRecord,
  userId: string
): Promise<void> {
  const cleanId = cleanDocId(escalation.id);
  const path = `escalations/${cleanId}`;
  const record = stripUndefined({
    id: cleanId,
    userId,
    timestamp: clampString(escalation.timestamp || new Date().toISOString(), 64),
    triggerPhrase: clampString(escalation.triggerPhrase, 500, 'Urgent symptom trigger'),
    language: escalation.language === 'tn' ? 'tn' : 'en',
    status: 'ALERT_DISPATCHED' as const,
    flag: clampString(escalation.flag || '[URGENT_ESCALATION]', 64),
    assignedStaff: escalation.assignedStaff
      ? clampString(escalation.assignedStaff, 128)
      : 'Tebelopele Clinical Triage Desk (On-Call Nurse)',
    sessionSummary: clampString(escalation.sessionSummary || '', 1000),
    slaCreatedAt: typeof escalation.slaCreatedAt === 'number' ? escalation.slaCreatedAt : Date.now(),
    slaThresholdMs:
      typeof escalation.slaThresholdMs === 'number' ? escalation.slaThresholdMs : 5 * 60 * 1000,
    channel:
      escalation.channel === 'WhatsApp API Bridge' ? 'WhatsApp API Bridge' : 'Web Widget',
    updatedAt: new Date().toISOString(),
  });

  try {
    await setDoc(doc(db, 'escalations', cleanId), record);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function acknowledgeEscalation(
  escalationId: string,
  staffName: string = 'Sister Boitumelo Modise'
): Promise<void> {
  const cleanId = cleanDocId(escalationId);
  const path = `escalations/${cleanId}`;
  try {
    await updateDoc(doc(db, 'escalations', cleanId), {
      status: 'STAFF_ACKNOWLEDGED',
      assignedStaff: clampString(staffName, 128),
      slaAcknowledgedAt: Date.now(),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function dispatchEscalationAmbulance(
  escalationId: string,
  staffName: string = 'Clinical Triage Coordinator'
): Promise<void> {
  const cleanId = cleanDocId(escalationId);
  const path = `escalations/${cleanId}`;
  try {
    await updateDoc(doc(db, 'escalations', cleanId), {
      status: 'CLINICAL_DISPATCH',
      assignedStaff: clampString(staffName, 128),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function resolveEscalation(
  escalationId: string,
  staffName: string = 'Clinical Supervisor',
  resolutionNotes: string = 'Client confirmed linked to emergency clinical care.'
): Promise<void> {
  const cleanId = cleanDocId(escalationId);
  const path = `escalations/${cleanId}`;
  try {
    await updateDoc(doc(db, 'escalations', cleanId), {
      status: 'RESOLVED',
      assignedStaff: clampString(staffName, 128),
      resolutionNotes: clampString(resolutionNotes, 1000),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export function subscribeToEscalations(
  callback: (records: UrgentEscalationRecord[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(collection(db, 'escalations'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const records: UrgentEscalationRecord[] = [];
      snapshot.forEach((d) => records.push(d.data() as UrgentEscalationRecord));
      records.sort((a, b) => (b.slaCreatedAt || 0) - (a.slaCreatedAt || 0));
      callback(records);
    },
    (err) => {
      if (onError) {
        onError(err);
      } else {
        console.warn('Error subscribing to escalations:', err);
      }
    }
  );
}

// ---------------- Referrals ----------------
export async function saveReferral(referral: ServiceReferral, userId: string): Promise<void> {
  const cleanId = cleanDocId(referral.id);
  const path = `referrals/${cleanId}`;
  const allowedStatus = ['Active', 'Redeemed', 'Pending', 'Expired'];
  const allowedTypes = ['Clinical Linkage', 'Lab Fast-Track', 'Specialist Consultation'];

  const record = stripUndefined({
    id: cleanId,
    userId,
    referralCode: clampString(referral.referralCode, 64),
    serviceTitle: clampString(referral.serviceTitle, 160),
    clinicName: clampString(referral.clinicName, 160),
    clinicAddress: referral.clinicAddress ? clampString(referral.clinicAddress, 256) : undefined,
    issuedDate: clampString(referral.issuedDate, 64),
    validUntil: clampString(referral.validUntil, 64),
    status: allowedStatus.includes(referral.status) ? referral.status : 'Active',
    referralType: allowedTypes.includes(referral.referralType)
      ? referral.referralType
      : 'Clinical Linkage',
  });

  try {
    await setDoc(doc(db, 'referrals', cleanId), record);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeToReferrals(
  userId: string,
  isStaffMember: boolean,
  callback: (referrals: ServiceReferral[]) => void
) {
  const colRef = collection(db, 'referrals');
  const q = isStaffMember
    ? query(colRef, limit(100))
    : query(colRef, where('userId', '==', userId), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: ServiceReferral[] = [];
      snapshot.forEach((d) => list.push(d.data() as ServiceReferral));
      list.sort((a, b) => (b.issuedDate || '').localeCompare(a.issuedDate || ''));
      callback(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'referrals');
    }
  );
}

// ---------------- Audit Logs (Immutable DPA Registry) ----------------
export async function logAuditEvent(entry: AuditLogEntry): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const cleanId = cleanDocId(entry.id || `aud-${Date.now()}`);
  const path = `auditLogs/${cleanId}`;
  const allowedCategories = ['SAFETY_ESCALATION', 'DATA_PROTECTION', 'HUMAN_HANDOVER', 'APPOINTMENT'];

  const record = {
    id: cleanId,
    userId: uid,
    timestamp: clampString(entry.timestamp || new Date().toISOString(), 64),
    category: allowedCategories.includes(entry.category) ? entry.category : 'DATA_PROTECTION',
    dpaComplianceClause: clampString(entry.dpaComplianceClause, 256),
    actor: clampString(entry.actor, 128),
    action: clampString(entry.action, 160),
    details: clampString(entry.details, 1000),
  };

  try {
    await setDoc(doc(db, 'auditLogs', cleanId), record);
  } catch (err) {
    console.warn('Failed to write audit log to Firestore:', err);
  }
}

export function subscribeToAuditLogs(
  callback: (logs: AuditLogEntry[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(collection(db, 'auditLogs'), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const logs: AuditLogEntry[] = [];
      snapshot.forEach((d) => logs.push(d.data() as AuditLogEntry));
      logs.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
      callback(logs);
    },
    (err) => {
      if (onError) {
        onError(err);
      } else {
        console.warn('Error subscribing to audit logs:', err);
      }
    }
  );
}

// ---------------- MoHW / DHIS2 Aggregate Reporting (Computed from Firestore) ----------------
export async function fetchMohwDhis2Report(): Promise<MohwDhis2Report> {
  const [bookingsSnap, referralsSnap, escalationsSnap] = await Promise.all([
    getDocs(query(collection(db, 'appointments'), limit(250))),
    getDocs(query(collection(db, 'referrals'), limit(250))),
    getDocs(query(collection(db, 'escalations'), limit(250))),
  ]);

  const bookings: ServiceBooking[] = [];
  bookingsSnap.forEach((d) => bookings.push(d.data() as ServiceBooking));

  const escalations: UrgentEscalationRecord[] = [];
  escalationsSnap.forEach((d) => escalations.push(d.data() as UrgentEscalationRecord));

  const total = bookings.length;
  const confirmed = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Scheduled').length;
  const rescheduled = bookings.filter((b) => b.status === 'Rescheduled').length;
  const cancelled = bookings.filter((b) => b.status === 'Cancelled').length;
  const totalReferrals = referralsSnap.size;
  const urgentCount = escalations.length;

  const acknowledged = escalations.filter((e) => typeof e.slaAcknowledgedAt === 'number');
  const avgMinutes =
    acknowledged.length > 0
      ? Number(
          (
            acknowledged.reduce(
              (sum, e) => sum + ((e.slaAcknowledgedAt || e.slaCreatedAt) - e.slaCreatedAt) / 60000,
              0
            ) / acknowledged.length
          ).toFixed(1)
        )
      : 0;
  const withinSla = acknowledged.filter(
    (e) => (e.slaAcknowledgedAt || 0) - e.slaCreatedAt <= (e.slaThresholdMs || 5 * 60 * 1000)
  ).length;
  const complianceRate =
    acknowledged.length > 0 ? `${Math.round((withinSla / acknowledged.length) * 100)}%` : '100%';

  const districtDistribution: Record<string, number> = {};
  bookings.forEach((b) => {
    const clinic = TEBELOPELE_CLINICS.find((c) => c.id === b.clinicId);
    const dist = clinic ? clinic.district : 'South East District';
    districtDistribution[dist] = (districtDistribution[dist] || 0) + 1;
  });

  return {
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
      averageSlaResolutionMinutes: avgMinutes,
      digitalEscalationSlaComplianceRate: complianceRate,
    },
    districtDistribution,
    generatedAt: new Date().toISOString(),
  };
}
