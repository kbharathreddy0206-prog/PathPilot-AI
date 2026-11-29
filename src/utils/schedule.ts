import { PlannerTask, Roadmap, StudyReminder, StudyTimePeriod, UserData, UserProfile } from '../types';

export const PERIOD_START_HOURS: Record<StudyTimePeriod, number[]> = {
  Morning: [5, 6, 7, 8, 9, 10],
  Afternoon: [12, 13, 14, 15, 16],
  Evening: [17, 18, 19, 20],
  Night: [21, 22],
};

export const DEFAULT_START_HOUR: Record<StudyTimePeriod, number> = {
  Morning: 6,
  Afternoon: 14,
  Evening: 18,
  Night: 21,
};

export function formatHour12(hour24: number): string {
  const normalized = ((hour24 % 24) + 24) % 24;
  const suffix = normalized >= 12 ? 'PM' : 'AM';
  const h12 = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${h12}:00 ${suffix}`;
}

export function formatStudySlotRange(startHour: number, durationHours: number): string {
  const safeDuration = Math.max(1, Math.min(8, Math.round(durationHours)));
  return `${formatHour12(startHour)} - ${formatHour12(startHour + safeDuration)}`;
}

export function buildPreferredStudyLabel(
  period: StudyTimePeriod,
  startHour: number,
  hoursPerDay: number
): string {
  return `${period} (${formatStudySlotRange(startHour, hoursPerDay)})`;
}

export function ensureStartHourInPeriod(period: StudyTimePeriod, currentStart: number): number {
  const allowed = PERIOD_START_HOURS[period];
  if (allowed.includes(currentStart)) return currentStart;
  return DEFAULT_START_HOUR[period];
}

/**
 * Generates a realistic weekly timetable STRICTLY within the student's chosen
 * time period (e.g., Evening ONLY if Evening is chosen — never mixing Morning/Evening),
 * using their exact daily study hours and available days.
 */
export function generatePersonalizedTimetable(
  profile: UserProfile,
  roadmap?: Roadmap | null,
  roadmapProgress: Record<string, string> = {}
): PlannerTask[] {
  const days =
    profile.availableDays && profile.availableDays.length > 0
      ? profile.availableDays
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].slice(0, Math.max(1, profile.daysPerWeek || 5));

  const period = profile.preferredTimePeriod || 'Evening';
  const startHour = ensureStartHourInPeriod(period, profile.preferredStartHour ?? DEFAULT_START_HOUR[period]);
  const hours = Math.max(1, Math.min(8, Number(profile.hoursPerDay) || 2));
  const exactTimeRange = formatStudySlotRange(startHour, hours);

  // Pull pending subtopics from the selected roadmap so every scheduled block is concrete
  const pendingTopics: Array<{ title: string; category: string }> = [];
  if (roadmap) {
    for (const m of roadmap.milestones) {
      for (const s of m.subtopics) {
        if (roadmapProgress[s.id] !== 'done') {
          pendingTopics.push({
            title: `${roadmap.title}: ${s.title}`,
            category: m.title,
          });
        }
      }
    }
  }

  const fallbackTopics = [
    { title: `${profile.targetCareer || 'Core Programming'}: Foundations & Environment Setup`, category: 'Foundations' },
    { title: `${profile.targetCareer || 'Core Programming'}: Core Syntax & Concept Practice`, category: 'Core Concepts' },
    { title: `${profile.targetCareer || 'Core Programming'}: Hands-on Coding Exercises`, category: 'Practice' },
    { title: `${profile.targetCareer || 'Core Programming'}: Guided Mini-Project Build`, category: 'Project' },
    { title: `${profile.targetCareer || 'Core Programming'}: Concept Quiz & Review`, category: 'Assessment' },
    { title: `${profile.targetCareer || 'Core Programming'}: Weekly Revision & Notes`, category: 'Revision' },
    { title: `${profile.targetCareer || 'Core Programming'}: Problem Solving & Debugging`, category: 'Practice' },
  ];

  const source = pendingTopics.length > 0 ? pendingTopics : fallbackTopics;

  return days.map((day, idx) => {
    const isLastDayOfWeek = idx === days.length - 1 && days.length >= 4;
    const picked = isLastDayOfWeek
      ? {
          title: `${roadmap ? roadmap.title : profile.targetCareer || 'Weekly'} — Revision & Topic Quiz`,
          category: 'Revision',
        }
      : source[idx % source.length];

    return {
      id: `pt-${Date.now()}-${idx}`,
      day,
      time: exactTimeRange,
      title: picked.title,
      category: picked.category,
      status: 'upcoming',
      roadmapId: roadmap?.id,
    };
  });
}

// ============================================================================
// FRESH USER STATE (ZERO FAKE / DEMO PRE-FILLED DATA)
// ============================================================================
export const EMPTY_PROFILE: UserProfile = {
  fullName: '',
  email: '',
  country: 'India',
  language: 'English',
  college: '',
  degree: 'B.Tech',
  branch: 'Computer Science',
  academicYear: '2nd Year',
  semester: '3rd Semester',
  graduationYear: '2028',
  skills: [],
  interests: [],
  targetCareer: '',
  dreamJob: '',
  preferredIndustry: 'Technology',
  futureSkills: '',
  internshipGoal: 'Summer Internship',
  hoursPerDay: 2,
  daysPerWeek: 5,
  availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  preferredTimePeriod: 'Evening',
  preferredStartHour: 18,
  preferredStudyTime: 'Evening (6:00 PM - 8:00 PM)',
  learningStyle: ['Hands-on coding', 'Projects'],
  roadmapDuration: '12 weeks',
  documents: [],
};

export function createFreshUserState(name: string, email: string, college: string): UserData {
  return {
    onboardingComplete: false,
    activeRoadmapId: null,
    roadmapProgress: {},
    profile: {
      ...EMPTY_PROFILE,
      fullName: name.trim(),
      email: email.trim().toLowerCase(),
      college: college.trim(),
    },
    savedCareers: [],
    plannerTasks: [],
    assessments: [],
    customRolePlan: null,
    projectMilestoneState: {},
    savedResourceIds: [],
    learningSessions: [],
    studyReminders: [],
    careerPrepChecklist: [
      { id: 'cp1', category: 'Resume', text: 'Build a clean 1-page ATS-friendly resume with GitHub & LinkedIn links', done: false },
      { id: 'cp2', category: 'Portfolio', text: 'Pin top 3 role-relevant repositories with clear READMEs & screenshots', done: false },
      { id: 'cp3', category: 'Core Skills', text: 'Score 80%+ on at least 2 Skill Management quizzes in your target stack', done: false },
      { id: 'cp4', category: 'Projects', text: 'Complete and deploy 1 Beginner + 1 Intermediate project from your role path', done: false },
      { id: 'cp5', category: 'Internship', text: 'Prepare a 2-minute introduction explaining your background and best project', done: false },
      { id: 'cp6', category: 'Interview', text: 'Practice 15 core technical & problem-solving interview questions', done: false },
    ],
    chatHistory: [
      {
        id: `msg-welcome-${Date.now()}`,
        role: 'assistant',
        text: `Hi ${name.trim() || 'there'}! I am your **PathPilot AI Mentor**.\n\nAsk me anything — for example:\n- *"I want to learn Python from zero — where should I start?"*\n- *"Give me a complete Data Science path from C Language & Python to Machine Learning"*\n- *"How do I install GCC for C Language on my laptop or Android phone?"*\n- *"Explain pointers in C with a simple beginner example"*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ],
    preferences: {
      emailNotifications: true,
      studyReminders: true,
      weeklyDigest: false,
    },
  };
}

