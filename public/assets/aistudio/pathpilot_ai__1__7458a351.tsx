import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  LayoutDashboard, User, Compass, Award, GitCompare, Map, Calendar,
  FolderKanban, BookOpen, TrendingUp, Briefcase, Bot, Settings,
  ChevronRight, ChevronLeft, Menu, X, CheckCircle2, Circle, Clock,
  Sparkles, Upload, FileText, Trash2, Plus, Download, RefreshCw,
  Pause, Play, Send, Search, Filter, ExternalLink, AlertCircle,
  Check, ArrowRight, Shield, LogOut, Flame, Target, Layers,
  BookMarked, Edit3, Eye, HelpCircle, ChevronDown, ChevronUp,
  Bell, Lock, Globe, GraduationCap, Code2, Cpu, Database
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { initializeApp } from 'firebase/app';
import {
  getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore, doc, setDoc, onSnapshot, deleteDoc
} from 'firebase/firestore';

// ============================================================================
// FIREBASE & GEMINI API CONFIGURATION
// ============================================================================
const appId = typeof __app_id !== 'undefined' ? __app_id : 'pathpilot-ai';
let app = null;
let auth = null;
let db = null;

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const firebaseConfig = JSON.parse(__firebase_config);
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (err) {
  console.warn('Firebase initialization skipped (running in local mode):', err);
}

const GEMINI_API_KEY = '';

