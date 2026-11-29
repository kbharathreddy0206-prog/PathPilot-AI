import React, { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  Laptop,
  Smartphone,
  Terminal,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  BookOpen,
} from 'lucide-react';
import { ResourceGuide, UserData } from '../types';
import { RESOURCE_GUIDES } from '../data/resources';

interface ResourcesPageProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

const CATEGORIES = ['All', 'Saved', 'Languages', 'Role-Based', 'Frameworks & Tools', 'CS & Architecture'] as const;

export default function ResourcesPage({
  userData,
  updateUserData,
  showToast,
}: ResourcesPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string>(RESOURCE_GUIDES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const savedSet = useMemo(
    () => new Set(userData.savedResourceIds || []),
    [userData.savedResourceIds]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RESOURCE_GUIDES.filter((r) => {
      const catOk =
        category === 'All'
          ? true
          : category === 'Saved'
          ? savedSet.has(r.id)
          : r.category === category;
      if (!q) return catOk;
      return (
        catOk &&
        (r.name.toLowerCase().includes(q) ||
          r.whereUsed.toLowerCase().includes(q) ||
          r.compilersAndTools.some((c) => c.toLowerCase().includes(q)) ||
          r.laptopInstall.windows.toLowerCase().includes(q) ||
          r.phoneInstall.android.toLowerCase().includes(q))
      );
    });
  }, [search, category, savedSet]);

  const toggleSave = (id: string) => {
    const exists = savedSet.has(id);
    updateUserData((prev) => ({
      ...prev,
      savedResourceIds: exists
        ? (prev.savedResourceIds || []).filter((x) => x !== id)
        : [...(prev.savedResourceIds || []), id],
    }));
    showToast(exists ? 'Removed from saved resources.' : 'Saved to your resources.');
  };

  const copyCommand = (guide: ResourceGuide) => {
    navigator.clipboard?.writeText(guide.firstCommand);
    setCopiedId(guide.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-8 border border-neutral-800">
        <p className="text-xs font-medium text-amber-400">
          Complete Documentation, Compilers & Setup Guides · All {RESOURCE_GUIDES.length} Tracks
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
          Docs, Compilers & How to Install on Laptop or Phone
        </h2>
        <p className="text-xs sm:text-sm text-neutral-300 mt-1.5 max-w-2xl">
          Every language and role includes official documentation links, the exact compilers/IDEs professionals use, where & how to use it, and step-by-step installation instructions for Windows, macOS, Linux, Android, and iOS.
        </p>
        <div className="relative mt-5">
          <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-3.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any of the 40 languages, compilers (GCC, Pydroid, VS Code, Termux, Docker)..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-neutral-900 border border-neutral-700 text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const count =
            cat === 'All'
              ? RESOURCE_GUIDES.length
              : cat === 'Saved'
              ? savedSet.size
              : RESOURCE_GUIDES.filter((r) => r.category === cat).length;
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
              {cat}{' '}
              <span className={`ml-1 font-mono tabular-nums ${active ? 'text-amber-400' : 'text-neutral-400'}`}>
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Accordion Guides for all 40 Languages & Tools */}
      <div className="space-y-3">
        {filtered.map((guide) => {
          const isOpen = expandedId === guide.id;
          const isSaved = savedSet.has(guide.id);

          return (
            <div
              key={guide.id}
              className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden"
            >
              {/* Summary Header Row */}
              <div className="p-5 flex items-start sm:items-center justify-between gap-4">
                <button
                  onClick={() => setExpandedId(isOpen ? '' : guide.id)}
                  className="text-left flex-1 cursor-pointer"
                >
                  <p className="text-[11px] font-medium text-neutral-500">
                    {guide.category} · {guide.difficulty}
                  </p>
                  <h3 className="text-base font-extrabold text-[#1E1E1E] mt-0.5">{guide.name}</h3>
                  <p className="text-xs text-neutral-600 mt-1">
                    <strong className="text-[#1E1E1E]">Compilers & Tools:</strong>{' '}
                    {guide.compilersAndTools.join(' · ')}
                  </p>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleSave(guide.id)}
                    className={`p-2 rounded-xl border border-neutral-200 cursor-pointer ${
                      isSaved ? 'text-amber-600 bg-amber-50 border-amber-300' : 'text-neutral-400 hover:text-neutral-700'
                    }`}
                    title={isSaved ? 'Remove bookmark' : 'Bookmark guide'}
                  >
                    <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => setExpandedId(isOpen ? '' : guide.id)}
                    className="px-3.5 py-2 rounded-xl bg-[#F8F7F4] border border-neutral-200 text-xs font-bold text-[#1E1E1E] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    {isOpen ? 'Hide Guide' : 'Install & Docs'}
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Expanded Detailed Student Guide */}
              {isOpen && (
                <div className="px-5 pb-6 pt-4 border-t border-neutral-100 space-y-5 bg-[#F8F7F4]/50">
                  {/* Where & How to Use */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-white border border-neutral-200/80">
                      <p className="text-xs font-bold text-amber-700 mb-1">Where It Is Used</p>
                      <p className="text-xs text-neutral-700 leading-relaxed">{guide.whereUsed}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white border border-neutral-200/80">
                      <p className="text-xs font-bold text-amber-700 mb-1">How to Use It</p>
                      <p className="text-xs text-neutral-700 leading-relaxed">{guide.howToUse}</p>
                    </div>
                  </div>

                  {/* Quick-Start Terminal Command */}
                  <div className="p-4 rounded-xl bg-[#1E1E1E] text-white flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] text-amber-400 font-semibold flex items-center gap-1.5 mb-1">
                        <Terminal className="w-3.5 h-3.5" /> First Command / Workflow
                      </p>
                      <code className="text-xs font-mono text-neutral-100 break-all">
                        {guide.firstCommand}
                      </code>
                    </div>
                    <button
                      onClick={() => copyCommand(guide)}
                      className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedId === guide.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>

                  {/* Laptop & Mobile Phone Installation Guides */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Laptop Setup */}
                    <div className="p-4 rounded-xl bg-white border border-neutral-200/80 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-extrabold text-[#1E1E1E] flex items-center gap-1.5">
                          <Laptop className="w-4 h-4 text-amber-600" /> How to Install on Laptop
                        </h4>
                        <a
                          href={guide.laptopInstall.downloadUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-amber-700 hover:underline flex items-center gap-1"
                        >
                          Official Download <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div className="space-y-2 text-xs text-neutral-700 leading-relaxed">
                        <p>
                          <strong className="text-[#1E1E1E]">Windows:</strong> {guide.laptopInstall.windows}
                        </p>
                        <p>
                          <strong className="text-[#1E1E1E]">macOS:</strong> {guide.laptopInstall.macos}
                        </p>
                        <p>
                          <strong className="text-[#1E1E1E]">Linux:</strong> {guide.laptopInstall.linux}
                        </p>
                      </div>
                    </div>

                    {/* Mobile Phone Setup */}
                    <div className="p-4 rounded-xl bg-white border border-neutral-200/80 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-extrabold text-[#1E1E1E] flex items-center gap-1.5">
                          <Smartphone className="w-4 h-4 text-amber-600" /> How to Install & Practice on Phone
                        </h4>
                        <a
                          href={guide.phoneInstall.browserIde}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-amber-700 hover:underline flex items-center gap-1"
                        >
                          Open Browser IDE <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div className="space-y-2 text-xs text-neutral-700 leading-relaxed">
                        <p>
                          <strong className="text-[#1E1E1E]">Android:</strong> {guide.phoneInstall.android}
                        </p>
                        <p>
                          <strong className="text-[#1E1E1E]">iPhone / iPad (iOS):</strong> {guide.phoneInstall.ios}
                        </p>
                        <p>
                          <strong className="text-[#1E1E1E]">Zero-Install Cloud Runner:</strong>{' '}
                          <a
                            href={guide.phoneInstall.browserIde}
                            target="_blank"
                            rel="noreferrer"
                            className="text-amber-700 underline break-all"
                          >
                            {guide.phoneInstall.browserIde}
                          </a>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Official Documentation Links */}
                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href={guide.officialDocUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800 inline-flex items-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-amber-400" /> Official {guide.name} Docs{' '}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={guide.secondaryDocUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-xl bg-white border border-neutral-300 text-[#1E1E1E] text-xs font-bold hover:border-amber-500 inline-flex items-center gap-1.5"
                    >
                      {guide.secondaryDocLabel} <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl p-8 text-center border border-neutral-200">
            <p className="text-sm font-bold text-neutral-700">No resources matched your filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
