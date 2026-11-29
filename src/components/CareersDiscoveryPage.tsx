import React, { useMemo, useState } from 'react';
import { Search, CheckCircle2, ArrowRight, Bookmark } from 'lucide-react';
import { Roadmap, UserData } from '../types';
import { ROADMAP_LIBRARY } from '../data/roadmaps';
import { generatePersonalizedTimetable } from '../utils/schedule';

interface CareersDiscoveryPageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  onOpenRoadmap: (roadmapId: string) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

const CATEGORIES = ['All', 'Languages', 'Role-Based', 'Frameworks & Tools', 'CS & Architecture'] as const;

export default function CareersDiscoveryPage({
  userData,
  updateUserData,
  onOpenRoadmap,
  showToast,
}: CareersDiscoveryPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const p = userData.profile;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ROADMAP_LIBRARY.filter((rm) => {
      const catOk = category === 'All' || rm.category === category;
      if (!q) return catOk;
      return (
        catOk &&
        (rm.title.toLowerCase().includes(q) ||
          rm.description.toLowerCase().includes(q) ||
          rm.milestones.some((m) => m.title.toLowerCase().includes(q)))
      );
    });
  }, [search, category]);

  const setAsGoal = (rm: Roadmap) => {
    const schedule = generatePersonalizedTimetable(p, rm, userData.roadmapProgress);
    updateUserData((prev) => ({
      ...prev,
      activeRoadmapId: rm.id,
      customRolePlan: null,
      profile: { ...prev.profile, targetCareer: rm.title },
      plannerTasks: schedule,
    }));
    showToast(`Target career set to ${rm.title}. Projects & ${p.preferredTimePeriod} timetable updated!`);
  };

  const toggleSave = (title: string) => {
    updateUserData((prev) => {
      const exists = prev.savedCareers.includes(title);
      return {
        ...prev,
        savedCareers: exists
          ? prev.savedCareers.filter((c) => c !== title)
          : [...prev.savedCareers, title],
      };
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-8 border border-neutral-800">
        <p className="text-xs font-medium text-amber-400">
          Discover Careers & Languages · All {ROADMAP_LIBRARY.length} Tracks
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
          Explore Every Language & Tech Role
        </h2>
        <p className="text-xs sm:text-sm text-neutral-300 mt-1.5 max-w-2xl">
          All {ROADMAP_LIBRARY.length} languages, career roles, frameworks, and CS roadmaps are available here. Setting any track as your goal automatically aligns your Projects, Skill Enhancement, and {p.preferredTimePeriod} Study Planner.
        </p>

        <div className="relative mt-5">
          <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-3.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any of the 40 languages or careers (e.g. Python, C Language, Data Science, Cyber Security)..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-neutral-900 border border-neutral-700 text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const count =
            cat === 'All'
              ? ROADMAP_LIBRARY.length
              : ROADMAP_LIBRARY.filter((r) => r.category === cat).length;
          const active = category === cat;
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                  : 'bg-white text-neutral-700 border-neutral-200 hover:border-amber-500'
              }`}
            >
              {cat} <span className={`ml-1 font-mono tabular-nums ${active ? 'text-amber-400' : 'text-neutral-400'}`}>({count})</span>
            </button>
          );
        })}
      </div>

      {/* 40-Track Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((rm) => {
          const isCurrent =
            userData.activeRoadmapId === rm.id ||
            (p.targetCareer || '').toLowerCase() === rm.title.toLowerCase();
          const isSaved = userData.savedCareers.includes(rm.title);

          // Check student's real completed topics on this roadmap
          let doneCount = 0;
          rm.milestones.forEach((m) => {
            if (userData.roadmapProgress[m.id] === 'done') doneCount++;
            m.subtopics.forEach((s) => {
              if (userData.roadmapProgress[s.id] === 'done') doneCount++;
            });
          });
          const pct = rm.totalTopics > 0 ? Math.round((doneCount / rm.totalTopics) * 100) : 0;

          return (
            <div
              key={rm.id}
              className={`bg-white rounded-2xl p-5 border flex flex-col justify-between transition-colors ${
                isCurrent ? 'border-amber-500 ring-1 ring-amber-400' : 'border-neutral-200/80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <p className="text-[11px] font-medium text-neutral-500">
                    {rm.category} · {rm.difficulty} · {rm.duration}
                  </p>
                  <button
                    onClick={() => toggleSave(rm.title)}
                    title={isSaved ? 'Remove bookmark' : 'Save career'}
                    className={`p-1 rounded-lg cursor-pointer ${
                      isSaved ? 'text-amber-600' : 'text-neutral-400 hover:text-neutral-700'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="flex items-center gap-2 mb-1.5">
                  <h3 className="font-extrabold text-base text-[#1E1E1E]">{rm.title}</h3>
                  {isCurrent && (
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </span>
                  )}
                </div>

                <p className="text-xs text-neutral-600 leading-relaxed mb-3">{rm.description}</p>

                <p className="text-[11px] text-neutral-500 mb-4 leading-relaxed">
                  <strong className="text-neutral-700">Key Milestones:</strong>{' '}
                  {rm.milestones.slice(0, 4).map((m) => m.title).join(' · ')}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-neutral-100">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-neutral-500">
                  <span>{rm.totalTopics} topics</span>
                  <span className={pct > 0 ? 'text-emerald-700 font-bold' : ''}>{pct}% done</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setAsGoal(rm)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#1E1E1E] text-white hover:bg-neutral-800'
                    }`}
                  >
                    {isCurrent ? 'Active Target Goal' : 'Set as Goal'}
                  </button>
                  <button
                    onClick={() => onOpenRoadmap(rm.id)}
                    className="py-2 px-3 rounded-xl border border-neutral-200 text-xs font-bold text-[#1E1E1E] hover:border-amber-500 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    Roadmap <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
