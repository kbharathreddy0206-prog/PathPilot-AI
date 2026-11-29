import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  Clock,
  Trash2,
  Plus,
  CalendarPlus,
  CheckCircle2,
} from 'lucide-react';
import { StudyReminder, UserData } from '../types';
import { downloadReminderIcs, triggerSystemNotification } from '../utils/schedule';

interface ProgressPageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ProgressPage({
  userData,
  updateUserData,
  showToast,
}: ProgressPageProps) {
  // Study Session Logging
  const [topic, setTopic] = useState('');
  const [hours, setHours] = useState('2');
  const [day, setDay] = useState(DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]);
  const [notes, setNotes] = useState('');

  // Phone / Browser Scheduled Reminder State
  const [remTitle, setRemTitle] = useState('');
  const [remDay, setRemDay] = useState('Daily');
  const [remTime, setRemTime] = useState(
    `${String(userData.profile.preferredStartHour || 18).padStart(2, '0')}:00`
  );
  const [notifPermission, setNotifPermission] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const requestNotifPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('Browser notifications are unavailable here — use the Add to Phone Calendar (.ics) button!', 'error');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      triggerSystemNotification(
        'PathPilot AI Notifications Enabled',
        'You will now receive live study reminders at your scheduled times!'
      );
      showToast('Device notifications enabled!');
    } else {
      showToast('Notification permission denied in browser settings. You can still export .ics phone alarms.', 'error');
    }
  };

  const logSession = () => {
    if (!topic.trim()) return;
    const numHours = Math.max(0.25, Math.min(16, Number(hours) || 1));
    const item = {
      id: `ls-${Date.now()}`,
      date: day,
      topic: topic.trim(),
      hours: numHours,
      notes: notes.trim() || 'Logged study session',
      loggedAt: new Date().toLocaleDateString(),
    };
    updateUserData((prev) => ({
      ...prev,
      learningSessions: [item, ...(prev.learningSessions || [])],
    }));
    setTopic('');
    setNotes('');
    showToast(`Logged ${numHours} hrs on "${item.topic}" — Dashboard updated!`);
  };

  const addReminder = async () => {
    if (!remTitle.trim()) return;
    if (notifPermission === 'default' && typeof window !== 'undefined' && 'Notification' in window) {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
    }
    const reminder: StudyReminder = {
      id: `rem-${Date.now()}`,
      title: remTitle.trim(),
      day: remDay,
      time24: remTime,
      enabled: true,
    };
    updateUserData((prev) => ({
      ...prev,
      studyReminders: [reminder, ...(prev.studyReminders || [])],
    }));
    setRemTitle('');
    showToast(`Reminder set for ${remDay} at ${remTime}. Click "Phone Alarm (.ics)" to sync directly to your phone calendar!`);
  };

  const toggleReminder = (id: string) => {
    updateUserData((prev) => ({
      ...prev,
      studyReminders: (prev.studyReminders || []).map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const deleteReminder = (id: string) => {
    updateUserData((prev) => ({
      ...prev,
      studyReminders: (prev.studyReminders || []).filter((r) => r.id !== id),
    }));
  };

  const totalHours = Number(
    (userData.learningSessions || [])
      .reduce((acc, s) => acc + (Number(s.hours) || 0), 0)
      .toFixed(1)
  );

  return (
    <div className="space-y-6">
      {/* Study Reminders & Phone Notification Scheduler */}
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-7 border border-neutral-800 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-amber-400">
              Scheduled Study Alerts & Phone Notifications
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
              Set Study Time & Get Notified on Your Device / Phone
            </h2>
            <p className="text-xs text-neutral-300 mt-1 max-w-2xl">
              Add any topic and set your exact time. We fire real device notifications + sound chime at the scheduled minute, and let you export a native <strong className="text-white">.ics Phone Calendar Alarm</strong> for Android/iPhone even when the browser is closed.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {notifPermission !== 'granted' ? (
              <button
                onClick={requestNotifPermission}
                className="px-4 py-2.5 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 flex items-center gap-1.5 cursor-pointer"
              >
                <Bell className="w-4 h-4" /> Enable Notifications
              </button>
            ) : (
              <button
                onClick={() => {
                  triggerSystemNotification(
                    'PathPilot Study Reminder Test',
                    `Time for your ${userData.profile.preferredTimePeriod} session!`
                  );
                  showToast('Test notification sent with chime!');
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 flex items-center gap-1.5 cursor-pointer"
              >
                <BellRing className="w-4 h-4" /> Test Notification Now
              </button>
            )}
          </div>
        </div>

        {/* Add Reminder Form */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_130px_130px_auto] gap-2.5">
          <input
            value={remTitle}
            onChange={(e) => setRemTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addReminder()}
            placeholder="What should we remind you to study? (e.g. Python Loops & Functions)"
            className="px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-sm text-white placeholder-neutral-400"
          />
          <select
            value={remDay}
            onChange={(e) => setRemDay(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-sm text-white"
          >
            <option value="Daily">Daily</option>
            {DAYS.map((d) => (
              <option key={d} value={d}>
                Every {d}
              </option>
            ))}
          </select>
          <input
            type="time"
            value={remTime}
            onChange={(e) => setRemTime(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-sm font-mono text-white"
          />
          <button
            onClick={addReminder}
            className="px-5 py-2.5 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Set Alert
          </button>
        </div>

        {/* Active Reminders List */}
        {(userData.studyReminders || []).length > 0 && (
          <div className="space-y-2 pt-2 border-t border-neutral-800">
            {userData.studyReminders.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleReminder(r.id)}
                    className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                      r.enabled ? 'bg-emerald-500' : 'bg-neutral-700'
                    }`}
                    title={r.enabled ? 'Disable reminder' : 'Enable reminder'}
                  >
                    <span
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                        r.enabled ? 'left-4.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                  <div>
                    <p className="text-sm font-bold text-white">{r.title}</p>
                    <p className="text-xs font-mono tabular-nums text-amber-400">
                      {r.day} · {r.time24} · {r.enabled ? 'Alert Active' : 'Paused'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      downloadReminderIcs(r);
                      showToast('Downloaded .ics file — open on your phone to add a native repeating phone alarm!');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-amber-400" /> Phone Alarm (.ics)
                  </button>
                  <button
                    onClick={() => deleteReminder(r.id)}
                    className="p-1.5 text-neutral-500 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Real Study Session Logger */}
      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-[#1E1E1E]">Log a Completed Study Session</h3>
            <p className="text-xs text-neutral-500">
              Every session updates your weekly hours chart on the Dashboard immediately.
            </p>
          </div>
          <span className="text-sm font-mono tabular-nums font-extrabold text-emerald-700">
            Total: {totalHours} hrs
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr_100px_auto] gap-3">
          <select
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white"
          >
            {DAYS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && logSession()}
            placeholder="What did you complete? (e.g. C Pointers & malloc exercises)"
            className="px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
          />
          <input
            type="number"
            step="0.5"
            min="0.5"
            max="12"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono"
            title="Hours studied"
          />
          <button
            onClick={logSession}
            className="px-5 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800 cursor-pointer whitespace-nowrap"
          >
            Log Hours
          </button>
        </div>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional takeaway or notes from this session..."
          className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 text-xs"
        />
      </div>

      {/* Logged Sessions History */}
      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80">
        <h3 className="font-bold text-sm text-[#1E1E1E] mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" /> Study History
        </h3>
        {(userData.learningSessions || []).length === 0 ? (
          <p className="text-xs text-neutral-500">
            No study sessions logged yet. Log your first session above to start tracking real hours.
          </p>
        ) : (
          <div className="divide-y divide-neutral-100">
            {userData.learningSessions.map((s) => (
              <div key={s.id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-[#1E1E1E]">{s.topic}</p>
                    <p className="text-xs text-neutral-500">
                      {s.date} · {s.loggedAt} · {s.notes}
                    </p>
                  </div>
                </div>
                <span className="font-mono tabular-nums text-xs font-bold text-emerald-700 shrink-0">
                  {s.hours} hrs
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