async function callGeminiAPI({ prompt, systemInstruction = '', responseSchema = null }) {
  if (!GEMINI_API_KEY) {
    throw new Error('No Gemini API key configured; using intelligent fallback.');
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${GEMINI_API_KEY}`;
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
    ...(responseSchema
      ? {
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema
          }
        }
      : {})
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    throw new Error(`Gemini API error: ${res.status}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return responseSchema ? JSON.parse(text) : text;
}

// ============================================================================
// COMPLETE ROADMAP.SH-STYLE LIBRARY (40 AUTHENTIC ROADMAPS)
// ============================================================================
const buildRoadmap = (id, title, category, difficulty, duration, description, docUrl, rawMilestones) => {
  const milestones = rawMilestones.map(([mTitle, subs], mIdx) => ({
    id: `${id}-m${mIdx}`,
    index: mIdx + 1,
    title: mTitle,
    subtopics: subs.map((sTitle, sIdx) => ({
      id: `${id}-m${mIdx}-s${sIdx}`,
      title: sTitle
    }))
  }));
  const totalTopics = milestones.reduce((acc, m) => acc + 1 + m.subtopics.length, 0);
  return { id, title, category, difficulty, duration, description, docUrl, milestones, totalTopics };
};

const ROADMAP_LIBRARY = [
  // -------------------- LANGUAGES (9) --------------------
  buildRoadmap(
    'c-language',
    'C Language',
    'Languages',
    'Beginner to Advanced',
    '10–14 weeks',
    'Master C from compilers and pointers to dynamic memory, data structures, Makefiles, and Linux systems programming.',
    'https://en.cppreference.com/w/c',
    [
      ['Environment & Compilers', ['Installing GCC & Clang', 'Compilation Pipeline (Preprocess, Compile, Assemble, Link)', 'Header Files & Standard Library', 'IDE / VS Code & Terminal Setup']],
      ['Basic Syntax & Data Types', ['Variables, Constants & Scope', 'Primitive Types (int, char, float, double)', 'Signed vs Unsigned & sizeof()', 'Operators, Precedence & Type Casting']],
      ['Control Flow & Loops', ['if / else & Ternary Operator', 'switch-case Statements', 'for, while & do-while Loops', 'break, continue & goto']],
      ['Functions & Recursion', ['Function Prototypes & Definitions', 'Pass by Value vs Pass by Reference', 'Recursion & Call Stack Frames', 'Storage Classes (auto, static, extern, register)']],
      ['Arrays & Strings', ['1D & Multidimensional Arrays', 'Null-Terminated Strings (char[])', 'String Library (<string.h>)', 'Buffer Overflows & Safe String Handling']],
      ['Pointers & Pointer Arithmetic', ['Memory Addresses & Dereferencing (* &)', 'Pointer Arithmetic & Arrays', 'Pointers to Pointers (**)', 'Function Pointers & Callbacks']],
      ['Dynamic Memory Allocation', ['Stack vs Heap Memory Layout', 'malloc(), calloc() & realloc()', 'free() & Preventing Memory Leaks', 'Dangling Pointers & Double-Free Bugs']],
      ['Structs, Unions & Enums', ['Defining & Accessing Structs (. and ->)', 'Nested Structs & Struct Padding', 'Unions & Bit Fields', 'Enums & typedef Aliases']],
      ['File I/O & Preprocessor', ['FILE*, fopen(), fclose(), fread(), fwrite()', 'Formatted I/O (fprintf, fscanf, fgets)', 'Preprocessor Directives (#define, #include, #ifdef)', 'Macros, Header Guards & Conditional Compilation']],
      ['Data Structures, Build Tools & Debugging', ['Linked Lists, Stacks & Queues in C', 'Trees & Hash Tables Implementation', 'Multi-File Projects & Makefiles', 'Debugging with GDB & Valgrind Memory Checker']]
    ]
  ),
  buildRoadmap(
    'cpp',
    'C++',
    'Languages',
    'Intermediate to Advanced',
    '12–16 weeks',
    'Modern C++ (C++17/20) covering OOP, templates, STL containers, smart pointers, and concurrency.',
    'https://en.cppreference.com/w/',
    [
      ['C++ Fundamentals', ['Compilers (g++, clang++, MSVC)', 'References vs Pointers', 'Namespaces & I/O Streams', 'auto, const & constexpr']],
      ['Object-Oriented Programming', ['Classes, Constructors & Destructors', 'Inheritance & Access Specifiers', 'Polymorphism & Virtual Functions', 'Operator Overloading & RAII']],
      ['Memory Management', ['new / delete & Heap Ownership', 'Smart Pointers (unique_ptr, shared_ptr, weak_ptr)', 'Move Semantics & rvalue References', 'Rule of Three / Five / Zero']],
      ['Templates & Generic Programming', ['Function & Class Templates', 'Template Specialization', 'Variadic Templates', 'C++20 Concepts']],
      ['Standard Template Library (STL)', ['Containers (vector, map, unordered_map, set)', 'Iterators & Ranges', 'STL Algorithms (sort, transform, accumulate)', 'Lambdas & Function Objects']],
      ['Concurrency & Build Systems', ['std::thread, mutex & lock_guard', 'Async, Futures & Promises', 'CMake & Package Managers (vcpkg/Conan)', 'Unit Testing (GoogleTest) & Sanitizers']]
    ]
  ),
  buildRoadmap(
    'python',
    'Python',
    'Languages',
    'Beginner to Advanced',
    '8–12 weeks',
    'Learn Python cleanly from fundamentals and OOP to virtual environments, async IO, testing, and frameworks.',
    'https://docs.python.org/3/',
    [
      ['Python Basics', ['Variables, Types & Type Casting', 'Control Flow & Comprehensions', 'Functions, *args & **kwargs', 'Exception Handling (try/except/finally)']],
      ['Core Data Structures', ['Lists, Tuples & Slicing', 'Dictionaries & Sets', 'Collections Module (Counter, deque)', 'Iterators & Generators (yield)']],
      ['Object-Oriented & Functional Python', ['Classes, Inheritance & Dunder Methods', 'Dataclasses & Type Hints (typing)', 'Decorators & Closures', 'Context Managers (with)']],
      ['Modules, Packages & Tooling', ['pip, venv, Poetry & uv', 'Project Structure & __init__.py', 'Linting & Formatting (Ruff, Black, mypy)', 'File I/O, JSON & CSV Processing']],
      ['Concurrency & Async', ['Threading vs Multiprocessing (GIL)', 'asyncio, async/await & Event Loops', 'HTTP Requests (httpx / requests)', 'Logging & Environment Variables']],
      ['Testing & Frameworks', ['pytest, Fixtures & Mocking', 'Web APIs (FastAPI / Django / Flask)', 'Data Stack (NumPy, Pandas)', 'Packaging & Deployment']]
    ]
  ),
  buildRoadmap(
    'java',
    'Java',
    'Languages',
    'Beginner to Advanced',
    '12–16 weeks',
    'Core Java, JVM internals, Collections, Streams, Concurrency, and enterprise backend readiness.',
    'https://dev.java/learn/',
    [
      ['Java Fundamentals', ['JDK, JRE & JVM Architecture', 'Data Types, Operators & Control Flow', 'Strings, StringBuilder & Arrays', 'Exception Handling (Checked vs Unchecked)']],
      ['Object-Oriented Design', ['Classes, Objects & Encapsulation', 'Inheritance, Interfaces & Abstract Classes', 'Records, Enums & Sealed Classes', 'SOLID Principles in Java']],
      ['Collections & Generics', ['List, Set, Queue & Map Implementations', 'Generics & Wildcards', 'Comparable vs Comparator', 'Equals, HashCode & Memory Leaks']],
      ['Modern Java Features', ['Lambda Expressions & Functional Interfaces', 'Streams API & Collectors', 'Optional & Date/Time API', 'Virtual Threads (Project Loom)']],
      ['Concurrency & I/O', ['Threads, Runnable & ExecutorService', 'Synchronization & Concurrent Collections', 'File I/O & NIO.2', 'JDBC & Database Connectivity']],
      ['Build Tools & Testing', ['Maven & Gradle', 'JUnit 5 & Mockito', 'Logging (SLF4J / Logback)', 'JVM Profiling & Garbage Collection']]
    ]
  ),
  buildRoadmap(
    'javascript',
    'JavaScript',
    'Languages',
    'Beginner to Advanced',
    '8–12 weeks',
    'Master JavaScript fundamentals, DOM manipulation, closures, prototypes, async/await, and ES6+ modules.',
    'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    [
      ['Language Fundamentals', ['var, let, const & Hoisting', 'Data Types & Type Coercion', 'Operators, Equality (== vs ===)', 'Control Flow & Error Handling']],
      ['Functions & Scope', ['Function Declarations vs Arrow Functions', 'Lexical Scope & Closures', 'this Keyword, call, apply & bind', 'IIFE & Higher-Order Functions']],
      ['Objects, Arrays & Prototypes', ['Array Methods (map, filter, reduce)', 'Destructuring, Spread & Rest', 'Prototypal Inheritance & Classes', 'Map, Set, WeakMap & Symbols']],
      ['Asynchronous JavaScript', ['Call Stack, Event Loop & Microtasks', 'Callbacks & Promises', 'async / await & Promise.all', 'Fetch API & AbortController']],
      ['DOM & Browser APIs', ['Selecting & Mutating DOM Nodes', 'Event Delegation & Bubbling', 'LocalStorage, SessionStorage & Cookies', 'IntersectionObserver & Web Workers']],
      ['Modules & Tooling', ['ES Modules (import / export)', 'npm / pnpm & package.json', 'Bundlers (Vite / esbuild)', 'Testing (Vitest / Jest) & ESLint']]
    ]
  ),
  buildRoadmap(
    'typescript',
    'TypeScript',
    'Languages',
    'Intermediate',
    '4–6 weeks',
    'Add strong static typing, generics, narrowing, and type-safe architecture to JavaScript apps.',
    'https://www.typescriptlang.org/docs/',
    [
      ['TypeScript Setup & Basics', ['tsconfig.json & Compiler Options', 'Primitive, Array & Tuple Types', 'Type Inference vs Explicit Annotations', 'any, unknown, never & void']],
      ['Combining & Narrowing Types', ['Union & Intersection Types', 'Interfaces vs Type Aliases', 'Type Guards (typeof, in, instanceof)', 'Discriminated Unions']],
      ['Functions & Classes', ['Typed Parameters & Return Types', 'Function Overloads', 'Access Modifiers (public, private, protected)', 'Abstract Classes & Implements']],
      ['Generics & Utility Types', ['Generic Functions & Interfaces', 'Generic Constraints (extends, keyof)', 'Partial, Pick, Omit, Record & ReturnType', 'Mapped & Conditional Types']],
      ['TypeScript in Ecosystem', ['Typing React Props, Hooks & Events', 'Typing Node/Express & Zod Validation', 'Declaration Files (.d.ts)', 'Strict Mode Best Practices']]
    ]
  ),
  buildRoadmap(
    'golang',
    'Go (Golang)',
    'Languages',
    'Intermediate',
    '8–10 weeks',
    'Build fast, concurrent backend services and CLI tools with Go.',
    'https://go.dev/doc/',
    [
      ['Go Basics', ['Go Toolchain, Modules (go.mod) & Packages', 'Variables, Slices, Maps & Structs', 'Control Flow, defer, panic & recover', 'Pointers & Value Semantics']],
      ['Interfaces & Error Handling', ['Implicit Interfaces & Composition', 'Idiomatic Error Wrapping (%w)', 'Custom Error Types', 'Generics in Go']],
      ['Concurrency Model', ['Goroutines & WaitGroups', 'Buffered & Unbuffered Channels', 'select Statement & Context Cancellation', 'sync.Mutex & Race Detector']],
      ['Web Services & Databases', ['net/http & Routing (Chi / Gin / Echo)', 'JSON Encoding & Middleware', 'database/sql, pgx & sqlc', 'gRPC & Protocol Buffers']],
      ['Testing & Production', ['Table-Driven Tests & Benchmarks', 'Profiling with pprof', 'Structured Logging (slog)', 'Multi-stage Docker Builds']]
    ]
  ),
  buildRoadmap(
    'rust',
    'Rust',
    'Languages',
    'Advanced',
    '12–16 weeks',
    'Learn memory-safe systems programming with ownership, borrowing, lifetimes, traits, and async Rust.',
    'https://doc.rust-lang.org/book/',
    [
      ['Rust Foundations', ['Cargo, rustup & Crates.io', 'Mutability, Shadowing & Scalar Types', 'Control Flow & Pattern Matching', 'Structs, Enums & Option/Result']],
      ['Ownership & Borrowing', ['Ownership Rules & Move Semantics', 'Immutable & Mutable References', 'Slices & String vs &str', 'Lifetimes & Lifetime Elision']],
      ['Traits & Generics', ['Trait Definitions & Implementations', 'Trait Bounds & impl Trait', 'Derive Macros & Operator Overloading', 'Smart Pointers (Box, Rc, Arc, RefCell)']],
      ['Error Handling & Testing', ['The ? Operator & Custom Errors', 'thiserror & anyhow Crates', 'Unit, Integration & Doc Tests', 'Clippy & rustfmt']],
      ['Concurrency & Async', ['Fearless Concurrency (Send & Sync)', 'Channels & Arc<Mutex<T>>', 'Async/Await with Tokio', 'Web APIs (Axum) & WebAssembly']]
    ]
  ),
  buildRoadmap(
    'sql',
    'SQL',
    'Languages',
    'Beginner to Intermediate',
    '4–6 weeks',
    'Master relational data modeling, joins, window functions, indexing, and query optimization.',
    'https://www.postgresql.org/docs/',
    [
      ['Relational Basics & DDL', ['Tables, Primary Keys & Foreign Keys', 'Data Types & Constraints (UNIQUE, CHECK)', 'CREATE, ALTER & DROP Statements', 'Normalization (1NF, 2NF, 3NF)']],
      ['Querying & Filtering (DQL)', ['SELECT, WHERE, ORDER BY & LIMIT', 'LIKE, IN, BETWEEN & NULL Handling', 'INSERT, UPDATE & DELETE', 'DISTINCT & Aliases']],
      ['Joins & Aggregations', ['INNER, LEFT, RIGHT & FULL OUTER JOIN', 'Self Joins & Cross Joins', 'GROUP BY, HAVING & Aggregate Functions', 'UNION & Subqueries']],
      ['Advanced SQL', ['Common Table Expressions (CTEs & Recursive)', 'Window Functions (ROW_NUMBER, RANK, LAG)', 'CASE Expressions & Pivot Logic', 'Views & Materialized Views']],
      ['Performance & Transactions', ['ACID Properties & Isolation Levels', 'B-Tree, Hash & Composite Indexes', 'Reading EXPLAIN ANALYZE Plans', 'Preventing SQL Injection']]
    ]
  ),

  // -------------------- ROLE-BASED ROADMAPS (18) --------------------
  buildRoadmap(
    'frontend',
    'Frontend Developer',
    'Role-Based',
    'Beginner to Advanced',
    '16–24 weeks',
    'Step-by-step path to becoming a modern frontend engineer: Internet, HTML, CSS, JavaScript, React, testing, and performance.',
    'https://developer.mozilla.org/',
    [
      ['Internet Fundamentals', ['How the Internet & HTTP/HTTPS Work', 'DNS, Domain Names & Hosting', 'How Browsers Render Pages (DOM/CSSOM)', 'DevTools Network & Elements Inspector']],
      ['HTML & Accessibility', ['Semantic HTML5 Elements', 'Forms, Inputs & Validation', 'SEO Basics & Meta Tags', 'ARIA Roles & Keyboard Accessibility']],
      ['Modern CSS & Layouts', ['Box Model, Positioning & Specificity', 'Flexbox & CSS Grid', 'Responsive Design & Media Queries', 'Tailwind CSS & CSS Custom Properties']],
      ['JavaScript Mastery', ['ES6+ Syntax, Closures & Async/Await', 'DOM Manipulation & Events', 'Fetch API & JSON Handling', 'Modules & Browser Storage']],
      ['Version Control & Tooling', ['Git Branching, Merging & Pull Requests', 'npm / pnpm Package Management', 'Vite Build Tooling', 'ESLint & Prettier']],
      ['Frontend Frameworks & State', ['React Components, Hooks & Context', 'Routing & Data Fetching (TanStack Query)', 'TypeScript Integration', 'Next.js SSR / SSG Fundamentals']],
      ['Testing, Security & Performance', ['Unit & E2E Testing (Vitest, Playwright)', 'CORS, XSS & CSRF Prevention', 'Core Web Vitals & Lazy Loading', 'Deploying to Vercel / Netlify']]
    ]
  ),
  buildRoadmap(
    'backend',
    'Backend Developer',
    'Role-Based',
    'Intermediate to Advanced',
    '16–24 weeks',
    'Build scalable server-side systems: languages, APIs, relational/NoSQL databases, caching, auth, and deployment.',
    'https://roadmap.sh/backend',
    [
      ['Internet & OS Basics', ['HTTP Methods, Status Codes & Headers', 'TCP/IP, Ports & TLS/SSL', 'Linux Terminal, Processes & Permissions', 'Environment Variables & Networking']],
      ['Backend Language & Runtime', ['Node.js / Python / Java / Go', 'Concurrency & Async I/O', 'Package Managers & Project Layout', 'Error Handling & Structured Logging']],
      ['Databases & Data Modeling', ['PostgreSQL / MySQL & Schema Design', 'Indexes, Transactions & ACID', 'NoSQL (MongoDB / Firestore)', 'ORMs (Prisma / SQLAlchemy) & Migrations']],
      ['API Design & Authentication', ['RESTful API Conventions & OpenAPI', 'GraphQL & WebSockets', 'JWT, OAuth 2.0 & Session Auth', 'Rate Limiting & Input Validation']],
      ['Caching, Queues & Architecture', ['Redis Caching Strategies', 'Message Brokers (RabbitMQ / Kafka)', 'Monoliths vs Microservices', 'Background Jobs & Cron']],
      ['Testing, Security & DevOps', ['API Integration & Load Testing', 'OWASP Top 10 Security', 'Docker Containers & CI/CD Pipelines', 'Observability (Metrics, Logs, Tracing)']]
    ]
  ),
  buildRoadmap(
    'fullstack',
    'Full Stack Developer',
    'Role-Based',
    'Beginner to Advanced',
    '20–28 weeks',
    'End-to-end web development combining responsive frontend UIs, robust backend APIs, databases, and cloud deployment.',
    'https://roadmap.sh/full-stack',
    [
      ['Web Foundations', ['HTML5 Semantic Structure', 'CSS3, Flexbox, Grid & Tailwind', 'JavaScript ES6+ & Async Programming', 'Git & GitHub Workflows']],
      ['Frontend Engineering', ['React / Next.js Architecture', 'TypeScript for Type-Safe UI', 'State Management & Forms', 'Responsive & Accessible UX']],
      ['Backend & APIs', ['Node.js + Express / FastAPI', 'REST API Design & Validation', 'Authentication (JWT, OAuth, Sessions)', 'File Uploads & Webhooks']],
      ['Databases & Storage', ['PostgreSQL & SQL Queries', 'Prisma / Drizzle ORM', 'Redis Caching', 'Cloud Object Storage (S3 / Firebase)']],
      ['DevOps & Production Shipping', ['Dockerizing Full Stack Apps', 'GitHub Actions CI/CD', 'Monitoring, Error Tracking & Analytics', 'Cloud Hosting (Vercel, Render, AWS)']]
    ]
  ),
  buildRoadmap(
    'devops',
    'DevOps Engineer',
    'Role-Based',
    'Intermediate to Advanced',
    '16–24 weeks',
    'Automate infrastructure, CI/CD pipelines, containers, orchestration, and cloud observability.',
    'https://roadmap.sh/devops',
    [
      ['Linux & Scripting', ['Linux Filesystem, systemd & Networking', 'Bash Shell Scripting', 'Python / Go for Automation', 'SSH, Firewalls & Reverse Proxies (Nginx)']],
      ['Version Control & CI/CD', ['Git Workflows & Branch Protection', 'GitHub Actions / GitLab CI', 'Automated Testing & Artifact Registries', 'Blue-Green & Canary Deployments']],
      ['Containers & Orchestration', ['Dockerfiles, Layers & Multi-Stage Builds', 'Docker Compose & Networking', 'Kubernetes Pods, Deployments & Services', 'Helm Charts & Ingress Controllers']],
      ['Infrastructure as Code (IaC)', ['Terraform State, Modules & Providers', 'Configuration Management (Ansible)', 'Secrets Management (Vault)', 'GitOps with ArgoCD']],
      ['Cloud & Observability', ['AWS / GCP / Azure Core Services', 'Prometheus & Grafana Dashboards', 'Centralized Logging (ELK / Loki)', 'Incident Response & SLOs']]
    ]
  ),
  buildRoadmap(
    'ai-data-scientist',
    'AI & Data Scientist',
    'Role-Based',
    'Intermediate to Advanced',
    '16–24 weeks',
    'Master mathematics, statistics, Python data analysis, machine learning, deep learning, and MLOps.',
    'https://scikit-learn.org/stable/',
    [
      ['Mathematics & Statistics', ['Linear Algebra (Vectors, Matrices, Eigenvalues)', 'Calculus & Gradients', 'Probability Distributions & Bayes Theorem', 'Hypothesis Testing & A/B Testing']],
      ['Python & Data Analysis', ['Python Fundamentals & NumPy', 'Pandas Data Cleaning & Grouping', 'Exploratory Data Analysis (EDA)', 'Visualization (Matplotlib, Seaborn, Plotly)']],
      ['Databases & Data Wrangling', ['SQL Queries & Window Functions', 'Feature Engineering & Scaling', 'Handling Imbalanced & Missing Data', 'Working with APIs & Parquet/JSON']],
      ['Core Machine Learning', ['Linear & Logistic Regression', 'Decision Trees, Random Forests & XGBoost', 'Clustering (K-Means, DBSCAN) & PCA', 'Cross-Validation & Evaluation Metrics']],
      ['Deep Learning & NLP', ['Neural Networks & Backpropagation', 'PyTorch / TensorFlow Fundamentals', 'CNNs for Vision & Transformers for NLP', 'Fine-Tuning & Embeddings']],
      ['Deployment & Portfolio', ['Model Serialization & FastAPI Serving', 'Experiment Tracking (MLflow / W&B)', 'End-to-End Capstone Project', 'Documentation & Technical Blogging']]
    ]
  ),
  buildRoadmap(
    'ai-engineer',
    'AI Engineer',
    'Role-Based',
    'Intermediate',
    '10–14 weeks',
    'Build production LLM applications, RAG pipelines, AI agents, structured outputs, and evaluation harnesses.',
    'https://ai.google.dev/docs',
    [
      ['LLM Foundations', ['How Transformers & Tokenization Work', 'Prompt Engineering & System Instructions', 'Structured JSON Outputs & Function Calling', 'Model Selection, Latency & Cost Tradeoffs']],
      ['Embeddings & Vector Databases', ['Text Embeddings & Cosine Similarity', 'Chunking Strategies for Documents', 'Vector Stores (Pinecone, pgvector, Chroma)', 'Hybrid Search (BM25 + Semantic)']],
      ['RAG & Context Engineering', ['Retrieval-Augmented Generation Pipelines', 'Reranking & Citation Grounding', 'Handling PDFs, Tables & Multimodal Inputs', 'Context Window Management']],
      ['AI Agents & Workflows', ['ReAct Loop & Tool Use', 'Multi-Step Agent Orchestration', 'Memory (Short-Term & Long-Term)', 'Human-in-the-Loop Guardrails']],
      ['Evaluation & Production', ['LLM-as-a-Judge & Regression Evals', 'Prompt Injection & Safety Defenses', 'Streaming UX & Caching', 'Observability & Cost Monitoring']]
    ]
  ),
  buildRoadmap(
    'data-analyst',
    'Data Analyst',
    'Role-Based',
    'Beginner to Intermediate',
    '10–14 weeks',
    'Turn raw business datasets into clear dashboards, SQL reports, and actionable insights.',
    'https://www.kaggle.com/learn',
    [
      ['Spreadsheets & Business Math', ['Excel / Google Sheets Formulas & Pivot Tables', 'Descriptive Statistics & KPIs', 'Data Cleaning Techniques', 'Business Metrics (CAC, LTV, Churn)']],
      ['SQL for Analytics', ['Joins, Aggregations & Subqueries', 'CTEs & Window Functions', 'Querying Analytical Warehouses', 'Data Quality Checks']],
      ['Python / R for Analysis', ['Pandas DataFrames & Merging', 'Exploratory Data Analysis', 'Matplotlib & Seaborn Charts', 'Jupyter Notebook Reporting']],
      ['BI Tools & Dashboards', ['Power BI / Tableau Data Modeling', 'Interactive Filters & Drill-Downs', 'Executive Storytelling with Data', 'Automated Report Refreshes']]
    ]
  ),
  buildRoadmap(
    'android',
    'Android Developer',
    'Role-Based',
    'Beginner to Advanced',
    '14–20 weeks',
    'Build modern native Android apps with Kotlin, Jetpack Compose, MVVM architecture, and Play Store publishing.',
    'https://developer.android.com/docs',
    [
      ['Kotlin Fundamentals', ['Kotlin Syntax, Null Safety & Data Classes', 'Coroutines & Flow', 'Android Studio & Gradle Setup', 'Git & App Manifest Basics']],
      ['UI with Jetpack Compose', ['Composables, State & Recomposition', 'Layouts, Lists & Material 3', 'Navigation Component', 'Animations & Dark Theme']],
      ['Architecture & Data', ['MVVM & Clean Architecture', 'ViewModel & StateFlow', 'Room Local Database', 'Retrofit / Ktor REST Networking']],
      ['Testing & Publishing', ['Dependency Injection (Hilt)', 'Unit & UI Testing', 'WorkManager & Push Notifications', 'Signing & Google Play Console']]
    ]
  ),
  buildRoadmap(
    'ios',
    'iOS Developer',
    'Role-Based',
    'Beginner to Advanced',
    '14–20 weeks',
    'Create polished Apple ecosystem apps using Swift, SwiftUI, Swift Concurrency, and App Store Connect.',
    'https://developer.apple.com/documentation/',
    [
      ['Swift Language', ['Optionals, Structs vs Classes & Protocols', 'Closures & Generics', 'Async/Await & Actors', 'Xcode & Swift Package Manager']],
      ['SwiftUI Interface Design', ['Views, Modifiers & Stacks', '@State, @Binding & @Observable', 'NavigationStack & Lists', 'Human Interface Guidelines']],
      ['Data & Networking', ['URLSession & Codable JSON', 'SwiftData / Core Data Persistence', 'Keychain & UserDefaults', 'Combine Basics']],
      ['Testing & Distribution', ['XCTest & UI Tests', 'Instruments Performance Profiling', 'TestFlight Beta Testing', 'App Store Review & Release']]
    ]
  ),
  buildRoadmap(
    'cyber-security',
    'Cyber Security',
    'Role-Based',
    'Intermediate to Advanced',
    '16–24 weeks',
    'Defend networks, applications, and cloud systems with networking, Linux, ethical hacking, and SIEM monitoring.',
    'https://owasp.org/',
    [
      ['IT & Networking Fundamentals', ['OSI & TCP/IP Models', 'DNS, HTTP, DHCP, ARP & Subnets', 'Firewalls, VPNs & Proxies', 'Wireshark Packet Analysis']],
      ['Operating Systems & Scripting', ['Linux Administration & Hardening', 'Windows Active Directory Basics', 'Bash & Python Security Scripting', 'Logs & System Internals']],
      ['Security Fundamentals', ['CIA Triad & Risk Management', 'Cryptography, Hashing & PKI', 'IAM, MFA & Zero Trust', 'Common Malware & Phishing Vectors']],
      ['Application & Web Security', ['OWASP Top 10 (XSS, SQLi, SSRF, IDOR)', 'Burp Suite & Proxy Intercepting', 'Secure Code Review', 'API & Auth Security']],
      ['Offensive & Defensive Operations', ['Reconnaissance (Nmap) & Vulnerability Scanning', 'SIEM & Log Correlation (Splunk/Wazuh)', 'Incident Response Lifecycle', 'CTF Practice (TryHackMe / Hack The Box)']]
    ]
  ),
  buildRoadmap(
    'blockchain',
    'Blockchain Developer',
    'Role-Based',
    'Intermediate to Advanced',
    '12–16 weeks',
    'Develop smart contracts, decentralized apps (dApps), and audited Web3 protocols.',
    'https://ethereum.org/en/developers/docs/',
    [
      ['Blockchain Fundamentals', ['Cryptographic Hashing & Merkle Trees', 'Consensus (PoW vs PoS)', 'Wallets, Keys & Transactions', 'EVM Architecture & Gas']],
      ['Smart Contracts (Solidity)', ['Solidity Data Types, Mappings & Events', 'Modifiers, Inheritance & Interfaces', 'ERC-20, ERC-721 & ERC-1155 Standards', 'OpenZeppelin Libraries']],
      ['Tooling & Testing', ['Hardhat & Foundry (Forge)', 'Local Nodes & Testnets', 'Unit & Fuzz Testing Contracts', 'Gas Optimization']],
      ['Security & dApp Frontend', ['Reentrancy, Overflow & Access Control Audits', 'ethers.js / viem & wagmi', 'IPFS Decentralized Storage', 'Indexing with The Graph']]
    ]
  ),
  buildRoadmap(
    'qa',
    'QA / Testing Engineer',
    'Role-Based',
    'Beginner to Intermediate',
    '8–12 weeks',
    'Ensure software reliability with manual testing methodologies, Playwright/Cypress automation, and API/load testing.',
    'https://playwright.dev/docs/intro',
    [
      ['QA Fundamentals', ['SDLC, STLC & Agile Testing', 'Test Plans, Test Cases & Bug Reports', 'Black-Box vs White-Box Testing', 'Regression, Smoke & Sanity Testing']],
      ['Programming for QA', ['JavaScript / Python / Java Basics', 'DOM Selectors (CSS & XPath)', 'Git & CI/CD Basics', 'Reading Server Logs & DevTools']],
      ['UI & API Automation', ['Playwright / Cypress / Selenium', 'Page Object Model (POM)', 'Postman & REST API Assertions', 'Mocking & Test Data Management']],
      ['Non-Functional Testing', ['Performance & Load Testing (k6 / JMeter)', 'Accessibility Testing (axe)', 'Security Smoke Checks', 'Integrating Tests in GitHub Actions']]
    ]
  ),
  buildRoadmap(
    'software-architect',
    'Software Architect',
    'Role-Based',
    'Advanced',
    '16–24 weeks',
    'Design resilient, scalable enterprise architectures, domain models, and distributed systems.',
    'https://roadmap.sh/software-architect',
    [
      ['Design Principles & Patterns', ['SOLID, DRY, KISS & YAGNI', 'GoF Creational, Structural & Behavioral Patterns', 'Domain-Driven Design (DDD)', 'Clean & Hexagonal Architecture']],
      ['Architectural Styles', ['Modular Monoliths', 'Microservices & Service Mesh', 'Event-Driven Architecture & CQRS', 'Serverless & Edge Patterns']],
      ['Distributed Systems', ['CAP Theorem & Consistency Models', 'Load Balancing & API Gateways', 'Distributed Caching & Sharding', 'Circuit Breakers, Retries & Idempotency']],
      ['Leadership & Governance', ['Architecture Decision Records (ADRs)', 'C4 Model Diagrams', 'Cost, Compliance & Security Tradeoffs', 'Technical Debt Management']]
    ]
  ),
  buildRoadmap(
    'game-developer',
    'Game Developer',
    'Role-Based',
    'Intermediate',
    '16–24 weeks',
    'Create 2D and 3D games covering math, physics, engines (Unity/Unreal/Godot), shaders, and gameplay loops.',
    'https://docs.godotengine.org/',
    [
      ['Game Math & Foundations', ['Vectors, Matrices & Dot/Cross Products', 'Quaternions & Rotations', 'Game Loop & Delta Time', 'C# (Unity) or C++ (Unreal) or GDScript']],
      ['Core Engine Workflows', ['Scenes, Prefabs & Components', 'Input Systems & Character Controllers', '2D/3D Physics, Colliders & Raycasting', 'UI, HUDs & Audio Systems']],
      ['Graphics & AI', ['Lighting, Materials & Shaders (GLSL/HLSL)', 'Animation State Machines', 'Pathfinding (A* & NavMesh)', 'Finite State Machines & Behavior Trees']],
      ['Polish & Shipping', ['Profiling FPS & Memory Optimization', 'Save Systems & Scene Loading', 'Playtesting & Game Feel', 'Publishing to itch.io / Steam']]
    ]
  ),
  buildRoadmap(
    'ux-design',
    'UX Design',
    'Role-Based',
    'Beginner to Intermediate',
    '10–14 weeks',
    'Craft intuitive, accessible digital products through user research, wireframing, Figma design systems, and usability testing.',
    'https://help.figma.com/',
    [
      ['UX Foundations', ['Human-Centered Design Process', 'Design Thinking & Double Diamond', 'Heuristics & Cognitive Psychology', 'Accessibility (WCAG 2.1)']],
      ['User Research & IA', ['User Interviews & Surveys', 'Personas & Journey Mapping', 'Information Architecture & User Flows', 'Competitive Audits']],
      ['Wireframing & UI in Figma', ['Low-Fidelity Wireframes', 'Auto Layout, Components & Variants', 'Typography, Color & Spacing Grids', 'Interactive Prototyping']],
      ['Testing & Handoff', ['Usability Testing & Synthesis', 'Design Systems & Tokens', 'Developer Handoff Specs', 'Building a Case-Study Portfolio']]
    ]
  ),
  buildRoadmap(
    'mlops',
    'MLOps Engineer',
    'Role-Based',
    'Advanced',
    '12–16 weeks',
    'Bridge machine learning and DevOps with reproducible pipelines, model registries, serving, and drift monitoring.',
    'https://mlflow.org/docs/latest/index.html',
    [
      ['ML & Software Foundations', ['Python Packaging & Clean ML Code', 'Git, DVC & Data Versioning', 'Linux & Docker for GPU Workloads', 'Cloud Storage & Compute']],
      ['Training Pipelines', ['Experiment Tracking (MLflow / W&B)', 'Workflow Orchestration (Airflow / Prefect)', 'Feature Stores (Feast)', 'Hyperparameter Tuning Automation']],
      ['Model Serving & Scaling', ['FastAPI / BentoML / Triton Inference', 'Batch vs Real-Time Inference', 'Kubernetes & Autoscaling', 'Model Quantization & ONNX']],
      ['Monitoring & Governance', ['Data & Concept Drift Detection', 'Shadow & Canary Model Rollouts', 'CI/CD/CT (Continuous Training)', 'Model Cards & Compliance']]
    ]
  ),
  buildRoadmap(
    'postgresql-dba',
    'PostgreSQL DBA',
    'Role-Based',
    'Intermediate to Advanced',
    '10–14 weeks',
    'Administer, tune, secure, and scale production PostgreSQL clusters.',
    'https://www.postgresql.org/docs/',
    [
      ['Architecture & Installation', ['Processes, Shared Buffers & WAL', 'Tablespaces, Schemas & Roles', 'psql CLI & Configuration (postgresql.conf)', 'pg_hba.conf Access Control']],
      ['Indexing & Query Tuning', ['B-Tree, GIN, GiST & BRIN Indexes', 'EXPLAIN (ANALYZE, BUFFERS)', 'VACUUM, Autovacuum & Bloat Control', 'Partitioning Large Tables']],
      ['High Availability & Backup', ['pg_dump & Point-in-Time Recovery (PITR)', 'Streaming Replication & Failover', 'Connection Pooling (PgBouncer)', 'Monitoring (pg_stat_statements)']]
    ]
  ),
  buildRoadmap(
    'product-manager',
    'Product Manager',
    'Role-Based',
    'Beginner to Intermediate',
    '8–12 weeks',
    'Lead product strategy, discovery, prioritization, PRDs, and metrics-driven execution.',
    'https://roadmap.sh/product-manager',
    [
      ['Product Discovery', ['Customer Interviews & Problem Validation', 'Market & Competitor Analysis', 'Value Proposition & Positioning', 'North Star Metric Definition']],
      ['Strategy & Prioritization', ['Roadmapping & OKRs', 'RICE, MoSCoW & Kano Frameworks', 'Writing Clear PRDs & User Stories', 'Working with Engineering & Design']],
      ['Execution & Growth', ['Agile Sprints & Release Planning', 'Analytics, Funnels & Retention', 'A/B Experimentation', 'Go-to-Market & Stakeholder Communication']]
    ]
  ),

  // -------------------- FRAMEWORKS & TOOLS (11) --------------------
  buildRoadmap(
    'react',
    'React',
    'Frameworks & Tools',
    'Beginner to Advanced',
    '8–12 weeks',
    'Master component composition, hooks, routing, state management, and performance in React.',
    'https://react.dev/',
    [
      ['React Core', ['JSX, Components & Props', 'Rendering Lists & Conditional UI', 'useState & Event Handling', 'Lifting State Up']],
      ['Hooks & Effects', ['useEffect & Cleanup Rules', 'useRef, useMemo & useCallback', 'Custom Hooks', 'Context API']],
      ['Ecosystem & Data', ['React Router Navigation', 'TanStack Query (Server State)', 'Zustand / Redux Toolkit', 'Forms (React Hook Form + Zod)']],
      ['Testing & Performance', ['React DevTools Profiler', 'Code Splitting & Suspense', 'React Testing Library', 'TypeScript with React']]
    ]
  ),
  buildRoadmap(
    'nextjs',
    'Next.js',
    'Frameworks & Tools',
    'Intermediate',
    '6–8 weeks',
    'Build full-stack React apps with App Router, Server Components, Server Actions, and edge caching.',
    'https://nextjs.org/docs',
    [
      ['App Router Fundamentals', ['File-Based Routing, Layouts & Templates', 'Server vs Client Components', 'Dynamic & Parallel Routes', 'Loading & Error Boundaries']],
      ['Data Fetching & Rendering', ['SSR, SSG & Incremental Static Regeneration', 'Caching & Revalidation', 'Server Actions & Form Mutations', 'Route Handlers (API Routes)']],
      ['Production & Optimization', ['next/image & next/font', 'Metadata & Dynamic SEO', 'Middleware & Auth Integration', 'Deploying to Vercel / Docker']]
    ]
  ),
  buildRoadmap(
    'vue',
    'Vue.js',
    'Frameworks & Tools',
    'Beginner to Intermediate',
    '6–8 weeks',
    'Build reactive web interfaces with Vue 3 Composition API, Pinia, and Nuxt.',
    'https://vuejs.org/guide/',
    [
      ['Vue 3 Fundamentals', ['Single File Components (SFC)', 'Template Syntax & Directives', 'ref, reactive & computed', 'Props, Emits & Slots']],
      ['Composition API & Routing', ['Lifecycle Hooks & Watchers', 'Composables for Reusable Logic', 'Vue Router', 'Pinia State Management']],
      ['Ecosystem & Testing', ['TypeScript with Vue', 'Vitest & Vue Test Utils', 'Nuxt.js SSR Basics', 'Performance & Deployment']]
    ]
  ),
  buildRoadmap(
    'angular',
    'Angular',
    'Frameworks & Tools',
    'Intermediate',
    '8–12 weeks',
    'Enterprise-grade frontend applications with TypeScript, Standalone Components, Signals, and RxJS.',
    'https://angular.dev/',
    [
      ['Angular Core', ['CLI, Standalone Components & Templates', 'Data Binding & Control Flow (@if, @for)', 'Signals & Computed State', 'Dependency Injection & Services']],
      ['Routing, Forms & RxJS', ['Angular Router & Route Guards', 'Reactive Forms & Custom Validators', 'Observables, Subjects & Pipes', 'HttpClient & Interceptors']],
      ['Architecture & Testing', ['Lazy Loading & Deferrable Views', 'NgRx / SignalStore', 'Jasmine / Jest Testing', 'SSR & Hydration']]
    ]
  ),
  buildRoadmap(
    'nodejs',
    'Node.js',
    'Frameworks & Tools',
    'Beginner to Advanced',
    '8–10 weeks',
    'Server-side JavaScript runtime: event loop, Express/Fastify APIs, streams, databases, and scaling.',
    'https://nodejs.org/en/docs',
    [
      ['Node Core Internals', ['V8, libuv & Event Loop Phases', 'CommonJS vs ES Modules', 'fs, path, events & Buffers', 'Streams & Backpressure']],
      ['Web Frameworks & APIs', ['Express / Fastify / NestJS', 'Middleware & Error Handling', 'Validation (Zod / Joi)', 'JWT & Passport / Lucia Auth']],
      ['Databases & Production', ['PostgreSQL / MongoDB Drivers & Prisma', 'WebSockets (Socket.io)', 'Clustering, PM2 & Logging', 'Security Headers (Helmet) & Testing']]
    ]
  ),
  buildRoadmap(
    'spring-boot',
    'Spring Boot',
    'Frameworks & Tools',
    'Intermediate to Advanced',
    '10–14 weeks',
    'Build production Java microservices with Spring Core, Spring Data JPA, Spring Security, and Actuator.',
    'https://spring.io/projects/spring-boot',
    [
      ['Spring Core & Boot', ['IoC Container & Dependency Injection', 'Auto-Configuration & Profiles', 'REST Controllers & Validation', 'Global Exception Handling']],
      ['Data & Persistence', ['Spring Data JPA & Hibernate', 'Entity Relationships & Transactions', 'Flyway / Liquibase Migrations', 'Pagination & Custom Queries']],
      ['Security & Microservices', ['Spring Security & JWT / OAuth2', 'Spring Boot Actuator & Metrics', 'Testing (@WebMvcTest, Testcontainers)', 'Docker & Cloud Deployment']]
    ]
  ),
  buildRoadmap(
    'flutter',
    'Flutter',
    'Frameworks & Tools',
    'Beginner to Intermediate',
    '10–12 weeks',
    'Cross-platform mobile, web, and desktop apps from a single Dart codebase.',
    'https://docs.flutter.dev/',
    [
      ['Dart & Widget Basics', ['Dart Null Safety & Async/Await', 'Stateless vs Stateful Widgets', 'Layout Widgets (Row, Column, Stack)', 'Theming & Assets']],
      ['Navigation & State', ['GoRouter Navigation', 'Provider / Riverpod / Bloc', 'Forms & Animations', 'Responsive Layouts']],
      ['Backend & Release', ['REST APIs (Dio) & JSON Serialization', 'Local Storage (Hive / SQLite)', 'Firebase Auth & Firestore', 'Building APK / IPA Releases']]
    ]
  ),
  buildRoadmap(
    'docker',
    'Docker',
    'Frameworks & Tools',
    'Beginner to Intermediate',
    '3–5 weeks',
    'Package, ship, and run consistent containerized applications anywhere.',
    'https://docs.docker.com/',
    [
      ['Container Basics', ['Containers vs Virtual Machines', 'Docker CLI (run, ps, logs, exec)', 'Images, Layers & Registries', 'Port Mapping & Env Variables']],
      ['Dockerfiles & Storage', ['Writing Optimized Dockerfiles', 'Multi-Stage Builds & .dockerignore', 'Volumes & Bind Mounts', 'Bridge & Host Networking']],
      ['Compose & Security', ['Docker Compose Multi-Service Stacks', 'Healthchecks & Resource Limits', 'Non-Root Users & Image Scanning', 'Pushing to Docker Hub / GHCR']]
    ]
  ),
  buildRoadmap(
    'kubernetes',
    'Kubernetes',
    'Frameworks & Tools',
    'Advanced',
    '8–12 weeks',
    'Orchestrate resilient, auto-scaling containerized workloads in production.',
    'https://kubernetes.io/docs/',
    [
      ['Cluster Architecture', ['Control Plane (API Server, etcd, Scheduler)', 'Worker Nodes (kubelet, kube-proxy)', 'kubectl & Local Clusters (kind / minikube)', 'Namespaces & Labels']],
      ['Core Workloads', ['Pods, ReplicaSets & Deployments', 'Services (ClusterIP, NodePort, LoadBalancer)', 'ConfigMaps & Secrets', 'Probes (Liveness & Readiness)']],
      ['Storage, Ingress & Scaling', ['PersistentVolumes & StatefulSets', 'Ingress Controllers & TLS', 'Horizontal Pod Autoscaler (HPA)', 'RBAC, Helm & Monitoring']]
    ]
  ),
  buildRoadmap(
    'linux',
    'Linux',
    'Frameworks & Tools',
    'Beginner to Intermediate',
    '6–8 weeks',
    'Command-line fluency, permissions, networking, processes, and shell scripting for developers.',
    'https://linuxjourney.com/',
    [
      ['Navigation & Filesystem', ['Directory Hierarchy (/etc, /var, /home)', 'File Ops (ls, cp, mv, rm, find, grep)', 'Permissions (chmod, chown, sudo)', 'Pipes, Redirection & Text Tools (awk, sed)']],
      ['Processes & Services', ['ps, top, htop & kill Signals', 'systemd Services & journalctl Logs', 'Cron Jobs & Package Managers (apt/dnf)', 'Disk Usage (df, du) & Archiving (tar)']],
      ['Networking & Scripting', ['SSH Keys, scp & rsync', 'ip, ss, curl, dig & Firewalls (ufw)', 'Bash Variables, Loops & Functions', 'Automating Dev Tasks']]
    ]
  ),
  buildRoadmap(
    'git-github',
    'Git & GitHub',
    'Frameworks & Tools',
    'Beginner',
    '2–3 weeks',
    'Version control mastery for solo projects, team pull requests, and open-source collaboration.',
    'https://git-scm.com/doc',
    [
      ['Git Fundamentals', ['git init, status, add, commit & log', '.gitignore & Staging Area', 'git diff, restore & reset', 'SSH Setup with GitHub']],
      ['Branching & Merging', ['Creating & Switching Branches', 'Fast-Forward vs 3-Way Merge', 'Resolving Merge Conflicts', 'Interactive Rebase & Cherry-Pick']],
      ['Collaboration & Workflows', ['Pull Requests & Code Reviews', 'Forking & Open-Source Contributions', 'Git Stash & Tagging Releases', 'GitHub Actions Basics']]
    ]
  ),

  // -------------------- CS & ARCHITECTURE (2) --------------------
  buildRoadmap(
    'dsa',
    'Data Structures & Algorithms (DSA)',
    'CS & Architecture',
    'Beginner to Advanced',
    '14–20 weeks',
    'Build rock-solid problem-solving skills for coding interviews and efficient software engineering.',
    'https://cp-algorithms.com/',
    [
      ['Complexity & Linear Structures', ['Big-O Time & Space Complexity', 'Arrays, Strings & Two Pointers', 'Sliding Window & Prefix Sums', 'Linked Lists (Singly & Doubly)']],
      ['Stacks, Queues & Hashing', ['Monotonic Stacks & Queues', 'Hash Maps & Hash Sets', 'Collision Resolution Concepts', 'Frequency Counting Patterns']],
      ['Sorting, Searching & Recursion', ['Binary Search & Search on Answer', 'Merge Sort & Quick Sort', 'Recursion & Backtracking', 'Divide & Conquer']],
      ['Trees & Heaps', ['Binary Trees & Traversals (BFS/DFS)', 'Binary Search Trees (BST)', 'Heaps / Priority Queues', 'Tries & Segment Trees']],
      ['Graphs & Dynamic Programming', ['Graph Representations, BFS & DFS', 'Shortest Paths (Dijkstra, Bellman-Ford)', 'Union-Find (DSU) & Topological Sort', '1D/2D Dynamic Programming & Memoization']]
    ]
  ),
  buildRoadmap(
    'system-design',
    'System Design & Computer Science',
    'CS & Architecture',
    'Intermediate to Advanced',
    '10–14 weeks',
    'Learn how large-scale distributed systems work alongside core CS fundamentals (OS, DBMS, Networks).',
    'https://roadmap.sh/system-design',
    [
      ['Core CS Foundations', ['Operating Systems (Processes, Threads, Virtual Memory)', 'Computer Networks (TCP, UDP, HTTP/3, DNS)', 'DBMS Internals (B+ Trees, ACID, WAL)', 'Concurrency, Locks & Deadlocks']],
      ['Scaling Building Blocks', ['Vertical vs Horizontal Scaling', 'Load Balancers & Reverse Proxies', 'CDNs & Edge Caching', 'Database Replication & Sharding']],
      ['Caching & Async Systems', ['Cache-Aside, Write-Through & Eviction (LRU)', 'Message Queues & Pub/Sub', 'Rate Limiting Algorithms', 'Consistent Hashing']],
      ['Real-World Design Case Studies', ['URL Shortener & Pastebin', 'Real-Time Chat & Notification System', 'News Feed & Video Streaming', 'Search Autocomplete & Distributed File Storage']]
    ]
  )
];

