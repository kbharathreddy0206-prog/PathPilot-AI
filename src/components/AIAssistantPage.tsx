import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Copy, Check, RotateCcw, AlertCircle, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChatMessage, UserData } from '../types';

interface AIAssistantPageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  pendingAiPrompt: string;
  setPendingAiPrompt: (p: string) => void;
}

const STARTER_PROMPTS = [
  'I want to learn Python from scratch — where do I start on Day 1?',
  'Give me a complete Data Science learning path from C Language & Python to ML',
  'How do I install C Language (GCC) on my laptop and Android phone?',
  'Build a 2-hour evening study plan for my target career',
];

export default function AIAssistantPage({
  userData,
  updateUserData,
  pendingAiPrompt,
  setPendingAiPrompt,
}: AIAssistantPageProps) {
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 40);
  };

  useEffect(() => {
    if (pendingAiPrompt) {
      const prompt = pendingAiPrompt;
      setPendingAiPrompt('');
      sendMessage(prompt);
    }
  }, [pendingAiPrompt]);

  const sendMessage = async (customText?: string) => {
    const msg = (customText ?? input).trim();
    if (!msg || streaming) return;
    if (!customText) setInput('');

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: msg,
      timestamp: nowTime,
    };

    const nextHistory = [...(userData.chatHistory || []), userMsg];
    updateUserData((prev) => ({
      ...prev,
      chatHistory: nextHistory,
    }));

    setStreaming(true);
    setStreamingText('');
    scrollToBottom();

    try {
      const p = userData.profile;
      const completedTopics = Object.values(userData.roadmapProgress || {}).filter(
        (v) => v === 'done'
      ).length;

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => !m.isError)
            .map((m) => ({ role: m.role, text: m.text })),
          studentContext: {
            fullName: p.fullName,
            academicYear: p.academicYear,
            degree: p.degree,
            branch: p.branch,
            college: p.college,
            targetCareer: p.targetCareer,
            skills: p.skills.map((s) => `${s.name} (${s.level})`),
            hoursPerDay: p.hoursPerDay,
            daysPerWeek: p.availableDays?.length || p.daysPerWeek,
            preferredStudySlot: p.preferredStudyTime,
            completedTopics,
          },
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `AI request failed (${res.status}).`);
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error('Streaming connection unavailable.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const ev of events) {
          const line = ev.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          const payload = JSON.parse(jsonStr) as {
            chunk?: string;
            done?: boolean;
            error?: string;
          };
          if (payload.error) {
            throw new Error(payload.error);
          }
          if (payload.chunk) {
            accumulated += payload.chunk;
            setStreamingText(accumulated);
            scrollToBottom();
          }
        }
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: accumulated.trim() || 'I did not receive a response. Please try asking again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      updateUserData((prev) => ({
        ...prev,
        chatHistory: [...(prev.chatHistory || []), aiMsg],
      }));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unable to reach AI mentor right now.';
      updateUserData((prev) => ({
        ...prev,
        chatHistory: [
          ...(prev.chatHistory || []),
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: errorMessage,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isError: true,
          },
        ],
      }));
    } finally {
      setStreaming(false);
      setStreamingText('');
      scrollToBottom();
    }
  };

  const resetChat = () => {
    updateUserData((prev) => ({
      ...prev,
      chatHistory: [
        {
          id: `msg-reset-${Date.now()}`,
          role: 'assistant',
          text: `Fresh conversation started! Ask me anything about learning Python, C Language, Data Science, projects, compilers, or your ${prev.profile.preferredStudyTime} schedule.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    }));
  };

  const copyMessage = (m: ChatMessage) => {
    navigator.clipboard?.writeText(m.text);
    setCopiedId(m.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-200/80 flex flex-col h-[calc(100vh-9.5rem)] overflow-hidden">
      {/* Chat Header */}
      <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#1E1E1E] flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-[#1E1E1E]">PathPilot AI Career & Coding Agent</h2>
            <p className="text-[11px] text-neutral-500">
              Streaming mentor aware of your profile, skills, and {userData.profile.preferredStudyTime} schedule
            </p>
          </div>
        </div>
        <button
          onClick={resetChat}
          className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-600 hover:text-[#1E1E1E] hover:border-neutral-400 flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> New Chat
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
        {(userData.chatHistory || []).map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3.5 text-sm ${
                m.role === 'user'
                  ? 'bg-[#1E1E1E] text-white'
                  : m.isError
                  ? 'bg-red-50 border border-red-200 text-red-800'
                  : 'bg-[#F8F7F4] border border-neutral-200/90 text-[#1E1E1E]'
              }`}
            >
              {m.isError ? (
                <div className="flex items-start gap-2 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{m.text}</span>
                </div>
              ) : m.role === 'assistant' ? (
                <div className="ai-markdown text-xs sm:text-sm">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown>
                </div>
              ) : (
                <p className="whitespace-pre-wrap leading-relaxed text-xs sm:text-sm">{m.text}</p>
              )}

              <div
                className={`mt-2 pt-1.5 flex items-center justify-between gap-3 text-[10px] ${
                  m.role === 'user' ? 'text-neutral-400' : 'text-neutral-400 border-t border-neutral-200/70'
                }`}
              >
                <span className="font-mono tabular-nums">{m.timestamp}</span>
                {m.role === 'assistant' && !m.isError && (
                  <button
                    onClick={() => copyMessage(m)}
                    className="inline-flex items-center gap-1 hover:text-[#1E1E1E] cursor-pointer"
                  >
                    {copiedId === m.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Live Streaming Assistant Bubble */}
        {streaming && (
          <div className="flex justify-start">
            <div className="max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3.5 bg-[#F8F7F4] border border-amber-300 text-[#1E1E1E]">
              {streamingText ? (
                <div className="ai-markdown text-xs sm:text-sm">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamingText}</ReactMarkdown>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>PathPilot AI is preparing a detailed response...</span>
                </div>
              )}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Starter Prompts & Input Bar */}
      <div className="p-4 border-t border-neutral-100 bg-[#F8F7F4]/70 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {STARTER_PROMPTS.map((s) => (
            <button
              key={s}
              disabled={streaming}
              onClick={() => sendMessage(s)}
              className="px-3 py-1.5 rounded-lg bg-white border border-neutral-200 text-[11px] font-medium text-neutral-700 hover:border-amber-500 hover:text-[#1E1E1E] transition-colors cursor-pointer disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
            placeholder="Ask anything — e.g. 'I want to learn Python from zero, give me a clear step-by-step plan'..."
            className="flex-1 px-4 py-3 rounded-xl bg-white border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <button
            onClick={() => sendMessage()}
            disabled={streaming || !input.trim()}
            className="px-5 py-3 rounded-xl bg-[#1E1E1E] text-white font-bold hover:bg-neutral-800 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline text-xs">Send</span>
          </button>
        </div>
      </div>
    </div>
  );
}
