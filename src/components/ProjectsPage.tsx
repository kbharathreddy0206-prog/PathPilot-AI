import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Circle,
  Search,
  ArrowRight,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { RoleLearningPlan, UserData } from '../types';
import { ROADMAP_LIBRARY } from '../data/roadmaps';
import { getRoleLearningPlan } from '../data/roleProjects';

interface ProjectsPageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function ProjectsPage({
  userData,
  updateUserData,
  showToast,
}: ProjectsPageProps) {
  const [roleInput, setRoleInput] = useState(
    userData.customRolePlan?.roleTitle || userData.profile.targetCareer || 'AI & Data Scientist'
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const activePlan: RoleLearningPlan = useMemo(() => {
    if (
      userData.customRolePlan &&
      userData.customRolePlan.roleTitle.toLowerCase() === roleInput.trim().toLowerCase()
    ) {
      return userData.customRolePlan;
    }
    return getRoleLearningPlan(roleInput);
  }, [roleInput, userData.customRolePlan]);

  const applyRolePreset = (roleName: string) => {
    setRoleInput(roleName);
    setAiError('');
    updateUserData((prev) => ({
      ...prev,
      customRolePlan: null,
      profile: { ...prev.profile, targetCareer: roleName },
    }));
    showToast(`Loaded beginning-to-end path & projects for "${roleName}".`);
  };

  const generateWithAI = async () => {
    const cleanRole = roleInput.trim();
    if (!cleanRole) return;
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/role-projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: cleanRole,
          currentSkills: userData.profile.skills.map((s) => s.name),
          hoursPerDay: userData.profile.hoursPerDay || 2,
          timeSlot: userData.profile.preferredStudyTime || 'Evening (6:00 PM - 8:00 PM)',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate AI role plan.');
      }

      const customPlan: RoleLearningPlan = {
        roleTitle: data.roleTitle || cleanRole,
        summary: data.summary || `Custom beginning-to-end path for ${cleanRole}.`,
        learningPath: Array.isArray(data.learningPath) ? data.learningPath : [],
        projects: (Array.isArray(data.projects) ? data.projects : []).map(
          (
            p: {
              name: string;
              level: string;
              stageLabel: string;
              problem: string;
              stack: string[];
              milestones: string[];
            },
            pIdx: number
          ) => ({
            id: `ai-proj-${Date.now()}-${pIdx}`,
            name: p.name,
            level: (['Beginner', 'Intermediate', 'Advanced', 'Capstone'].includes(p.level)
              ? p.level
              : pIdx === 0
              ? 'Beginner'
              : pIdx === 1
              ? 'Intermediate'
              : 'Capstone') as 'Beginner' | 'Intermediate' | 'Advanced' | 'Capstone',
            stageLabel: p.stageLabel || `Stage ${pIdx + 1}`,
            career: data.roleTitle || cleanRole,
            problem: p.problem,
            stack: Array.isArray(p.stack) ? p.stack : [],
            status: 'not-started' as const,
            milestones: (Array.isArray(p.milestones) ? p.milestones : []).map((mText, mIdx) => ({
              id: `ai-proj-${Date.now()}-${pIdx}-m${mIdx}`,
              text: mText,
              done: false,
            })),
          })
        ),
      };

      updateUserData((prev) => ({
        ...prev,
        customRolePlan: customPlan,
        profile: { ...prev.profile, targetCareer: customPlan.roleTitle },
      }));
      setRoleInput(customPlan.roleTitle);
      showToast(`AI generated a complete Beginning-to-End planner & projects for "${customPlan.roleTitle}"!`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to generate AI role plan.');
    } finally {
      setAiLoading(false);
    }
  };

  const toggleMilestone = (milestoneId: string) => {
    updateUserData((prev) => ({
      ...prev,
      projectMilestoneState: {
        ...(prev.projectMilestoneState || {}),
        [milestoneId]: !prev.projectMilestoneState?.[milestoneId],
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Role Entry & AI Beginning-to-End Path Generator */}
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-8 border border-neutral-800 space-y-4">
        <div>
          <p className="text-xs font-medium text-amber-400">
            Role-Based Beginning-to-End Planner & Practical Projects
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Projects Built for Your Exact Role
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-2xl">
            Enter the role you are studying for (e.g., Data Science, Frontend Developer, Cyber Security, C Language, Python). We map your clear beginning-to-end learning sequence and assign matching progressive projects.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3.5" />
            <input
              list="projects-role-list"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              placeholder="Enter your target role (e.g. Data Science, Backend Developer, Embedded C, DevOps)..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-900 border border-neutral-700 text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <datalist id="projects-role-list">
              {ROADMAP_LIBRARY.map((r) => (
                <option key={r.id} value={r.title} />
              ))}
            </datalist>
          </div>
          <button
            onClick={() => applyRolePreset(roleInput)}
            className="px-4 py-3 rounded-xl bg-neutral-800 text-white text-xs font-bold hover:bg-neutral-700 cursor-pointer whitespace-nowrap"
          >
            Load Role Plan
          </button>
          <button
            onClick={generateWithAI}
            disabled={aiLoading}
            className="px-5 py-3 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            {aiLoading ? 'Generating with AI...' : 'Generate Custom AI Plan'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {['AI & Data Scientist', 'Frontend Developer', 'Backend Developer', 'C Language', 'Python', 'Cyber Security'].map(
            (preset) => (
              <button
                key={preset}
                onClick={() => applyRolePreset(preset)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  activePlan.roleTitle.toLowerCase() === preset.toLowerCase()
                    ? 'bg-amber-500 text-[#1E1E1E] border-amber-500 font-bold'
                    : 'bg-neutral-900 text-neutral-300 border-neutral-700 hover:border-amber-500'
                }`}
              >
                {preset}
              </button>
            )
          )}
        </div>

        {aiError && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{aiError}</span>
          </div>
        )}
      </div>

      {/* Beginning-to-End Clear Learning Sequence */}
      <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-[#1E1E1E] flex items-center gap-2">
              <Layers className="w-5 h-5 text-amber-600" />
              Beginning-to-End Learning Sequence: {activePlan.roleTitle}
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">{activePlan.summary}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activePlan.learningPath.map((st, idx) => (
            <div
              key={`${st.stage}-${idx}`}
              className="p-4 rounded-2xl bg-[#F8F7F4] border border-neutral-200/80 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-amber-700 font-bold mb-1">
                  <span>{st.stage}</span>
                  <span className="text-neutral-500">{st.duration}</span>
                </div>
                <h4 className="font-bold text-sm text-[#1E1E1E] mb-2">{st.title}</h4>
                <ul className="space-y-1 text-xs text-neutral-600 mb-3">
                  {st.topics.map((t) => (
                    <li key={t} className="flex items-start gap-1.5">
                      <ArrowRight className="w-3 h-3 text-amber-600 mt-0.5 shrink-0" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-[11px] text-neutral-600 pt-2.5 border-t border-neutral-200/80">
                <strong className="text-[#1E1E1E]">Outcome:</strong> {st.outcome}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Progressive Role Projects with Live Milestones */}
      <div className="space-y-3">
        <h3 className="text-lg font-extrabold text-[#1E1E1E] px-1">
          Assigned Portfolio Projects for {activePlan.roleTitle}
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {activePlan.projects.map((proj) => {
            const doneCount = proj.milestones.filter(
              (m) => Boolean(userData.projectMilestoneState?.[m.id])
            ).length;
            const pct =
              proj.milestones.length > 0
                ? Math.round((doneCount / proj.milestones.length) * 100)
                : 0;

            return (
              <div
                key={proj.id}
                className="bg-white rounded-2xl p-6 border border-neutral-200/80 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-neutral-500 mb-1.5">
                    <span className="font-semibold text-amber-700">
                      {proj.level} · {proj.stageLabel}
                    </span>
                    <span className="font-mono tabular-nums font-bold text-emerald-700">
                      {doneCount}/{proj.milestones.length} ({pct}%)
                    </span>
                  </div>
                  <h4 className="font-extrabold text-base text-[#1E1E1E] mb-1.5">{proj.name}</h4>
                  <p className="text-xs text-neutral-600 leading-relaxed mb-3">{proj.problem}</p>
                  <p className="text-[11px] text-neutral-500 mb-4 font-mono">
                    Stack: {proj.stack.join(' · ')}
                  </p>

                  <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden mb-4">
                    <div
                      className="h-full bg-emerald-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="space-y-2">
                    {proj.milestones.map((m) => {
                      const isDone = Boolean(userData.projectMilestoneState?.[m.id]);
                      return (
                        <button
                          key={m.id}
                          onClick={() => toggleMilestone(m.id)}
                          className="w-full flex items-center gap-2.5 text-left text-xs p-2.5 rounded-xl bg-[#F8F7F4] border border-neutral-200/80 hover:border-amber-500 transition-colors cursor-pointer"
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-neutral-300 shrink-0" />
                          )}
                          <span className={isDone ? 'line-through text-neutral-400' : 'text-[#1E1E1E]'}>
                            {m.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
