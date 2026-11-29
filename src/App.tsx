import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Compass,
  X,
} from 'lucide-react';
import { UserData } from './types';
import {
  clearActiveSession,
  createFreshUserState,
  deleteStoredAccount,
  getActiveSessionAccount,
  loadAllAccounts,
  saveAccount,
  triggerSystemNotification,
  updateAccountData,
} from './utils/schedule';
import LandingPage from './components/LandingPage';
import AuthScreen from './components/AuthScreen';
import OnboardingWizard from './components/OnboardingWizard';
import DashboardShell from './components/DashboardShell';
import RoadmapsHubPage from './components/RoadmapsHubPage';

type AppView = 'landing' | 'explore-roadmaps' | 'login' | 'signup' | 'onboarding' | 'app';

interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'error';
}

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function App() {
  const [activeEmail, setActiveEmail] = useState<string | null>(() => {
    const existing = getActiveSessionAccount();
    return existing ? existing.email : null;
  });

  const [userData, setUserData] = useState<UserData>(() => {
    const existing = getActiveSessionAccount();
    return existing ? existing.data : createFreshUserState('', '', '');
  });

  const [view, setView] = useState<AppView>(() => {
    const existing = getActiveSessionAccount();
    if (!existing) return 'landing';
    return existing.data.onboardingComplete ? 'app' : 'onboarding';
  });

  const [toast, setToast] = useState<ToastState | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  const updateUserData = useCallback(
    (updater: (prev: UserData) => UserData) => {
      setUserData((prev) => {
        const next = updater(prev);
        const targetEmail = activeEmail || next.profile.email;
        if (targetEmail) {
          updateAccountData(targetEmail, next);
        }
        return next;
      });
    },
    [activeEmail]
  );

  // Live scheduled study reminder poller (fires browser notification + sound chime + in-app toast)
  useEffect(() => {
    if (view !== 'app' || !userData.preferences.studyReminders) return;

    const checkReminders = () => {
      const now = new Date();
      const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}`;
      const currentDay = WEEKDAY_NAMES[now.getDay()];
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      const dueReminders = userData.studyReminders.filter(
        (r) =>
          r.enabled &&
          r.time24 === currentTime &&
          (r.day === 'Daily' || r.day === currentDay) &&
          r.lastTriggeredDate !== todayKey
      );

      if (dueReminders.length === 0) return;

      dueReminders.forEach((reminder) => {
        triggerSystemNotification(
          'PathPilot AI Study Reminder',
          `Time to study: ${reminder.title}`
        );
        showToast(`Study Reminder: ${reminder.title}`, 'success');
      });

      const dueIds = new Set(dueReminders.map((r) => r.id));
      updateUserData((prev) => ({
        ...prev,
        studyReminders: prev.studyReminders.map((r) =>
          dueIds.has(r.id) ? { ...r, lastTriggeredDate: todayKey } : r
        ),
      }));
    };

    checkReminders();
    const interval = setInterval(checkReminders, 15000);
    return () => clearInterval(interval);
  }, [view, userData.preferences.studyReminders, userData.studyReminders, showToast, updateUserData]);

  const handleAuthSuccess = (
    mode: 'login' | 'signup',
    form: { fullName: string; email: string; password: string; college: string }
  ) => {
    const cleanEmail = form.email.trim().toLowerCase();

    if (mode === 'signup') {
      const fresh = createFreshUserState(form.fullName, cleanEmail, form.college);
      saveAccount(cleanEmail, form.password, fresh);
      setActiveEmail(cleanEmail);
      setUserData(fresh);
      setView('onboarding');
      showToast('Account created. Complete your study setup to personalize your workspace.');
      return;
    }

    const accounts = loadAllAccounts();
    const existing = accounts[cleanEmail];
    if (existing) {
      saveAccount(cleanEmail, existing.password, existing.data);
      setActiveEmail(cleanEmail);
      setUserData(existing.data);
      setView(existing.data.onboardingComplete ? 'app' : 'onboarding');
      showToast(`Welcome back, ${existing.data.profile.fullName || 'Student'}.`);
    } else {
      const fresh = createFreshUserState(
        cleanEmail.split('@')[0] || 'Student',
        cleanEmail,
        ''
      );
      saveAccount(cleanEmail, form.password, fresh);
      setActiveEmail(cleanEmail);
      setUserData(fresh);
      setView('onboarding');
      showToast('Signed in. Complete your profile to start tracking progress.');
    }
  };

  const handleOnboardingComplete = () => {
    setView('app');
    showToast('Your personalized PathPilot workspace is ready.');
  };

  const handleLogout = () => {
    clearActiveSession();
    setActiveEmail(null);
    setView('landing');
    showToast('Signed out successfully.');
  };

  const handleConfirmDeleteAccount = () => {
    if (activeEmail) {
      deleteStoredAccount(activeEmail);
    } else {
      clearActiveSession();
    }
    setActiveEmail(null);
    setUserData(createFreshUserState('', '', ''));
    setConfirmDeleteOpen(false);
    setView('landing');
    showToast('Account deleted permanently.');
  };

  const handlePublicRoadmapAskAi = () => {
    setView('signup');
    showToast('Create a free student account to ask the AI Agent.');
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1E1E1E]">
      {view === 'landing' && (
        <LandingPage
          onGetStarted={() => setView('signup')}
          onLogin={() => setView('login')}
          onExploreRoadmaps={() => setView('explore-roadmaps')}
          hasSession={Boolean(activeEmail)}
          onResumeSession={() =>
            setView(userData.onboardingComplete ? 'app' : 'onboarding')
          }
        />
      )}

      {view === 'explore-roadmaps' && (
        <div className="min-h-screen bg-[#F8F7F4]">
          <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-stone-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setView('landing')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-[#1E1E1E]"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <div className="h-5 w-px bg-stone-200" />
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#1E1E1E] text-white flex items-center justify-center">
                  <Compass className="w-4 h-4 text-amber-400" />
                </div>
                <span className="font-bold text-sm tracking-tight">PathPilot AI</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setView('login')}
                className="px-3.5 py-2 text-sm font-medium text-stone-700 hover:text-[#1E1E1E]"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => setView('signup')}
                className="px-4 py-2 rounded-lg bg-[#1E1E1E] text-white text-sm font-semibold hover:bg-stone-800 transition-colors"
              >
                Get Started
              </button>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <RoadmapsHubPage
              userData={userData}
              updateUserData={updateUserData}
              onAskAiTopic={handlePublicRoadmapAskAi}
              showToast={showToast}
              isPublicPreview
            />
          </main>
        </div>
      )}

      {(view === 'login' || view === 'signup') && (
        <AuthScreen
          mode={view}
          setMode={(nextMode) => setView(nextMode)}
          onBack={() => setView('landing')}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      {view === 'onboarding' && (
        <OnboardingWizard
          userData={userData}
          updateUserData={updateUserData}
          onComplete={handleOnboardingComplete}
          showToast={showToast}
        />
      )}

      {view === 'app' && (
        <DashboardShell
          userData={userData}
          updateUserData={updateUserData}
          onLogout={handleLogout}
          onDeleteAccount={() => setConfirmDeleteOpen(true)}
          showToast={showToast}
        />
      )}

      {/* Delete Account Confirmation Modal */}
      {confirmDeleteOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1E1E1E]">
                  Delete your account?
                </h3>
                <p className="text-sm text-stone-600 mt-1 leading-relaxed">
                  This permanently removes your saved profile, roadmap progress, study
                  planner schedule, quiz scores, and chat history from this browser.
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="px-4 py-2 rounded-lg border border-stone-200 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteAccount}
                className="px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification Banner */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#1E1E1E] text-white px-4 py-3 rounded-xl shadow-lg border border-stone-700 flex items-center gap-3"
        >
          {toast.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span className="text-sm leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-stone-400 hover:text-white ml-1"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