// ============================================================================
// DEFAULT & DEMO DATA STRUCTURES
// ============================================================================
const EMPTY_PROFILE = {
  fullName: '',
  email: '',
  country: 'India',
  language: 'English',
  college: '',
  degree: 'B.Tech',
  branch: 'Computer Science',
  academicYear: '2nd Year',
  semester: '3rd Semester',
  graduationYear: '2028',
  skills: [],
  interests: [],
  targetCareer: '',
  dreamJob: '',
  preferredIndustry: 'Technology / AI',
  futureSkills: '',
  internshipGoal: 'Summer Internship',
  hoursPerDay: 2,
  daysPerWeek: 6,
  availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  preferredStudyTime: 'Evening (6 PM - 9 PM)',
  learningStyle: ['Hands-on coding', 'Projects', 'Video learning'],
  roadmapDuration: '12 weeks',
  documents: []
};

const DEMO_DATA = {
  isDemo: true,
  onboardingComplete: true,
  activeRoadmapId: 'ai-data-scientist',
  roadmapProgress: {
    'ai-data-scientist-m0': 'done',
    'ai-data-scientist-m0-s0': 'done',
    'ai-data-scientist-m0-s1': 'done',
    'ai-data-scientist-m1-s0': 'done',
    'ai-data-scientist-m1-s1': 'in-progress',
    'c-language-m0': 'done',
    'c-language-m0-s0': 'done',
    'c-language-m1': 'done',
    'c-language-m2': 'in-progress'
  },
  profile: {
    fullName: 'Bharath Reddy',
    email: 'bharath.demo@pathpilot.ai',
    country: 'India',
    language: 'English',
    college: 'Demo Institute of Technology',
    degree: 'B.Tech',
    branch: 'Computer Science & Engineering',
    academicYear: '2nd Year',
    semester: '3rd Semester',
    graduationYear: '2028',
    skills: [
      { name: 'Python', level: 'Beginner', verified: true, score: 75 },
      { name: 'C Programming', level: 'Intermediate', verified: false },
      { name: 'Basic Mathematics', level: 'Beginner', verified: false },
      { name: 'HTML & CSS', level: 'Beginner', verified: false }
    ],
    interests: ['Artificial Intelligence', 'Machine Learning', 'Problem Solving', 'Data Science'],
    targetCareer: 'AI/ML Engineer',
    dreamJob: 'Machine Learning Engineer at a Product Tech Company',
    preferredIndustry: 'AI & Deep Tech',
    futureSkills: 'PyTorch, Scikit-Learn, Linear Algebra, MLOps',
    internshipGoal: 'AI/ML Summer Internship after 3rd Year',
    hoursPerDay: 2,
    daysPerWeek: 6,
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    preferredStudyTime: 'Evening (7 PM - 9 PM)',
    learningStyle: ['Hands-on coding', 'Projects', 'Video learning'],
    roadmapDuration: '12 weeks',
    documents: [
      {
        id: 'doc-1',
        name: 'BTech_CSE_Sem3_Syllabus.pdf',
        type: 'Semester Syllabus',
        size: '420 KB',
        uploadedAt: 'Demo Upload',
        extractedSummary: 'Covers Data Structures in C, Discrete Mathematics, and Python Lab.'
      }
    ]
  },
  savedCareers: ['AI/ML Engineer', 'Data Scientist'],
  careerRecommendations: [
    {
      title: 'AI/ML Engineer',
      overview: 'Design, build, and deploy machine learning models and intelligent systems into production.',
      matchReason: 'Strong alignment with your B.Tech CSE background, Python foundation, and interest in AI & problem solving.',
      requiredSkills: ['Python', 'Statistics', 'Linear Algebra', 'NumPy & Pandas', 'Scikit-Learn', 'Deep Learning', 'Git'],
      difficulty: 'Intermediate to Advanced',
      prerequisites: ['Python Fundamentals', 'Basic Calculus & Linear Algebra'],
      exampleProjects: ['Spam Email Classifier', 'House Price Predictor', 'Resume Matcher NLP App']
    },
    {
      title: 'Data Scientist',
      overview: 'Analyze complex datasets, build predictive statistical models, and communicate data-driven insights.',
      matchReason: 'Fits your math and Python starting point with a strong emphasis on analytical problem solving.',
      requiredSkills: ['Python', 'SQL', 'Statistics', 'Data Visualization', 'Machine Learning', 'EDA'],
      difficulty: 'Intermediate',
      prerequisites: ['Python', 'Basic Statistics', 'SQL Basics'],
      exampleProjects: ['Customer Churn Analysis', 'E-commerce Sales Forecasting']
    },
    {
      title: 'Full Stack Developer',
      overview: 'Build complete web applications spanning frontend interfaces, backend APIs, and databases.',
      matchReason: 'Leverages your HTML/CSS familiarity and C/Python programming logic for rapid product building.',
      requiredSkills: ['JavaScript', 'React', 'Node.js', 'SQL/NoSQL', 'REST APIs', 'Git'],
      difficulty: 'Beginner to Intermediate',
      prerequisites: ['HTML/CSS', 'Programming Fundamentals'],
      exampleProjects: ['Student Study Tracker SaaS', 'Campus Event Portal']
    }
  ],
  skillGapReport: {
    targetCareer: 'AI/ML Engineer',
    youHave: ['Python (Beginner)', 'C Programming (Intermediate)', 'Basic Mathematics (Beginner)'],
    needsImprovement: ['Python Data Manipulation (NumPy/Pandas)', 'Linear Algebra & Probability'],
    missingSkills: ['Data Analysis & EDA', 'Scikit-Learn & Core ML', 'Model Evaluation', 'Git & Deployment'],
    prerequisites: ['Python Functions & OOP', 'Matrix Operations & Descriptive Statistics'],
    priorityOrder: [
      { skill: 'Python for Data Science', priority: 'High', reason: 'Foundation for all ML workflows' },
      { skill: 'Statistics & Linear Algebra', priority: 'High', reason: 'Essential to understand how ML models learn' },
      { skill: 'Data Analysis (Pandas/Matplotlib)', priority: 'Medium', reason: 'Required to clean and explore real datasets' },
      { skill: 'Core Machine Learning', priority: 'Medium', reason: 'Build regression, classification, and clustering models' }
    ]
  },
  roadmap: {
    id: 'rm-demo-1',
    title: 'AI/ML Engineer',
    inputSummary: 'AI/ML Engineer · Python, basic maths · 12 hrs/week · 12 weeks',
    duration: '12 weeks',
    hoursPerWeek: 12,
    status: 'active',
    phases: [
      {
        id: 'p1',
        timeline: 'Weeks 1–3',
        focus: 'Python and mathematics',
        activity: 'Practise Python and maths fundamentals',
        objectives: ['Master Python lists, dicts, functions, and NumPy', 'Review vectors, matrices, mean, variance, and probability'],
        tasks: [
          { id: 't1', title: 'Python Data Structures & Functions Practice', done: true },
          { id: 't2', title: 'NumPy Arrays & Vectorized Operations', done: true },
          { id: 't3', title: 'Linear Algebra: Vectors, Matrices & Dot Products', done: false },
          { id: 't4', title: 'Descriptive Statistics & Probability Basics', done: false }
        ]
      },
      {
        id: 'p2',
        timeline: 'Weeks 4–6',
        focus: 'Data analysis',
        activity: 'Work with datasets and explore them',
        objectives: ['Clean messy CSV datasets with Pandas', 'Create visual insights with Matplotlib & Seaborn'],
        tasks: [
          { id: 't5', title: 'Pandas DataFrames, Filtering & Grouping', done: false },
          { id: 't6', title: 'Handling Missing Values & Outliers', done: false },
          { id: 't7', title: 'Exploratory Data Analysis (EDA) on Kaggle Dataset', done: false }
        ]
      },
      {
        id: 'p3',
        timeline: 'Weeks 7–9',
        focus: 'Machine learning',
        activity: 'Learn core ML concepts, build a basic model',
        objectives: ['Understand supervised vs unsupervised learning', 'Train and evaluate Scikit-Learn models'],
        tasks: [
          { id: 't8', title: 'Linear & Logistic Regression from Scratch + Sklearn', done: false },
          { id: 't9', title: 'Decision Trees, Random Forests & Cross-Validation', done: false },
          { id: 't10', title: 'Model Evaluation Metrics (Precision, Recall, F1, RMSE)', done: false }
        ]
      },
      {
        id: 'p4',
        timeline: 'Weeks 10–12',
        focus: 'Practical application',
        activity: 'Build and document an end-to-end project',
        objectives: ['Ship a portfolio-ready ML project with clean README', 'Deploy model via Streamlit or FastAPI'],
        tasks: [
          { id: 't11', title: 'End-to-End ML Project: Data Pipeline & Model Training', done: false },
          { id: 't12', title: 'Deploy Interactive Demo & Publish on GitHub', done: false }
        ]
      }
    ]
  },
  plannerTasks: [
    { id: 'pt1', day: 'Mon', time: '7:00 PM - 9:00 PM', title: 'Python Data Structures & List Comprehensions', category: 'Roadmap', status: 'completed' },
    { id: 'pt2', day: 'Tue', time: '7:00 PM - 9:00 PM', title: 'NumPy Array Indexing & Broadcasting', category: 'Roadmap', status: 'completed' },
    { id: 'pt3', day: 'Wed', time: '7:00 PM - 9:00 PM', title: 'Linear Algebra: Matrix Multiplication Practice', category: 'Roadmap', status: 'upcoming' },
    { id: 'pt4', day: 'Thu', time: '7:00 PM - 9:00 PM', title: 'Probability & Distributions Concepts', category: 'Roadmap', status: 'upcoming' },
    { id: 'pt5', day: 'Fri', time: '7:00 PM - 9:00 PM', title: 'Hands-on Coding: Mini Data Cleaning Script', category: 'Practice', status: 'upcoming' },
    { id: 'pt6', day: 'Sat', time: '10:00 AM - 12:00 PM', title: 'Weekly Revision & Quiz Checkpoint', category: 'Revision', status: 'upcoming' }
  ],
  assessments: [
    {
      id: 'a1',
      skill: 'Python',
      score: 75,
      total: 4,
      correct: 3,
      level: 'Beginner-Intermediate',
      date: 'Demo Session',
      strengths: ['Syntax & Loops', 'Lists & Dictionaries'],
      improvements: ['List Comprehensions', 'OOP Basics']
    }
  ],
  projects: [
    {
      id: 'proj1',
      name: 'Student Exam Score Predictor',
      level: 'Beginner',
      career: 'AI/ML Engineer',
      problem: 'Predict student final scores based on study hours, attendance, and past quiz performance.',
      stack: ['Python', 'Pandas', 'Scikit-Learn', 'Matplotlib'],
      status: 'in-progress',
      githubUrl: '',
      milestones: [
        { id: 'm1', text: 'Load and inspect dataset with Pandas', done: true },
        { id: 'm2', text: 'Visualize correlations with Matplotlib', done: false },
        { id: 'm3', text: 'Train Linear Regression model and compute RMSE', done: false }
      ]
    },
    {
      id: 'proj2',
      name: 'Spam SMS & Email Classifier',
      level: 'Intermediate',
      career: 'AI/ML Engineer',
      problem: 'Build an NLP text classification pipeline to detect spam messages with high precision.',
      stack: ['Python', 'TF-IDF', 'Naive Bayes', 'Streamlit'],
      status: 'saved',
      githubUrl: '',
      milestones: [
        { id: 'm4', text: 'Preprocess and tokenize text data', done: false },
        { id: 'm5', text: 'Train Naive Bayes & Logistic Regression models', done: false },
        { id: 'm6', text: 'Build interactive Streamlit web UI', done: false }
      ]
    },
    {
      id: 'proj3',
      name: 'End-to-End Resume Skill Matcher',
      level: 'Advanced',
      career: 'AI/ML Engineer',
      problem: 'Compare student resumes against job descriptions using embeddings and highlight missing skills.',
      stack: ['Python', 'FastAPI', 'Sentence Transformers', 'React'],
      status: 'not-started',
      githubUrl: '',
      milestones: [
        { id: 'm7', text: 'Extract text from PDF resumes', done: false },
        { id: 'm8', text: 'Compute cosine similarity scores', done: false },
        { id: 'm9', text: 'Deploy API and document architecture on GitHub', done: false }
      ]
    }
  ],
  resources: [
    { id: 'r1', name: 'Python Official Documentation', topic: 'Python', level: 'Beginner', type: 'Documentation', url: 'https://docs.python.org/3/tutorial/', saved: true, reason: 'Authoritative reference for core Python syntax and standard library.' },
    { id: 'r2', name: 'NumPy Quickstart Guide', topic: 'Data Analysis', level: 'Beginner', type: 'Documentation', url: 'https://numpy.org/doc/stable/user/quickstart.html', saved: true, reason: 'Essential for array computing in ML.' },
    { id: 'r3', name: 'Scikit-Learn User Guide', topic: 'Machine Learning', level: 'Intermediate', type: 'Documentation', url: 'https://scikit-learn.org/stable/user_guide.html', saved: false, reason: 'Clear explanations and code examples for classical ML algorithms.' },
    { id: 'r4', name: 'Kaggle Learn Micro-Courses', topic: 'Data Science & ML', level: 'Beginner', type: 'Interactive Practice', url: 'https://www.kaggle.com/learn', saved: true, reason: 'Hands-on notebooks for Python, Pandas, and Intro to ML.' },
    { id: 'r5', name: '3Blue1Brown: Essence of Linear Algebra', topic: 'Mathematics', level: 'Beginner', type: 'Video Series', url: 'https://www.3blue1brown.com/topics/linear-algebra', saved: false, reason: 'Best visual intuition for vectors, matrices, and transformations.' },
    { id: 'r6', name: 'MDN Web Docs', topic: 'Web Development', level: 'Beginner', type: 'Documentation', url: 'https://developer.mozilla.org/', saved: false, reason: 'Gold standard documentation for HTML, CSS, and JavaScript.' }
  ],
  learningSessions: [
    { id: 'ls1', date: 'Mon', topic: 'Python Data Structures', hours: 2, notes: 'Practised lists, tuples, and dictionaries.' },
    { id: 'ls2', date: 'Tue', topic: 'NumPy Arrays', hours: 2, notes: 'Completed array slicing exercises.' }
  ],
  careerPrepChecklist: [
    { id: 'cp1', category: 'Resume', text: 'Add GitHub & LinkedIn links with clean 1-page ATS format', done: true },
    { id: 'cp2', category: 'Portfolio', text: 'Pin top 3 repositories with architecture diagrams & READMEs', done: false },
    { id: 'cp3', category: 'Internship', text: 'Prepare 2-minute elevator pitch covering your ML project', done: false },
    { id: 'cp4', category: 'Technical Interview', text: 'Review 20 core Python & Statistics interview questions', done: false }
  ],
  chatHistory: [
    {
      role: 'assistant',
      text: "Hi Bharath! I'm your PathPilot AI Career Assistant. I have your 2nd Year B.Tech CSE profile and 12-week AI/ML Engineer roadmap loaded. Ask me what to study today, how to adjust your schedule, or for practice questions!"
    }
  ],
  notifications: [
    { id: 'n1', title: 'Roadmap Ready', text: 'Your 12-week AI/ML Engineer roadmap is active.', read: false },
    { id: 'n2', title: 'Study Reminder', text: 'Scheduled 2 hrs today: Linear Algebra Practice.', read: false }
  ],
  preferences: {
    emailNotifications: true,
    studyReminders: true,
    weeklyDigest: true
  }
};

