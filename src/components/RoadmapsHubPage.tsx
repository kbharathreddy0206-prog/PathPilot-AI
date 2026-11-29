import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  Target,
  Sparkles,
  CheckCircle2,
  Circle,
  X,
  ExternalLink,
  Search,
} from 'lucide-react';
import { NodeStatus, Roadmap, RoadmapSubtopic, UserData } from '../types';
import { ROADMAP_LIBRARY } from '../data/roadmaps';
import { generatePersonalizedTimetable } from '../utils/schedule';

interface RoadmapsHubPageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  onAskAiTopic: (promptText: string) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
  initialRoadmapId?: string | null;
  onClearInitialRoadmap?: () => void;
  isPublicPreview?: boolean;
}

interface SelectedNodeInfo {
  id: string;
  title: string;
  parentTitle: string;
  roadmapTitle: string;
  docUrl: string;
  subtopics?: RoadmapSubtopic[];
}

const CATEGORIES = ['All', 'Role-Based', 'Languages', 'Frameworks & Tools', 'CS & Architecture'] as const;

export default function RoadmapsHubPage({
  userData,
  updateUserData,
  onAskAiTopic,
  showToast,
  initialRoadmapId = null,
  onClearInitialRoadmap,
  isPublicPreview = false,
}: RoadmapsHubPageProps) {
  const { profile, roadmapProgress = {}, activeRoadmapId } = userData;
  const [selectedId, setSelectedId] = useState<string | null>(initialRoadmapId);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryTab, setCategoryTab] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'flowchart' | 'table'>('flowchart');
  const [selectedNode, setSelectedNode] = useState<SelectedNodeInfo | null>(null);
  const [aiTimelineLoading, setAiTimelineLoading] = useState(false);
  const [aiScheduleMap, setAiScheduleMap] = useState<
    Record<string, Array<{ timeline: string; activity: string }>>
  >({});

  useEffect(() => {
    if (initialRoadmapId) {
      setSelectedId(initialRoadmapId);
      onClearInitialRoadmap?.();
    }
  }, [initialRoadmapId]);

  const getRoadmapStats = (rm: Roadmap) => {
    let done = 0;
    let inProgress = 0;
    rm.milestones.forEach((m) => {
      if (roadmapProgress[m.id] === 'done') done++;
      if (roadmapProgress[m.id] === 'in-progress') inProgress++;
      m.subtopics.forEach((s) => {
        if (roadmapProgress[s.id] === 'done') done++;
        if (roadmapProgress[s.id] === 'in-progress') inProgress++;
      });
    });
    const pct = rm.totalTopics > 0 ? Math.round((done / rm.totalTopics) * 100) : 0;
    return { done, inProgress, total: rm.totalTopics, pct };
  };

  const setNodeStatus = (nodeId: string, status: NodeStatus) => {
    updateUserData((prev) => ({
      ...prev,
      roadmapProgress: {
        ...(prev.roadmapProgress || {}),
        [nodeId]: status,
      },
    }));
  };

  const adoptRoadmapAsGoal = (rm: Roadmap) => {
    if (isPublicPreview) {
      showToast('Sign up to adopt this roadmap and sync it to your study planner!');
      return;
    }
    const strictSchedule = generatePersonalizedTimetable(profile, rm, roadmapProgress);
    updateUserData((prev) => ({
      ...prev,
      activeRoadmapId: rm.id,
      customRolePlan: null,
      profile: { ...prev.profile, targetCareer: rm.title },
      plannerTasks: strictSchedule,
    }));
    showToast(
      `Adopted "${rm.title}"! Your ${profile.preferredTimePeriod} Study Planner & Dashboard are updated.`
    );
  };

  const personalizeRoadmapWithAI = async (rm: Roadmap) => {
    setAiTimelineLoading(true);
    try {
      const res = await fetch('/api/ai/personalize-roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roadmapTitle: rm.title,
          milestones: rm.milestones.map((m) => m.title),
          hoursPerDay: profile.hoursPerDay || 2,
          daysPerWeek: profile.availableDays?.length || 5,
          timeSlot: profile.preferredStudyTime || 'Evening (6:00 PM - 8:00 PM)',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not personalize timeline right now.');
      }
      if (Array.isArray(data.schedule)) {
        setAiScheduleMap((prev) => ({ ...prev, [rm.id]: data.schedule }));
        setViewMode('table');
        showToast(`AI personalized "${rm.title}" for your ${profile.preferredStudyTime} schedule!`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to personalize roadmap.', 'error');
    } finally {
      setAiTimelineLoading(false);
    }
  };

  const selectedRoadmap = useMemo(
    () => ROADMAP_LIBRARY.find((r) => r.id === selectedId) || null,
    [selectedId]
  );

  const filteredRoadmaps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ROADMAP_LIBRARY.filter((r) => {
      const matchesCat = categoryTab === 'All' || r.category === categoryTab;
      if (!q) return matchesCat;
      const inTitle = r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
      const inTopics = r.milestones.some(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.subtopics.some((s) => s.title.toLowerCase().includes(q))
      );
      return matchesCat && (inTitle || inTopics);
    });
  }, [categoryTab, searchQuery]);

  // Detail View (Flowchart + Timeline Table + Slide-Over Drawer)
  if (selectedRoadmap) {
    const stats = getRoadmapStats(selectedRoadmap);
    const isAdopted = activeRoadmapId === selectedRoadmap.id;
    const personalizedRows = aiScheduleMap[selectedRoadmap.id];

    const getStatusStyle = (status: NodeStatus) => {
      if (status === 'done') return 'bg-emerald-50 border-emerald-500 text-emerald-900';
      if (status === 'in-progress') return 'bg-amber-50 border-amber-500 text-amber-900';
      if (status === 'skipped') return 'bg-neutral-100 border-neutral-300 text-neutral-400 line-through';
      return 'bg-white border-neutral-200 text-[#1E1E1E] hover:border-amber-500';
    };

    return (
      <div className="space-y-6 relative">
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-neutral-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => {
                setSelectedId(null);
                setSelectedNode(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-[#1E1E1E] px-3 py-1.5 rounded-xl bg-[#F8F7F4] border border-neutral-200 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> All Roadmaps ({ROADMAP_LIBRARY.length})
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => adoptRoadmapAsGoal(selectedRoadmap)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                  isAdopted
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#1E1E1E] text-white hover:bg-neutral-800'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                {isAdopted ? 'Active Goal' : 'Adopt as Active Goal'}
              </button>
              <button
                onClick={() => personalizeRoadmapWithAI(selectedRoadmap)}
                disabled={aiTimelineLoading}
                className="px-3.5 py-2 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 transition-colors flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {aiTimelineLoading ? 'Personalizing...' : 'Personalize with AI'}
              </button>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-neutral-500 mb-1">
                {selectedRoadmap.category} · {selectedRoadmap.difficulty} · {selectedRoadmap.duration}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E1E1E]">
                {selectedRoadmap.title} Roadmap
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-2xl">
                {selectedRoadmap.description}
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-[#F8F7F4] p-1 border border-neutral-200 self-start">
              <button
                onClick={() => setViewMode('flowchart')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  viewMode === 'flowchart'
                    ? 'bg-[#1E1E1E] text-white'
                    : 'text-neutral-600 hover:text-[#1E1E1E]'
                }`}
              >
                Visual Flowchart
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-[#1E1E1E] text-white'
                    : 'text-neutral-600 hover:text-[#1E1E1E]'
                }`}
              >
                Timeline Table
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-100">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
              <span className="font-bold font-mono tabular-nums text-[#1E1E1E]">
                {stats.pct}% Complete{' '}
                <span className="font-normal text-neutral-500">
                  ({stats.done} of {stats.total} topics done)
                </span>
              </span>
              <span className="text-[11px] text-neutral-500">
                Click any node to mark Done, In Progress, or ask AI
              </span>
            </div>
            <div className="w-full h-2.5 bg-neutral-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Visual Flowchart */}
        {viewMode === 'flowchart' ? (
          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-neutral-200/80 overflow-x-auto">
            <div className="relative max-w-4xl mx-auto py-2">
              <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-neutral-300 -translate-x-1/2" />
              <div className="space-y-10 relative">
                {selectedRoadmap.milestones.map((m) => {
                  const mStatus: NodeStatus = roadmapProgress[m.id] || 'pending';
                  const leftSubs = m.subtopics.filter((_, si) => si % 2 === 0);
                  const rightSubs = m.subtopics.filter((_, si) => si % 2 === 1);

                  return (
                    <div key={m.id} className="relative">
                      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
                        <div className="space-y-2.5 order-2 md:order-1">
                          {leftSubs.map((sub) => {
                            const sStatus: NodeStatus = roadmapProgress[sub.id] || 'pending';
                            return (
                              <div key={sub.id} className="flex items-center md:justify-end gap-2">
                                <button
                                  onClick={() =>
                                    setSelectedNode({
                                      id: sub.id,
                                      title: sub.title,
                                      parentTitle: m.title,
                                      roadmapTitle: selectedRoadmap.title,
                                      docUrl: selectedRoadmap.docUrl,
                                    })
                                  }
                                  className={`w-full md:w-auto md:max-w-[260px] text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors flex items-center justify-between gap-2 cursor-pointer ${getStatusStyle(
                                    sStatus
                                  )}`}
                                >
                                  <span>{sub.title}</span>
                                  {sStatus === 'done' && (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                  )}
                                </button>
                                <div className="hidden md:block w-6 border-t-2 border-dashed border-neutral-300 shrink-0" />
                              </div>
                            );
                          })}
                        </div>

                        <div className="order-1 md:order-2 flex justify-center z-10">
                          <button
                            onClick={() =>
                              setSelectedNode({
                                id: m.id,
                                title: m.title,
                                parentTitle: `${selectedRoadmap.title} · Step ${m.index}`,
                                roadmapTitle: selectedRoadmap.title,
                                docUrl: selectedRoadmap.docUrl,
                                subtopics: m.subtopics,
                              })
                            }
                            className={`px-5 py-3.5 rounded-2xl border-2 font-bold text-sm transition-colors min-w-[215px] text-center flex items-center justify-center gap-2 cursor-pointer ${
                              mStatus === 'done'
                                ? 'bg-emerald-600 border-emerald-700 text-white'
                                : mStatus === 'in-progress'
                                ? 'bg-[#1E1E1E] border-amber-400 text-amber-400'
                                : 'bg-amber-400 border-[#1E1E1E] text-[#1E1E1E] hover:bg-amber-300'
                            }`}
                          >
                            <span className="text-xs font-mono opacity-80">{m.index}.</span>
                            <span>{m.title}</span>
                            {mStatus === 'done' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                          </button>
                        </div>

                        <div className="space-y-2.5 order-3">
                          {rightSubs.map((sub) => {
                            const sStatus: NodeStatus = roadmapProgress[sub.id] || 'pending';
                            return (
                              <div key={sub.id} className="flex items-center gap-2">
                                <div className="hidden md:block w-6 border-t-2 border-dashed border-neutral-300 shrink-0" />
                                <button
                                  onClick={() =>
                                    setSelectedNode({
                                      id: sub.id,
                                      title: sub.title,
                                      parentTitle: m.title,
                                      roadmapTitle: selectedRoadmap.title,
                                      docUrl: selectedRoadmap.docUrl,
                                    })
                                  }
                                  className={`w-full md:w-auto md:max-w-[260px] text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors flex items-center justify-between gap-2 cursor-pointer ${getStatusStyle(
                                    sStatus
                                  )}`}
                                >
                                  <span>{sub.title}</span>
                                  {sStatus === 'done' && (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                  )}
                                </button>
                              </div>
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
        ) : (
          <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-8 border border-neutral-800">
            <p className="text-xs font-medium text-amber-400 mb-1">Personalised Roadmap Timeline</p>
            <h3 className="text-2xl font-bold mb-2">
              {selectedRoadmap.title}, paced for{' '}
              <span className="text-amber-400">{profile.preferredStudyTime}</span>
            </h3>
            <div className="overflow-x-auto rounded-xl border border-neutral-700 mt-5">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-neutral-800/90 text-amber-400 border-b border-neutral-700">
                    <th className="py-3.5 px-4 font-semibold">Timeline</th>
                    <th className="py-3.5 px-4 font-semibold">Learning focus</th>
                    <th className="py-3.5 px-4 font-semibold">Suggested activity</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Completed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-700/70">
                  {selectedRoadmap.milestones.map((m, idx) => {
                    const rowAi = personalizedRows?.[idx];
                    const doneSubs = m.subtopics.filter((s) => roadmapProgress[s.id] === 'done').length;
                    return (
                      <tr
                        key={m.id}
                        onClick={() =>
                          setSelectedNode({
                            id: m.id,
                            title: m.title,
                            parentTitle: `${selectedRoadmap.title} · Step ${m.index}`,
                            roadmapTitle: selectedRoadmap.title,
                            docUrl: selectedRoadmap.docUrl,
                            subtopics: m.subtopics,
                          })
                        }
                        className="hover:bg-neutral-800/50 cursor-pointer"
                      >
                        <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                          {rowAi?.timeline || `Phase ${m.index}`}
                        </td>
                        <td className="py-3.5 px-4 font-medium">{m.title}</td>
                        <td className="py-3.5 px-4 text-neutral-300">
                          {rowAi?.activity ||
                            `Master ${m.subtopics.map((s) => s.title).slice(0, 3).join(', ')}`}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-400">
                          {doneSubs}/{m.subtopics.length}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Topic Drawer */}
        {selectedNode && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
            <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-neutral-200 flex flex-col overflow-hidden">
              <div className="p-5 border-b border-neutral-100 flex items-start justify-between gap-3 bg-[#F8F7F4]">
                <div>
                  <p className="text-[11px] font-semibold text-amber-700">{selectedNode.parentTitle}</p>
                  <h3 className="text-lg font-extrabold text-[#1E1E1E] mt-0.5">{selectedNode.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="p-1.5 rounded-lg hover:bg-neutral-200 text-neutral-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                <div>
                  <p className="text-xs font-bold text-neutral-600 mb-2">Update Progress (Updates Dashboard Live)</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'done', label: 'Done', active: 'bg-emerald-600 text-white border-emerald-600' },
                        { id: 'in-progress', label: 'In Progress', active: 'bg-amber-500 text-[#1E1E1E] border-amber-500' },
                        { id: 'pending', label: 'Pending', active: 'bg-[#1E1E1E] text-white border-[#1E1E1E]' },
                        { id: 'skipped', label: 'Skipped', active: 'bg-neutral-500 text-white border-neutral-500' },
                      ] as const
                    ).map((st) => {
                      const current = (roadmapProgress[selectedNode.id] || 'pending') === st.id;
                      return (
                        <button
                          key={st.id}
                          onClick={() => setNodeStatus(selectedNode.id, st.id)}
                          className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            current
                              ? st.active
                              : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedNode.subtopics && selectedNode.subtopics.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-neutral-600 mb-2">Subtopics Checklist</p>
                    <div className="space-y-2">
                      {selectedNode.subtopics.map((sub) => {
                        const isDone = roadmapProgress[sub.id] === 'done';
                        return (
                          <button
                            key={sub.id}
                            onClick={() => setNodeStatus(sub.id, isDone ? 'pending' : 'done')}
                            className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F8F7F4] border border-neutral-200 text-left text-xs font-medium cursor-pointer"
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-neutral-400 shrink-0" />
                            )}
                            <span className={isDone ? 'line-through text-neutral-400' : 'text-[#1E1E1E]'}>
                              {sub.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold text-neutral-600 mb-2">Official Documentation</p>
                  <a
                    href={selectedNode.docUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:border-amber-500 transition-colors"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#1E1E1E]">
                        Official {selectedNode.roadmapTitle} Docs
                      </p>
                      <p className="text-[11px] text-neutral-500">Primary reference & tutorials</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-amber-600 shrink-0" />
                  </a>
                </div>
              </div>

              <div className="p-4 border-t border-neutral-100 bg-[#F8F7F4]">
                <button
                  onClick={() => {
                    const topic = selectedNode.title;
                    const rmName = selectedNode.roadmapTitle;
                    setSelectedNode(null);
                    onAskAiTopic(
                      `Explain "${topic}" in ${rmName} clearly from scratch with a beginner code example and 2 practice exercises.`
                    );
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" /> Ask AI Agent to Teach This Topic
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Directory View (All 40 Roadmaps)
  return (
    <div className="space-y-6">
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-8 border border-neutral-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-amber-400">
              Interactive Roadmaps Library · {ROADMAP_LIBRARY.length} Complete Guides
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Every Role & Language, <span className="text-amber-400">Step by Step</span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 mt-1.5 max-w-2xl">
              Check off any milestone or subtopic and your progress automatically updates on your Dashboard and Skill Enhancement view.
            </p>
          </div>
          {activeRoadmapId && (
            <button
              onClick={() => setSelectedId(activeRoadmapId)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 shrink-0 self-start md:self-center cursor-pointer"
            >
              Resume Active Roadmap
            </button>
          )}
        </div>

        <div className="relative mt-5">
          <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-3.5" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all 40 roadmaps or topics (e.g., C Language, Pointers, Python, Data Science, Docker, DSA)..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-neutral-900 border border-neutral-700 text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const count =
            cat === 'All'
              ? ROADMAP_LIBRARY.length
              : ROADMAP_LIBRARY.filter((r) => r.category === cat).length;
          const active = categoryTab === cat;
          return (
            <button
              key={cat}
              onClick={() => setCategoryTab(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                  : 'bg-white text-neutral-700 border-neutral-200 hover:border-amber-500'
              }`}
            >
              {cat}{' '}
              <span className={`ml-1 font-mono tabular-nums ${active ? 'text-amber-400' : 'text-neutral-400'}`}>
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRoadmaps.map((rm) => {
          const stats = getRoadmapStats(rm);
          const isActive = activeRoadmapId === rm.id;
          return (
            <button
              key={rm.id}
              onClick={() => setSelectedId(rm.id)}
              className={`text-left bg-white rounded-2xl p-5 border transition-colors flex flex-col justify-between group cursor-pointer ${
                isActive
                  ? 'border-amber-500 ring-1 ring-amber-400'
                  : 'border-neutral-200/80 hover:border-amber-500'
              }`}
            >
              <div>
                <p className="text-[11px] font-medium text-neutral-500 mb-1.5">
                  {rm.category} · {rm.duration}
                  {isActive ? ' · Active Goal' : ''}
                </p>
                <h3 className="text-base font-extrabold text-[#1E1E1E] group-hover:text-amber-700 transition-colors">
                  {rm.title}
                </h3>
                <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">
                  {rm.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-100">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-neutral-500 mb-1.5">
                  <span>
                    {rm.milestones.length} phases · {rm.totalTopics} topics
                  </span>
                  <span className={stats.pct > 0 ? 'text-emerald-700 font-bold' : ''}>
                    {stats.pct}% Done
                  </span>
                </div>
                <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all"
                    style={{ width: `${stats.pct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
