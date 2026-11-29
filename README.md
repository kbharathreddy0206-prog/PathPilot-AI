# 🚀 PathPilot AI — Your Career. Your Skills. Your Roadmap.

![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Gemini AI](https://img.shields.io/badge/Google_Gemini-AI_Engine-4285F4?style=for-the-badge&logo=google&logoColor=white)

> **An AI-powered personalized career development platform that helps college students discover tech careers, identify skill gaps, and follow time-personalized learning roadmaps.**

---

## 🔹 Project Overview & Problem Solved

College students pursuing tech careers often face **information overload** and **directionless learning**. Generic tutorials don't account for a student's current academic year, existing skills, or realistic weekly study hours.

**PathPilot AI** solves this by answering the three core questions every student struggles with:
1. **Where do I stand?** — Honest baseline skill assessments and resume/document skill extraction.
2. **What skills do I need?** — Clear `INPUT → OUTPUT` skill gap analysis against real industry roles.
3. **What should I do next?** — Dynamic, time-personalized roadmaps and daily study schedules built around *their* actual availability.

---

## 🔹 Key Features

### 1. 🧭 7-Step Student Onboarding & Document Uploader
- Collects academic details (college, degree, branch, year), current skills, interests, career goals, and weekly study hours.
- Supports uploading resumes, timetables, and syllabi with **AI-assisted extraction** and user review before saving.

### 2. 🗺️ Interactive Roadmaps Library (40+ `roadmap.sh`-Style Paths)
- **18 Role-Based Roadmaps:** Frontend, Backend, Full Stack, DevOps, AI & Data Scientist, AI Engineer, Cyber Security, Android, iOS, Blockchain, Software Architect, and more.
- **9 Programming Languages:** Deep multi-phase tracks including **C Language** (pointers, memory management, Makefiles, GDB), C++, Python, Java, JavaScript, TypeScript, Go, Rust, and SQL.
- **11 Frameworks & Tools + 2 CS Tracks:** React, Next.js, Node.js, Docker, Kubernetes, Linux, Git, DSA, and System Design.
- Toggle between **Visual Flowchart View** and **Timeline Table View**, click any node to mark progress (`Done`, `In Progress`, `Pending`, `Skipped`), or click **"Personalize with AI"** to adapt it to your weekly hours.

### 3. 🤖 AI Career Engine (13 Working Dashboard Modules)
| Module | What It Does |
| :--- | :--- |
| **AI Career Discovery** | Recommends best-fit tech roles based on branch, skills, and interests. |
| **AI Skill Assessment** | Generates interactive topic-wise MCQ quizzes to validate skill levels. |
| **Skill Gap Analysis** | Side-by-side comparison showing *What You Have*, *Your Gap*, and *What to Develop Next*. |
| **Personalized AI Roadmap** | Builds week-by-week schedules (`Timeline`, `Learning Focus`, `Suggested Activity`) with PDF/CSV export. |
| **Time-Based Study Planner** | Adapts roadmap milestones into daily/weekly tasks based on available study hours. |
| **Project Explorer** | Recommends Beginner, Intermediate, and Advanced portfolio projects with tech stacks and checklists. |
| **Career Preparation Hub** | Internship readiness checklists, resume feedback, and AI mock interview practice. |
| **Context-Aware AI Assistant** | ChatGPT-style copilot that knows your profile, active roadmap, and skill gaps. |
| **Progress & Analytics** | Visualizes weekly study hours, completed milestones, and skill growth using interactive charts. |

### 4. ⚡ One-Click Hackathon Demo Mode
- Includes a clearly labeled **Try Hackathon Demo** mode pre-loaded with a realistic student profile (*2nd Year B.Tech CSE → AI/ML Engineer, 12-week plan*) so judges can test every feature immediately without creating an account.

---

## 🔹 Tech Stack Used

- **Frontend:** React.js, Tailwind CSS, Lucide React (Icons), Recharts (Data Visualization)
- **Backend & Database:** Firebase Authentication (Email/Password), Cloud Firestore (Real-time user profiles, roadmaps, progress, and chat history)
- **AI Engine:** Google Gemini API (Structured JSON generation for roadmaps, skill gaps, quizzes, and conversational career guidance)
- **Build Tool:** Vite

---

## 🔹 How to Run the Project

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- A Google Gemini API Key (optional — includes a smart fallback demo mode)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd pathpilot-ai
