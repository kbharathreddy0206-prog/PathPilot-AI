import React, { useState } from 'react';
import { CheckCircle2, Circle, Trash2, RefreshCw, Clock, Plus } from 'lucide-react';
import { StudyTimePeriod, UserData } from '../types';
import {
  buildPreferredStudyLabel,
  DEFAULT_START_HOUR,
  formatHour12,
  formatStudySlotRange,
  generatePersonalizedTimetable,
  PERIOD_START_HOURS,
} from '../utils/schedule';
import { findRoadmapForGoal, ROADMAP_LIBRARY } from '../data/roadmaps';

interface StudyPlannerPageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_PERIODS: StudyTimePeriod[] = ['Morning', 'Afternoon', 'Evening', 'Night'];

export default function StudyPlannerPage({
  userData,
  updateUserData,
  showToast,
}: StudyPlannerPageProps) {
  const p = userData.profile;
  const activeSlot = formatStudySlotRange(p.preferredStartHour || 18, p.hoursPerDay || 2);

  const [newTask, setNewTask] = useState('');
  const [taskDay, setTaskDay] = useState(p.availableDays?.[0] || 'Mon');
  const [taskTime, setTaskTime] = useState(activeSlot);

  const updateScheduleSettings = (patch: {
    hoursPerDay?: number;
    preferredTimePeriod?: StudyTimePeriod;
    preferredStartHour?: number;
    availableDays?: string[];
  }) => {
    const nextPeriod = patch.preferredTimePeriod ?? p.preferredTimePeriod ?? 'Evening';
    const nextHours = patch.hoursPerDay ?? p.hoursPerDay ?? 2;
    let nextStart =
      patch.preferredStartHour ?? p.preferredStartHour ?? DEFAULT_START_HOUR[nextPeriod];
    if (!PERIOD_START_HOURS[nextPeriod].includes(nextStart)) {
      nextStart = DEFAULT_START_HOUR[nextPeriod];
    }
    const nextDays = patch.availableDays ?? p.availableDays ?? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const nextSlot = formatStudySlotRange(nextStart, nextHours);

    const nextProfile = {
      ...p,
      hoursPerDay: nextHours,
      daysPerWeek: nextDays.length,
      availableDays: nextDays,
      preferredTimePeriod: nextPeriod,
      preferredStartHour: nextStart,
      preferredStudyTime: buildPreferredStudyLabel(nextPeriod, nextStart, nextHours),
    };

    const rm =
      ROADMAP_LIBRARY.find((r) => r.id === userData.activeRoadmapId) ||
      findRoadmapForGoal(nextProfile.targetCareer) ||
      null;

    const regenerated = generatePersonalizedTimetable(
      nextProfile,
      rm,
      userData.roadmapProgress
    );

    setTaskTime(nextSlot);
    if (!nextDays.includes(taskDay)) {
      setTaskDay(nextDays[0]);
    }

    updateUserData((prev) => ({
      ...prev,
      profile: nextProfile,
      plannerTasks: regenerated,
    }));
    showToast(
      `Timetable updated strictly for ${nextPeriod} (${nextSlot}) on ${nextDays.join(', ')}!`
    );
  };

  const toggleDay = (d: string) => {
    const exists = p.availableDays.includes(d);
    if (exists && p.availableDays.length === 1) return;
    const nextDays = exists
      ? p.availableDays.filter((x) => x !== d)
      : ALL_DAYS.filter((day) => day === d || p.availableDays.includes(day));
    updateScheduleSettings({ availableDays: nextDays });
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    const item = {
      id: `pt-${Date.now()}`,
      day: taskDay,
      time: taskTime.trim() || activeSlot,
      title: newTask.trim(),
      category: 'Personal',
      status: 'upcoming' as const,
    };
    updateUserData((prev) => ({ ...prev, plannerTasks: [...(prev.plannerTasks || []), item] }));
    setNewTask('');
    showToast('Task added to your study planner.');
  };

  const toggleStatus = (id: string) => {
    updateUserData((prev) => ({
      ...prev,
      plannerTasks: prev.plannerTasks.map((t) =>
        t.id === id ? { ...t, status: t.status === 'completed' ? 'upcoming' : 'completed' } : t
      ),
    }));
  };

  const removeTask = (id: string) => {
    updateUserData((prev) => ({
      ...prev,
      plannerTasks: prev.plannerTasks.filter((t) => t.id !== id),
    }));
  };

  const completedCount = (userData.plannerTasks || []).filter((t) => t.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Individual Student Time-Window Configurator */}
      <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-amber-700">
              Individual Study Timetable · Strict Time Window
            </p>
            <h2 className="text-xl font-extrabold text-[#1E1E1E] mt-0.5">
              Customize Your Daily Study Hours & Time Slot
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              If you set 2 hours in the Evening, EVERY scheduled day strictly uses your Evening slot — never mixing Morning and Evening.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#1E1E1E] text-white flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="text-xs font-mono tabular-nums">
              <p className="text-neutral-400 text-[10px]">Active Slot ({p.preferredTimePeriod} Only)</p>
              <p className="font-bold text-amber-400">{activeSlot}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-neutral-100">
          <div>
            <label className="block text-xs font-bold mb-1.5">
              Study Hours / Day:{' '}
              <span className="font-mono tabular-nums text-amber-700">{p.hoursPerDay} hrs</span>
            </label>
            <input
              type="range"
              min="1"
              max="8"
              value={p.hoursPerDay}
              onChange={(e) => updateScheduleSettings({ hoursPerDay: Number(e.target.value) })}
              className="w-full accent-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">Preferred Time Window</label>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#F8F7F4] border border-neutral-200">
              {TIME_PERIODS.map((period) => (
                <button
                  key={period}
                  onClick={() => updateScheduleSettings({ preferredTimePeriod: period })}
                  className={`py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    p.preferredTimePeriod === period
                      ? 'bg-[#1E1E1E] text-white'
                      : 'text-neutral-600 hover:text-[#1E1E1E]'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">
              Start Time ({p.preferredTimePeriod})
            </label>
            <select
              value={p.preferredStartHour}
              onChange={(e) =>
                updateScheduleSettings({ preferredStartHour: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono bg-white"
            >
              {PERIOD_START_HOURS[p.preferredTimePeriod].map((h) => (
                <option key={h} value={h}>
                  {formatHour12(h)} ({formatStudySlotRange(h, p.hoursPerDay)})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-neutral-600 mr-1">Study Days:</span>
            {ALL_DAYS.map((d) => {
              const active = p.availableDays.includes(d);
              return (
                <button
                  key={d}
                  onClick={() => toggleDay(d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-[#1E1E1E] border-amber-600'
                      : 'bg-[#F8F7F4] text-neutral-600 border-neutral-200'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => updateScheduleSettings({})}
            className="px-3.5 py-2 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Rebuild {p.preferredTimePeriod} Timetable
          </button>
        </div>
      </div>

      {/* Add Custom Task */}
      <div className="bg-white rounded-2xl p-5 border border-neutral-200/80 flex flex-col sm:flex-row gap-3">
        <select
          value={taskDay}
          onChange={(e) => setTaskDay(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white"
        >
          {ALL_DAYS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <input
          value={taskTime}
          onChange={(e) => setTaskTime(e.target.value)}
          className="sm:w-48 px-3 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono"
        />
        <input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
          placeholder="Add a custom study task for this slot..."
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
        />
        <button
          onClick={addTask}
          className="px-5 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </div>

      {/* Weekly Tasks Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-neutral-600 px-1">
          <span className="font-bold text-[#1E1E1E]">
            Your {p.preferredTimePeriod} Schedule ({p.hoursPerDay} hrs/day)
          </span>
          <span className="font-mono tabular-nums">
            {completedCount}/{(userData.plannerTasks || []).length} completed
          </span>
        </div>

        {(userData.plannerTasks || []).length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-neutral-200/80 text-center">
            <p className="text-sm font-bold text-[#1E1E1E]">No tasks in your timetable yet</p>
            <p className="text-xs text-neutral-500 mt-1">
              Click "Rebuild {p.preferredTimePeriod} Timetable" above or add a custom study task.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {userData.plannerTasks.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl p-4 border border-neutral-200/80 flex items-center justify-between gap-3"
              >
                <button
                  onClick={() => toggleStatus(t.id)}
                  className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                >
                  {t.status === 'completed' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-neutral-300 shrink-0" />
                  )}
                  <div>
                    <p className="text-[11px] font-mono tabular-nums text-amber-700 font-semibold">
                      {t.day} · {t.time} · <span className="text-neutral-500 font-sans">{t.category}</span>
                    </p>
                    <p
                      className={`text-sm font-bold mt-0.5 ${
                        t.status === 'completed' ? 'line-through text-neutral-400' : 'text-[#1E1E1E]'
                      }`}
                    >
                      {t.title}
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => removeTask(t.id)}
                  className="text-neutral-400 hover:text-red-600 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
