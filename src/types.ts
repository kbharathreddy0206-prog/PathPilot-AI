export type RoadmapCategory =
  | 'Languages'
  | 'Role-Based'
  | 'Frameworks & Tools'
  | 'CS & Architecture';

export interface RoadmapSubtopic {
  id: string;
  title: string;
}

export interface RoadmapMilestone {
  id: string;
  index: number;
  title: string;
  subtopics: RoadmapSubtopic[];
}

export interface Roadmap {
  id: string;
  title: string;
  category: RoadmapCategory;
  difficulty: string;
  duration: string;
  description: string;
  docUrl: string;
  milestones: RoadmapMilestone[];
  totalTopics: number;
}

export type NodeStatus = 'pending' | 'in-progress' | 'done' | 'skipped';

export type StudyTimePeriod = 'Morning' | 'Afternoon' | 'Evening' | 'Night';

export interface StudentSkill {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  verified: boolean;
  score?: number;
}

export interface UploadedDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
  extractedSummary: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  country: string;
  language: string;
  college: string;
  degree: string;
  branch: string;
  academicYear: string;
  semester: string;
  graduationYear: string;
  skills: StudentSkill[];
  interests: string[];
  targetCareer: string;
  dreamJob: string;
  preferredIndustry: string;
  futureSkills: string;
  internshipGoal: string;
  hoursPerDay: number;
  daysPerWeek: number;
  availableDays: string[];
  preferredTimePeriod: StudyTimePeriod;
  preferredStartHour: number; // 24h integer (e.g., 18 for 6 PM, 19 for 7 PM)
  preferredStudyTime: string; // computed readable label like "Evening (6:00 PM - 8:00 PM)"
  learningStyle: string[];
  roadmapDuration: string;
  documents: UploadedDocument[];
}

export interface PlannerTask {
  id: string;
  day: string;
  time: string;
  title: string;
  category: string;
  status: 'upcoming' | 'completed';
  roadmapId?: string;
}

export interface AssessmentRecord {
  id: string;
  roadmapId: string;
  skill: string;
  score: number;
  total: number;
  correct: number;
  level: string;
  date: string;
}

export interface ProjectMilestone {
  id: string;
  text: string;
  done: boolean;
}

export interface StudentProject {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Capstone';
  stageLabel: string;
  career: string;
  problem: string;
  stack: string[];
  status: 'not-started' | 'in-progress' | 'completed';
  milestones: ProjectMilestone[];
}

export interface LearningStage {
  stage: string;
  title: string;
  topics: string[];
  duration: string;
  outcome: string;
}

export interface RoleLearningPlan {
  roleTitle: string;
  summary: string;
  learningPath: LearningStage[];
  projects: StudentProject[];
}

export interface LearningSession {
  id: string;
  date: string;
  topic: string;
  hours: number;
  notes: string;
  loggedAt: string;
}

export interface StudyReminder {
  id: string;
  title: string;
  day: string; // 'Daily' or 'Mon'..'Sun'
  time24: string; // 'HH:MM' 24h
  enabled: boolean;
  lastTriggeredDate?: string;
}

export interface CareerPrepItem {
  id: string;
  category: string;
  text: string;
  done: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isError?: boolean;
}

export interface UserData {
  onboardingComplete: boolean;
  activeRoadmapId: string | null;
  roadmapProgress: Record<string, NodeStatus>;
  profile: UserProfile;
  savedCareers: string[];
  plannerTasks: PlannerTask[];
  assessments: AssessmentRecord[];
  customRolePlan: RoleLearningPlan | null;
  projectMilestoneState: Record<string, boolean>;
  savedResourceIds: string[];
  learningSessions: LearningSession[];
  studyReminders: StudyReminder[];
  careerPrepChecklist: CareerPrepItem[];
  chatHistory: ChatMessage[];
  preferences: {
    emailNotifications: boolean;
    studyReminders: boolean;
    weeklyDigest: boolean;
  };
}

export interface QuizQuestion {
  topic: string;
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface ResourceGuide {
  id: string;
  roadmapId: string;
  name: string;
  category: RoadmapCategory;
  difficulty: string;
  officialDocUrl: string;
  secondaryDocUrl: string;
  secondaryDocLabel: string;
  compilersAndTools: string[];
  whereUsed: string;
  howToUse: string;
  firstCommand: string;
  laptopInstall: {
    windows: string;
    macos: string;
    linux: string;
    downloadUrl: string;
  };
  phoneInstall: {
    android: string;
    ios: string;
    browserIde: string;
  };
}
