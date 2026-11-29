import React, { useState } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Award,
  BarChart3,
  Map,
  Calendar,
  FolderGit2,
  BookOpen,
  TrendingUp,
  FileText,
  Bot,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  Compass,
  Clock,
} from 'lucide-react';
import { UserData } from '../types';
import DashboardHome from './DashboardHome';
import CareersDiscoveryPage from './CareersDiscoveryPage';
import SkillAssessmentPage from './SkillAssessmentPage';
import SkillEnhancementPage from './SkillEnhancementPage';
import RoadmapsHubPage from './RoadmapsHubPage';
import StudyPlannerPage from './StudyPlannerPage';
import ProjectsPage from './ProjectsPage';
import ResourcesPage from './ResourcesPage';
import ProgressPage from './ProgressPage';
import CareerPrepPage from './CareerPrepPage';
import AIAssistantPage from './AIAssistantPage';
import { ProfilePage, SettingsPage } from './ProfileAndSettings';

interface DashboardShellProps {
  userData: UserData;
  updateUserData: (updater: (prev: UserData) => UserData) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'careers', label: 'Discover Careers', icon: Briefcase },
  { id: 'assessment', label: 'Skill Management', icon: Award },
  { id: 'skillgap', label: 'Skill Enhancement', icon: BarChart3 },
  { id: 'roadmap', label: 'Roadmaps', icon: Map },
  { id: 'planner', label: 'Study Planner', icon: Calendar },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'resources', label: 'Learning Resources', icon: BookOpen },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'prep', label: 'Career Preparation', icon: FileText },
  { id: 'assistant', label: 'AI Agent', icon: Bot },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'profile', label: 'My Profile', icon: User },
] as const;

export default function DashboardShell({
  userData,
  updateUserData,
  onLogout,
  onDeleteAccount,
  showToast,
}: DashboardShellProps) {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingRoadmapId, setPendingRoadmapId] = useState<string | null>(null);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string>('');

  const handleOpenRoadmap = (roadmapId: string) => {
    setPendingRoadmapId(roadmapId);
    setActiveTab('roadmap');
    setMobileMenuOpen(false);
  };

  const handleAskAiTopic = (promptText: string) => {
    setPendingAiPrompt(promptText);
    setActiveTab('assistant');
    setMobileMenuOpen(false);
  };

  const handleNavigate = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];
  const initials = (userData.profile.fullName || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-stone-200/90">
      <div className="h-16 px-5 flex items-center justify-between border-b border-stone-100 shrink-0">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="w-8 h-8 rounded-lg bg-[#1E1E1E] text-white flex items-center justify-center">
            <Compass className="w-4 h-4 text-amber-400" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-[15px] tracking-tight text-[#1E1E1E] block">
              PathPilot AI
            </span>
            <span className="text-[11px] text-stone-500 block truncate max-w-[140px]">
              {userData.profile.targetCareer || 'Career Workspace'}
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isSettingsDivider = item.id === 'settings';

          return (
            <React.Fragment key={item.id}>
              {isSettingsDivider && (
                <div className="my-2.5 border-t border-stone-100" />
              )}
              <button
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1E1E1E] text-white'
                    : 'text-stone-600 hover:bg-stone-100/90 hover:text-[#1E1E1E]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-amber-400' : 'text-stone-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      <div className="p-3 border-t border-stone-100 shrink-0">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] font-medium text-stone-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1E1E1E] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 h-16 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-stone-600 hover:bg-stone-200/60"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#1E1E1E] truncate">
                {currentNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {userData.profile.preferredStudyTime && (
              <button
                type="button"
                onClick={() => handleNavigate('planner')}
                className="hidden md:flex items-center gap-1.5 text-xs text-stone-600 hover:text-[#1E1E1E] bg-white border border-stone-200 px-3 py-1.5 rounded-lg transition-colors"
                title="Your configured daily study window"
              >
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span className="font-mono text-[11.5px]">
                  {userData.profile.preferredStudyTime}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-lg hover:bg-white border border-transparent hover:border-stone-200 transition-colors"
              title="Open My Profile"
            >
              <div className="w-8 h-8 rounded-lg bg-[#1E1E1E] text-white text-xs font-bold flex items-center justify-center">
                {initials || 'ST'}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-xs font-semibold text-[#1E1E1E] max-w-[130px] truncate">
                  {userData.profile.fullName || 'Student'}
                </div>
                <div className="text-[11px] text-stone-500 max-w-[130px] truncate">
                  {userData.profile.college || userData.profile.email}
                </div>
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardHome userData={userData} setActiveTab={handleNavigate} />
          )}

          {activeTab === 'careers' && (
            <CareersDiscoveryPage
              userData={userData}
              updateUserData={updateUserData}
              onOpenRoadmap={handleOpenRoadmap}
              showToast={showToast}
            />
          )}

          {activeTab === 'assessment' && (
            <SkillAssessmentPage
              userData={userData}
              updateUserData={updateUserData}
              showToast={showToast}
            />
          )}

          {activeTab === 'skillgap' && (
            <SkillEnhancementPage
              userData={userData}
              onOpenRoadmap={handleOpenRoadmap}
              setActiveTab={handleNavigate}
            />
          )}

          {activeTab === 'roadmap' && (
            <RoadmapsHubPage
              userData={userData}
              updateUserData={updateUserData}
              onAskAiTopic={handleAskAiTopic}
              showToast={showToast}
              initialRoadmapId={pendingRoadmapId}
              onClearInitialRoadmap={() => setPendingRoadmapId(null)}
            />
          )}

          {activeTab === 'planner' && (
            <StudyPlannerPage
              userData={userData}
              updateUserData={updateUserData}
              showToast={showToast}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsPage
              userData={userData}
              updateUserData={updateUserData}
              showToast={showToast}
            />
          )}

          {activeTab === 'resources' && (
            <ResourcesPage
              userData={userData}
              updateUserData={updateUserData}
              showToast={showToast}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressPage
              userData={userData}
              updateUserData={updateUserData}
              showToast={showToast}
            />
          )}

          {activeTab === 'prep' && (
            <CareerPrepPage
              userData={userData}
              updateUserData={updateUserData}
              showToast={showToast}
            />
          )}

          {activeTab === 'assistant' && (
            <AIAssistantPage
              userData={userData}
              updateUserData={updateUserData}
              pendingAiPrompt={pendingAiPrompt}
              setPendingAiPrompt={setPendingAiPrompt}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              userData={userData}
              updateUserData={updateUserData}
              onDeleteAccount={onDeleteAccount}
              showToast={showToast}
            />
          )}

          {activeTab === 'profile' && (
            <ProfilePage
              userData={userData}
              updateUserData={updateUserData}
              showToast={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}