// ============================================================================
// LOCAL ACCOUNT STORAGE (EMAIL + 6-DIGIT PASSWORD)
// ============================================================================
const ACCOUNTS_KEY = 'pathpilot_accounts_v2';
const SESSION_KEY = 'pathpilot_active_email_v2';

export interface StoredAccount {
  email: string;
  password: string; // 6-digit password
  data: UserData;
}

export function loadAllAccounts(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveAccount(email: string, password: string, data: UserData): void {
  const key = email.trim().toLowerCase();
  const accounts = loadAllAccounts();
  accounts[key] = { email: key, password, data };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  localStorage.setItem(SESSION_KEY, key);
}

export function updateAccountData(email: string, data: UserData): void {
  const key = email.trim().toLowerCase();
  const accounts = loadAllAccounts();
  if (accounts[key]) {
    accounts[key] = { ...accounts[key], data };
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  }
}

export function getActiveSessionAccount(): StoredAccount | null {
  try {
    const activeEmail = localStorage.getItem(SESSION_KEY);
    if (!activeEmail) return null;
    const accounts = loadAllAccounts();
    return accounts[activeEmail] || null;
  } catch {
    return null;
  }
}

export function clearActiveSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function deleteStoredAccount(email: string): void {
  const key = email.trim().toLowerCase();
  const accounts = loadAllAccounts();
  delete accounts[key];
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  localStorage.removeItem(SESSION_KEY);
}

// ============================================================================
// BROWSER + MOBILE PHONE NOTIFICATION & ICS CALENDAR EXPORT HELPERS
// ============================================================================
export function playReminderChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.08, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.36);
    });
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

export function triggerSystemNotification(title: string, body: string): boolean {
  playReminderChime();
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        tag: `pathpilot-${Date.now()}`,
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function downloadReminderIcs(reminder: StudyReminder): void {
  const [hStr, mStr] = reminder.time24.split(':');
  const h = Number(hStr || 18);
  const m = Number(mStr || 0);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
  if (start.getTime() < now.getTime()) {
    start.setDate(start.getDate() + 1);
  }
  const end = new Date(start.getTime() + 60 * 60 * 1000);

  const fmt = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(
      d.getHours()
    ).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;

  const dayMap: Record<string, string> = {
    Sun: 'SU',
    Mon: 'MO',
    Tue: 'TU',
    Wed: 'WE',
    Thu: 'TH',
    Fri: 'FR',
    Sat: 'SA',
  };
  const rrule =
    reminder.day === 'Daily'
      ? 'RRULE:FREQ=DAILY'
      : `RRULE:FREQ=WEEKLY;BYDAY=${dayMap[reminder.day] || 'MO'}`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PathPilot AI//Study Reminder//EN',
    'BEGIN:VEVENT',
    `UID:${reminder.id}@pathpilot.ai`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    rrule,
    `SUMMARY:PathPilot Study: ${reminder.title}`,
    'DESCRIPTION:Scheduled study session from PathPilot AI.',
    'BEGIN:VALARM',
    'TRIGGER:-PT5M',
    'ACTION:DISPLAY',
    `DESCRIPTION:Time to study: ${reminder.title}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pathpilot-reminder-${reminder.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
