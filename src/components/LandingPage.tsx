import React, { useState } from 'react';
import {
  Compass,
  ArrowRight,
  Map,
  Award,
  GitCompare,
  Calendar,
  FolderKanban,
  TrendingUp,
  Bot,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onExploreRoadmaps: () => void;
  hasSession: boolean;
  onResumeSession: () => void;
}

export default function LandingPage({
  onGetStarted,
  onLogin,
  onExploreRoadmaps,
  hasSession,
  onResumeSession,
}: LandingPageProps) {
  const [openFaq, setOpenFaq] = useState<number>(0);

  const faqs = [
    {
      q: 'How is PathPilot AI different from a generic chatbot?',
      a: 'Instead of unorganized chat walls, PathPilot AI connects your education, skills, 40 interactive roadmaps, 12-question topic quizzes, a strict time-slot study planner, installation guides for laptop & phone, and a live AI mentor into one structured workspace.',
    },
    {
      q: 'Does it adapt if I can only study 2 hours in the evening?',
      a: 'Yes. Set your exact daily study hours and preferred window (Morning, Afternoon, Evening, or Night) once, and your timetable strictly schedules sessions inside your chosen window without adding unrealistic slots.',
    },
    {
      q: 'Can I learn from zero — like starting C Language before Python for Data Science?',
      a: 'Yes. Every role includes a clear beginning-to-end learning progression, step-by-step installation instructions for Windows, macOS, Linux, Android, and iOS, plus an AI Mentor you can ask anytime.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#1E1E1E]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F8F7F4]/95 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#1E1E1E] flex items-center justify-center">
              <Compass className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#1E1E1E]">
              PathPilot <span className="text-amber-600">AI</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-600">
            <a href="#how-it-works" className="hover:text-[#1E1E1E] transition-colors whitespace-nowrap shrink-0">
              How it Works
            </a>
            <a href="#features" className="hover:text-[#1E1E1E] transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#roadmap-preview" className="hover:text-[#1E1E1E] transition-colors whitespace-nowrap shrink-0">
              Roadmaps
            </a>
            <button
              onClick={onLogin}
              className="hover:text-[#1E1E1E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
          </nav>

          <div className="shrink-0">
            <button
              onClick={hasSession ? onResumeSession : onGetStarted}
              className="px-4 py-2 rounded-xl bg-[#1E1E1E] text-white text-sm font-semibold hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {hasSession ? 'Open Dashboard' : 'Get Started'}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto">
          <p className="text-xs font-semibold tracking-wide text-amber-700 mb-4">
            Student Career Platform · 40 Interactive Roadmaps · Live AI Mentor
          </p>
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1E1E1E] leading-[1.08] mb-6"
            style={{ textWrap: 'balance' }}
          >
            Your Career. Your Skills. <span className="text-amber-600">Your Roadmap.</span>
          </h1>
          <p className="text-base sm:text-lg text-neutral-600 leading-relaxed mb-8 max-w-2xl mx-auto">
            Discover your career across 40 languages and tech roles, test your skills with topic quizzes, install tools on laptop or phone, and follow a realistic schedule built around your study hours.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={hasSession ? onResumeSession : onGetStarted}
              className="px-7 py-3.5 rounded-xl bg-[#1E1E1E] text-white font-semibold text-sm sm:text-base hover:bg-neutral-800 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {hasSession ? 'Continue to Dashboard' : 'Get Started'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3 Core Questions */}
        <div id="how-it-works" className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-16">
          {[
            {
              num: '01.',
              title: 'Where do I stand?',
              desc: 'Take 12-question topic quizzes across all 40 languages and roles to turn guesswork into verified skill levels.',
              highlight: false,
            },
            {
              num: '02.',
              title: 'What skills do I need?',
              desc: 'See a clear beginning-to-end sequence for your role — from C Language and Python foundations to production projects.',
              highlight: false,
            },
            {
              num: '03.',
              title: 'What should I study today?',
              desc: 'Follow a realistic schedule matched strictly to your available time window (e.g., 2 hours in the evening only).',
              highlight: true,
            },
          ].map((card) => (
            <div
              key={card.num}
              className={`rounded-2xl p-6 border ${
                card.highlight
                  ? 'bg-amber-500 border-amber-600 text-[#1E1E1E]'
                  : 'bg-white border-neutral-200/90 text-[#1E1E1E]'
              }`}
            >
              <span className={`text-xs font-mono font-bold ${card.highlight ? 'text-[#1E1E1E]/80' : 'text-amber-700'}`}>
                {card.num}
              </span>
              <h3 className="text-xl font-bold mt-2 mb-2">{card.title}</h3>
              <p className={`text-sm leading-relaxed ${card.highlight ? 'text-[#1E1E1E]/90' : 'text-neutral-600'}`}>
                {card.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Roadmap Table Preview */}
        <div
          id="roadmap-preview"
          className="mt-16 bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-10 border border-neutral-800"
        >
          <p className="text-xs font-medium text-amber-400 mb-1">Example · Personalised Roadmap</p>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            Same goal, built strictly around <span className="text-amber-400">your evening hours</span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 mb-6 font-mono tabular-nums">
            Data Science · C Language → Python → SQL → ML · 2 hrs/day · Evening 6:00 PM – 8:00 PM
          </p>
          <div className="overflow-x-auto rounded-xl border border-neutral-700">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-neutral-800/90 text-amber-400 border-b border-neutral-700">
                  <th className="py-3.5 px-4 font-semibold">Timeline</th>
                  <th className="py-3.5 px-4 font-semibold">Learning focus</th>
                  <th className="py-3.5 px-4 font-semibold">Practical milestone</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-700/70">
                <tr>
                  <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">Weeks 1–4</td>
                  <td className="py-3.5 px-4 font-medium">C Language → Python Foundations</td>
                  <td className="py-3.5 px-4 text-neutral-300">GCC & Python setup, logic, functions, and CSV analyzer</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">Weeks 5–8</td>
                  <td className="py-3.5 px-4 font-medium">Mathematics, Statistics & SQL</td>
                  <td className="py-3.5 px-4 text-neutral-300">Linear algebra, probability, joins, and window functions</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">Weeks 9–12</td>
                  <td className="py-3.5 px-4 font-medium">Data Analysis & EDA</td>
                  <td className="py-3.5 px-4 text-neutral-300">NumPy, Pandas cleaning, and customer churn dashboard</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">Weeks 13–18</td>
                  <td className="py-3.5 px-4 font-medium">Machine Learning & Deployment</td>
                  <td className="py-3.5 px-4 text-neutral-300">Scikit-Learn pipelines, PyTorch basics, and FastAPI demo</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Features Grid */}
        <div id="features" className="mt-20">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold text-amber-700">Complete Student Workspace</p>
            <h2 className="text-3xl font-extrabold mt-1">Built for realistic progress, not fake metrics</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Compass, title: '40 Career & Language Tracks', desc: 'Explore all 40 languages, roles, frameworks, and CS paths in one place.' },
              { icon: Award, title: '480 Topic Quiz Questions', desc: '12 topic-aligned quiz questions per language with explanations and scoring.' },
              { icon: GitCompare, title: '40-Track Skill Enhancement', desc: 'Live gap analysis dynamically calculated from your completed topics & quizzes.' },
              { icon: Map, title: 'Visual Interactive Roadmaps', desc: 'Step-by-step flowchart nodes and timeline tables synced directly to your dashboard.' },
              { icon: Calendar, title: 'Strict Time-Slot Planner', desc: 'Schedules strictly inside your chosen Morning, Afternoon, Evening, or Night hours.' },
              { icon: FolderKanban, title: 'Role-Matched Projects', desc: 'Beginning-to-end learning stages and milestone projects for any role you enter.' },
              { icon: BookOpen, title: 'Laptop & Phone Install Guides', desc: 'Official docs, compilers, IDEs, and Windows/Mac/Linux/Android/iOS setup steps.' },
              { icon: Bot, title: 'Streaming AI Career Mentor', desc: 'Ask where to start any language and get clear, ChatGPT/Gemini-grade answers.' },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-white rounded-2xl p-5 border border-neutral-200/80">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-sm mb-1">{f.title}</h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* FAQ */}
        <div id="faq" className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center mb-8">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map((item, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-bold text-sm cursor-pointer"
                >
                  <span>{item.q}</span>
                  {openFaq === idx ? (
                    <ChevronUp className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-neutral-400 shrink-0" />
                  )}
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-neutral-200 bg-white py-7 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
          <div className="flex items-center gap-2 font-bold text-[#1E1E1E]">
            <Compass className="w-4 h-4 text-amber-600" /> PathPilot AI
          </div>
          <p>Career Roadmaps, Skill Management, Study Planner & AI Mentor for Students.</p>
        </div>
      </footer>
    </div>
  );
}
