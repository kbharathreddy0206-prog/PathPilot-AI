import React, { useState } from 'react';
import { ChevronRight, ArrowRight, X, Upload, FileText, Trash2, Clock } from 'lucide-react';
import { StudyTimePeriod, UserData, UserProfile } from '../types';
import {
  buildPreferredStudyLabel,
  DEFAULT_START_HOUR,
  formatHour12,
  formatStudySlotRange,
  generatePersonalizedTimetable,
  PERIOD_START_HOURS,
} from '../utils/schedule';
import { findRoadmapForGoal, ROADMAP_LIBRARY } from '../data/roadmaps';

interface OnboardingWizardProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  onComplete: () => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_PERIODS: StudyTimePeriod[] = ['Morning', 'Afternoon', 'Evening', 'Night'];
const INTEREST_OPTIONS = [
  'Artificial Intelligence',
  'Machine Learning',
  'Data Science',
  'Web Development',
  'App Development',
  'Cybersecurity',
  'Cloud Computing',
  'DevOps',
  'UI/UX Design',
  'Software Engineering',
  'Data Analytics',
  'Blockchain',
  'Systems Programming (C/C++/Rust)',
  'Game Development',
];

export default function OnboardingWizard({
  userData,
  updateUserData,
  onComplete,
  showToast,
}: OnboardingWizardProps) {
  const [step, setStep] = useState(1);
  const [skillInput, setSkillInput] = useState('');
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const p = userData.profile;

  const updateProfile = (patch: Partial<UserProfile>) => {
    updateUserData((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const handleScheduleChange = (patch: Partial<UserProfile>) => {
    const nextPeriod = patch.preferredTimePeriod ?? p.preferredTimePeriod ?? 'Evening';
    const nextHours = patch.hoursPerDay ?? p.hoursPerDay ?? 2;
    let nextStart = patch.preferredStartHour ?? p.preferredStartHour ?? DEFAULT_START_HOUR[nextPeriod];
    if (!PERIOD_START_HOURS[nextPeriod].includes(nextStart)) {
      nextStart = DEFAULT_START_HOUR[nextPeriod];
    }
    const nextDays = patch.availableDays ?? p.availableDays;
    updateProfile({
      ...patch,
      preferredTimePeriod: nextPeriod,
      preferredStartHour: nextStart,
      hoursPerDay: nextHours,
      daysPerWeek: nextDays.length,
      preferredStudyTime: buildPreferredStudyLabel(nextPeriod, nextStart, nextHours),
    });
  };

  const toggleDay = (d: string) => {
    const exists = p.availableDays.includes(d);
    if (exists && p.availableDays.length === 1) return;
    const nextDays = exists
      ? p.availableDays.filter((x) => x !== d)
      : ALL_DAYS.filter((day) => day === d || p.availableDays.includes(day));
    handleScheduleChange({ availableDays: nextDays });
  };

  const addSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    if (p.skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) return;
    updateProfile({ skills: [...p.skills, { name: clean, level: skillLevel, verified: false }] });
    setSkillInput('');
  };

  const toggleInterest = (item: string) => {
    const exists = p.interests.includes(item);
    updateProfile({
      interests: exists ? p.interests.filter((x) => x !== item) : [...p.interests, item],
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const newDoc = {
      id: `doc-${Date.now()}`,
      name: file.name,
      type: 'Uploaded Document',
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedAt: new Date().toLocaleDateString(),
      extractedSummary: `Uploaded ${file.name}. Ready for AI career & roadmap alignment.`,
    };
    updateProfile({ documents: [...(p.documents || []), newDoc] });
    showToast(`Uploaded ${file.name}`);
  };

  const finishOnboarding = () => {
    const matchedRoadmap = findRoadmapForGoal(p.targetCareer) || ROADMAP_LIBRARY[0];
    const realisticSchedule = generatePersonalizedTimetable(p, matchedRoadmap, {});
    updateUserData((prev) => ({
      ...prev,
      onboardingComplete: true,
      activeRoadmapId: p.targetCareer ? matchedRoadmap.id : prev.activeRoadmapId,
      plannerTasks: realisticSchedule,
    }));
    onComplete();
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-10 px-4 flex flex-col items-center">
      <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/90 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-amber-700">
            Step {step} of 7 · Student Setup
          </span>
          <span className="text-xs font-mono tabular-nums text-neutral-500">
            {Math.round((step / 7) * 100)}%
          </span>
        </div>
        <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden mb-7">
          <div
            className="h-full bg-amber-500 transition-all duration-300"
            style={{ width: `${(step / 7) * 100}%` }}
          />
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Personal Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Full Name</label>
                <input
                  value={p.fullName}
                  onChange={(e) => updateProfile({ fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Email ID</label>
                <input
                  value={p.email}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Country</label>
                <input
                  value={p.country}
                  onChange={(e) => updateProfile({ country: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Preferred Language</label>
                <input
                  value={p.language}
                  onChange={(e) => updateProfile({ language: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Education Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">College / University Name</label>
                <input
                  value={p.college}
                  onChange={(e) => updateProfile({ college: e.target.value })}
                  placeholder="Where are you studying?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Degree</label>
                <select
                  value={p.degree}
                  onChange={(e) => updateProfile({ degree: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white"
                >
                  {['B.Tech', 'B.E.', 'B.Sc Computer Science', 'BCA', 'MCA', 'Diploma', 'High School', 'Other'].map(
                    (d) => (
                      <option key={d}>{d}</option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Branch / Department</label>
                <input
                  value={p.branch}
                  onChange={(e) => updateProfile({ branch: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Current Year</label>
                <select
                  value={p.academicYear}
                  onChange={(e) => updateProfile({ academicYear: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white"
                >
                  {['1st Year', '2nd Year', '3rd Year', 'Final Year', 'Graduate'].map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Graduation Year</label>
                <input
                  value={p.graduationYear}
                  onChange={(e) => updateProfile({ graduationYear: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Current Skills & Languages</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="e.g. C Language, Python, HTML, SQL..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
              />
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
                className="px-3 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white"
              >
                {['Beginner', 'Intermediate', 'Advanced'].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={addSkill}
                className="px-4 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {p.skills.map((s) => (
                <span
                  key={s.name}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F8F7F4] border border-neutral-200 text-xs font-semibold"
                >
                  {s.name} · <span className="text-amber-700">{s.level}</span>
                  <button
                    type="button"
                    onClick={() => updateProfile({ skills: p.skills.filter((x) => x.name !== s.name) })}
                    className="cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 text-neutral-400 hover:text-red-500" />
                  </button>
                </span>
              ))}
              {p.skills.length === 0 && (
                <p className="text-xs text-neutral-500">
                  Add skills you already know, or click Next Step if you are starting from scratch.
                </p>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">What domains interest you?</h2>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((item) => {
                const active = p.interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                        : 'bg-[#F8F7F4] text-neutral-700 border-neutral-200 hover:border-amber-500'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Target Role or Language</h2>
            <div>
              <label className="block text-xs font-bold mb-1">What role or language are you studying for?</label>
              <input
                list="roadmap-role-suggestions"
                value={p.targetCareer}
                onChange={(e) => updateProfile({ targetCareer: e.target.value })}
                placeholder="e.g. Data Science, Python, C Language, Frontend Developer..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
              />
              <datalist id="roadmap-role-suggestions">
                {ROADMAP_LIBRARY.map((r) => (
                  <option key={r.id} value={r.title} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Future Skills You Want to Master</label>
              <input
                value={p.futureSkills}
                onChange={(e) => updateProfile({ futureSkills: e.target.value })}
                placeholder="e.g. C Language, Python, SQL, Machine Learning"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Internship / Career Goal</label>
              <input
                value={p.internshipGoal}
                onChange={(e) => updateProfile({ internshipGoal: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
              />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold">Your Realistic Study Schedule</h2>
              <p className="text-xs text-neutral-500 mt-1">
                Your timetable will ONLY schedule sessions inside your chosen time window (never mixing morning and evening).
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold mb-2">
                Daily Study Hours:{' '}
                <span className="font-mono tabular-nums text-amber-700">{p.hoursPerDay} hrs/day</span>
              </label>
              <input
                type="range"
                min="1"
                max="8"
                value={p.hoursPerDay}
                onChange={(e) => handleScheduleChange({ hoursPerDay: Number(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-2">When can you study? (Strict Time Window)</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TIME_PERIODS.map((period) => {
                  const active = p.preferredTimePeriod === period;
                  return (
                    <button
                      key={period}
                      type="button"
                      onClick={() => handleScheduleChange({ preferredTimePeriod: period })}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                          : 'bg-[#F8F7F4] text-neutral-700 border-neutral-200 hover:border-amber-500'
                      }`}
                    >
                      {period}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Start Time ({p.preferredTimePeriod})</label>
                <select
                  value={p.preferredStartHour}
                  onChange={(e) => handleScheduleChange({ preferredStartHour: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white font-mono"
                >
                  {PERIOD_START_HOURS[p.preferredTimePeriod].map((h) => (
                    <option key={h} value={h}>
                      {formatHour12(h)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Target Duration</label>
                <select
                  value={p.roadmapDuration}
                  onChange={(e) => updateProfile({ roadmapDuration: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white"
                >
                  {['4 weeks', '8 weeks', '12 weeks', '16 weeks', '24 weeks'].map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-2">Study Days ({p.availableDays.length} days/week)</label>
              <div className="flex flex-wrap gap-2">
                {ALL_DAYS.map((d) => {
                  const active = p.availableDays.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDay(d)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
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
            </div>

            <div className="p-4 rounded-2xl bg-[#1E1E1E] text-white flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="text-xs">
                <p className="text-neutral-400">Your generated timetable slot</p>
                <p className="font-mono font-bold text-sm text-amber-400 mt-0.5 tabular-nums">
                  {p.preferredTimePeriod} Only · {formatStudySlotRange(p.preferredStartHour, p.hoursPerDay)} ·{' '}
                  {p.availableDays.join(', ')}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Upload Academic Documents (Optional)</h2>
            <p className="text-xs text-neutral-500">
              Upload your syllabus, resume, or college timetable to keep everything organized in your profile.
            </p>
            <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-neutral-300 rounded-2xl hover:border-amber-500 cursor-pointer bg-[#F8F7F4]">
              <Upload className="w-7 h-7 text-amber-600 mb-2" />
              <span className="text-sm font-bold">Click to upload a file</span>
              <span className="text-xs text-neutral-500 mt-1">PDF, DOCX, TXT, PNG, JPG</span>
              <input
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
              />
            </label>
            {(p.documents || []).length > 0 && (
              <div className="space-y-2">
                {p.documents.map((docItem) => (
                  <div
                    key={docItem.id}
                    className="p-3 rounded-xl bg-[#F8F7F4] border border-neutral-200 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span className="font-bold">{docItem.name}</span>
                      <span className="text-neutral-500">· {docItem.size}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateProfile({ documents: p.documents.filter((d) => d.id !== docItem.id) })
                      }
                      className="text-red-600 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 pt-5 border-t border-neutral-100 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          {step < 7 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5 cursor-pointer"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finishOnboarding}
              className="px-6 py-2.5 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-extrabold hover:bg-amber-400 flex items-center gap-1.5 cursor-pointer"
            >
              Finish & Open Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
