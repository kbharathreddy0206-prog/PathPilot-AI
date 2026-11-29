import React, { useMemo, useState } from 'react';
import { Search, ArrowRight, CheckCircle2, Clock, Circle, Award } from 'lucide-react';
import { UserData } from '../types';
import { ROADMAP_LIBRARY, findRoadmapForGoal } from '../data/roadmaps';

interface SkillEnhancementPageProps {
  userData: UserData;
  onOpenRoadmap: (roadmapId: string) => void;
  setActiveTab: (tab: string) => void;
}

export default function SkillEnhancementPage({
  userData,
  onOpenRoadmap,
  setActiveTab,
}: SkillEnhancementPageProps) {
  const defaultTrack =
    ROADMAP_LIBRARY.find((r) => r.id === userData.activeRoadmapId) ||
    findRoadmapForGoal(userData.profile.targetCareer) ||
    ROADMAP_LIBRARY[0];

  const [selectedId, setSelectedId] = useState<string>(defaultTrack.id);
  const [search, setSearch] = useState('');

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ROADMAP_LIBRARY;
    return ROADMAP_LIBRARY.filter(
      (r) => r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)
    );
  }, [search]);

  const roadmap = useMemo(
    () => ROADMAP_LIBRARY.find((r) => r.id === selectedId) || ROADMAP_LIBRARY[0],
    [selectedId]
  );

  // Dynamically compute Skill Enhancement report from REAL user progress + quiz history + profile skills
  const analysis = useMemo(() => {
    const completed: string[] = [];
    const inProgress: string[] = [];
    const missing: Array<{ milestone: string; topic: string; priority: 'High' | 'Medium' }> = [];

    roadmap.milestones.forEach((m, mIdx) => {
      m.subtopics.forEach((s) => {
        const st = userData.roadmapProgress[s.id];
        if (st === 'done') {
          completed.push(s.title);
        } else if (st === 'in-progress') {
          inProgress.push(s.title);
        } else if (st !== 'skipped') {
          missing.push({
            milestone: m.title,
            topic: s.title,
            priority: mIdx < 2 ? 'High' : 'Medium',
          });
        }
      });
    });

    const totalSubtopics = completed.length + inProgress.length + missing.length;
    const masteryPct = totalSubtopics > 0 ? Math.round((completed.length / totalSubtopics) * 100) : 0;

    const latestQuiz = (userData.assessments || []).find(
      (a) => a.roadmapId === roadmap.id || a.skill.toLowerCase() === roadmap.title.toLowerCase()
    );

    const hasProfileSkill = userData.profile.skills.find(
      (s) =>
        s.name.toLowerCase() === roadmap.title.toLowerCase() ||
        roadmap.title.toLowerCase().includes(s.name.toLowerCase())
    );

    return { completed, inProgress, missing, masteryPct, latestQuiz, hasProfileSkill };
  }, [roadmap, userData.roadmapProgress, userData.assessments, userData.profile.skills]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start">
      {/* Left Selector Panel — All 40 Languages & Roadmaps */}
      <div className="bg-white rounded-2xl p-4 border border-neutral-200/80 space-y-3 lg:sticky lg:top-20">
        <div>
          <h3 className="font-bold text-sm text-[#1E1E1E]">
            All {ROADMAP_LIBRARY.length} Tracks
          </h3>
          <p className="text-[11px] text-neutral-500">Pick any language or role to analyze</p>
        </div>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter 40 tracks..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-neutral-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <div className="max-h-[460px] overflow-y-auto space-y-1 pr-1">
          {filteredList.map((r) => {
            const active = r.id === roadmap.id;
            return (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                  active
                    ? 'bg-[#1E1E1E] text-white'
                    : 'text-neutral-700 hover:bg-[#F8F7F4]'
                }`}
              >
                <span className="truncate">{r.title}</span>
                <span className={`text-[10px] shrink-0 ml-2 ${active ? 'text-amber-400' : 'text-neutral-400'}`}>
                  {r.category === 'Frameworks & Tools' ? 'Tool' : r.category.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Dynamic Enhancement Report */}
      <div className="space-y-5">
        <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-7 border border-neutral-800 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-amber-400">
                Skill Enhancement Analysis · {roadmap.category}
              </p>
              <h2 className="text-2xl font-extrabold mt-1">{roadmap.title}</h2>
              <p className="text-xs text-neutral-300 mt-1 max-w-xl">{roadmap.description}</p>
            </div>
            <div className="text-right font-mono tabular-nums">
              <p className="text-xs text-neutral-400">Track Mastery</p>
              <p className="text-3xl font-extrabold text-amber-400">{analysis.masteryPct}%</p>
            </div>
          </div>

          <div className="w-full h-2.5 bg-neutral-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${analysis.masteryPct}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800">
              <p className="text-emerald-400 font-semibold">Completed Topics</p>
              <p className="text-lg font-extrabold font-mono tabular-nums mt-0.5">
                {analysis.completed.length}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800">
              <p className="text-amber-400 font-semibold">In Progress</p>
              <p className="text-lg font-extrabold font-mono tabular-nums mt-0.5">
                {analysis.inProgress.length}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800">
              <p className="text-neutral-300 font-semibold">Latest Quiz Score</p>
              <p className="text-lg font-extrabold font-mono tabular-nums mt-0.5">
                {analysis.latestQuiz ? `${analysis.latestQuiz.score}%` : 'Not taken'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              onClick={() => onOpenRoadmap(roadmap.id)}
              className="px-4 py-2 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 flex items-center gap-1.5 cursor-pointer"
            >
              Open {roadmap.title} Roadmap <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setActiveTab('assessment')}
              className="px-4 py-2 rounded-xl bg-neutral-800 text-white text-xs font-semibold hover:bg-neutral-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-amber-400" /> Take 12-Question Quiz
            </button>
          </div>
        </div>

        {/* Completed vs In Progress */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-neutral-200/80">
            <h3 className="font-bold text-sm text-[#1E1E1E] mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Skills You Have / Completed
            </h3>
            {analysis.completed.length === 0 && !analysis.hasProfileSkill ? (
              <p className="text-xs text-neutral-500">
                None marked done yet for {roadmap.title}. Mark topics complete in the Roadmap or pass the quiz.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-neutral-700">
                {analysis.hasProfileSkill && (
                  <li className="font-semibold text-emerald-800">
                    Profile skill: {analysis.hasProfileSkill.name} ({analysis.hasProfileSkill.level})
                  </li>
                )}
                {analysis.completed.map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-2xl p-5 border border-neutral-200/80">
            <h3 className="font-bold text-sm text-[#1E1E1E] mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" /> Currently Enhancing
            </h3>
            {analysis.inProgress.length === 0 ? (
              <p className="text-xs text-neutral-500">
                No topics marked "In Progress" yet. Click any node in the {roadmap.title} flowchart to start tracking it.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-neutral-700">
                {analysis.inProgress.map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Next Priority Topics to Enhance */}
        <div className="bg-white rounded-2xl p-6 border border-neutral-200/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#1E1E1E]">Priority Skills to Learn Next</h3>
              <p className="text-xs text-neutral-500">
                Ordered from foundational milestones to advanced topics for {roadmap.title}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-neutral-500">
              {analysis.missing.length} remaining
            </span>
          </div>
          {analysis.missing.length === 0 ? (
            <p className="text-sm font-semibold text-emerald-700">
              You have completed every subtopic in {roadmap.title}! Move on to Capstone Projects or a complementary track.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {analysis.missing.slice(0, 12).map((item, idx) => (
                <div key={`${item.topic}-${idx}`} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Circle className="w-3.5 h-3.5 text-neutral-300 mt-1 shrink-0" />
                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-[#1E1E1E]">{item.topic}</p>
                      <p className="text-[11px] text-neutral-500">Milestone: {item.milestone}</p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold shrink-0 ${
                      item.priority === 'High' ? 'text-amber-700' : 'text-neutral-500'
                    }`}
                  >
                    {item.priority} Priority
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
