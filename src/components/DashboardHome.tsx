import React from 'react';
import {
  Map,
  CheckCircle2,
  Clock,
  Award,
  ArrowRight,
  Bot,
  Calendar,
  FolderKanban,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { UserData } from '../types';
import { ROADMAP_LIBRARY } from '../data/roadmaps';
import { getRoleLearningPlan } from '../data/roleProjects';

interface DashboardHomeProps {
  userData: UserData;
  setActiveTab: (tab: string) => void;
}

export default function DashboardHome({ userData, setActiveTab }: DashboardHomeProps) {
  const {
    profile,
    plannerTasks = [],
    learningSessions = [],
    roadmapProgress = {},
    assessments = [],
    careerPrepChecklist = [],
    projectMilestoneState = {},
    activeRoadmapId,
  } = userData;

  const completedTasks = plannerTasks.filter((t) => t.status === 'completed').length;
  const totalLoggedHours = Number(
    learningSessions.reduce((acc, s) => acc + (Number(s.hours) || 0), 0).toFixed(1)
  );
  const completedNodes = Object.values(roadmapProgress).filter((v) => v === 'done').length;
  const prepDone = careerPrepChecklist.filter((c) => c.done).length;

  const activeRoadmap =
    ROADMAP_LIBRARY.find((r) => r.id === activeRoadmapId) ||
    ROADMAP_LIBRARY.find((r) => r.title.toLowerCase() === (profile.targetCareer || '').toLowerCase()) ||
    null;

  const activeRoadmapStats = (() => {
    if (!activeRoadmap) return null;
    let done = 0;
    activeRoadmap.milestones.forEach((m) => {
      if (roadmapProgress[m.id] === 'done') done++;
      m.subtopics.forEach((s) => {
        if (roadmapProgress[s.id] === 'done') done++;
      });
    });
    const pct = activeRoadmap.totalTopics > 0 ? Math.round((done / activeRoadmap.totalTopics) * 100) : 0;
    return { done, total: activeRoadmap.totalTopics, pct };
  })();

  // Count completed project milestones dynamically
  const rolePlan = userData.customRolePlan || getRoleLearningPlan(profile.targetCareer || activeRoadmap?.title || 'AI & Data Scientist');
  const totalProjectMilestones = rolePlan.projects.reduce((acc, p) => acc + p.milestones.length, 0);
  const doneProjectMilestones = rolePlan.projects.reduce(
    (acc, p) => acc + p.milestones.filter((m) => Boolean(projectMilestoneState[m.id])).length,
    0
  );

  const chartData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => ({
    day: d,
    hours: Number(
      learningSessions
        .filter((s) => s.date === d)
        .reduce((sum, s) => sum + Number(s.hours || 0), 0)
        .toFixed(1)
    ),
  }));

  const upcomingTasks = plannerTasks.filter((t) => t.status !== 'completed');

  return (
    <div className="space-y-6">
      {/* Command Header */}
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-neutral-800">
        <div>
          <p className="text-xs font-medium text-amber-400">Live Career & Learning Workspace</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Welcome, {profile.fullName ? profile.fullName.split(' ')[0] : 'Student'}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 mt-1.5">
            Goal: <strong className="text-amber-400">{profile.targetCareer || 'Select a target career'}</strong>
            <span className="mx-2 text-neutral-500">·</span>
            <span className="font-mono tabular-nums">{profile.preferredStudyTime}</span>
            {profile.college ? (
              <>
                <span className="mx-2 text-neutral-500">·</span>
                <span>{profile.college}</span>
              </>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            onClick={() => setActiveTab('roadmap')}
            className="px-4 py-2.5 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            Open 40 Roadmaps
          </button>
          <button
            onClick={() => setActiveTab('assistant')}
            className="px-4 py-2.5 rounded-xl bg-neutral-800 text-white text-xs font-semibold hover:bg-neutral-700 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Bot className="w-3.5 h-3.5 text-amber-400" /> Ask AI Agent
          </button>
        </div>
      </div>

      {/* Live Realistic KPI Strip (Starts at 0 and updates automatically as you complete work) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Roadmap Topics Done',
            value: String(completedNodes),
            sub: activeRoadmapStats
              ? `${activeRoadmapStats.pct}% of ${activeRoadmap?.title}`
              : 'Complete topics in Roadmaps',
            icon: Map,
            tab: 'roadmap',
          },
          {
            label: 'Study Tasks Done',
            value: `${completedTasks}/${plannerTasks.length}`,
            sub: `${profile.preferredTimePeriod} schedule`,
            icon: CheckCircle2,
            tab: 'planner',
          },
          {
            label: 'Study Hours Logged',
            value: `${totalLoggedHours} hrs`,
            sub: `${learningSessions.length} real sessions logged`,
            icon: Clock,
            tab: 'progress',
          },
          {
            label: 'Quizzes & Projects',
            value: `${assessments.length} / ${doneProjectMilestones}`,
            sub: `${assessments.length} quizzes · ${doneProjectMilestones}/${totalProjectMilestones} milestones`,
            icon: Award,
            tab: 'assessment',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              onClick={() => setActiveTab(kpi.tab)}
              className="text-left bg-white rounded-2xl p-5 border border-neutral-200/80 hover:border-amber-400 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-neutral-500">{kpi.label}</span>
                <Icon className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-2xl font-extrabold font-mono tabular-nums text-[#1E1E1E]">{kpi.value}</p>
              <p className="text-[11px] text-neutral-500 mt-1 truncate">{kpi.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Active Roadmap & Career Readiness Progress Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-neutral-200/80">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-sm text-[#1E1E1E]">Active Roadmap Progress</h3>
              <p className="text-xs text-neutral-500">
                {activeRoadmap ? activeRoadmap.title : 'No active roadmap adopted yet'}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('roadmap')}
              className="text-xs font-bold text-amber-700 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Continue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {activeRoadmap && activeRoadmapStats ? (
            <>
              <div className="flex items-center justify-between text-xs mb-1.5 font-mono tabular-nums">
                <span className="font-semibold text-[#1E1E1E]">{activeRoadmapStats.pct}% complete</span>
                <span className="text-neutral-500">
                  {activeRoadmapStats.done} / {activeRoadmapStats.total} topics
                </span>
              </div>
              <div className="w-full h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${activeRoadmapStats.pct}%` }}
                />
              </div>
            </>
          ) : (
            <p className="text-xs text-neutral-500">
              Open Roadmaps and click <strong>Adopt as Active Goal</strong> to track topic progress right here.
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-neutral-200/80">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-sm text-[#1E1E1E]">Projects & Career Readiness</h3>
              <p className="text-xs text-neutral-500">
                Updates live as you check off project milestones & prep items
              </p>
            </div>
            <button
              onClick={() => setActiveTab('prep')}
              className="text-xs font-bold text-amber-700 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Open Prep <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <div className="flex justify-between font-mono tabular-nums mb-1">
                <span className="text-neutral-600 flex items-center gap-1">
                  <FolderKanban className="w-3.5 h-3.5 text-amber-600" /> Projects
                </span>
                <span className="font-bold">
                  {doneProjectMilestones}/{totalProjectMilestones}
                </span>
              </div>
              <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all"
                  style={{
                    width: `${
                      totalProjectMilestones > 0
                        ? Math.round((doneProjectMilestones / totalProjectMilestones) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between font-mono tabular-nums mb-1">
                <span className="text-neutral-600">Career Prep</span>
                <span className="font-bold">
                  {prepDone}/{careerPrepChecklist.length}
                </span>
              </div>
              <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-all"
                  style={{
                    width: `${
                      careerPrepChecklist.length > 0
                        ? Math.round((prepDone / careerPrepChecklist.length) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts & Realistic Schedule Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-neutral-200/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm">Logged Study Hours (This Week)</h3>
              <p className="text-xs text-neutral-500">Reflects only sessions you actually log in Progress</p>
            </div>
            <button
              onClick={() => setActiveTab('progress')}
              className="text-xs font-bold text-amber-700 hover:underline cursor-pointer"
            >
              Log Study Session +
            </button>
          </div>
          {totalLoggedHours === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center border border-dashed border-neutral-200 rounded-xl p-6">
              <Clock className="w-6 h-6 text-neutral-400 mb-2" />
              <p className="text-sm font-semibold text-neutral-700">No study sessions logged yet</p>
              <p className="text-xs text-neutral-500 mt-1 max-w-sm">
                Log your first study session in Progress and your real weekly hours chart will appear here immediately.
              </p>
              <button
                onClick={() => setActiveTab('progress')}
                className="mt-3 px-4 py-2 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold cursor-pointer"
              >
                Log First Session
              </button>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="day" stroke="#737373" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#737373" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="hours" fill="#D97706" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Upcoming Timetable Tasks */}
        <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm">Upcoming Study Schedule</h3>
              <button
                onClick={() => setActiveTab('planner')}
                className="text-xs font-bold text-amber-700 hover:underline cursor-pointer"
              >
                Edit Planner
              </button>
            </div>
            <div className="space-y-2.5">
              {upcomingTasks.slice(0, 4).map((t) => (
                <div key={t.id} className="py-2.5 border-b border-neutral-100 last:border-0">
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-amber-700">
                    <span>
                      {t.day} · {t.time}
                    </span>
                    <span className="text-neutral-500">{t.category}</span>
                  </div>
                  <p className="text-xs font-bold text-[#1E1E1E] mt-1">{t.title}</p>
                </div>
              ))}
              {upcomingTasks.length === 0 && (
                <div className="py-6 text-center">
                  <Calendar className="w-5 h-5 text-neutral-400 mx-auto mb-2" />
                  <p className="text-xs text-neutral-500">
                    {plannerTasks.length > 0
                      ? 'All scheduled tasks for this week are completed!'
                      : 'Set your daily hours & study window in Study Planner to generate your schedule.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