const NEW_USER_STATE = (name, email, college) => ({
  isDemo: false,
  onboardingComplete: false,
  activeRoadmapId: 'frontend',
  roadmapProgress: {},
  profile: {
    ...EMPTY_PROFILE,
    fullName: name || '',
    email: email || '',
    college: college || ''
  },
  savedCareers: [],
  careerRecommendations: [],
  skillGapReport: null,
  roadmap: null,
  plannerTasks: [],
  assessments: [],
  projects: [],
  resources: DEMO_DATA.resources.map(r => ({ ...r, saved: false })),
  learningSessions: [],
  careerPrepChecklist: DEMO_DATA.careerPrepChecklist.map(c => ({ ...c, done: false })),
  chatHistory: [
    {
      role: 'assistant',
      text: `Welcome ${name || 'there'}! Complete your onboarding or ask me anything about careers, skills, or your learning roadmap.`
    }
  ],
  notifications: [],
  preferences: {
    emailNotifications: true,
    studyReminders: true,
    weeklyDigest: false
  }
});

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Auth & Routing State
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [view, setView] = useState('landing'); // landing | explore-roadmaps | login | signup | onboarding | app
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // App Data State
  const [userData, setUserData] = useState(null);
  const [guestRoadmapProgress, setGuestRoadmapProgress] = useState({});
  const [pendingAiPrompt, setPendingAiPrompt] = useState('');
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // 1. Initialize Firebase Auth (RULE 3: Auth Before Queries)
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth init warning:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
    });
    return () => unsub();
  }, []);

  // 2. Sync user data from Firestore when authenticated (RULE 1 & 2)
  useEffect(() => {
    if (!db || !firebaseUser) return;
    const docRef = doc(db, 'artifacts', appId, 'users', firebaseUser.uid, 'pathpilot', 'state');
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data && data.profile && !userData) {
            setUserData(data);
          }
        }
      },
      (err) => {
        console.warn('Firestore snapshot error:', err);
      }
    );
    return () => unsub();
  }, [firebaseUser]);

  // Persist updates to Firestore
  const updateUserData = (updater) => {
    setUserData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (db && firebaseUser && next && !next.isDemo) {
        const docRef = doc(db, 'artifacts', appId, 'users', firebaseUser.uid, 'pathpilot', 'state');
        setDoc(docRef, next, { merge: true }).catch((e) => console.warn('Save error:', e));
      }
      return next;
    });
  };

  // Start Demo Mode
  const launchDemo = () => {
    setUserData(JSON.parse(JSON.stringify(DEMO_DATA)));
    setView('app');
    setActiveTab('dashboard');
    showToast('Hackathon Demo Mode loaded! All demo data is clearly labelled.');
  };

  // Logout
  const handleLogout = () => {
    setView('landing');
    setActiveTab('dashboard');
    showToast('Logged out successfully.');
  };

  // Delete Account
  const handleDeleteAccount = async () => {
    if (db && firebaseUser) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', firebaseUser.uid, 'pathpilot', 'state'));
      } catch (e) {
        console.warn(e);
      }
    }
    setUserData(null);
    setView('landing');
    setConfirmModal(null);
    showToast('Account and saved data deleted.');
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1E1E1E] font-sans antialiased selection:bg-amber-200 selection:text-[#1E1E1E]">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${
          toast.type === 'error'
            ? 'bg-red-50 border-red-200 text-red-800'
            : 'bg-[#1E1E1E] border-neutral-700 text-white'
        }`}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4 text-red-500" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Custom Confirm Modal (No window.confirm) */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-neutral-200">
            <h3 className="text-lg font-bold text-[#1E1E1E] mb-2">{confirmModal.title}</h3>
            <p className="text-sm text-neutral-600 mb-6">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-neutral-700 hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-600 text-white hover:bg-red-700"
              >
                {confirmModal.confirmText || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Views */}
      {view === 'landing' && (
        <LandingPage
          onGetStarted={() => setView('signup')}
          onLogin={() => setView('login')}
          onDemo={launchDemo}
          onExploreRoadmaps={() => setView('explore-roadmaps')}
          hasSession={Boolean(userData && userData.onboardingComplete)}
          onResumeSession={() => setView('app')}
        />
      )}

      {view === 'explore-roadmaps' && (
        <div className="min-h-screen bg-[#F8F7F4] flex flex-col">
          <header className="sticky top-0 z-30 bg-[#F8F7F4]/95 backdrop-blur-md border-b border-neutral-200 px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setView('landing')} className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-[#1E1E1E]">
                <ChevronLeft className="w-4 h-4" /> Home
              </button>
              <div className="h-4 w-px bg-neutral-300" />
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#1E1E1E] flex items-center justify-center">
                  <Compass className="w-4 h-4 text-amber-400" />
                </div>
                <span className="font-bold text-sm sm:text-base">PathPilot <span className="text-amber-600">Roadmaps</span></span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={launchDemo} className="px-3.5 py-2 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400">
                Try Demo
              </button>
              <button onClick={() => setView('signup')} className="px-3.5 py-2 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800">
                Sign Up to Save
              </button>
            </div>
          </header>
          <main className="max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8 flex-1">
            <RoadmapsHubPage
              userData={{
                profile: EMPTY_PROFILE,
                roadmapProgress: guestRoadmapProgress,
                activeRoadmapId: null,
                roadmap: null
              }}
              updateUserData={(updater) => {
                setGuestRoadmapProgress((prev) => {
                  const nextObj = typeof updater === 'function' ? updater({ roadmapProgress: prev, profile: EMPTY_PROFILE }) : updater;
                  return nextObj.roadmapProgress || prev;
                });
              }}
              setActiveTab={() => setView('signup')}
              onAskAiTopic={() => {
                showToast('Sign up or click Try Demo to chat with the AI Assistant!');
                launchDemo();
              }}
              showToast={showToast}
              isPublicPreview
            />
          </main>
        </div>
      )}

      {(view === 'login' || view === 'signup') && (
        <AuthScreen
          mode={view}
          setMode={setView}
          onBack={() => setView('landing')}
          onDemo={launchDemo}
          onAuthSuccess={(mode, form) => {
            if (mode === 'signup') {
              const fresh = NEW_USER_STATE(form.fullName, form.email, form.college);
              updateUserData(fresh);
              setView('onboarding');
              showToast('Account created! Let’s personalize your profile.');
            } else {
              if (userData && userData.profile?.email === form.email) {
                setView(userData.onboardingComplete ? 'app' : 'onboarding');
                showToast(`Welcome back, ${userData.profile.fullName || 'Student'}!`);
              } else {
                const fresh = NEW_USER_STATE(form.email.split('@')[0], form.email, '');
                updateUserData(fresh);
                setView('onboarding');
                showToast('Signed in! Complete your profile to unlock AI roadmaps.');
              }
            }
          }}
        />
      )}

      {view === 'onboarding' && userData && (
        <OnboardingWizard
          userData={userData}
          updateUserData={updateUserData}
          onComplete={() => {
            updateUserData((prev) => ({ ...prev, onboardingComplete: true }));
            setView('app');
            setActiveTab('dashboard');
            showToast('Profile saved! Welcome to your PathPilot AI dashboard.');
          }}
          showToast={showToast}
        />
      )}

      {view === 'app' && userData && (
        <DashboardShell
          userData={userData}
          updateUserData={updateUserData}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          pendingAiPrompt={pendingAiPrompt}
          setPendingAiPrompt={setPendingAiPrompt}
          onLogout={handleLogout}
          onDeleteAccount={() =>
            setConfirmModal({
              title: 'Delete Account & Data?',
              message: 'This will permanently remove your profile, roadmaps, uploaded documents, and progress logs.',
              confirmText: 'Delete Permanently',
              onConfirm: handleDeleteAccount
            })
          }
          showToast={showToast}
        />
      )}
    </div>
  );
}

// ============================================================================
// 1. LANDING PAGE
// ============================================================================
function LandingPage({ onGetStarted, onLogin, onDemo, onExploreRoadmaps, hasSession, onResumeSession }) {
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      q: 'How is PathPilot AI different from a generic chatbot?',
      a: 'Instead of unorganized chat walls, PathPilot AI structures your education, skills, uploaded syllabus/resume, and weekly study hours into interactive dashboards, skill-gap diagnostics, a slide-style roadmap table, and a daily study planner.'
    },
    {
      q: 'Does it work for any engineering branch or career goal?',
      a: 'Yes. Whether you are aiming for AI/ML, Full Stack Development, Cybersecurity, Cloud/DevOps, or UI/UX, the AI dynamically adapts your skill gap and weekly roadmap to your exact goal and time.'
    },
    {
      q: 'Are my uploaded resumes and timetables private?',
      a: 'Yes. Your documents and profile data are scoped strictly to your own account, and AI-extracted details are always shown to you for review before saving.'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-[#F8F7F4]/90 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1E1E1E] flex items-center justify-center shadow-sm">
              <Compass className="w-5 h-5 text-amber-400" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[#1E1E1E]">
              PathPilot <span className="text-amber-600">AI</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-600">
            <a href="#how-it-works" className="hover:text-[#1E1E1E] transition-colors">How it Works</a>
            <a href="#features" className="hover:text-[#1E1E1E] transition-colors">Features</a>
            <a href="#roadmap-preview" className="hover:text-[#1E1E1E] transition-colors">AI Roadmap</a>
            <a href="#faq" className="hover:text-[#1E1E1E] transition-colors">FAQ</a>
          </nav>
          <div className="flex items-center gap-2.5">
            {hasSession ? (
              <button
                onClick={onResumeSession}
                className="px-4 py-2 rounded-xl bg-[#1E1E1E] text-white text-sm font-semibold hover:bg-neutral-800 transition-all"
              >
                Open Dashboard
              </button>
            ) : (
              <>
                <button
                  onClick={onLogin}
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-neutral-700 hover:bg-neutral-200/60 transition-colors"
                >
                  Login
                </button>
                <button
                  onClick={onGetStarted}
                  className="px-4 py-2 rounded-xl bg-[#1E1E1E] text-white text-sm font-semibold hover:bg-neutral-800 transition-all shadow-sm"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-14 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/80 border border-amber-200 text-amber-900 text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            AI-Powered Student Career Development Platform
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1E1E1E] leading-[1.1] mb-6">
            Your Career. Your Skills. <span className="text-amber-600">Your Roadmap.</span>
          </h1>
          <p className="text-base sm:text-lg text-neutral-600 leading-relaxed mb-8">
            Discover your future career, understand the skills you need and follow an AI-powered learning roadmap built around your goals and your time.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onGetStarted}
              className="px-6 py-3.5 rounded-xl bg-[#1E1E1E] text-white font-semibold text-sm sm:text-base hover:bg-neutral-800 transition-all shadow-md flex items-center gap-2"
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onDemo}
              className="px-6 py-3.5 rounded-xl bg-amber-500 text-[#1E1E1E] font-bold text-sm sm:text-base hover:bg-amber-400 transition-all shadow-md flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" /> Try Hackathon Demo
            </button>
            <button
              onClick={onExploreRoadmaps}
              className="px-5 py-3.5 rounded-xl bg-white border border-neutral-300 text-[#1E1E1E] font-semibold text-sm sm:text-base hover:bg-neutral-50 transition-all flex items-center gap-2"
            >
              <Map className="w-4 h-4 text-amber-600" /> Explore 40+ Roadmaps
            </button>
          </div>
        </div>

        {/* 3 Core Questions */}
        <div id="how-it-works" className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-16">
          {[
            { num: '01', title: 'Where do I stand?', desc: 'An honest picture of your current skills through quick diagnostics and syllabus/resume analysis.', highlight: false },
            { num: '02', title: 'What skills do I need?', desc: 'Clear gap analysis comparing your baseline against what your target tech role actually requires.', highlight: false },
            { num: '03', title: 'What should I do next?', desc: 'A personalised, actionable weekly roadmap and daily planner built around your real study hours.', highlight: true }
          ].map((card) => (
            <div
              key={card.num}
              className={`rounded-3xl p-6 border transition-all ${
                card.highlight
                  ? 'bg-amber-500 border-amber-600 text-[#1E1E1E] shadow-lg'
                  : 'bg-white border-neutral-200/80 text-[#1E1E1E] shadow-sm'
              }`}
            >
              <span className={`text-xs font-extrabold tracking-widest ${card.highlight ? 'text-[#1E1E1E]/80' : 'text-amber-600'}`}>
                {card.num}
              </span>
              <h3 className="text-xl font-extrabold mt-2 mb-2">{card.title}</h3>
              <p className={`text-sm leading-relaxed ${card.highlight ? 'text-[#1E1E1E]/90' : 'text-neutral-600'}`}>
                {card.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Slide-Style Roadmap Visual Demo */}
        <div id="roadmap-preview" className="mt-16 bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-neutral-800">
          <div className="text-xs font-bold tracking-widest uppercase text-amber-400 mb-1">
            EXAMPLE · PERSONALISED ROADMAP
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold mb-2">
            Same goal, built around <span className="text-amber-400">your time</span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 mb-6">
            <span className="text-amber-400 font-bold mr-2">INPUT</span>
            AI/ML Engineer · Python, basic maths · 10 hrs/week · 12 weeks
          </p>
          <div className="overflow-x-auto rounded-2xl border border-neutral-700">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-neutral-800/90 text-amber-400 border-b border-neutral-700">
                  <th className="py-3.5 px-4 font-semibold">Timeline</th>
                  <th className="py-3.5 px-4 font-semibold">Learning focus</th>
                  <th className="py-3.5 px-4 font-semibold">Suggested activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-700/70">
                <tr>
                  <td className="py-3.5 px-4 font-semibold whitespace-nowrap">Weeks 1–3</td>
                  <td className="py-3.5 px-4">Python and mathematics</td>
                  <td className="py-3.5 px-4 text-neutral-300">Practise Python and maths fundamentals</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold whitespace-nowrap">Weeks 4–6</td>
                  <td className="py-3.5 px-4">Data analysis</td>
                  <td className="py-3.5 px-4 text-neutral-300">Work with datasets and explore them</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold whitespace-nowrap">Weeks 7–9</td>
                  <td className="py-3.5 px-4">Machine learning</td>
                  <td className="py-3.5 px-4 text-neutral-300">Learn core ML concepts, build a basic model</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold whitespace-nowrap">Weeks 10–12</td>
                  <td className="py-3.5 px-4">Practical application</td>
                  <td className="py-3.5 px-4 text-neutral-300">Build and document an end-to-end project</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Features Grid */}
        <div id="features" className="mt-20">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">EVERYTHING YOU NEED</span>
            <h2 className="text-3xl font-extrabold mt-2">Built for real student schedules</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Compass, title: 'Career Discovery', desc: 'Match your branch, skills & interests to realistic tech roles.' },
              { icon: Award, title: 'Skill Assessment', desc: 'Interactive topic quizzes to separate estimates from verified skills.' },
              { icon: GitCompare, title: 'Skill Gap Analysis', desc: 'See exactly what you have, what is missing, and what to learn first.' },
              { icon: Map, title: '40+ Visual Roadmaps', desc: 'Interactive roadmap.sh-style flowcharts for C, Python, Frontend, AI & more.' },
              { icon: Calendar, title: 'Time-Based Planner', desc: 'Daily & weekly study tasks adapted to your college timetable.' },
              { icon: FolderKanban, title: 'Practical Projects', desc: 'Beginner to advanced portfolio projects with milestone checklists.' },
              { icon: TrendingUp, title: 'Progress Tracking', desc: 'Log real study hours and track visual progress without fake metrics.' },
              { icon: Bot, title: 'AI Career Assistant', desc: 'Context-aware mentor that knows your profile, skills, and roadmap.' }
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-white rounded-2xl p-5 border border-neutral-200/80 shadow-xs">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5" />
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
                  className="w-full flex items-center justify-between p-5 text-left font-bold text-sm"
                >
                  <span>{item.q}</span>
                  {openFaq === idx ? <ChevronUp className="w-4 h-4 text-amber-600" /> : <ChevronDown className="w-4 h-4 text-neutral-400" />}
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

      {/* Footer */}
      <footer className="mt-auto border-t border-neutral-200 bg-white py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div className="flex items-center gap-2 font-bold text-[#1E1E1E]">
            <Compass className="w-4 h-4 text-amber-600" /> PathPilot AI
          </div>
          <p>AI-Powered Career Development & Interactive Roadmaps Platform for Students.</p>
        </div>
      </footer>
    </div>
  );
}

// ============================================================================
// 2. AUTHENTICATION SCREEN (LOGIN & SIGN UP)
// ============================================================================
function AuthScreen({ mode, setMode, onBack, onDemo, onAuthSuccess }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: '',
    agree: true,
    remember: true
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    if (mode === 'signup') {
      if (!form.fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (form.password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!form.agree) {
        setError('Please accept the terms and privacy policy.');
        return;
      }
    }
    onAuthSuccess(mode, form);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#F8F7F4]">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-neutral-200/80">
        <button onClick={onBack} className="inline-flex items-center gap-1 text-xs font-bold text-neutral-500 hover:text-[#1E1E1E] mb-6">
          <ChevronLeft className="w-4 h-4" /> Back to Home
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl bg-[#1E1E1E] flex items-center justify-center">
            <Compass className="w-5 h-5 text-amber-400" />
          </div>
          <h1 className="text-2xl font-extrabold">
            {mode === 'signup' ? 'Create Student Account' : 'Welcome Back'}
          </h1>
        </div>
        <p className="text-xs text-neutral-500 mb-6">
          {mode === 'signup'
            ? 'Start your personalised AI career roadmap in under 2 minutes.'
            : 'Sign in to continue your roadmap and study planner.'}
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-bold mb-1">Full Name</label>
                <input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Bharath Reddy"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">College / University</label>
                <input
                  value={form.college}
                  onChange={(e) => setForm({ ...form, college: e.target.value })}
                  placeholder="e.g. Institute of Technology"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold mb-1">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="student@college.edu"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {mode === 'signup' ? (
            <>
              <div>
                <label className="block text-xs font-bold mb-1">Confirm Password</label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-neutral-600 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.agree}
                  onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                  className="accent-amber-500"
                />
                I accept the Terms of Service and Privacy Policy
              </label>
            </>
          ) : (
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-neutral-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.remember}
                  onChange={(e) => setForm({ ...form, remember: e.target.checked })}
                  className="accent-amber-500"
                />
                Remember me
              </label>
              <span className="text-amber-600 font-semibold">Forgot password?</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#1E1E1E] text-white font-bold text-sm hover:bg-neutral-800 transition-all shadow-sm mt-2"
          >
            {mode === 'signup' ? 'Create Account & Continue' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 pt-5 border-t border-neutral-100 space-y-3 text-center">
          <button
            onClick={onDemo}
            className="w-full py-2.5 rounded-xl bg-amber-100 text-amber-900 font-bold text-xs hover:bg-amber-200 transition-colors"
          >
            Or Explore Instantly with Hackathon Demo →
          </button>
          <p className="text-xs text-neutral-500">
            {mode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}
              className="font-bold text-amber-600 hover:underline"
            >
              {mode === 'signup' ? 'Log In' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. 7-STEP STUDENT ONBOARDING WIZARD
// ============================================================================
function OnboardingWizard({ userData, updateUserData, onComplete, showToast }) {
  const [step, setStep] = useState(1);
  const [skillInput, setSkillInput] = useState('');
  const [skillLevel, setSkillLevel] = useState('Beginner');
  const p = userData.profile;

  const updateProfile = (patch) => {
    updateUserData((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch }
    }));
  };

  const INTEREST_OPTIONS = [
    'Artificial Intelligence', 'Machine Learning', 'Data Science', 'Web Development',
    'App Development', 'Cybersecurity', 'Cloud Computing', 'DevOps',
    'UI/UX Design', 'Software Engineering', 'Data Analytics', 'Blockchain'
  ];

  const addSkill = () => {
    if (!skillInput.trim()) return;
    if (p.skills.some((s) => s.name.toLowerCase() === skillInput.trim().toLowerCase())) return;
    updateProfile({ skills: [...p.skills, { name: skillInput.trim(), level: skillLevel, verified: false }] });
    setSkillInput('');
  };

  const toggleInterest = (item) => {
    const exists = p.interests.includes(item);
    updateProfile({
      interests: exists ? p.interests.filter((x) => x !== item) : [...p.interests, item]
    });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const newDoc = {
      id: `doc-${Date.now()}`,
      name: file.name,
      type: 'Uploaded Document',
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedAt: new Date().toLocaleDateString(),
      extractedSummary: `Uploaded ${file.name}. Ready for AI review and skill alignment.`
    };
    updateProfile({ documents: [...(p.documents || []), newDoc] });
    showToast(`Uploaded ${file.name}`);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-10 px-4 flex flex-col items-center">
      <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-neutral-200/80">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
            Step {step} of 7 · Student Onboarding
          </span>
          <span className="text-xs font-semibold text-neutral-400">{Math.round((step / 7) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden mb-6">
          <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${(step / 7) * 100}%` }} />
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Personal Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Full Name</label>
                <input value={p.fullName} onChange={(e) => updateProfile({ fullName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Email</label>
                <input value={p.email} onChange={(e) => updateProfile({ email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Country</label>
                <input value={p.country} onChange={(e) => updateProfile({ country: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Preferred Language</label>
                <input value={p.language} onChange={(e) => updateProfile({ language: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Education Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">College / University Name</label>
                <input value={p.college} onChange={(e) => updateProfile({ college: e.target.value })} placeholder="Where are you studying?" className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Degree</label>
                <select value={p.degree} onChange={(e) => updateProfile({ degree: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white">
                  {['B.Tech', 'B.E.', 'B.Sc Computer Science', 'BCA', 'MCA', 'Diploma', 'Other'].map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Branch / Department</label>
                <input value={p.branch} onChange={(e) => updateProfile({ branch: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Current Year</label>
                <select value={p.academicYear} onChange={(e) => updateProfile({ academicYear: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white">
                  {['1st Year', '2nd Year', '3rd Year', 'Final Year', 'Graduate'].map((y) => <option key={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Graduation Year</label>
                <input value={p.graduationYear} onChange={(e) => updateProfile({ graduationYear: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Current Skills & Languages</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="e.g. C Language, Python, HTML, SQL..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
              />
              <select value={skillLevel} onChange={(e) => setSkillLevel(e.target.value)} className="px-3 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white">
                {['Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l}>{l}</option>)}
              </select>
              <button type="button" onClick={addSkill} className="px-4 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold">Add</button>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {p.skills.map((s) => (
                <span key={s.name} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                  {s.name} ({s.level})
                  <button onClick={() => updateProfile({ skills: p.skills.filter((x) => x.name !== s.name) })}><X className="w-3.5 h-3.5" /></button>
                </span>
              ))}
              {p.skills.length === 0 && <p className="text-xs text-neutral-400">Add a few skills you already know (or skip if starting from scratch).</p>}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">What subjects or technologies interest you?</h2>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((item) => {
                const active = p.interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      active ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]' : 'bg-[#F8F7F4] text-neutral-700 border-neutral-200 hover:border-amber-400'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Future Career Goals</h2>
            <div>
              <label className="block text-xs font-bold mb-1">Target Career Role</label>
              <input value={p.targetCareer} onChange={(e) => updateProfile({ targetCareer: e.target.value })} placeholder="e.g. AI/ML Engineer, Full Stack Developer, or Not sure yet" className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Future Skills You Want to Learn</label>
              <input value={p.futureSkills} onChange={(e) => updateProfile({ futureSkills: e.target.value })} placeholder="e.g. C Pointers, React, Machine Learning, Docker" className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Internship / Preparation Goal</label>
              <input value={p.internshipGoal} onChange={(e) => updateProfile({ internshipGoal: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Learning Schedule & Preferences</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Study Hours / Day ({p.hoursPerDay} hrs)</label>
                <input type="range" min="1" max="8" value={p.hoursPerDay} onChange={(e) => updateProfile({ hoursPerDay: Number(e.target.value) })} className="w-full accent-amber-500" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Days / Week ({p.daysPerWeek} days)</label>
                <input type="range" min="1" max="7" value={p.daysPerWeek} onChange={(e) => updateProfile({ daysPerWeek: Number(e.target.value) })} className="w-full accent-amber-500" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Preferred Study Time</label>
                <input value={p.preferredStudyTime} onChange={(e) => updateProfile({ preferredStudyTime: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Target Roadmap Duration</label>
                <select value={p.roadmapDuration} onChange={(e) => updateProfile({ roadmapDuration: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white">
                  {['4 weeks', '8 weeks', '12 weeks', '16 weeks', '6 months'].map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Upload Academic & Career Documents</h2>
            <p className="text-xs text-neutral-500">Optional: upload your resume, semester syllabus, or college timetable (PDF, DOCX, TXT, PNG, JPG).</p>
            <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-neutral-300 rounded-2xl hover:border-amber-500 cursor-pointer bg-[#F8F7F4]">
              <Upload className="w-7 h-7 text-amber-600 mb-2" />
              <span className="text-sm font-bold">Click to upload a file</span>
              <span className="text-xs text-neutral-400 mt-1">PDF, DOCX, TXT, PNG, JPG</span>
              <input type="file" onChange={handleFileUpload} className="hidden" accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg" />
            </label>
            {(p.documents || []).length > 0 && (
              <div className="space-y-2">
                {p.documents.map((docItem) => (
                  <div key={docItem.id} className="p-3 rounded-xl bg-[#F8F7F4] border border-neutral-200 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span className="font-bold">{docItem.name}</span>
                      <span className="text-neutral-400">({docItem.size})</span>
                    </div>
                    <button onClick={() => updateProfile({ documents: p.documents.filter((d) => d.id !== docItem.id) })} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 pt-5 border-t border-neutral-100 flex items-center justify-between">
          <button
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-neutral-600 hover:bg-neutral-100 disabled:opacity-40"
          >
            Previous
          </button>
          {step < 7 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onComplete}
              className="px-6 py-2.5 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-extrabold hover:bg-amber-400 flex items-center gap-1.5"
            >
              Finish & Open Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. DASHBOARD SHELL & NAVIGATION
// ============================================================================
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'careers', label: 'Discover Careers', icon: Compass },
  { id: 'assessment', label: 'Skill Assessment', icon: Award },
  { id: 'skillgap', label: 'Skill Gap Analysis', icon: GitCompare },
  { id: 'roadmap', label: 'Roadmaps', icon: Map },
  { id: 'planner', label: 'Study Planner', icon: Calendar },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'resources', label: 'Learning Resources', icon: BookOpen },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'prep', label: 'Career Preparation', icon: Briefcase },
  { id: 'assistant', label: 'AI Assistant', icon: Bot },
  { id: 'settings', label: 'Settings', icon: Settings }
];

function DashboardShell({
  userData, updateUserData, activeTab, setActiveTab,
  sidebarOpen, setSidebarOpen, pendingAiPrompt, setPendingAiPrompt,
  onLogout, onDeleteAccount, showToast
}) {
  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-[#F8F7F4]">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[#1E1E1E] text-white flex flex-col transition-transform duration-200 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="h-16 px-5 flex items-center justify-between border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <Compass className="w-4 h-4 text-[#1E1E1E]" />
            </div>
            <span className="font-extrabold tracking-tight text-base">
              PathPilot <span className="text-amber-400">AI</span>
            </span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-neutral-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-amber-500 text-[#1E1E1E] font-bold shadow-sm'
                    : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-neutral-800">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-[#F8F7F4]/95 backdrop-blur-md border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-neutral-200">
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-extrabold text-[#1E1E1E]">{currentNav.label}</h1>
            {userData.isDemo && (
              <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold uppercase">
                Demo Mode
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-[#1E1E1E]">{userData.profile.fullName || 'Student'}</p>
              <p className="text-[11px] text-neutral-500">{userData.profile.targetCareer || 'Exploring Careers'}</p>
            </div>
            <button
              onClick={() => setActiveTab('profile')}
              className="w-9 h-9 rounded-full bg-[#1E1E1E] text-amber-400 font-bold text-xs flex items-center justify-center"
            >
              {(userData.profile.fullName || 'S').charAt(0).toUpperCase()}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && <DashboardHome userData={userData} setActiveTab={setActiveTab} />}
          {activeTab === 'profile' && <ProfilePage userData={userData} updateUserData={updateUserData} showToast={showToast} />}
          {activeTab === 'careers' && <CareerDiscoveryPage userData={userData} updateUserData={updateUserData} showToast={showToast} />}
          {activeTab === 'assessment' && <SkillAssessmentPage userData={userData} updateUserData={updateUserData} showToast={showToast} />}
          {activeTab === 'skillgap' && <SkillGapPage userData={userData} updateUserData={updateUserData} setActiveTab={setActiveTab} showToast={showToast} />}
          {activeTab === 'roadmap' && (
            <RoadmapsHubPage
              userData={userData}
              updateUserData={updateUserData}
              setActiveTab={setActiveTab}
              onAskAiTopic={(promptText) => {
                setPendingAiPrompt(promptText);
                setActiveTab('assistant');
              }}
              showToast={showToast}
            />
          )}
          {activeTab === 'planner' && <StudyPlannerPage userData={userData} updateUserData={updateUserData} showToast={showToast} />}
          {activeTab === 'projects' && <ProjectsPage userData={userData} updateUserData={updateUserData} showToast={showToast} />}
          {activeTab === 'resources' && <ResourcesPage userData={userData} updateUserData={updateUserData} showToast={showToast} />}
          {activeTab === 'progress' && <ProgressPage userData={userData} updateUserData={updateUserData} showToast={showToast} />}
          {activeTab === 'prep' && <CareerPrepPage userData={userData} updateUserData={updateUserData} showToast={showToast} />}
          {activeTab === 'assistant' && (
            <AIAssistantPage
              userData={userData}
              updateUserData={updateUserData}
              pendingAiPrompt={pendingAiPrompt}
              setPendingAiPrompt={setPendingAiPrompt}
            />
          )}
          {activeTab === 'settings' && <SettingsPage userData={userData} updateUserData={updateUserData} onDeleteAccount={onDeleteAccount} showToast={showToast} />}
        </main>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 1: DASHBOARD HOME
// ============================================================================
function DashboardHome({ userData, setActiveTab }) {
  const { profile, plannerTasks = [], learningSessions = [], roadmapProgress = {} } = userData;
  const completedTasks = plannerTasks.filter((t) => t.status === 'completed').length;
  const totalLoggedHours = learningSessions.reduce((acc, s) => acc + (Number(s.hours) || 0), 0);
  const completedNodes = Object.values(roadmapProgress).filter((v) => v === 'done').length;

  const chartData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => ({
    day: d,
    hours: learningSessions.filter((s) => s.date === d).reduce((sum, s) => sum + Number(s.hours || 0), 0)
  }));

  return (
    <div className="space-y-6">
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">STUDENT CAREER COMMAND CENTER</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Welcome back, {profile.fullName ? profile.fullName.split(' ')[0] : 'Student'}!
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 mt-1">
            Target Goal: <strong className="text-amber-400">{profile.targetCareer || 'Not set yet'}</strong> · {profile.hoursPerDay || 2} hrs/day · {profile.college || 'Your College'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setActiveTab('roadmap')} className="px-4 py-2.5 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-extrabold hover:bg-amber-400">
            Open 40+ Roadmaps →
          </button>
          <button onClick={() => setActiveTab('assistant')} className="px-4 py-2.5 rounded-xl bg-neutral-800 text-white text-xs font-bold hover:bg-neutral-700">
            Ask AI Assistant
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Roadmap Topics Done', value: completedNodes, sub: 'Tracked across roadmaps', icon: Map },
          { label: 'Planner Tasks Done', value: `${completedTasks}/${plannerTasks.length}`, sub: 'This week', icon: CheckCircle2 },
          { label: 'Hours Logged', value: `${totalLoggedHours} hrs`, sub: 'Real study sessions', icon: Clock },
          { label: 'Skills Listed', value: profile.skills.length, sub: `${profile.documents?.length || 0} docs uploaded`, icon: Award }
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white rounded-2xl p-5 border border-neutral-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-neutral-500">{kpi.label}</span>
                <Icon className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-2xl font-extrabold text-[#1E1E1E]">{kpi.value}</p>
              <p className="text-[11px] text-neutral-400 mt-0.5">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Study Hours Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-neutral-200/80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm">Logged Study Hours (This Week)</h3>
            <button onClick={() => setActiveTab('progress')} className="text-xs font-bold text-amber-600 hover:underline">
              Log Session +
            </button>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="day" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="hours" fill="#F59E0B" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Study Tasks */}
        <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm">Upcoming Study Tasks</h3>
              <button onClick={() => setActiveTab('planner')} className="text-xs font-bold text-amber-600 hover:underline">View All</button>
            </div>
            <div className="space-y-2.5">
              {plannerTasks.slice(0, 4).map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-[#F8F7F4] border border-neutral-200/80">
                  <div className="flex items-center justify-between text-[10px] font-bold text-amber-600 uppercase">
                    <span>{t.day} · {t.time}</span>
                    <span>{t.status}</span>
                  </div>
                  <p className="text-xs font-bold text-[#1E1E1E] mt-1">{t.title}</p>
                </div>
              ))}
              {plannerTasks.length === 0 && (
                <p className="text-xs text-neutral-500">No tasks scheduled yet. Adopt a roadmap or add tasks in Study Planner.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 2: MY PROFILE & DOCUMENT UPLOADER
// ============================================================================
function ProfilePage({ userData, updateUserData, showToast }) {
  const p = userData.profile;
  const [skillName, setSkillName] = useState('');
  const [skillLevel, setSkillLevel] = useState('Beginner');

  const updateProfile = (patch) => {
    updateUserData((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  };

  const addSkill = () => {
    if (!skillName.trim()) return;
    updateProfile({ skills: [...p.skills, { name: skillName.trim(), level: skillLevel, verified: false }] });
    setSkillName('');
    showToast('Skill added to profile.');
  };

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const item = {
      id: `doc-${Date.now()}`,
      name: file.name,
      type: 'Student Upload',
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedAt: new Date().toLocaleDateString(),
      extractedSummary: `Uploaded ${file.name} for AI career & roadmap alignment.`
    };
    updateProfile({ documents: [...(p.documents || []), item] });
    showToast(`Uploaded ${file.name}`);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-4">
        <h3 className="font-bold text-base">Academic & Career Profile</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Full Name</label>
            <input value={p.fullName} onChange={(e) => updateProfile({ fullName: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">College / University</label>
            <input value={p.college} onChange={(e) => updateProfile({ college: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Degree & Branch</label>
            <input value={`${p.degree} ${p.branch}`.trim()} onChange={(e) => updateProfile({ branch: e.target.value, degree: '' })} className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Current Year</label>
            <input value={p.academicYear} onChange={(e) => updateProfile({ academicYear: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Target Career Goal</label>
            <input value={p.targetCareer} onChange={(e) => updateProfile({ targetCareer: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-4">
        <h3 className="font-bold text-base">My Skills</h3>
        <div className="flex flex-col sm:flex-row gap-2">
          <input value={skillName} onChange={(e) => setSkillName(e.target.value)} placeholder="Add skill (e.g. C Language, React, SQL)" className="flex-1 px-3.5 py-2 rounded-xl border border-neutral-300 text-sm" />
          <select value={skillLevel} onChange={(e) => setSkillLevel(e.target.value)} className="px-3 py-2 rounded-xl border border-neutral-300 text-sm bg-white">
            {['Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l}>{l}</option>)}
          </select>
          <button onClick={addSkill} className="px-4 py-2 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold">Add Skill</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {p.skills.map((s) => (
            <span key={s.name} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F8F7F4] border border-neutral-200 text-xs font-bold">
              {s.name} · <span className="text-amber-600">{s.level}</span>
              <button onClick={() => updateProfile({ skills: p.skills.filter((x) => x.name !== s.name) })}><X className="w-3.5 h-3.5 text-neutral-400 hover:text-red-500" /></button>
            </span>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">Uploaded Documents</h3>
          <label className="px-4 py-2 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold cursor-pointer hover:bg-amber-400">
            Upload File +
            <input type="file" onChange={handleUpload} className="hidden" accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg" />
          </label>
        </div>
        {(p.documents || []).length === 0 ? (
          <p className="text-xs text-neutral-500">No documents uploaded yet.</p>
        ) : (
          <div className="space-y-2">
            {p.documents.map((d) => (
              <div key={d.id} className="p-3.5 rounded-xl bg-[#F8F7F4] border border-neutral-200 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">{d.name}</p>
                  <p className="text-xs text-neutral-500">{d.size} · {d.extractedSummary}</p>
                </div>
                <button onClick={() => updateProfile({ documents: p.documents.filter((x) => x.id !== d.id) })} className="text-red-500 hover:text-red-700 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 3: AI CAREER DISCOVERY
// ============================================================================
function CareerDiscoveryPage({ userData, updateUserData, showToast }) {
  const recs = userData.careerRecommendations?.length ? userData.careerRecommendations : DEMO_DATA.careerRecommendations;

  const setGoal = (title) => {
    updateUserData((prev) => ({ ...prev, profile: { ...prev.profile, targetCareer: title } }));
    showToast(`Target career updated to ${title}!`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 border border-neutral-800">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">AI CAREER DISCOVERY</span>
        <h2 className="text-2xl font-extrabold mt-1">Career Paths Matched to Your Profile</h2>
        <p className="text-xs text-neutral-300 mt-1">
          Based on {userData.profile.branch || 'your degree'}, skills ({userData.profile.skills.map((s) => s.name).join(', ') || 'getting started'}), and interests.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {recs.map((c) => {
          const isCurrent = userData.profile.targetCareer === c.title;
          return (
            <div key={c.title} className={`bg-white rounded-2xl p-6 border flex flex-col justify-between ${isCurrent ? 'border-amber-500 ring-1 ring-amber-400' : 'border-neutral-200/80'}`}>
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-extrabold text-base">{c.title}</h3>
                  {isCurrent && <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">ACTIVE</span>}
                </div>
                <p className="text-xs text-neutral-600 mb-3 leading-relaxed">{c.overview}</p>
                <p className="text-xs text-emerald-700 bg-emerald-50 p-2.5 rounded-xl mb-3">
                  <strong>Why it fits:</strong> {c.matchReason}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {c.requiredSkills.map((sk) => (
                    <span key={sk} className="px-2 py-0.5 rounded-md bg-[#F8F7F4] border border-neutral-200 text-[11px] font-semibold">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setGoal(c.title)}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  isCurrent ? 'bg-emerald-600 text-white' : 'bg-[#1E1E1E] text-white hover:bg-neutral-800'
                }`}
              >
                {isCurrent ? 'Current Target Goal ✓' : 'Set as Target Career'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 4: AI SKILL ASSESSMENT
// ============================================================================
const FALLBACK_QUIZZES = {
  Python: [
    { q: 'Which data structure in Python is mutable and ordered?', options: ['tuple', 'list', 'set', 'frozenset'], answer: 1 },
    { q: 'What is the output of len({1, 2, 2, 3})?', options: ['4', '3', '2', 'Error'], answer: 1 },
    { q: 'Which keyword is used to define a generator function?', options: ['return', 'async', 'yield', 'lambda'], answer: 2 }
  ],
  'C Language': [
    { q: 'Which operator is used to get the memory address of a variable in C?', options: ['*', '&', '->', '%'], answer: 1 },
    { q: 'Which function dynamically allocates zero-initialized memory in C?', options: ['malloc()', 'calloc()', 'alloc()', 'free()'], answer: 1 },
    { q: 'How are strings terminated in C?', options: ['\\n', 'EOF', '\\0', 'NULL'], answer: 2 }
  ],
  JavaScript: [
    { q: 'Which method transforms every element in an array and returns a new array?', options: ['forEach()', 'map()', 'find()', 'push()'], answer: 1 },
    { q: 'What does === check in JavaScript?', options: ['Value only', 'Type only', 'Both value and type', 'Reference only'], answer: 2 },
    { q: 'Which keyword declares a block-scoped reassignable variable?', options: ['var', 'let', 'const', 'static'], answer: 1 }
  ]
};

function SkillAssessmentPage({ userData, updateUserData, showToast }) {
  const [selectedSkill, setSelectedSkill] = useState('C Language');
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const startQuiz = () => {
    setQuiz(FALLBACK_QUIZZES[selectedSkill] || FALLBACK_QUIZZES.Python);
    setAnswers({});
    setSubmitted(false);
  };

  const submitQuiz = () => {
    const correct = quiz.reduce((acc, item, idx) => acc + (answers[idx] === item.answer ? 1 : 0), 0);
    const score = Math.round((correct / quiz.length) * 100);
    const record = {
      id: `assess-${Date.now()}`,
      skill: selectedSkill,
      score,
      total: quiz.length,
      correct,
      level: score >= 80 ? 'Intermediate' : 'Beginner',
      date: new Date().toLocaleDateString()
    };
    updateUserData((prev) => ({ ...prev, assessments: [record, ...(prev.assessments || [])] }));
    setSubmitted(true);
    showToast(`Assessment completed: ${score}% on ${selectedSkill}!`);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-base">Take a Skill Diagnostic</h3>
          <p className="text-xs text-neutral-500">Verify your actual understanding with quick concept checks.</p>
        </div>
        <div className="flex gap-2">
          <select value={selectedSkill} onChange={(e) => setSelectedSkill(e.target.value)} className="px-3 py-2 rounded-xl border border-neutral-300 text-sm bg-white">
            {Object.keys(FALLBACK_QUIZZES).map((k) => <option key={k}>{k}</option>)}
          </select>
          <button onClick={startQuiz} className="px-4 py-2 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400">
            Start Quiz
          </button>
        </div>
      </div>

      {quiz && (
        <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-5">
          <h4 className="font-extrabold text-base">{selectedSkill} Assessment</h4>
          {quiz.map((item, idx) => (
            <div key={idx} className="space-y-2">
              <p className="text-sm font-bold">{idx + 1}. {item.q}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {item.options.map((opt, oIdx) => {
                  const picked = answers[idx] === oIdx;
                  const isCorrect = submitted && item.answer === oIdx;
                  return (
                    <button
                      key={oIdx}
                      disabled={submitted}
                      onClick={() => setAnswers({ ...answers, [idx]: oIdx })}
                      className={`p-3 rounded-xl text-left text-xs font-semibold border transition-all ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : picked
                          ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                          : 'bg-[#F8F7F4] border-neutral-200 hover:border-amber-400'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {!submitted && (
            <button onClick={submitQuiz} className="px-6 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800">
              Submit Answers
            </button>
          )}
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80">
        <h3 className="font-bold text-sm mb-3">Assessment History</h3>
        {(userData.assessments || []).length === 0 ? (
          <p className="text-xs text-neutral-500">No assessments taken yet.</p>
        ) : (
          <div className="space-y-2">
            {userData.assessments.map((a) => (
              <div key={a.id} className="p-3.5 rounded-xl bg-[#F8F7F4] border border-neutral-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-sm">{a.skill}</span>
                  <span className="text-neutral-500 ml-2">{a.date} · {a.level}</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">{a.score}% ({a.correct}/{a.total})</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 5: SKILL GAP ANALYSIS (SLIDE-STYLE INPUT -> OUTPUT CARD)
// ============================================================================
function SkillGapPage({ userData, setActiveTab }) {
  const report = userData.skillGapReport || DEMO_DATA.skillGapReport;
  const p = userData.profile;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-4">
        <div className="p-4 rounded-2xl bg-[#F8F7F4] border border-neutral-200">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600">INPUT</span>
          <p className="text-sm font-semibold text-[#1E1E1E] mt-1">
            Target: {p.targetCareer || report.targetCareer} · Skills: {p.skills.map((s) => s.name).join(', ') || 'Python, Basic Maths'}
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#1E1E1E] text-white space-y-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">OUTPUT · SKILL GAP ANALYSIS</span>
          <p className="text-sm"><strong className="text-emerald-400">You have:</strong> {report.youHave.join(', ')}</p>
          <p className="text-sm"><strong className="text-amber-400">Needs improvement:</strong> {report.needsImprovement.join(', ')}</p>
          <p className="text-sm"><strong className="text-red-400">Missing / Develop next:</strong> {report.missingSkills.join(', ')}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-base">Recommended Learning Priority</h3>
          <button onClick={() => setActiveTab('roadmap')} className="px-4 py-2 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400">
            Explore Full Roadmaps →
          </button>
        </div>
        <div className="space-y-2.5">
          {report.priorityOrder.map((item) => (
            <div key={item.skill} className="p-3.5 rounded-xl bg-[#F8F7F4] border border-neutral-200 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">{item.skill}</p>
                <p className="text-xs text-neutral-500">{item.reason}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${item.priority === 'High' ? 'bg-amber-100 text-amber-900' : 'bg-neutral-200 text-neutral-700'}`}>
                {item.priority} Priority
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 6: ROADMAPS HUB (ROADMAP.SH 40-ROADMAP LIBRARY + VISUAL FLOWCHART + AI)
// ============================================================================
function RoadmapsHubPage({ userData, updateUserData, setActiveTab, onAskAiTopic, showToast, isPublicPreview = false }) {
  const { profile, roadmapProgress = {}, activeRoadmapId, roadmap: customAiRoadmap } = userData;
  const [selectedId, setSelectedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryTab, setCategoryTab] = useState('All');
  const [viewMode, setViewMode] = useState('flowchart'); // 'flowchart' | 'table'
  const [selectedNode, setSelectedNode] = useState(null); // { id, title, parentTitle, roadmapTitle, docUrl }
  const [aiTimelineLoading, setAiTimelineLoading] = useState(false);
  const [aiScheduleMap, setAiScheduleMap] = useState({});

  const CATEGORIES = ['All', 'Role-Based', 'Languages', 'Frameworks & Tools', 'CS & Architecture'];

  const getRoadmapStats = (rm) => {
    let done = 0;
    let inProgress = 0;
    rm.milestones.forEach((m) => {
      if (roadmapProgress[m.id] === 'done') done++;
      if (roadmapProgress[m.id] === 'in-progress') inProgress++;
      m.subtopics.forEach((s) => {
        if (roadmapProgress[s.id] === 'done') done++;
        if (roadmapProgress[s.id] === 'in-progress') inProgress++;
      });
    });
    const pct = rm.totalTopics > 0 ? Math.round((done / rm.totalTopics) * 100) : 0;
    return { done, inProgress, total: rm.totalTopics, pct };
  };

  const setNodeStatus = (nodeId, status) => {
    updateUserData((prev) => ({
      ...prev,
      roadmapProgress: {
        ...(prev.roadmapProgress || {}),
        [nodeId]: status
      }
    }));
  };

  const adoptRoadmapAsGoal = (rm) => {
    if (isPublicPreview) {
      showToast('Sign up or click Try Demo to adopt this roadmap into your dashboard!');
      return;
    }
    const generatedPhases = rm.milestones.slice(0, 6).map((m, i) => ({
      id: `rm-p-${m.id}`,
      timeline: `Phase ${i + 1}`,
      focus: m.title,
      activity: `Master ${m.subtopics.slice(0, 2).map((s) => s.title).join(' & ')}`,
      tasks: m.subtopics.map((s) => ({
        id: s.id,
        title: s.title,
        done: roadmapProgress[s.id] === 'done'
      }))
    }));
    const newPlannerTasks = rm.milestones[0].subtopics.map((s, idx) => ({
      id: `pt-adopt-${Date.now()}-${idx}`,
      day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][idx % 6],
      time: profile.preferredStudyTime || '7:00 PM - 9:00 PM',
      title: `${rm.title}: ${s.title}`,
      category: 'Roadmap',
      status: roadmapProgress[s.id] === 'done' ? 'completed' : 'upcoming'
    }));

    updateUserData((prev) => ({
      ...prev,
      activeRoadmapId: rm.id,
      profile: { ...prev.profile, targetCareer: rm.title },
      roadmap: {
        id: rm.id,
        title: rm.title,
        inputSummary: `${rm.title} · ${(prev.profile.hoursPerDay || 2) * (prev.profile.daysPerWeek || 6)} hrs/week · ${rm.duration}`,
        duration: rm.duration,
        hoursPerWeek: (prev.profile.hoursPerDay || 2) * (prev.profile.daysPerWeek || 6),
        status: 'active',
        phases: generatedPhases
      },
      plannerTasks: [...newPlannerTasks, ...(prev.plannerTasks || []).slice(0, 4)]
    }));
    showToast(`Adopted "${rm.title}" as your Active Goal & synced to Study Planner!`);
  };

  const personalizeRoadmapWithAI = async (rm) => {
    setAiTimelineLoading(true);
    const hrsPerWeek = (profile.hoursPerDay || 2) * (profile.daysPerWeek || 6);
    try {
      const result = await callGeminiAPI({
        prompt: `Assign realistic week ranges (e.g. "Weeks 1–2") and a concise suggested practical activity for each of these ${rm.milestones.length} milestones in the "${rm.title}" roadmap for a student studying ${hrsPerWeek} hrs/week:
        ${rm.milestones.map((m, i) => `${i + 1}. ${m.title}`).join('\n')}`,
        systemInstruction: 'Return a JSON array of objects with timeline and activity strings, matching the exact order and count of milestones.',
        responseSchema: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              timeline: { type: 'STRING' },
              activity: { type: 'STRING' }
            }
          }
        }
      });
      setAiScheduleMap((prev) => ({ ...prev, [rm.id]: result }));
      setViewMode('table');
      showToast(`Personalized "${rm.title}" timeline for ${hrsPerWeek} hrs/week!`);
    } catch {
      const fallback = rm.milestones.map((m, i) => ({
        timeline: `Weeks ${i * 2 + 1}–${i * 2 + 2}`,
        activity: `Study & practise ${m.subtopics.slice(0, 2).map((s) => s.title).join(', ')}`
      }));
      setAiScheduleMap((prev) => ({ ...prev, [rm.id]: fallback }));
      setViewMode('table');
      showToast(`Generated ${hrsPerWeek} hrs/week timeline for "${rm.title}"!`);
    } finally {
      setAiTimelineLoading(false);
    }
  };

  const selectedRoadmap = useMemo(
    () => ROADMAP_LIBRARY.find((r) => r.id === selectedId) || null,
    [selectedId]
  );

  const filteredRoadmaps = useMemo(() => {
    return ROADMAP_LIBRARY.filter((r) => {
      const matchesCat = categoryTab === 'All' || r.category === categoryTab;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesCat;
      const inTitle = r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
      const inTopics = r.milestones.some(
        (m) => m.title.toLowerCase().includes(q) || m.subtopics.some((s) => s.title.toLowerCase().includes(q))
      );
      return matchesCat && (inTitle || inTopics);
    });
  }, [categoryTab, searchQuery]);

  // ========================================================================
  // VIEW B: INTERACTIVE ROADMAP DETAIL (FLOWCHART + TIMELINE TABLE + DRAWER)
  // ========================================================================
  if (selectedRoadmap) {
    const stats = getRoadmapStats(selectedRoadmap);
    const isAdopted = activeRoadmapId === selectedRoadmap.id;
    const personalizedRows = aiScheduleMap[selectedRoadmap.id];

    const getStatusBadge = (status) => {
      if (status === 'done') return 'bg-emerald-50 border-emerald-400 text-emerald-900';
      if (status === 'in-progress') return 'bg-amber-50 border-amber-400 text-amber-900';
      if (status === 'skipped') return 'bg-neutral-100 border-neutral-300 text-neutral-400 line-through';
      return 'bg-white border-neutral-200 text-[#1E1E1E] hover:border-amber-400';
    };

    return (
      <div className="space-y-6 relative">
        {/* Top Action Header */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-neutral-200/80 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => {
                setSelectedId(null);
                setSelectedNode(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-[#1E1E1E] px-3 py-1.5 rounded-xl bg-[#F8F7F4] border border-neutral-200"
            >
              <ChevronLeft className="w-4 h-4" /> All Roadmaps (40)
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => adoptRoadmapAsGoal(selectedRoadmap)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  isAdopted ? 'bg-emerald-600 text-white' : 'bg-[#1E1E1E] text-white hover:bg-neutral-800'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                {isAdopted ? 'Active Goal ✓' : 'Adopt as Active Goal'}
              </button>
              <button
                onClick={() => personalizeRoadmapWithAI(selectedRoadmap)}
                disabled={aiTimelineLoading}
                className="px-3.5 py-2 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 transition-colors flex items-center gap-1.5 disabled:opacity-60"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {aiTimelineLoading ? 'Personalizing...' : 'Personalize with AI'}
              </button>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold">
                  {selectedRoadmap.category}
                </span>
                <span className="text-xs text-neutral-500 font-medium">
                  {selectedRoadmap.difficulty} · {selectedRoadmap.duration}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E1E1E]">{selectedRoadmap.title} Roadmap</h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-2xl">{selectedRoadmap.description}</p>
            </div>

            {/* View Toggle */}
            <div className="inline-flex rounded-xl bg-[#F8F7F4] p-1 border border-neutral-200 self-start">
              <button
                onClick={() => setViewMode('flowchart')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'flowchart' ? 'bg-[#1E1E1E] text-white shadow-sm' : 'text-neutral-600 hover:text-[#1E1E1E]'
                }`}
              >
                Visual Flowchart
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'table' ? 'bg-[#1E1E1E] text-white shadow-sm' : 'text-neutral-600 hover:text-[#1E1E1E]'
                }`}
              >
                Timeline Table
              </button>
            </div>
          </div>

          {/* Progress Bar + Legend */}
          <div className="pt-2 border-t border-neutral-100">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
              <span className="font-bold text-[#1E1E1E]">
                {stats.pct}% Complete <span className="font-normal text-neutral-500">({stats.done} of {stats.total} topics done)</span>
              </span>
              <div className="flex items-center gap-3 text-[11px] text-neutral-600">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Done</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> In Progress</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-neutral-300" /> Pending</span>
              </div>
            </div>
            <div className="w-full h-2.5 bg-neutral-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${stats.pct}%` }} />
            </div>
          </div>
        </div>

        {/* FLOWCHART VIEW (roadmap.sh Style) */}
        {viewMode === 'flowchart' ? (
          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-neutral-200/80 shadow-sm overflow-x-auto">
            <p className="text-center text-xs text-neutral-500 mb-6">
              Click any milestone or sub-topic node to view concepts, resources, mark progress, or ask AI to explain.
            </p>
            <div className="relative max-w-4xl mx-auto py-2">
              {/* Central Vertical Spine Line */}
              <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-neutral-300 -translate-x-1/2" />

              <div className="space-y-10 relative">
                {selectedRoadmap.milestones.map((m, idx) => {
                  const mStatus = roadmapProgress[m.id] || 'pending';
                  const leftSubs = m.subtopics.filter((_, si) => si % 2 === 0);
                  const rightSubs = m.subtopics.filter((_, si) => si % 2 === 1);

                  return (
                    <div key={m.id} className="relative">
                      {/* 3-Column Branch Layout on Desktop, Stacked on Mobile */}
                      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
                        {/* Left Branch Sub-topics */}
                        <div className="space-y-2.5 order-2 md:order-1">
                          {leftSubs.map((sub) => {
                            const sStatus = roadmapProgress[sub.id] || 'pending';
                            return (
                              <div key={sub.id} className="flex items-center md:justify-end gap-2">
                                <button
                                  onClick={() =>
                                    setSelectedNode({
                                      id: sub.id,
                                      title: sub.title,
                                      parentTitle: m.title,
                                      roadmapTitle: selectedRoadmap.title,
                                      docUrl: selectedRoadmap.docUrl
                                    })
                                  }
                                  className={`w-full md:w-auto md:max-w-[260px] text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all shadow-xs flex items-center justify-between gap-2 ${getStatusBadge(sStatus)}`}
                                >
                                  <span>{sub.title}</span>
                                  {sStatus === 'done' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                                  {sStatus === 'in-progress' && <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />}
                                </button>
                                <div className="hidden md:block w-6 border-t-2 border-dashed border-neutral-300 shrink-0" />
                              </div>
                            );
                          })}
                        </div>

                        {/* Center Main Milestone Node (Signature roadmap.sh Amber/Yellow Box) */}
                        <div className="order-1 md:order-2 flex justify-center z-10">
                          <button
                            onClick={() =>
                              setSelectedNode({
                                id: m.id,
                                title: m.title,
                                parentTitle: `${selectedRoadmap.title} · Step ${m.index}`,
                                roadmapTitle: selectedRoadmap.title,
                                docUrl: selectedRoadmap.docUrl,
                                subtopics: m.subtopics
                              })
                            }
                            className={`px-5 py-3.5 rounded-2xl border-2 font-bold text-sm shadow-md transition-all min-w-[210px] text-center flex items-center justify-center gap-2 ${
                              mStatus === 'done'
                                ? 'bg-emerald-600 border-emerald-700 text-white'
                                : mStatus === 'in-progress'
                                ? 'bg-[#1E1E1E] border-amber-400 text-amber-400'
                                : 'bg-amber-400 border-[#1E1E1E] text-[#1E1E1E] hover:bg-amber-300'
                            }`}
                          >
                            <span className="text-xs opacity-75 font-extrabold">{m.index}.</span>
                            <span>{m.title}</span>
                            {mStatus === 'done' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                          </button>
                        </div>

                        {/* Right Branch Sub-topics */}
                        <div className="space-y-2.5 order-3">
                          {rightSubs.map((sub) => {
                            const sStatus = roadmapProgress[sub.id] || 'pending';
                            return (
                              <div key={sub.id} className="flex items-center gap-2">
                                <div className="hidden md:block w-6 border-t-2 border-dashed border-neutral-300 shrink-0" />
                                <button
                                  onClick={() =>
                                    setSelectedNode({
                                      id: sub.id,
                                      title: sub.title,
                                      parentTitle: m.title,
                                      roadmapTitle: selectedRoadmap.title,
                                      docUrl: selectedRoadmap.docUrl
                                    })
                                  }
                                  className={`w-full md:w-auto md:max-w-[260px] text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all shadow-xs flex items-center justify-between gap-2 ${getStatusBadge(sStatus)}`}
                                >
                                  <span>{sub.title}</span>
                                  {sStatus === 'done' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                                  {sStatus === 'in-progress' && <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* TIMELINE TABLE VIEW (Slide-Style Dark Charcoal Card) */
          <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-neutral-800">
            <div className="text-xs font-bold tracking-widest uppercase text-amber-400 mb-1">
              PERSONALISED ROADMAP
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold mb-2">
              {selectedRoadmap.title}, built around <span className="text-amber-400">your time</span>
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300 mb-6">
              <span className="text-amber-400 font-bold mr-2">INPUT</span>
              {selectedRoadmap.title} · {(profile.hoursPerDay || 2) * (profile.daysPerWeek || 6)} hrs/week · {selectedRoadmap.duration}
            </p>
            <div className="overflow-x-auto rounded-xl border border-neutral-700">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-neutral-800/90 text-amber-400 border-b border-neutral-700">
                    <th className="py-3.5 px-4 font-semibold">Timeline</th>
                    <th className="py-3.5 px-4 font-semibold">Learning focus</th>
                    <th className="py-3.5 px-4 font-semibold">Suggested activity</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-700/70">
                  {selectedRoadmap.milestones.map((m, idx) => {
                    const rowAi = personalizedRows?.[idx];
                    const doneSubs = m.subtopics.filter((s) => roadmapProgress[s.id] === 'done').length;
                    return (
                      <tr
                        key={m.id}
                        onClick={() =>
                          setSelectedNode({
                            id: m.id,
                            title: m.title,
                            parentTitle: `${selectedRoadmap.title} · Step ${m.index}`,
                            roadmapTitle: selectedRoadmap.title,
                            docUrl: selectedRoadmap.docUrl,
                            subtopics: m.subtopics
                          })
                        }
                        className="hover:bg-neutral-800/50 cursor-pointer"
                      >
                        <td className="py-3.5 px-4 font-semibold whitespace-nowrap">
                          {rowAi?.timeline || `Phase ${m.index}`}
                        </td>
                        <td className="py-3.5 px-4 font-medium">{m.title}</td>
                        <td className="py-3.5 px-4 text-neutral-300">
                          {rowAi?.activity || `Master ${m.subtopics.map((s) => s.title).slice(0, 3).join(', ')}`}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded-full bg-neutral-800 text-xs font-bold text-emerald-400">
                            {doneSubs}/{m.subtopics.length}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-6">
              <button
                onClick={() =>
                  onAskAiTopic(
                    `Adjust my ${selectedRoadmap.title} roadmap for my actual weekly study hours. Ask me how many hours a week I really study and give me a tailored weekly schedule.`
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500 text-[#1E1E1E] font-bold text-xs sm:text-sm hover:bg-amber-400 transition-colors"
              >
                Type in chat → how many hours a week do you REALLY study?
              </button>
            </div>
          </div>
        )}

        {/* SLIDE-OVER TOPIC DETAIL DRAWER (roadmap.sh Style) */}
        {selectedNode && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
            <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-neutral-200 flex flex-col overflow-hidden">
              <div className="p-5 border-b border-neutral-100 flex items-start justify-between gap-3 bg-[#F8F7F4]">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                    {selectedNode.parentTitle}
                  </p>
                  <h3 className="text-lg font-extrabold text-[#1E1E1E] mt-0.5">{selectedNode.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="p-1.5 rounded-lg hover:bg-neutral-200 text-neutral-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {/* Status Controls */}
                <div>
                  <p className="text-xs font-bold uppercase text-neutral-500 mb-2">Track Your Status</p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'done', label: 'Done', activeClass: 'bg-emerald-600 text-white border-emerald-600' },
                      { id: 'in-progress', label: 'In Progress', activeClass: 'bg-amber-500 text-[#1E1E1E] border-amber-500' },
                      { id: 'pending', label: 'Pending', activeClass: 'bg-[#1E1E1E] text-white border-[#1E1E1E]' },
                      { id: 'skipped', label: 'Skipped', activeClass: 'bg-neutral-500 text-white border-neutral-500' }
                    ].map((st) => {
                      const current = (roadmapProgress[selectedNode.id] || 'pending') === st.id;
                      return (
                        <button
                          key={st.id}
                          onClick={() => setNodeStatus(selectedNode.id, st.id)}
                          className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                            current ? st.activeClass : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Concept Overview */}
                <div className="p-4 rounded-2xl bg-[#F8F7F4] border border-neutral-200/80">
                  <p className="text-xs font-bold text-[#1E1E1E] mb-1">Why this topic matters</p>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    <strong>{selectedNode.title}</strong> is a core building block of the {selectedNode.roadmapTitle} roadmap. Focus on understanding the mental model, writing small hands-on code examples, and applying it in a mini-project before moving on.
                  </p>
                </div>

                {/* Sub-topics Checklist (when clicking a Milestone) */}
                {selectedNode.subtopics && selectedNode.subtopics.length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase text-neutral-500 mb-2">Milestone Checklist</p>
                    <div className="space-y-2">
                      {selectedNode.subtopics.map((sub) => {
                        const isDone = roadmapProgress[sub.id] === 'done';
                        return (
                          <button
                            key={sub.id}
                            onClick={() => setNodeStatus(sub.id, isDone ? 'pending' : 'done')}
                            className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F8F7F4] border border-neutral-200 text-left text-xs font-medium"
                          >
                            {isDone ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <Circle className="w-4 h-4 text-neutral-400 shrink-0" />}
                            <span className={isDone ? 'line-through text-neutral-400' : 'text-[#1E1E1E]'}>{sub.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Recommended Resources */}
                <div>
                  <p className="text-xs font-bold uppercase text-neutral-500 mb-2">Recommended Resources</p>
                  <div className="space-y-2">
                    <a
                      href={selectedNode.docUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:border-amber-400 transition-colors"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#1E1E1E]">Official {selectedNode.roadmapTitle} Documentation</p>
                        <p className="text-[11px] text-neutral-500">Primary reference & guides</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-amber-600 shrink-0" />
                    </a>
                    <a
                      href={`https://www.google.com/search?q=${encodeURIComponent(`${selectedNode.roadmapTitle} ${selectedNode.title} tutorial`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:border-amber-400 transition-colors"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#1E1E1E]">Curated Tutorials & Exercises</p>
                        <p className="text-[11px] text-neutral-500">Search "{selectedNode.title}" guides</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-neutral-500 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Drawer Footer: Ask AI */}
              <div className="p-4 border-t border-neutral-100 bg-[#F8F7F4] flex gap-2">
                <button
                  onClick={() => {
                    const topic = selectedNode.title;
                    const rmName = selectedNode.roadmapTitle;
                    setSelectedNode(null);
                    onAskAiTopic(`Explain "${topic}" in the context of ${rmName} with a clear code example and give me 2 quick practice questions.`);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" /> Ask AI to Explain / Quiz Me
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ========================================================================
  // VIEW A: ROADMAP.SH DIRECTORY & SEARCH VIEW (ALL 40 ROADMAPS)
  // ========================================================================
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#1E1E1E] text-white rounded-3xl p-6 sm:p-8 shadow-lg border border-neutral-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              INTERACTIVE ROADMAPS LIBRARY · 40 COMPLETE GUIDES
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Every Role & Language, <span className="text-amber-400">Step by Step</span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 mt-1.5 max-w-2xl">
              Explore complete visual flowcharts for C Language, Frontend, Backend, Full Stack, Python, Java, C++, AI/ML, DevOps, Cyber Security, DSA, and more. Track every topic and personalize with AI.
            </p>
          </div>
          {activeRoadmapId && (
            <button
              onClick={() => setSelectedId(activeRoadmapId)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400 shrink-0 self-start md:self-center"
            >
              Resume Active Roadmap →
            </button>
          )}
        </div>

        {/* Search Bar */}
        <div className="relative mt-5">
          <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-3.5" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roadmaps or topics (e.g., C Language, Pointers, Frontend, Backend, Python, Docker, DSA)..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-neutral-900 border border-neutral-700 text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const count = cat === 'All' ? ROADMAP_LIBRARY.length : ROADMAP_LIBRARY.filter((r) => r.category === cat).length;
          const active = categoryTab === cat;
          return (
            <button
              key={cat}
              onClick={() => setCategoryTab(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                active
                  ? 'bg-[#1E1E1E] text-white border-[#1E1E1E] shadow-sm'
                  : 'bg-white text-neutral-700 border-neutral-200 hover:border-amber-400'
              }`}
            >
              {cat} <span className={`ml-1 ${active ? 'text-amber-400' : 'text-neutral-400'}`}>({count})</span>
            </button>
          );
        })}
      </div>

      {/* Roadmaps Grid */}
      {filteredRoadmaps.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-neutral-200">
          <p className="text-sm font-bold text-neutral-700">No roadmaps matched "{searchQuery}".</p>
          <button onClick={() => { setSearchQuery(''); setCategoryTab('All'); }} className="mt-3 text-xs font-bold text-amber-600 hover:underline">
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRoadmaps.map((rm) => {
            const stats = getRoadmapStats(rm);
            const isActive = activeRoadmapId === rm.id;
            return (
              <button
                key={rm.id}
                onClick={() => setSelectedId(rm.id)}
                className={`text-left bg-white rounded-2xl p-5 border transition-all hover:shadow-md flex flex-col justify-between group ${
                  isActive ? 'border-amber-500 ring-1 ring-amber-400' : 'border-neutral-200/80 hover:border-amber-400'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F8F7F4] border border-neutral-200 text-[10px] font-bold uppercase tracking-wide text-neutral-600">
                      {rm.category}
                    </span>
                    {isActive && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                        ACTIVE GOAL
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-extrabold text-[#1E1E1E] group-hover:text-amber-600 transition-colors">
                    {rm.title}
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">
                    {rm.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-100">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-neutral-500 mb-1.5">
                    <span>{rm.milestones.length} phases · {rm.totalTopics} topics</span>
                    <span className={stats.pct > 0 ? 'text-emerald-600 font-bold' : ''}>{stats.pct}% Done</span>
                  </div>
                  <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all" style={{ width: `${stats.pct}%` }} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PAGE 7: TIME-BASED STUDY PLANNER
// ============================================================================
function StudyPlannerPage({ userData, updateUserData, showToast }) {
  const [newTask, setNewTask] = useState('');
  const [day, setDay] = useState('Mon');
  const [time, setTime] = useState('7:00 PM - 9:00 PM');

  const addTask = () => {
    if (!newTask.trim()) return;
    const item = { id: `pt-${Date.now()}`, day, time, title: newTask.trim(), category: 'Personal', status: 'upcoming' };
    updateUserData((prev) => ({ ...prev, plannerTasks: [...(prev.plannerTasks || []), item] }));
    setNewTask('');
    showToast('Task added to planner.');
  };

  const toggleStatus = (id) => {
    updateUserData((prev) => ({
      ...prev,
      plannerTasks: prev.plannerTasks.map((t) =>
        t.id === id ? { ...t, status: t.status === 'completed' ? 'upcoming' : 'completed' } : t
      )
    }));
  };

  const removeTask = (id) => {
    updateUserData((prev) => ({
      ...prev,
      plannerTasks: prev.plannerTasks.filter((t) => t.id !== id)
    }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 border border-neutral-200/80 flex flex-col sm:flex-row gap-3">
        <select value={day} onChange={(e) => setDay(e.target.value)} className="px-3 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <option key={d}>{d}</option>)}
        </select>
        <input value={time} onChange={(e) => setTime(e.target.value)} className="sm:w-44 px-3 py-2.5 rounded-xl border border-neutral-300 text-sm" />
        <input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
          placeholder="Add study task (e.g. Practise C Pointers for 1 hr)..."
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
        />
        <button onClick={addTask} className="px-5 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold hover:bg-neutral-800">
          Add Task
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(userData.plannerTasks || []).map((t) => (
          <div key={t.id} className="bg-white rounded-2xl p-4 border border-neutral-200/80 flex items-center justify-between gap-3">
            <button onClick={() => toggleStatus(t.id)} className="flex items-center gap-3 text-left flex-1">
              {t.status === 'completed' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-neutral-300 shrink-0" />
              )}
              <div>
                <p className="text-[11px] font-bold uppercase text-amber-600">{t.day} · {t.time} · {t.category}</p>
                <p className={`text-sm font-bold ${t.status === 'completed' ? 'line-through text-neutral-400' : 'text-[#1E1E1E]'}`}>{t.title}</p>
              </div>
            </button>
            <button onClick={() => removeTask(t.id)} className="text-neutral-400 hover:text-red-500 p-1">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 8: PROJECTS EXPLORER
// ============================================================================
function ProjectsPage({ userData, updateUserData, showToast }) {
  const projects = userData.projects?.length ? userData.projects : DEMO_DATA.projects;

  const toggleMilestone = (projId, mId) => {
    const nextProjects = projects.map((p) =>
      p.id === projId
        ? { ...p, milestones: p.milestones.map((m) => (m.id === mId ? { ...m, done: !m.done } : m)) }
        : p
    );
    updateUserData((prev) => ({ ...prev, projects: nextProjects }));
    showToast('Project milestone updated.');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {projects.map((proj) => (
        <div key={proj.id} className="bg-white rounded-2xl p-5 border border-neutral-200/80 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase">{proj.level}</span>
              <span className="text-[11px] font-semibold text-neutral-400">{proj.career}</span>
            </div>
            <h3 className="font-extrabold text-base mb-1">{proj.name}</h3>
            <p className="text-xs text-neutral-600 leading-relaxed mb-3">{proj.problem}</p>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {proj.stack.map((s) => (
                <span key={s} className="px-2 py-0.5 rounded-md bg-[#F8F7F4] border border-neutral-200 text-[11px] font-semibold">{s}</span>
              ))}
            </div>
            <div className="space-y-1.5">
              {proj.milestones.map((m) => (
                <button
                  key={m.id}
                  onClick={() => toggleMilestone(proj.id, m.id)}
                  className="w-full flex items-center gap-2 text-left text-xs p-2 rounded-xl bg-[#F8F7F4] border border-neutral-200/80"
                >
                  {m.done ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <Circle className="w-4 h-4 text-neutral-300 shrink-0" />}
                  <span className={m.done ? 'line-through text-neutral-400' : 'text-[#1E1E1E]'}>{m.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// PAGE 9: LEARNING RESOURCES
// ============================================================================
function ResourcesPage({ userData, updateUserData, showToast }) {
  const [search, setSearch] = useState('');
  const filtered = (userData.resources || []).filter(
    (r) => r.name.toLowerCase().includes(search.toLowerCase()) || r.topic.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search resources by topic or name..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-neutral-200 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl p-5 border border-neutral-200/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase text-amber-600">{r.type} · {r.level}</span>
                <button
                  onClick={() => {
                    updateUserData((prev) => ({
                      ...prev,
                      resources: prev.resources.map((x) => (x.id === r.id ? { ...x, saved: !x.saved } : x))
                    }));
                    showToast(r.saved ? 'Removed from saved' : 'Resource saved!');
                  }}
                  className={`text-xs font-semibold ${r.saved ? 'text-amber-600' : 'text-neutral-400'}`}
                >
                  {r.saved ? 'Saved ★' : 'Save ☆'}
                </button>
              </div>
              <h3 className="font-bold text-sm mb-1">{r.name}</h3>
              <p className="text-xs text-neutral-600 mb-3">{r.reason}</p>
            </div>
            <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1E1E] hover:text-amber-600">
              Open Resource <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 10: PROGRESS TRACKING
// ============================================================================
function ProgressPage({ userData, updateUserData, showToast }) {
  const [topic, setTopic] = useState('');
  const [hours, setHours] = useState(1.5);
  const [day, setDay] = useState('Wed');

  const logSession = () => {
    if (!topic.trim()) return;
    const item = { id: `ls-${Date.now()}`, date: day, topic: topic.trim(), hours: Number(hours), notes: 'Logged study session' };
    updateUserData((prev) => ({ ...prev, learningSessions: [item, ...(prev.learningSessions || [])] }));
    setTopic('');
    showToast('Study session logged!');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 border border-neutral-200/80">
        <h3 className="font-bold text-sm mb-3">Log a Real Study Session</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <select value={day} onChange={(e) => setDay(e.target.value)} className="px-3 py-2 rounded-xl border border-neutral-300 text-sm bg-white">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <option key={d}>{d}</option>)}
          </select>
          <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="What did you study?" className="flex-1 px-3 py-2 rounded-xl border border-neutral-300 text-sm" />
          <input type="number" step="0.5" min="0.5" max="12" value={hours} onChange={(e) => setHours(e.target.value)} className="w-24 px-3 py-2 rounded-xl border border-neutral-300 text-sm" />
          <button onClick={logSession} className="px-5 py-2 rounded-xl bg-[#1E1E1E] text-white text-xs font-bold">Log Hours</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-neutral-200/80">
        <h3 className="font-bold text-sm mb-4">Learning History</h3>
        {(userData.learningSessions || []).length === 0 ? (
          <p className="text-xs text-neutral-500">No sessions logged yet.</p>
        ) : (
          <div className="space-y-2">
            {userData.learningSessions.map((s) => (
              <div key={s.id} className="p-3.5 rounded-xl bg-[#F8F7F4] border border-neutral-200 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">{s.topic}</p>
                  <p className="text-xs text-neutral-500">{s.date}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">{s.hours} hrs</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 11: CAREER PREPARATION
// ============================================================================
function CareerPrepPage({ userData, updateUserData, showToast }) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleItem = (id) => {
    updateUserData((prev) => ({
      ...prev,
      careerPrepChecklist: prev.careerPrepChecklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c))
    }));
  };

  const getInterviewQuestion = async () => {
    setLoading(true);
    try {
      const res = await callGeminiAPI({
        prompt: `Give 1 concise technical interview question and 3 bullet points on how to answer it well for a student applying to a ${userData.profile.targetCareer || 'Software Engineering'} internship.`,
        systemInstruction: 'Be concise, practical, and encouraging.'
      });
      setQuestion(res);
    } catch {
      setQuestion('Q: Explain the difference between overfitting and underfitting in machine learning.\n• Overfitting: Model memorizes training noise and performs poorly on unseen data.\n• Underfitting: Model is too simple to capture underlying patterns.\n• Fix: Use cross-validation, regularization, or more balanced features.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80">
        <h3 className="font-bold text-base mb-4">Internship & Portfolio Readiness Checklist</h3>
        <div className="space-y-2.5">
          {(userData.careerPrepChecklist || []).map((c) => (
            <button key={c.id} onClick={() => toggleItem(c.id)} className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#F8F7F4] border border-neutral-200 text-left">
              {c.done ? <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" /> : <Circle className="w-5 h-5 text-neutral-300 shrink-0" />}
              <div>
                <span className="text-[10px] font-bold uppercase text-amber-600 block">{c.category}</span>
                <span className={`text-sm font-medium ${c.done ? 'line-through text-neutral-400' : 'text-[#1E1E1E]'}`}>{c.text}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#1E1E1E] text-white rounded-2xl p-6 border border-neutral-800">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="font-bold text-base">AI Technical Interview Practice</h3>
            <p className="text-xs text-neutral-400">Tailored to {userData.profile.targetCareer || 'your target role'}</p>
          </div>
          <button onClick={getInterviewQuestion} disabled={loading} className="px-4 py-2 rounded-xl bg-amber-500 text-[#1E1E1E] text-xs font-bold hover:bg-amber-400">
            {loading ? 'Generating...' : 'Generate Practice Question'}
          </button>
        </div>
        {question && <div className="p-4 rounded-xl bg-neutral-800 text-xs sm:text-sm text-neutral-200 whitespace-pre-line leading-relaxed">{question}</div>}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 12: AI CAREER ASSISTANT
// ============================================================================
function AIAssistantPage({ userData, updateUserData, pendingAiPrompt, setPendingAiPrompt }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const SUGGESTIONS = [
    'What should I learn next?',
    'Explain Pointers in C Language with an example',
    'I have only 1 hour today, what should I study?',
    'How can I prepare for an internship?'
  ];

  useEffect(() => {
    if (pendingAiPrompt) {
      const promptToSend = pendingAiPrompt;
      setPendingAiPrompt('');
      sendMessage(promptToSend);
    }
  }, [pendingAiPrompt]);

  const sendMessage = async (customText) => {
    const msg = (customText ?? input).trim();
    if (!msg || loading) return;
    if (!customText) setInput('');
    updateUserData((prev) => ({
      ...prev,
      chatHistory: [...(prev.chatHistory || []), { role: 'user', text: msg }]
    }));
    setLoading(true);

    try {
      const p = userData.profile;
      const reply = await callGeminiAPI({
        prompt: msg,
        systemInstruction: `You are PathPilot AI, a concise, structured career mentor. Student context: ${p.fullName}, ${p.academicYear} ${p.degree} ${p.branch}, Target: ${p.targetCareer || 'Exploring'}, Skills: ${p.skills.map((s) => s.name).join(', ')}, Study time: ${p.hoursPerDay} hrs/day.`
      });
      updateUserData((prev) => ({ ...prev, chatHistory: [...(prev.chatHistory || []), { role: 'assistant', text: reply }] }));
    } catch {
      updateUserData((prev) => ({
        ...prev,
        chatHistory: [...(prev.chatHistory || []), { role: 'assistant', text: `Based on your ${userData.profile.targetCareer || 'tech'} goal, focus on completing your current roadmap phase tasks for 1–2 hours today and logging your session in Progress.` }]
      }));
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-200/80 flex flex-col h-[calc(100vh-10rem)] overflow-hidden shadow-sm">
      <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#1E1E1E] flex items-center justify-center">
            <Bot className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold">PathPilot AI Career Assistant</h3>
            <p className="text-[11px] text-neutral-500">Context-aware: knows your profile, skills & roadmap</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {(userData.chatHistory || []).map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
              m.role === 'user' ? 'bg-[#1E1E1E] text-white' : 'bg-[#F8F7F4] border border-neutral-200 text-[#1E1E1E]'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className="text-xs text-neutral-400 animate-pulse">PathPilot AI is thinking...</div>}
        <div ref={bottomRef} />
      </div>

      <div className="p-3 border-t border-neutral-100 bg-[#F8F7F4]/60 space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => sendMessage(s)} className="px-3 py-1 rounded-full bg-white border border-neutral-200 text-[11px] font-medium hover:border-amber-400">
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ask about your roadmap, skills, or today's study plan..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <button onClick={() => sendMessage()} disabled={loading} className="px-4 py-2.5 rounded-xl bg-amber-500 text-[#1E1E1E] font-bold hover:bg-amber-400">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 13: SETTINGS
// ============================================================================
function SettingsPage({ userData, updateUserData, onDeleteAccount, showToast }) {
  const prefs = userData.preferences || {};

  const togglePref = (key) => {
    updateUserData((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, [key]: !prev.preferences?.[key] }
    }));
    showToast('Notification preference updated.');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-4">
        <h3 className="font-bold text-base">Notification Preferences</h3>
        {[
          { key: 'studyReminders', label: 'Daily Study Reminders' },
          { key: 'emailNotifications', label: 'Roadmap & Assessment Updates' },
          { key: 'weeklyDigest', label: 'Weekly Progress Digest' }
        ].map((item) => (
          <label key={item.key} className="flex items-center justify-between py-2 border-b border-neutral-100 last:border-0 cursor-pointer">
            <span className="text-sm font-medium">{item.label}</span>
            <input type="checkbox" checked={Boolean(prefs[item.key])} onChange={() => togglePref(item.key)} className="w-4 h-4 accent-amber-500" />
          </label>
        ))}
      </div>

      <div className="bg-red-50 rounded-2xl p-6 border border-red-200">
        <h3 className="font-bold text-base text-red-800 mb-1">Danger Zone</h3>
        <p className="text-xs text-red-700 mb-4">Permanently delete your PathPilot AI account, uploaded documents, roadmaps, and logged sessions.</p>
        <button onClick={onDeleteAccount} className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700">
          Delete Account
        </button>
      </div>
    </div>
  );
}