import React, { useState, useEffect } from 'react';
import { 
  Language, 
  NavTab, 
  AppMode, 
  ServiceBooking, 
  ServiceReferral, 
  HealthService, 
  ClinicLocation 
} from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ChatNavigator } from './components/ChatNavigator';
import { ServiceCatalogue } from './components/ServiceCatalogue';
import { AppointmentsView } from './components/AppointmentsView';
import { ProfileView } from './components/ProfileView';
import { StaffCaseworkerView } from './components/StaffCaseworkerView';
import { AboutTebelopeleView } from './components/AboutTebelopeleView';
import { ProposalSubmissionView } from './components/ProposalSubmissionView';
import { AppointmentNotificationBanner, isAppointmentWithin24Hours } from './components/AppointmentNotificationBanner';
import { AppointmentToastNotification } from './components/AppointmentToastNotification';
import { BookingModal } from './components/BookingModal';
import { EmergencyNumbersModal } from './components/EmergencyNumbersModal';
import { AuthModal } from './components/AuthModal';
import { 
  subscribeToAppointments, 
  subscribeToReferrals, 
  subscribeToEscalations,
  saveAppointment, 
  updateAppointment, 
  saveReferral,
  logAuditEvent
} from './firebase/service';

function AppContent() {
  const { user, profile, isStaff } = useAuth();
  const [language, setLanguage] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<NavTab>('chat');
  const [appMode, setAppMode] = useState<AppMode>('client');

  // Modals & Triggers
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>(undefined);
  const [preselectedClinicId, setPreselectedClinicId] = useState<string | undefined>(undefined);
  const [externalHandoverTriggered, setExternalHandoverTriggered] = useState(false);
  const [unacknowledgedCount, setUnacknowledgedCount] = useState<number>(0);
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState<string[]>([]);

  // Default seed appointments & referrals
  const [appointments, setAppointments] = useState<ServiceBooking[]>([
    {
      id: 'demo-b-1',
      referenceCode: 'TB-9241',
      serviceId: 'hiv-testing',
      serviceTitle: 'Confidential HIV Testing & Counselling',
      clinicId: 'gaborone-central',
      clinicName: 'Tebelopele Gaborone Main Centre',
      clinicAddress: 'Plot 14457, G-West Phase 1, Gaborone',
      appointmentDate: 'Tomorrow',
      timeSlot: '09:00 AM',
      clientInitialsOrAlias: 'Client',
      contactMethod: 'anonymous_code',
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    },
  ]);

  const [referrals, setReferrals] = useState<ServiceReferral[]>([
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
  ]);

  // Sync language with user profile preference if set
  useEffect(() => {
    if (profile?.preferredLanguage) {
      setLanguage(profile.preferredLanguage);
    }
  }, [profile?.preferredLanguage]);

  // Real-time Firestore sync for appointments and referrals
  useEffect(() => {
    if (!user?.uid) return;

    const unsubAppointments = subscribeToAppointments(user.uid, isStaff, (firebaseAppointments) => {
      if (firebaseAppointments.length > 0) {
        setAppointments(firebaseAppointments);
      }
    });

    const unsubReferrals = subscribeToReferrals(user.uid, isStaff, (firebaseReferrals) => {
      if (firebaseReferrals.length > 0) {
        setReferrals(firebaseReferrals);
      }
    });

    return () => {
      unsubAppointments();
      unsubReferrals();
    };
  }, [user?.uid, isStaff]);

  // Real-time Firestore listener for unacknowledged escalations badge
  useEffect(() => {
    if (!user?.uid) return;
    const unsubEscalations = subscribeToEscalations((records) => {
      const unack = records.filter((e) => e.status === 'ALERT_DISPATCHED').length;
      setUnacknowledgedCount(unack);
    });
    return () => unsubEscalations();
  }, [user?.uid]);

  const handleBookingConfirmed = async (newBooking: ServiceBooking) => {
    setAppointments((prev) => [newBooking, ...prev]);
    if (user?.uid) {
      try {
        await saveAppointment(newBooking, user.uid);
        await logAuditEvent({
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          category: 'APPOINTMENT',
          dpaComplianceClause: 'Botswana DPA Part IV Section 21 - Purpose Limitation & Consent',
          actor: 'Client Booking Engine',
          action: `Confirmed Appointment ${newBooking.referenceCode}`,
          details: `Booking logged for ${newBooking.serviceTitle} at ${newBooking.clinicName}. No Omang collected.`,
        });
      } catch (err) {
        console.warn('Could not sync booking to Firestore:', err);
      }
    }
  };

  const handleUpdateAppointment = async (updatedBooking: ServiceBooking) => {
    setAppointments((prev) =>
      prev.map((b) => (b.id === updatedBooking.id ? updatedBooking : b))
    );
    try {
      await updateAppointment(updatedBooking.id, updatedBooking);
      await logAuditEvent({
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        category: 'APPOINTMENT',
        dpaComplianceClause: 'Botswana DPA Part IV Section 21 - Purpose Limitation & Consent',
        actor: 'Client Booking Engine',
        action:
          updatedBooking.status === 'Cancelled'
            ? `Cancelled Appointment ${updatedBooking.referenceCode}`
            : `Rescheduled Appointment ${updatedBooking.referenceCode}`,
        details:
          updatedBooking.status === 'Cancelled'
            ? `Client cancelled appointment (${updatedBooking.serviceTitle} at ${updatedBooking.clinicName}). Reason: ${updatedBooking.cancellationReason || 'Client schedule conflict'}.`
            : `Appointment updated to ${updatedBooking.appointmentDate} (${updatedBooking.timeSlot}) at ${updatedBooking.clinicName}.`,
      });
    } catch (err) {
      console.warn('Could not sync updated appointment to Firestore:', err);
    }
  };

  const handleReferralConfirmed = async (newReferral: ServiceReferral) => {
    setReferrals((prev) => [newReferral, ...prev]);
    if (user?.uid) {
      try {
        await saveReferral(newReferral, user.uid);
        await logAuditEvent({
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          category: 'APPOINTMENT',
          dpaComplianceClause: 'Botswana DPA Part IV Section 21 - Purpose Limitation & Consent',
          actor: 'Client Navigation Referral Engine',
          action: `Issued Clinical Referral ${newReferral.referralCode}`,
          details: `Referral issued for ${newReferral.serviceTitle} at ${newReferral.clinicName}. No Omang required.`,
        });
      } catch (err) {
        console.warn('Could not sync referral to Firestore:', err);
      }
    }
  };

  const handleOpenBookingWithService = (service: HealthService) => {
    setPreselectedServiceId(service.id);
    setPreselectedClinicId(undefined);
    setIsBookingModalOpen(true);
  };

  const handleOpenBookingWithClinic = (clinic: ClinicLocation) => {
    setPreselectedClinicId(clinic.id);
    setPreselectedServiceId(undefined);
    setIsBookingModalOpen(true);
  };

  const handleTalkToPerson = () => {
    setAppMode('client');
    setActiveTab('chat');
    setExternalHandoverTriggered(true);
    setTimeout(() => setExternalHandoverTriggered(false), 500);
  };

  const handleQuickExit = () => {
    try {
      window.location.replace('https://www.google.com');
    } catch {
      window.location.href = 'https://www.google.com';
    }
  };

  const handleClearSession = () => {
    setAppointments([]);
    setReferrals([]);
  };

  const upcomingWithin24HoursGlobal = appointments.find(
    (b) => !dismissedNotificationIds.includes(b.id) && isAppointmentWithin24Hours(b)
  );

  return (
    <div className="min-h-screen bg-[#F3F1EC] text-[#16324F] flex flex-col font-sans selection:bg-[#16324F] selection:text-white">
      {/* 1. Header: Authentic Tebelopele Logo, Primary Interface Palette, Nav tabs, dual-mode toggle, Auth modal */}
      <Header
        language={language}
        onLanguageChange={setLanguage}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setAppMode('client');
          setActiveTab(tab);
        }}
        appMode={appMode}
        onToggleAppMode={() => setAppMode((prev) => (prev === 'client' ? 'staff' : 'client'))}
        onOpenHandover={handleTalkToPerson}
        onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onQuickExit={handleQuickExit}
        unacknowledgedEscalationsCount={unacknowledgedCount}
        hasAppointmentWithin24Hours={Boolean(upcomingWithin24HoursGlobal)}
      />

      {/* 2. Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5">
        {/* DUAL MODE: Staff Caseworker View / Admin Portal vs Client Navigator */}
        {appMode === 'staff' ? (
          <StaffCaseworkerView
            language={language}
            onExitStaffMode={() => setAppMode('client')}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
          />
        ) : (
          <>
            {/* Global In-App Notification Banner if appointment is within 24 hours */}
            {activeTab !== 'appointments' && upcomingWithin24HoursGlobal && (
              <div className="mb-5">
                <AppointmentNotificationBanner
                  language={language}
                  upcomingBooking={upcomingWithin24HoursGlobal}
                  onNavigateToAppointments={() => setActiveTab('appointments')}
                  onDismiss={(id) => setDismissedNotificationIds((prev) => [...prev, id])}
                />
              </div>
            )}

            {activeTab === 'chat' && (
              <ChatNavigator
                language={language}
                onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
                onOpenHandover={handleTalkToPerson}
                onBookingConfirmed={handleBookingConfirmed}
                onReferralConfirmed={handleReferralConfirmed}
                externalHandoverTriggered={externalHandoverTriggered}
              />
            )}

            {activeTab === 'services' && (
              <ServiceCatalogue
                language={language}
                onSelectServiceForBooking={handleOpenBookingWithService}
                onSelectClinicForBooking={handleOpenBookingWithClinic}
                onNavigateToChatWithQuery={(query) => {
                  setActiveTab('chat');
                }}
              />
            )}

            {activeTab === 'appointments' && (
              <AppointmentsView
                language={language}
                appointments={appointments}
                referrals={referrals}
                onOpenBooking={() => setIsBookingModalOpen(true)}
                onNavigateToChat={() => setActiveTab('chat')}
                onUpdateAppointment={handleUpdateAppointment}
                onSelectServiceForBooking={(serviceId) => {
                  setPreselectedServiceId(serviceId);
                  setPreselectedClinicId(undefined);
                  setIsBookingModalOpen(true);
                }}
                onSelectClinicForBooking={handleOpenBookingWithClinic}
              />
            )}

            {activeTab === 'about' && (
              <AboutTebelopeleView
                language={language}
                onBackToNavigator={() => setActiveTab('chat')}
              />
            )}

            {activeTab === 'proposal' && (
              <ProposalSubmissionView language={language} />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                language={language}
                onLanguageChange={setLanguage}
                onClearSession={handleClearSession}
              />
            )}
          </>
        )}
      </main>

      {/* 3. Official Tebelopele Headquarters & RFP Compliance Footer */}
      <Footer
        language={language}
        onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
        onOpenHandover={handleTalkToPerson}
        onNavigateToTab={(tab) => {
          setAppMode('client');
          setActiveTab(tab);
        }}
      />

      {/* 4. On-demand Emergency Numbers Modal */}
      <EmergencyNumbersModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        language={language}
      />

      {/* 5. Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        language={language}
        initialServiceId={preselectedServiceId}
        initialClinicId={preselectedClinicId}
        onBookingComplete={handleBookingConfirmed}
      />

      {/* 6. Firebase Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        language={language}
      />

      {/* 7. 30-Minute Non-blocking Push Toast Notification System */}
      <AppointmentToastNotification
        language={language}
        appointments={appointments}
        onNavigateToAppointments={() => {
          setAppMode('client');
          setActiveTab('appointments');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
