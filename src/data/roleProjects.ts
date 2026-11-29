import { RoleLearningPlan, StudentProject } from '../types';
import { ROADMAP_LIBRARY } from './roadmaps';

function makeProject(
  id: string,
  name: string,
  level: StudentProject['level'],
  stageLabel: string,
  career: string,
  problem: string,
  stack: string[],
  milestones: string[]
): StudentProject {
  return {
    id,
    name,
    level,
    stageLabel,
    career,
    problem,
    stack,
    status: 'not-started',
    milestones: milestones.map((text, i) => ({
      id: `${id}-m${i}`,
      text,
      done: false,
    })),
  };
}

export const CURATED_ROLE_PLANS: Record<string, RoleLearningPlan> = {
  'ai-data-scientist': {
    roleTitle: 'AI & Data Scientist',
    summary:
      'Complete beginning-to-end progression starting from programming logic (C Language) and Python into SQL, Data Analysis, Machine Learning, Deep Learning, and deployed AI applications.',
    learningPath: [
      {
        stage: 'Stage 1',
        title: 'Programming Foundations: C Language -> Python',
        topics: ['C Syntax, Loops, Arrays & Memory Logic', 'Python Variables, Functions & OOP', 'Git & VS Code / Jupyter Setup'],
        duration: 'Weeks 1–4',
        outcome: 'Write clean algorithmic code in C and transition fluently to Python scripting.',
      },
      {
        stage: 'Stage 2',
        title: 'Mathematics, Statistics & SQL',
        topics: ['Linear Algebra (Vectors & Matrices)', 'Probability, Distributions & Hypothesis Testing', 'SQL Joins, CTEs & Window Functions'],
        duration: 'Weeks 5–8',
        outcome: 'Query structured databases and understand the math behind ML models.',
      },
      {
        stage: 'Stage 3',
        title: 'Data Analysis & Visualization',
        topics: ['NumPy Vectorization', 'Pandas Data Cleaning & Grouping', 'Matplotlib, Seaborn & Exploratory Data Analysis'],
        duration: 'Weeks 9–12',
        outcome: 'Transform messy raw datasets into clean features and visual insights.',
      },
      {
        stage: 'Stage 4',
        title: 'Core Machine Learning',
        topics: ['Regression & Classification (Scikit-Learn)', 'Decision Trees, Random Forests & XGBoost', 'Cross-Validation, Precision/Recall & Pipelines'],
        duration: 'Weeks 13–17',
        outcome: 'Train, tune, and benchmark classical ML models on real datasets.',
      },
      {
        stage: 'Stage 5',
        title: 'Deep Learning, NLP & Deployment',
        topics: ['PyTorch Neural Networks', 'NLP Embeddings & Transformers', 'Serving Models via FastAPI / Streamlit + Docker'],
        duration: 'Weeks 18–22',
        outcome: 'Ship an end-to-end portfolio AI product with live inference.',
      },
    ],
    projects: [
      makeProject(
        'ds-p1',
        'Student Performance & Grade Analyzer (C -> Python)',
        'Beginner',
        'Stage 1 · Foundations',
        'AI & Data Scientist',
        'Start by computing student averages and rankings in C, then rebuild it in Python with CSV I/O and summary statistics.',
        ['C Language', 'Python', 'CSV', 'Git'],
        [
          'Build CLI grade calculator in C using structs & arrays',
          'Port logic to Python reading a real 500-row CSV file',
          'Compute mean, median, std deviation, and pass-rate report',
          'Push clean documented code to GitHub',
        ]
      ),
      makeProject(
        'ds-p2',
        'E-Commerce Customer Churn EDA & SQL Dashboard',
        'Intermediate',
        'Stage 2–3 · SQL & Pandas',
        'AI & Data Scientist',
        'Analyze an e-commerce customer dataset using SQL + Pandas to identify top churn drivers and visualize trends.',
        ['SQL', 'Python', 'Pandas', 'Seaborn', 'Jupyter'],
        [
          'Write SQL queries to aggregate cohort retention and order frequency',
          'Handle missing values, outliers, and date features in Pandas',
          'Create 6 clear Matplotlib/Seaborn visual insights',
          'Publish an executive EDA notebook with written recommendations',
        ]
      ),
      makeProject(
        'ds-p3',
        'House Price & Loan Risk Prediction Pipeline',
        'Advanced',
        'Stage 4 · Machine Learning',
        'AI & Data Scientist',
        'Build a reproducible Scikit-Learn pipeline comparing Linear Regression, Random Forest, and XGBoost with hyperparameter tuning.',
        ['Python', 'Scikit-Learn', 'XGBoost', 'SHAP'],
        [
          'Engineer domain features and build a ColumnTransformer pipeline',
          'Evaluate models using 5-fold cross-validation and RMSE/ROC-AUC',
          'Explain top feature importances with SHAP plots',
          'Serialize best model artifact with joblib',
        ]
      ),
      makeProject(
        'ds-p4',
        'End-to-End Resume Skill Matcher & Career Recommender API',
        'Capstone',
        'Stage 5 · Deep Learning & Deployment',
        'AI & Data Scientist',
        'Deploy an NLP embedding service with FastAPI + Streamlit that scores resume-to-JD alignment and highlights missing skills.',
        ['Python', 'PyTorch', 'FastAPI', 'Docker', 'Streamlit'],
        [
          'Extract text from PDF resumes and normalize skill phrases',
          'Generate semantic embeddings and compute cosine similarity',
          'Wrap inference in a FastAPI REST endpoint with validation',
          'Containerize with Docker and deploy a live demo',
        ]
      ),
    ],
  },

  frontend: {
    roleTitle: 'Frontend Developer',
    summary:
      'Step-by-step path from Internet basics, HTML5, CSS3, and JavaScript through React, TypeScript, Next.js, testing, and production deployment.',
    learningPath: [
      {
        stage: 'Stage 1',
        title: 'Web Foundations (HTML5 & Modern CSS)',
        topics: ['Semantic HTML & Accessibility', 'Flexbox, CSS Grid & Responsive Layouts', 'Tailwind CSS'],
        duration: 'Weeks 1–4',
        outcome: 'Build pixel-clean responsive multi-section websites from scratch.',
      },
      {
        stage: 'Stage 2',
        title: 'JavaScript & Browser DOM',
        topics: ['ES6+, Closures & Async/Await', 'DOM Events & Fetch API', 'Git & GitHub Workflows'],
        duration: 'Weeks 5–9',
        outcome: 'Create dynamic interactive browser apps consuming real REST APIs.',
      },
      {
        stage: 'Stage 3',
        title: 'React & TypeScript Architecture',
        topics: ['Components, Hooks & Context', 'TypeScript Props & Strict Typing', 'Routing & Server State (TanStack Query)'],
        duration: 'Weeks 10–15',
        outcome: 'Architect scalable single-page web applications.',
      },
      {
        stage: 'Stage 4',
        title: 'Next.js, Testing & Performance',
        topics: ['Next.js App Router & SSR', 'Vitest & Playwright E2E Tests', 'Core Web Vitals & Deployment'],
        duration: 'Weeks 16–20',
        outcome: 'Deliver fast, accessible, production-tested web products.',
      },
    ],
    projects: [
      makeProject(
        'fe-p1',
        'Responsive Developer Portfolio & Blog Layout',
        'Beginner',
        'Stage 1 · HTML & CSS',
        'Frontend Developer',
        'Craft an accessible, mobile-first portfolio with CSS Grid, semantic landmarks, and dark/light typography balance.',
        ['HTML5', 'CSS3', 'Tailwind CSS'],
        [
          'Structure semantic header, main, project grid, and contact form',
          'Ensure responsive breakpoints across 375px, 768px, and 1440px',
          'Verify WCAG AA contrast and keyboard tab navigation',
          'Deploy live on GitHub Pages or Vercel',
        ]
      ),
      makeProject(
        'fe-p2',
        'Live Weather & Air Quality Explorer',
        'Intermediate',
        'Stage 2 · JavaScript & APIs',
        'Frontend Developer',
        'Fetch real-time weather data with debounced city search, error handling, loading skeletons, and saved favorite cities.',
        ['JavaScript ES6+', 'Fetch API', 'LocalStorage', 'Vite'],
        [
          'Implement debounced city search and async API fetch',
          'Build hourly forecast cards with clean loading and error states',
          'Persist favorite locations in LocalStorage',
          'Add unit toggle (°C / °F)',
        ]
      ),
      makeProject(
        'fe-p3',
        'Kanban Sprint Board with TypeScript & React',
        'Advanced',
        'Stage 3 · React & TypeScript',
        'Frontend Developer',
        'Build an interactive task board supporting columns, priority filters, search, and keyboard shortcuts.',
        ['React', 'TypeScript', 'Tailwind CSS', 'Zustand'],
        [
          'Model typed board, column, and card schemas in TypeScript',
          'Implement add/edit/move/delete cards with instant optimistic UI',
          'Add live filter by assignee, label, and search query',
          'Write component unit tests with Vitest',
        ]
      ),
      makeProject(
        'fe-p4',
        'Full-Featured SaaS Analytics Dashboard (Next.js)',
        'Capstone',
        'Stage 4 · Production Frontend',
        'Frontend Developer',
        'Ship an SEO-ready multi-page dashboard with SSR, interactive charts, auth routes, and Playwright end-to-end tests.',
        ['Next.js', 'TypeScript', 'Recharts', 'Playwright'],
        [
          'Create App Router layouts with streaming loading states',
          'Build filterable data tables and responsive charts',
          'Optimize Lighthouse performance & accessibility > 95',
          'Add automated Playwright E2E test suite in GitHub Actions',
        ]
      ),
    ],
  },

  backend: {
    roleTitle: 'Backend Developer',
    summary:
      'Build from core programming and Linux/HTTP basics to REST APIs, PostgreSQL schemas, authentication, Redis caching, Docker, and cloud deployment.',
    learningPath: [
      {
        stage: 'Stage 1',
        title: 'OS, Networking & Core Language',
        topics: ['HTTP/HTTPS, REST & Linux Terminal', 'Node.js / Python / Java / Go Fundamentals', 'Git & Environment Config'],
        duration: 'Weeks 1–5',
        outcome: 'Build structured CLI utilities and basic HTTP servers.',
      },
      {
        stage: 'Stage 2',
        title: 'Relational Databases & APIs',
        topics: ['PostgreSQL Schema Design & SQL Joins', 'Express / FastAPI Routing & Validation', 'Error Handling & Logging'],
        duration: 'Weeks 6–10',
        outcome: 'Design normalized schemas and clean CRUD REST endpoints.',
      },
      {
        stage: 'Stage 3',
        title: 'Authentication, Security & Caching',
        topics: ['JWT, Password Hashing (bcrypt/Argon2) & RBAC', 'Redis Caching & Rate Limiting', 'OWASP Top 10 Protection'],
        duration: 'Weeks 11–15',
        outcome: 'Secure APIs against real-world attacks and accelerate reads.',
      },
      {
        stage: 'Stage 4',
        title: 'Queues, Containers & Production Ops',
        topics: ['Background Workers & Webhooks', 'Docker & Docker Compose', 'CI/CD Testing & Observability'],
        duration: 'Weeks 16–20',
        outcome: 'Deploy scalable, monitored backend systems.',
      },
    ],
    projects: [
      makeProject(
        'be-p1',
        'URL Shortener & Click Analytics API',
        'Beginner',
        'Stage 1–2 · APIs & SQL',
        'Backend Developer',
        'Create a fast REST API that shortens URLs, handles 301 redirects, and tracks click counts per link in PostgreSQL.',
        ['Node.js / Python', 'PostgreSQL', 'REST'],
        [
          'Design normalized links & click_events tables',
          'Implement POST /shorten and GET /:code redirect endpoint',
          'Validate input URLs and handle duplicate/invalid codes cleanly',
          'Document endpoints with OpenAPI / Swagger',
        ]
      ),
      makeProject(
        'be-p2',
        'Role-Based Auth & Expense Tracker Backend',
        'Intermediate',
        'Stage 3 · Auth & Security',
        'Backend Developer',
        'Build a secure multi-user API with Argon2 password hashing, JWT refresh tokens, and monthly budget aggregation endpoints.',
        ['Express / FastAPI', 'PostgreSQL', 'JWT', 'Zod'],
        [
          'Implement signup, login, refresh token rotation, and logout',
          'Enforce strict ownership checks on every resource route',
          'Add rate limiting and input schema validation',
          'Write integration tests covering auth edge cases',
        ]
      ),
      makeProject(
        'be-p3',
        'High-Speed Product Catalog with Redis Caching',
        'Advanced',
        'Stage 3–4 · Performance',
        'Backend Developer',
        'Eliminate database bottlenecks using cache-aside Redis patterns, full-text search indexes, and cursor pagination.',
        ['PostgreSQL', 'Redis', 'Docker Compose'],
        [
          'Seed 50,000 products and measure baseline SQL latency',
          'Add composite/GIN indexes and cursor pagination',
          'Implement Redis caching with cache invalidation on writes',
          'Benchmark before vs after throughput with k6',
        ]
      ),
      makeProject(
        'be-p4',
        'Async Job Queue & Notification Microservice',
        'Capstone',
        'Stage 4 · Production Systems',
        'Backend Developer',
        'Process email/webhook notifications asynchronously with retries, dead-letter queues, Docker Compose, and structured logs.',
        ['Node.js / Go', 'Redis / RabbitMQ', 'Docker', 'GitHub Actions'],
        [
          'Build producer API and background worker consumers',
          'Implement exponential backoff retries and idempotency keys',
          'Package full stack in multi-stage Dockerfiles',
          'Add healthchecks, metrics endpoint, and CI test pipeline',
        ]
      ),
    ],
  },

  'c-language': {
    roleTitle: 'C Language',
    summary:
      'Complete C mastery from GCC compilation and basic control flow through pointers, dynamic memory, structs, file I/O, data structures, and Makefiles.',
    learningPath: [
      {
        stage: 'Stage 1',
        title: 'Compilers, Syntax & Control Flow',
        topics: ['GCC/Clang Pipeline', 'Types, Operators & Loops', 'Functions & Recursion'],
        duration: 'Weeks 1–3',
        outcome: 'Compile warning-free C programs and trace call stacks.',
      },
      {
        stage: 'Stage 2',
        title: 'Arrays, Strings & Pointers',
        topics: ['char[] & <string.h>', 'Pointers, Addresses & Pointer Arithmetic', 'Function Pointers'],
        duration: 'Weeks 4–6',
        outcome: 'Manipulate memory directly with confidence and safety.',
      },
      {
        stage: 'Stage 3',
        title: 'Heap Memory, Structs & File I/O',
        topics: ['malloc/calloc/realloc/free', 'Structs, Unions & Bitfields', 'Binary & Text File Processing'],
        duration: 'Weeks 7–9',
        outcome: 'Build persistent multi-module C applications with zero memory leaks.',
      },
      {
        stage: 'Stage 4',
        title: 'Data Structures, Makefiles & Debugging',
        topics: ['Linked Lists, Hash Maps & Trees in C', 'Makefiles & Header Guards', 'GDB & Valgrind Profiling'],
        duration: 'Weeks 10–12',
        outcome: 'Write systems-grade C libraries verified leak-free with Valgrind.',
      },
    ],
    projects: [
      makeProject(
        'c-p1',
        'Scientific CLI Calculator & Unit Converter',
        'Beginner',
        'Stage 1 · Syntax & Functions',
        'C Language',
        'Create a modular menu-driven calculator supporting arithmetic, base conversions (binary/hex), and input validation.',
        ['C11', 'GCC', 'stdio.h', 'math.h'],
        [
          'Implement modular functions with clean header prototypes',
          'Add decimal-to-binary and hexadecimal converters',
          'Handle invalid user input safely without infinite loops',
          'Compile cleanly with -Wall -Wextra -Werror',
        ]
      ),
      makeProject(
        'c-p2',
        'Student Record Database with Binary File Storage',
        'Intermediate',
        'Stage 2–3 · Structs, Pointers & Files',
        'C Language',
        'Store, search, update, and sort student records in a binary file using structs, dynamic arrays, and qsort.',
        ['C11', 'Structs', 'malloc/realloc', 'FILE*'],
        [
          'Define Student struct and dynamic array resizing with realloc',
          'Implement Add, Search by ID, Edit, and Delete operations',
          'Persist records to disk with fread() and fwrite()',
          'Verify 0 memory leaks using Valgrind / AddressSanitizer',
        ]
      ),
      makeProject(
        'c-p3',
        'Custom Mini UNIX Shell (mysh)',
        'Advanced',
        'Stage 4 · Systems Programming',
        'C Language',
        'Build an interactive command shell supporting command parsing, pipes, I/O redirection, and built-in cd/exit.',
        ['C11', 'POSIX', 'fork/execvp', 'Makefile'],
        [
          'Tokenize user input safely into argument arrays',
          'Spawn child processes with fork(), execvp(), and waitpid()',
          'Add output redirection (>) and basic pipe (|) support',
          'Organize into multiple .c/.h files built with a Makefile',
        ]
      ),
    ],
  },

  python: {
    roleTitle: 'Python',
    summary:
      'Progress smoothly from Python basics and data structures to OOP, automation, APIs, testing, and data/AI workflows.',
    learningPath: [
      {
        stage: 'Stage 1',
        title: 'Python Core & Data Structures',
        topics: ['Variables, Loops & Functions', 'Lists, Dicts, Sets & Comprehensions', 'File I/O & Exception Handling'],
        duration: 'Weeks 1–3',
        outcome: 'Solve everyday coding problems cleanly in idiomatic Python.',
      },
      {
        stage: 'Stage 2',
        title: 'OOP, Virtual Envs & Packaging',
        topics: ['Classes, Dataclasses & Type Hints', 'venv, pip & Project Layout', 'JSON/CSV & HTTP APIs'],
        duration: 'Weeks 4–6',
        outcome: 'Structure maintainable multi-file Python packages.',
      },
      {
        stage: 'Stage 3',
        title: 'Async, Testing & Frameworks',
        topics: ['pytest Unit Testing & Fixtures', 'FastAPI REST APIs / Pandas Data Analysis', 'Logging & Deployment'],
        duration: 'Weeks 7–10',
        outcome: 'Build tested backend APIs, automation bots, or data apps.',
      },
    ],
    projects: [
      makeProject(
        'py-p1',
        'Automated File Organizer & Expense CLI',
        'Beginner',
        'Stage 1 · Core Python',
        'Python',
        'Write a Python CLI script that sorts downloaded files by extension and tracks daily expenses in JSON/CSV.',
        ['Python 3.12', 'pathlib', 'csv', 'argparse'],
        [
          'Scan directories safely using pathlib',
          'Move files into categorized folders with dry-run mode',
          'Export monthly expense summaries to CSV',
          'Add CLI arguments with argparse',
        ]
      ),
      makeProject(
        'py-p2',
        'Live Job / News Aggregator & Price Tracker',
        'Intermediate',
        'Stage 2 · APIs & OOP',
        'Python',
        'Fetch live public API feeds with httpx, filter results using dataclasses, and store history in SQLite.',
        ['Python', 'httpx', 'SQLite', 'dataclasses'],
        [
          'Create typed dataclass models for fetched items',
          'Handle retries, timeouts, and structured logging',
          'Deduplicate and store entries in SQLite',
          'Write pytest unit tests with mocked responses',
        ]
      ),
      makeProject(
        'py-p3',
        'FastAPI Study Notes & Search Backend',
        'Advanced',
        'Stage 3 · Web APIs & Testing',
        'Python',
        'Build a high-speed REST API with FastAPI, Pydantic validation, SQLite/PostgreSQL, and automatic Swagger docs.',
        ['Python', 'FastAPI', 'Pydantic', 'pytest'],
        [
          'Build CRUD routes with Pydantic request/response schemas',
          'Add tag filtering and full-text search endpoint',
          'Write automated pytest API tests via TestClient',
          'Package with requirements.txt and Dockerfile',
        ]
      ),
    ],
  },
};

