import React, { useMemo, useState } from 'react';
import {
  Search,
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ChevronLeft,
  ArrowRight,
} from 'lucide-react';
import { QuizQuestion, Roadmap, UserData } from '../types';
import { ROADMAP_LIBRARY } from '../data/roadmaps';
import { getQuizForRoadmap } from '../data/quizzes';

interface SkillAssessmentPageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

const CATEGORIES = ['All', 'Languages', 'Role-Based', 'Frameworks & Tools', 'CS & Architecture'] as const;

export default function SkillAssessmentPage({
  userData,
  updateUserData,
  showToast,
}: SkillAssessmentPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [activeRoadmap, setActiveRoadmap] = useState<Roadmap | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const filteredRoadmaps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ROADMAP_LIBRARY.filter((rm) => {
      const catOk = category === 'All' || rm.category === category;
      if (!q) return catOk;
      return catOk && (rm.title.toLowerCase().includes(q) || rm.description.toLowerCase().includes(q));
    });
  }, [search, category]);

  const startQuiz = (rm: Roadmap) => {
    const qList = getQuizForRoadmap(rm.id);
    setActiveRoadmap(rm);
    setQuestions(qList);
    setAnswers({});
    setSubmitted(false);
  };

  const answeredCount = Object.keys(answers).length;

  const submitQuiz = () => {
    if (!activeRoadmap) return;
    const correct = questions.reduce((acc, q, idx) => acc + (answers[idx] === q.answer ? 1 : 0), 0);
    const score = Math.round((correct / questions.length) * 100);
    const level: 'Beginner' | 'Intermediate' | 'Advanced' =
      score >= 85 ? 'Advanced' : score >= 60 ? 'Intermediate' : 'Beginner';

    const record = {
      id: `assess-${Date.now()}`,
      roadmapId: activeRoadmap.id,
      skill: activeRoadmap.title,
      score,
      total: questions.length,
      correct,
      level,
      date: new Date().toLocaleDateString(),
    };

    updateUserData((prev) => {
      const existingSkillIdx = prev.profile.skills.findIndex(
        (s) => s.name.toLowerCase() === activeRoadmap.title.toLowerCase()
      );
      const nextSkills = [...prev.profile.skills];
      if (existingSkillIdx >= 0) {
        nextSkills[existingSkillIdx] = {
          ...nextSkills[existingSkillIdx],
          level,
          verified: true,
          score,
        };
      } else {
        nextSkills.push({
          name: activeRoadmap.title,
          level,
          verified: true,
          score,
        });
      }

      return {
        ...prev,
        assessments: [record, ...(prev.assessments || [])],
        profile: { ...prev.profile, skills: nextSkills },
      };
    });

    setSubmitted(true);
    showToast(`${activeRoadmap.title} quiz scored ${score}% (${correct}/${questions.length}) — profile & dashboard updated!`);
  };

  // Active Quiz View
  if (activeRoadmap) {
    const correctCount = questions.reduce(
      (acc, q, idx) => acc + (answers[idx] === q.answer ? 1 : 0),
      0
    );
    const scorePct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

    return (
      <div className="space-y-6 max-w-4xl">
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-neutral-200/90 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={() => setActiveRoadmap(null)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-[#1E1E1E] mb-2 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> All 40 Skill Quizzes
            </button>
            <h2 className="text-xl font-extrabold text-[#1E1E1E]">
              {activeRoadmap.title} — Topic & Subtopic Quiz
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5 font-mono tabular-nums">
              {questions.length} Questions · {answeredCount}/{questions.length} answered
            </p>
          </div>
          {submitted ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs text-neutral-500">Your Score</p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-emerald-700">
                  {scorePct}% ({correctCount}/{questions.length})
                </p>
              </div>
              <button
                onClick={() => startQuiz(activeRoadmap)}
                className="px-4 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retake
              </button>
            </div>
          ) : (
            <div className="w-full sm:w-48">
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-neutral-500 mb-1">
                <span>Progress</span>
                <span>{Math.round((answeredCount / questions.length) * 100)}%</span>
              </div>
              <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all"
                  style={{ width: `${(answeredCount / questions.length) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* All 12 Topic Questions */}
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const picked = answers[idx];
            const isRight = submitted && picked === q.answer;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-5 border border-neutral-200/80 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                  <span className="font-semibold text-amber-700">
                    Question {idx + 1} · {q.topic}
                  </span>
                  {submitted && (
                    <span
                      className={`font-bold flex items-center gap-1 ${
                        isRight ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {isRight ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Incorrect
                        </>
                      )}
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-[#1E1E1E] leading-snug">{q.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = picked === oIdx;
                    const isAnswer = submitted && q.answer === oIdx;
                    const isWrongPicked = submitted && isSelected && q.answer !== oIdx;
                    return (
                      <button
                        key={oIdx}
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [idx]: oIdx }))}
                        className={`p-3 rounded-xl text-left text-xs font-medium border transition-colors ${
                          isAnswer
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                            : isWrongPicked
                            ? 'bg-red-50 border-red-400 text-red-900'
                            : isSelected
                            ? 'bg-[#1E1E1E] text-white border-[#1E1E1E] font-semibold'
                            : 'bg-[#F8F7F4] border-neutral-200 hover:border-amber-500 text-[#1E1E1E] cursor-pointer'
                        }`}
                      >
                        <span className="font-mono mr-2 opacity-60">
                          {String.fromCharCode(65 + oIdx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-xs text-neutral-600 bg-[#F8F7F4] p-3 rounded-xl border border-neutral-200/80">
                    <strong className="text-[#1E1E1E]">Explanation:</strong> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!submitted && (
          <div className="bg-white rounded-2xl p-4 border border-neutral-200/90 flex items-center justify-between">
            <p className="text-xs text-neutral-600 font-mono tabular-nums">
              Answered {answeredCount} of {questions.length} questions
            </p>
            <button
              onClick={submitQuiz}
              disabled={answeredCount === 0}
              className="px-6 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800 disabled:opacity-40 cursor-pointer"
            >
              Submit & Grade Quiz
            </button>
          </div>
        )}
      </div>
    );
  }

  // 40-Language Quiz Directory View
  return (
    <div className="space-y-6">
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-8 border border-neutral-800">
        <p className="text-xs font-medium text-amber-400">
          Skill Management · All {ROADMAP_LIBRARY.length} Languages & Roles · 12 Questions Each
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
          Verify Your Skills with Topic Quizzes
        </h2>
        <p className="text-xs sm:text-sm text-neutral-300 mt-1.5 max-w-2xl">
          Every one of our {ROADMAP_LIBRARY.length} roadmaps includes 12 topic-and-subtopic-aligned questions with instant grading and explanations. Passing a quiz updates your verified skills and Dashboard automatically.
        </p>
        <div className="relative mt-5">
          <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-3.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any of the 40 languages or tracks (e.g. C Language, Python, SQL, React, Docker, DSA)..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-neutral-900 border border-neutral-700 text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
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

      {/* 40-Track Quiz Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRoadmaps.map((rm) => {
          const qCount = getQuizForRoadmap(rm.id).length;
          const bestAttempt = (userData.assessments || [])
            .filter((a) => a.roadmapId === rm.id || a.skill.toLowerCase() === rm.title.toLowerCase())
            .sort((a, b) => b.score - a.score)[0];

          return (
            <div
              key={rm.id}
              className="bg-white rounded-2xl p-5 border border-neutral-200/80 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-[11px] text-neutral-500 font-medium mb-1">
                  {rm.category} · <span className="font-mono tabular-nums">{qCount} questions</span>
                </p>
                <h3 className="font-extrabold text-base text-[#1E1E1E]">{rm.title}</h3>
                <p className="text-xs text-neutral-500 mt-1 line-clamp-2">
                  Topics: {rm.milestones.slice(0, 4).map((m) => m.title).join(', ')}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
                <div className="text-xs font-mono tabular-nums">
                  {bestAttempt ? (
                    <span className="text-emerald-700 font-bold">
                      Best: {bestAttempt.score}% ({bestAttempt.correct}/{bestAttempt.total})
                    </span>
                  ) : (
                    <span className="text-neutral-400">Not attempted</span>
                  )}
                </div>
                <button
                  onClick={() => startQuiz(rm)}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  {bestAttempt ? 'Retake Quiz' : 'Start Quiz'} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Real Assessment History */}
      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-600" /> Completed Quiz History
          </h3>
          <span className="text-xs font-mono tabular-nums text-neutral-500">
            {(userData.assessments || []).length} attempts
          </span>
        </div>
        {(userData.assessments || []).length === 0 ? (
          <p className="text-xs text-neutral-500">
            No quizzes completed yet. Pick any language or role above to test your knowledge.
          </p>
        ) : (
          <div className="divide-y divide-neutral-100">
            {userData.assessments.map((a) => (
              <div key={a.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-sm text-[#1E1E1E]">{a.skill}</span>
                  <span className="text-neutral-500 ml-2">
                    {a.date} · {a.level}
                  </span>
                </div>
                <span className="font-mono tabular-nums font-bold text-emerald-700">
                  {a.score}% ({a.correct}/{a.total})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
