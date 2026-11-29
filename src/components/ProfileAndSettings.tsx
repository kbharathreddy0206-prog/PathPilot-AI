import React, { useState } from 'react';
import { X, Trash2, CheckCircle2 } from 'lucide-react';
import { UserData, UserProfile } from '../types';

interface ProfilePageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export function ProfilePage({ userData, updateUserData, showToast }: ProfilePageProps) {
  const p = userData.profile;
  const [skillName, setSkillName] = useState('');
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');

  const updateProfile = (patch: Partial<UserProfile>) => {
    updateUserData((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  };

  const addSkill = () => {
    const clean = skillName.trim();
    if (!clean) return;
    if (p.skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) return;
    updateProfile({ skills: [...p.skills, { name: clean, level: skillLevel, verified: false }] });
    setSkillName('');
    showToast('Skill added to your profile.');
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const item = {
      id: `doc-${Date.now()}`,
      name: file.name,
      type: 'Student Upload',
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedAt: new Date().toLocaleDateString(),
      extractedSummary: `Uploaded ${file.name} for career & roadmap alignment.`,
    };
    updateProfile({ documents: [...(p.documents || []), item] });
    showToast(`Uploaded ${file.name}`);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-4">
        <div>
          <h2 className="font-extrabold text-base text-[#1E1E1E]">Academic & Career Profile</h2>
          <p className="text-xs text-neutral-500">
            Changes save immediately and personalize your AI Agent & Projects.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Full Name</label>
            <input
              value={p.fullName}
              onChange={(e) => updateProfile({ fullName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Email ID</label>
            <input
              value={p.email}
              disabled
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">College / University</label>
            <input
              value={p.college}
              onChange={(e) => updateProfile({ college: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Degree</label>
            <input
              value={p.degree}
              onChange={(e) => updateProfile({ degree: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Branch / Department</label>
            <input
              value={p.branch}
              onChange={(e) => updateProfile({ branch: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Current Year</label>
            <input
              value={p.academicYear}
              onChange={(e) => updateProfile({ academicYear: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Target Career Goal</label>
            <input
              value={p.targetCareer}
              onChange={(e) => updateProfile({ targetCareer: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-4">
        <h3 className="font-bold text-base">My Skills</h3>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addSkill()}
            placeholder="Add skill (e.g. C Language, Python, SQL, React)"
            className="flex-1 px-3.5 py-2 rounded-xl border border-neutral-300 text-sm"
          />
          <select
            value={skillLevel}
            onChange={(e) => setSkillLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
            className="px-3 py-2 rounded-xl border border-neutral-300 text-sm bg-white"
          >
            {['Beginner', 'Intermediate', 'Advanced'].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <button
            onClick={addSkill}
            className="px-4 py-2 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold cursor-pointer"
          >
            Add Skill
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {p.skills.map((s) => (
            <span
              key={s.name}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F8F7F4] border border-neutral-200 text-xs font-semibold"
            >
              {s.verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
              {s.name} · <span className="text-amber-700">{s.level}</span>
              {typeof s.score === 'number' && (
                <span className="font-mono text-emerald-700">({s.score}%)</span>
              )}
              <button
                onClick={() => updateProfile({ skills: p.skills.filter((x) => x.name !== s.name) })}
                className="cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-neutral-400 hover:text-red-500" />
              </button>
            </span>
          ))}
          {p.skills.length === 0 && (
            <p className="text-xs text-neutral-500">No skills added yet.</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">Uploaded Documents</h3>
          <label className="px-4 py-2 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold cursor-pointer hover:bg-amber-400">
            Upload File +
            <input
              type="file"
              onChange={handleUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
            />
          </label>
        </div>
        {(p.documents || []).length === 0 ? (
          <p className="text-xs text-neutral-500">No documents uploaded yet.</p>
        ) : (
          <div className="space-y-2">
            {p.documents.map((d) => (
              <div
                key={d.id}
                className="p-3.5 rounded-xl bg-[#F8F7F4] border border-neutral-200 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-bold">{d.name}</p>
                  <p className="text-xs text-neutral-500">
                    {d.size} · {d.extractedSummary}
                  </p>
                </div>
                <button
                  onClick={() =>
                    updateProfile({ documents: p.documents.filter((x) => x.id !== d.id) })
                  }
                  className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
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

interface SettingsPageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  onDeleteAccount: () => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export function SettingsPage({
  userData,
  updateUserData,
  onDeleteAccount,
  showToast,
}: SettingsPageProps) {
  const prefs = userData.preferences || {
    emailNotifications: true,
    studyReminders: true,
    weeklyDigest: false,
  };

  const togglePref = (key: keyof typeof prefs) => {
    updateUserData((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, [key]: !prev.preferences?.[key] },
    }));
    showToast('Preference saved.');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-4">
        <h2 className="font-extrabold text-base text-[#1E1E1E]">Notification Preferences</h2>
        {(
          [
            { key: 'studyReminders', label: 'Daily Study Time Alerts & Chimes' },
            { key: 'emailNotifications', label: 'Roadmap & Quiz Completion Updates' },
            { key: 'weeklyDigest', label: 'Weekly Progress Summary' },
          ] as const
        ).map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between py-2.5 border-b border-neutral-100 last:border-0 cursor-pointer"
          >
            <span className="text-sm font-medium text-[#1E1E1E]">{item.label}</span>
            <input
              type="checkbox"
              checked={Boolean(prefs[item.key])}
              onChange={() => togglePref(item.key)}
              className="w-4 h-4 accent-amber-600"
            />
          </label>
        ))}
      </div>

      <div className="bg-red-50 rounded-2xl p-6 border border-red-200">
        <h3 className="font-bold text-base text-red-800 mb-1">Danger Zone</h3>
        <p className="text-xs text-red-700 mb-4">
          Permanently delete your account, saved roadmaps, study reminders, and progress history from this device.
        </p>
        <button
          onClick={onDeleteAccount}
          className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
        >
          Delete Account
        </button>
      </div>
    </div>
  );
}
