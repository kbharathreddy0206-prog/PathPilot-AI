import { Roadmap, RoadmapCategory } from '../types';

function buildRoadmap(
  id: string,
  title: string,
  category: RoadmapCategory,
  difficulty: string,
  duration: string,
  description: string,
  docUrl: string,
  rawMilestones: Array<[string, string[]]>
): Roadmap {
  const milestones = rawMilestones.map(([mTitle, subs], mIdx) => ({
    id: `${id}-m${mIdx}`,
    index: mIdx + 1,
    title: mTitle,
    subtopics: subs.map((sTitle, sIdx) => ({
      id: `${id}-m${mIdx}-s${sIdx}`,
      title: sTitle,
    })),
  }));
  const totalTopics = milestones.reduce((acc, m) => acc + 1 + m.subtopics.length, 0);
  return { id, title, category, difficulty, duration, description, docUrl, milestones, totalTopics };
}

export const ROADMAP_LIBRARY: Roadmap[] = [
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
      ['Data Structures, Build Tools & Debugging', ['Linked Lists, Stacks & Queues in C', 'Trees & Hash Tables Implementation', 'Multi-File Projects & Makefiles', 'Debugging with GDB & Valgrind Memory Checker']],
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
      ['Concurrency & Build Systems', ['std::thread, mutex & lock_guard', 'Async, Futures & Promises', 'CMake & Package Managers (vcpkg/Conan)', 'Unit Testing (GoogleTest) & Sanitizers']],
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
      ['Testing & Frameworks', ['pytest, Fixtures & Mocking', 'Web APIs (FastAPI / Django / Flask)', 'Data Stack (NumPy, Pandas)', 'Packaging & Deployment']],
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
      ['Build Tools & Testing', ['Maven & Gradle', 'JUnit 5 & Mockito', 'Logging (SLF4J / Logback)', 'JVM Profiling & Garbage Collection']],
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
      ['Modules & Tooling', ['ES Modules (import / export)', 'npm / pnpm & package.json', 'Bundlers (Vite / esbuild)', 'Testing (Vitest / Jest) & ESLint']],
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
      ['TypeScript in Ecosystem', ['Typing React Props, Hooks & Events', 'Typing Node/Express & Zod Validation', 'Declaration Files (.d.ts)', 'Strict Mode Best Practices']],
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
      ['Testing & Production', ['Table-Driven Tests & Benchmarks', 'Profiling with pprof', 'Structured Logging (slog)', 'Multi-stage Docker Builds']],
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
      ['Concurrency & Async', ['Fearless Concurrency (Send & Sync)', 'Channels & Arc<Mutex<T>>', 'Async/Await with Tokio', 'Web APIs (Axum) & WebAssembly']],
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
      ['Performance & Transactions', ['ACID Properties & Isolation Levels', 'B-Tree, Hash & Composite Indexes', 'Reading EXPLAIN ANALYZE Plans', 'Preventing SQL Injection']],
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
      ['Testing, Security & Performance', ['Unit & E2E Testing (Vitest, Playwright)', 'CORS, XSS & CSRF Prevention', 'Core Web Vitals & Lazy Loading', 'Deploying to Vercel / Netlify']],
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
      ['Testing, Security & DevOps', ['API Integration & Load Testing', 'OWASP Top 10 Security', 'Docker Containers & CI/CD Pipelines', 'Observability (Metrics, Logs, Tracing)']],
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
      ['DevOps & Production Shipping', ['Dockerizing Full Stack Apps', 'GitHub Actions CI/CD', 'Monitoring, Error Tracking & Analytics', 'Cloud Hosting (Vercel, Render, AWS)']],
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
      ['Cloud & Observability', ['AWS / GCP / Azure Core Services', 'Prometheus & Grafana Dashboards', 'Centralized Logging (ELK / Loki)', 'Incident Response & SLOs']],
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
      ['Deployment & Portfolio', ['Model Serialization & FastAPI Serving', 'Experiment Tracking (MLflow / W&B)', 'End-to-End Capstone Project', 'Documentation & Technical Blogging']],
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
      ['Evaluation & Production', ['LLM-as-a-Judge & Regression Evals', 'Prompt Injection & Safety Defenses', 'Streaming UX & Caching', 'Observability & Cost Monitoring']],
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
      ['BI Tools & Dashboards', ['Power BI / Tableau Data Modeling', 'Interactive Filters & Drill-Downs', 'Executive Storytelling with Data', 'Automated Report Refreshes']],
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
      ['Testing & Publishing', ['Dependency Injection (Hilt)', 'Unit & UI Testing', 'WorkManager & Push Notifications', 'Signing & Google Play Console']],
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
      ['Testing & Distribution', ['XCTest & UI Tests', 'Instruments Performance Profiling', 'TestFlight Beta Testing', 'App Store Review & Release']],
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
      ['Offensive & Defensive Operations', ['Reconnaissance (Nmap) & Vulnerability Scanning', 'SIEM & Log Correlation (Splunk/Wazuh)', 'Incident Response Lifecycle', 'CTF Practice (TryHackMe / Hack The Box)']],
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
      ['Security & dApp Frontend', ['Reentrancy, Overflow & Access Control Audits', 'ethers.js / viem & wagmi', 'IPFS Decentralized Storage', 'Indexing with The Graph']],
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
      ['Non-Functional Testing', ['Performance & Load Testing (k6 / JMeter)', 'Accessibility Testing (axe)', 'Security Smoke Checks', 'Integrating Tests in GitHub Actions']],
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
      ['Leadership & Governance', ['Architecture Decision Records (ADRs)', 'C4 Model Diagrams', 'Cost, Compliance & Security Tradeoffs', 'Technical Debt Management']],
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
      ['Polish & Shipping', ['Profiling FPS & Memory Optimization', 'Save Systems & Scene Loading', 'Playtesting & Game Feel', 'Publishing to itch.io / Steam']],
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
      ['Testing & Handoff', ['Usability Testing & Synthesis', 'Design Systems & Tokens', 'Developer Handoff Specs', 'Building a Case-Study Portfolio']],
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
      ['Monitoring & Governance', ['Data & Concept Drift Detection', 'Shadow & Canary Model Rollouts', 'CI/CD/CT (Continuous Training)', 'Model Cards & Compliance']],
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
      ['High Availability & Backup', ['pg_dump & Point-in-Time Recovery (PITR)', 'Streaming Replication & Failover', 'Connection Pooling (PgBouncer)', 'Monitoring (pg_stat_statements)']],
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
      ['Execution & Growth', ['Agile Sprints & Release Planning', 'Analytics, Funnels & Retention', 'A/B Experimentation', 'Go-to-Market & Stakeholder Communication']],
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
      ['Testing & Performance', ['React DevTools Profiler', 'Code Splitting & Suspense', 'React Testing Library', 'TypeScript with React']],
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
      ['Production & Optimization', ['next/image & next/font', 'Metadata & Dynamic SEO', 'Middleware & Auth Integration', 'Deploying to Vercel / Docker']],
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
      ['Ecosystem & Testing', ['TypeScript with Vue', 'Vitest & Vue Test Utils', 'Nuxt.js SSR Basics', 'Performance & Deployment']],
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
      ['Architecture & Testing', ['Lazy Loading & Deferrable Views', 'NgRx / SignalStore', 'Jasmine / Jest Testing', 'SSR & Hydration']],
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
      ['Databases & Production', ['PostgreSQL / MongoDB Drivers & Prisma', 'WebSockets (Socket.io)', 'Clustering, PM2 & Logging', 'Security Headers (Helmet) & Testing']],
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
      ['Security & Microservices', ['Spring Security & JWT / OAuth2', 'Spring Boot Actuator & Metrics', 'Testing (@WebMvcTest, Testcontainers)', 'Docker & Cloud Deployment']],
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
      ['Backend & Release', ['REST APIs (Dio) & JSON Serialization', 'Local Storage (Hive / SQLite)', 'Firebase Auth & Firestore', 'Building APK / IPA Releases']],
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
      ['Compose & Security', ['Docker Compose Multi-Service Stacks', 'Healthchecks & Resource Limits', 'Non-Root Users & Image Scanning', 'Pushing to Docker Hub / GHCR']],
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
      ['Storage, Ingress & Scaling', ['PersistentVolumes & StatefulSets', 'Ingress Controllers & TLS', 'Horizontal Pod Autoscaler (HPA)', 'RBAC, Helm & Monitoring']],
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
      ['Networking & Scripting', ['SSH Keys, scp & rsync', 'ip, ss, curl, dig & Firewalls (ufw)', 'Bash Variables, Loops & Functions', 'Automating Dev Tasks']],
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
      ['Collaboration & Workflows', ['Pull Requests & Code Reviews', 'Forking & Open-Source Contributions', 'Git Stash & Tagging Releases', 'GitHub Actions Basics']],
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
      ['Graphs & Dynamic Programming', ['Graph Representations, BFS & DFS', 'Shortest Paths (Dijkstra, Bellman-Ford)', 'Union-Find (DSU) & Topological Sort', '1D/2D Dynamic Programming & Memoization']],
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
      ['Real-World Design Case Studies', ['URL Shortener & Pastebin', 'Real-Time Chat & Notification System', 'News Feed & Video Streaming', 'Search Autocomplete & Distributed File Storage']],
    ]
  ),
];

export function findRoadmapForGoal(goalText: string): Roadmap | undefined {
  const q = (goalText || '').trim().toLowerCase();
  if (!q) return undefined;
  const exact = ROADMAP_LIBRARY.find(
    (r) => r.id === q || r.title.toLowerCase() === q
  );
  if (exact) return exact;
  if (q.includes('data scien') || q.includes('machine learning') || q.includes('ml')) {
    return ROADMAP_LIBRARY.find((r) => r.id === 'ai-data-scientist');
  }
  if (q.includes('full stack') || q.includes('fullstack')) {
    return ROADMAP_LIBRARY.find((r) => r.id === 'fullstack');
  }
  if (q.includes('front')) return ROADMAP_LIBRARY.find((r) => r.id === 'frontend');
  if (q.includes('back')) return ROADMAP_LIBRARY.find((r) => r.id === 'backend');
  return ROADMAP_LIBRARY.find(
    (r) => r.title.toLowerCase().includes(q) || q.includes(r.title.toLowerCase())
  );
}