/**
 * Dynamically builds a clear Beginning-to-End Learning Sequence and 3–4 progressive
 * projects tailored to ANY of the 40 roadmaps or custom role entered by the student!
 */
export function getRoleLearningPlan(roleQuery: string): RoleLearningPlan {
  const q = (roleQuery || '').trim().toLowerCase();

  // Check curated rich plans first
  if (!q || q.includes('data scien') || q.includes('machine learning') || q.includes('ai/ml') || q === 'ai-data-scientist') {
    return CURATED_ROLE_PLANS['ai-data-scientist'];
  }
  if (q.includes('front')) return CURATED_ROLE_PLANS.frontend;
  if (q.includes('back')) return CURATED_ROLE_PLANS.backend;
  if (q === 'c' || q === 'c language' || q === 'c-language') return CURATED_ROLE_PLANS['c-language'];
  if (q === 'python') return CURATED_ROLE_PLANS.python;

  // Match against any of the 40 roadmaps in ROADMAP_LIBRARY
  const matchedRoadmap =
    ROADMAP_LIBRARY.find(
      (r) => r.id === q || r.title.toLowerCase() === q || r.title.toLowerCase().includes(q) || q.includes(r.title.toLowerCase())
    ) || ROADMAP_LIBRARY.find((r) => r.id === 'fullstack')!;

  const milestones = matchedRoadmap.milestones;
  const learningPath = milestones.map((m, idx) => ({
    stage: `Stage ${idx + 1}`,
    title: m.title,
    topics: m.subtopics.map((s) => s.title),
    duration: `Weeks ${idx * 2 + 1}–${idx * 2 + 2}`,
    outcome: `Confidently apply ${m.subtopics.slice(0, 2).map((s) => s.title).join(' and ')} in hands-on code.`,
  }));

  const firstTopics = milestones[0]?.subtopics.map((s) => s.title) || ['Core Setup', 'Fundamentals'];
  const midTopics = milestones[Math.floor(milestones.length / 2)]?.subtopics.map((s) => s.title) || ['Intermediate Workflows'];
  const finalTopics = milestones[milestones.length - 1]?.subtopics.map((s) => s.title) || ['Deployment & Testing'];

  const title = matchedRoadmap.title;
  const projects: StudentProject[] = [
    makeProject(
      `${matchedRoadmap.id}-proj-1`,
      `${title} Fundamentals Starter App`,
      'Beginner',
      `Stage 1 · ${milestones[0]?.title || 'Basics'}`,
      title,
      `Build a clean starter project applying ${firstTopics.slice(0, 3).join(', ')} from the first phase of ${title}.`,
      [title, 'Git', ...firstTopics.slice(0, 2)],
      [
        `Set up local ${title} environment and repository`,
        `Implement core logic covering ${firstTopics[0] || 'basics'}`,
        `Practice edge cases around ${firstTopics[1] || 'core syntax'}`,
        'Document setup & run steps in a clean README.md',
      ]
    ),
    makeProject(
      `${matchedRoadmap.id}-proj-2`,
      `Interactive ${title} Real-World Workflow Tool`,
      'Intermediate',
      `Stage ${Math.floor(milestones.length / 2) + 1} · ${milestones[Math.floor(milestones.length / 2)]?.title || 'Core Engineering'}`,
      title,
      `Solve a realistic student/developer workflow problem using ${midTopics.slice(0, 3).join(', ')}.`,
      [title, ...midTopics.slice(0, 3)],
      [
        'Design modular architecture and clean data models',
        `Integrate ${midTopics[0] || 'core libraries'} with proper error handling`,
        `Add automated checks or validation for ${midTopics[1] || 'key flows'}`,
        'Record a short demo and push to GitHub',
      ]
    ),
    makeProject(
      `${matchedRoadmap.id}-proj-3`,
      `Production-Ready ${title} Capstone Project`,
      'Capstone',
      `Stage ${milestones.length} · ${milestones[milestones.length - 1]?.title || 'Production'}`,
      title,
      `Combine everything from Stage 1 to Stage ${milestones.length} (${finalTopics.slice(0, 2).join(' & ')}) into an interview-ready portfolio flagship.`,
      [title, ...finalTopics.slice(0, 3)],
      [
        'Write a 1-page architecture plan before coding',
        `Implement full end-to-end features using ${finalTopics[0] || 'production tools'}`,
        `Verify reliability, security, and ${finalTopics[1] || 'testing'}`,
        'Deploy live and add architecture diagram + metrics to README',
      ]
    ),
  ];

  return {
    roleTitle: title,
    summary: `Structured beginning-to-end learning path for ${title} (${matchedRoadmap.duration}) progressing from fundamentals to portfolio-ready projects.`,
    learningPath,
    projects,
  };
}
