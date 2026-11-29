import React, { useState } from 'react';
import { CheckCircle2, Circle, Plus, Trash2, Sparkles, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { UserData } from '../types';

interface CareerPrepPageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function CareerPrepPage({
  userData,
  updateUserData,
  showToast,
}: CareerPrepPageProps) {
  const [newPrepText, setNewPrepText] = useState('');
  const [newPrepCat, setNewPrepCat] = useState('Interview');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const checklist = userData.careerPrepChecklist || [];
  const completedCount = checklist.filter((c) => c.done).length;
  const pct = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  const toggleItem = (id: string) => {
    const target = checklist.find((c) => c.id === id);
    updateUserData((prev) => ({
      ...prev,
      careerPrepChecklist: prev.careerPrepChecklist.map((c) =>
        c.id === id ? { ...c, done: !c.done } : c
      ),
    }));
    if (target) {
      showToast(target.done ? 'Marked as pending.' : 'Marked as completed!');
    }
  };

  const addItem = () => {
    if (!newPrepText.trim()) return;
    const item = {
      id: `cp-${Date.now()}`,
      category: newPrepCat,
      text: newPrepText.trim(),
      done: false,
    };
    updateUserData((prev) => ({
      ...prev,
      careerPrepChecklist: [...(prev.careerPrepChecklist || []), item],
    }));
    setNewPrepText('');
    showToast('Added to Career Preparation checklist.');
  };

  const deleteItem = (id: string) => {
    updateUserData((prev) => ({
      ...prev,
      careerPrepChecklist: prev.careerPrepChecklist.filter((c) => c.id !== id),
    }));
  };

  const generateInterviewQuestion = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetCareer: userData.profile.targetCareer || 'Software Engineer',
          skills: userData.profile.skills.map((s) => s.name),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate interview question.');
      setQuestion(data.question || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach AI service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Click-to-Complete Checklist */}
      <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-lg text-[#1E1E1E]">
              Career & Internship Readiness Checklist
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Click any milestone once you finish it to mark it Completed and update your Dashboard.
            </p>
          </div>
          <span className="font-mono tabular-nums text-sm font-extrabold text-emerald-700">
            {completedCount}/{checklist.length} Completed ({pct}%)
          </span>
        </div>

        <div className="w-full h-2.5 bg-neutral-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="space-y-2.5">
          {checklist.map((c) => (
            <div
              key={c.id}
              className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors ${
                c.done
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-[#F8F7F4] border-neutral-200 hover:border-amber-500'
              }`}
            >
              <button
                onClick={() => toggleItem(c.id)}
                className="flex items-center gap-3 text-left flex-1 cursor-pointer"
              >
                {c.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-neutral-400 shrink-0" />
                )}
                <div>
                  <span className="text-[11px] font-semibold text-amber-700 block">
                    {c.category} {c.done ? '· Completed' : '· Click to complete'}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      c.done ? 'line-through text-neutral-500' : 'text-[#1E1E1E]'
                    }`}
                  >
                    {c.text}
                  </span>
                </div>
              </button>
              <button
                onClick={() => deleteItem(c.id)}
                className="text-neutral-400 hover:text-red-600 p-1 cursor-pointer"
                title="Remove item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Add Custom Prep Task */}
        <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row gap-2.5">
          <select
            value={newPrepCat}
            onChange={(e) => setNewPrepCat(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-neutral-300 text-xs font-semibold bg-white"
          >
            {['Resume', 'Portfolio', 'Projects', 'Interview', 'Internship', 'Networking'].map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>
          <input
            value={newPrepText}
            onChange={(e) => setNewPrepText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addItem()}
            placeholder="Add your own preparation milestone (e.g. Solve 20 LeetCode Easy Arrays)..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs sm:text-sm"
          />
          <button
            onClick={addItem}
            className="px-4 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Add Item
          </button>
        </div>
      </div>

      {/* Live AI Technical Interview Trainer */}
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 border border-neutral-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base">AI Technical Interview Practice</h3>
            <p className="text-xs text-neutral-400">
              Tailored to {userData.profile.targetCareer || 'your target role'}
            </p>
          </div>
          <button
            onClick={generateInterviewQuestion}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Generating...' : 'Generate Practice Question'}
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {question && (
          <div className="p-5 rounded-2xl bg-white text-[#1E1E1E] text-sm ai-markdown">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{question}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
