// Single source of truth for site content — pulled from Gurdeep's resume (the Nov 2026 mobile
// resume, the same PDF the site serves). When the resume changes, change this file with it: the
// numbers here should never disagree with the PDF a recruiter downloads from the same page.

// Canonical production URL. Override with NEXT_PUBLIC_SITE_URL at build time.
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://gurdeepsaini.com'
).replace(/\/$/, '');

// Canonical travel URL. Override with NEXT_PUBLIC_TRAVEL_URL at build time. It lives here rather than
// in travel.js because the portfolio's nav links to it from a client component, and importing travel.js
// there would put every place and its checks in the browser bundle.
export const travelUrl = (
  process.env.NEXT_PUBLIC_TRAVEL_URL || 'https://travel.gurdeepsaini.com'
).replace(/\/$/, '');

// The portfolio's routes, in nav order. PortfolioShell renders these as links and sitemap.js maps
// them to URLs — one list, so adding a page can't leave it out of the sitemap.
//
// `updated` is the last time the page's copy meaningfully changed, in YYYY-MM-DD. It's the sitemap's
// lastmod: stamping every URL with the build time told crawlers the field carries no information.
// Bump it by hand when you rewrite a page; leaving it stale is better than a date that lies upward.
export const routes = [
  { href: '/', label: 'Home', updated: '2026-11-29', changeFrequency: 'monthly', priority: 1 },
  { href: '/about', label: 'About', updated: '2026-11-29', changeFrequency: 'yearly', priority: 0.8 },
  { href: '/experience', label: 'Experience', updated: '2026-11-29', changeFrequency: 'yearly', priority: 0.8 },
  { href: '/projects', label: 'Projects', updated: '2026-11-27', changeFrequency: 'yearly', priority: 0.8 },
  { href: '/contact', label: 'Contact', updated: '2026-09-19', changeFrequency: 'yearly', priority: 0.8 },
];

export const profile = {
  name: 'Gurdeep Saini',
  // `role` is the headline — the words a recruiter types into a search box — so it stays "Android
  // Developer" even though the job now spans iOS too. `title` and `level` are the actual job title;
  // they sit beside the role in the h1, and `title` is the JSON-LD jobTitle.
  role: 'Android Developer',
  title: 'SDE-2, Mobile (Android & iOS)',
  level: 'SDE-2',
  company: 'MoneyView',
  location: 'Bengaluru, India',
  email: 'codegurdeep@gmail.com',
  // No phone number here on purpose: nothing renders it, it's the first thing scrapers harvest,
  // and `telephone` was deliberately left out of the JSON-LD too. Email is the contact channel.
  twitter: '@casper2341', // the `creator` on every page's twitter card
  github: 'https://github.com/casper2341',
  linkedin: 'https://www.linkedin.com/in/gurdeep-saini-349a2227b/',
  // The filename is what lands in a recruiter's Downloads folder next to forty other resume.pdf's.
  // The old /resume.pdf 308s here (next.config.mjs), so links already out in the world still work.
  resume: '/Gurdeep-Saini-Android-Developer-Resume.pdf',
  tagline: 'I ship production Android — and iOS, through Kotlin Multiplatform — for a fintech app with 10M+ users, sweating the details users never notice but always feel.',
  // The hero's last fact chip. Say what you're open to, plainly — a recruiter skimming for 30
  // seconds won't scroll to the contact page to find out.
  availability: 'Open to Android roles',
};

export const typewriterPhrases = [
  "I'm Gurdeep Saini",
  'I build Android apps',
  'I ship iOS with KMP',
  'I ship fintech at scale',
  'I read fiction for fun',
];

// Headline numbers — the "wow" panel, Apple-style. stats[0] is also the share card's badge.
export const stats = [
  { value: '44%', label: 'Smaller download', detail: '79.1 MB → 44 MB via R8, vector drawables & App Bundles' },
  { value: '₹400Cr+', label: 'Loans disbursed', detail: '~US$45M through Compose loan journeys I built' },
  { value: '10M+', label: 'Users', detail: 'On MoneyView, which I ship on Android and iOS' },
  { value: '0', label: 'Data issues', detail: 'Moving 6+ tables from a legacy SQLite ORM to Room' },
];

// "What I build" comic panels for the home page.
export const panels = [
  {
    kicker: 'Performance',
    title: 'Made the app 44% lighter',
    body: 'Cut the download from 79.1 MB to 44 MB by tuning R8/ProGuard rules, converting raster assets to vector drawables and moving to App Bundles — and brought the ANR rate down by taking blocking work off the main thread.',
    tag: 'R8 · AAB · ANRs',
  },
  {
    kicker: 'Server-driven UI',
    title: 'Screens that change without a release',
    body: 'Built the Android client of an SDUI platform that took referrals from personal loans to 3+ products, then moved the loan plan selector — the core screen of the funnel — from a PWA to native SDUI on iOS.',
    tag: 'SDUI · Compose · KMP',
  },
  {
    kicker: 'Cross-platform',
    title: 'One codebase, two platforms',
    body: 'Moved screens, including KYC flows, into shared Kotlin Multiplatform modules with Koin and a unified Ktor API layer — and now ship features on both Android and iOS.',
    tag: 'KMP · Koin · Ktor',
  },
  {
    kicker: 'Craft',
    title: 'Details that hold up',
    body: 'Permission-free statement downloads with a version-split path around a DownloadManager issue below Android 10, offline-capable accounts on Room with Ktor sync, and a Room migration with zero data issues.',
    tag: 'WorkManager · Room · Ktor',
  },
];

// The resume's skill groups, plus the Firebase services the GitHub projects prove (Auth, Firestore,
// Realtime Database) — the site has room the one-page resume doesn't.
export const skills = [
  { group: 'Languages', items: ['Kotlin', 'Java'] },
  { group: 'Android', items: ['Jetpack Compose', 'Coroutines & Flow', 'RxJava', 'Room', 'WorkManager', 'ViewModel', 'XML Views', 'Material 3'] },
  { group: 'Architecture & DI', items: ['MVVM', 'MVI', 'Clean Architecture', 'Server-Driven UI', 'Hilt', 'Dagger', 'Koin'] },
  { group: 'Multiplatform & Networking', items: ['Kotlin Multiplatform', 'Ktor', 'Retrofit', 'OkHttp'] },
  { group: 'Build & Quality', items: ['R8/ProGuard', 'Android App Bundles', 'Gradle', 'Git', 'CI/CD', 'SonarQube'] },
  { group: 'Firebase & Analytics', items: ['Crashlytics', 'Remote Config', 'FCM', 'Auth', 'Firestore', 'Realtime Database', 'Mixpanel', 'AppsFlyer'] },
];

// Newest first. Both roles are at MoneyView, so the company blurb and the Play Store link sit on the
// current one only.
export const experience = [
  {
    role: 'SDE-2, Mobile (Android & iOS)',
    company: 'MoneyView',
    about: 'Fintech platform — loans, UPI, digital gold, FDs — with 10M+ users',
    period: 'Apr 2026 — Present',
    start: '2026-04', // YYYY-MM; feeds yearsOfExperience below
    location: 'Bengaluru, India',
    impact: [
      'Migrated the loan plan selector — the core screen of the loan funnel — from a PWA to a native SDUI screen on iOS, using Kotlin Multiplatform and the in-house KMP SDUI client, across 3 loan journeys.',
      'Shipped disability consent across 4 loan journeys and multi-employer verification, both behind feature flags, defining the app–backend API contracts; guided a teammate through the Top-up and Repeat rollout.',
      'Built a reusable consent component in Jetpack Compose for the in-house design system, first used in Top-up income consent with variant-based fields and user-level control.',
      'Delivered vernacular loan agreements on Android and iOS, rewriting the agreement PDF viewer from XML Views to Compose.',
      'Added plan-selector render-time tracking and post-disbursal event logging to investigate an applied-to-submit funnel drop and post-closure payment alerts.',
      'Moved referral eligibility from new-to-app to new-to-product across all entry points on Android and iOS.',
    ],
    stack: ['Kotlin', 'KMP', 'SDUI', 'Compose', 'iOS'],
    // The shipped app is the strongest proof on the page — a recruiter can install what you built.
    app: {
      label: 'See the app on Google Play',
      href: 'https://play.google.com/store/apps/details?id=com.whizdm.moneyview.loans',
    },
  },
  {
    role: 'SDE-1, Mobile (Android, KMP)',
    company: 'MoneyView',
    period: 'Feb 2023 — Mar 2026',
    start: '2023-02',
    location: 'Bengaluru, India',
    impact: [
      'Built Compose (MVVM, MVI) loan journeys that processed ₹400+ Cr (~US$45M) in disbursals.',
      'Cut app download size by 44% (79.1 MB → 44 MB) by tuning R8/ProGuard rules, converting raster assets to vector drawables and migrating to Android App Bundles.',
      'Migrated 6+ tables from a legacy SQLite ORM to Room with coroutine/Flow DAOs, a repository layer, indexes and versioned migrations — updating every call site with 0 data issues.',
      'Extended referrals from personal loans to 3+ products by building the Android client of a server-driven UI platform (Compose, Retrofit, Hilt, AppsFlyer attribution) and designing its API contracts; an SDUI countdown component lets campaigns change without app releases.',
      'Built an in-house analytics module from scratch (API client, Hilt DI, app-open event); its rollout exposed a latent Android ≤9 crash in a header plugin shared by all API clients, traced to a Kotlin library.',
      'Built permission-free loan-statement downloads from 3 entry points on a two-step async API (generate → fetch via WorkManager), with a version-split path: DownloadManager on Android 10+ and a custom stream writer below Android 10 to work around a DownloadManager issue.',
      'Migrated multiple screens, including KYC flows, into shared Kotlin Multiplatform modules with Koin DI and a unified Ktor API layer, removing duplicate platform-specific logic.',
      'Launched business loans for repeat and return borrowers and a micro-finance flow (income under ₹25K/month) by extending shared application screens across 4 loan journeys with conditional screens and form logic.',
      'Built offline-capable account management (add, edit, delete) for the Personal Finance Manager: 4 Compose screens with Room persistence and Ktor sync.',
      "Reduced the app's ANR rate by tracing ANRs through Crashlytics and removing main-thread blocking work.",
      'Built a compliance-driven foreclosure cool-off flow in MVI, and made RBI rules (address documents, consent text, name validation) backend- and Remote Config-driven so they change without app releases.',
      'Resolved 80+ SonarQube reliability issues, unit-tested 3 ViewModels, built a generic feedback bottom sheet and API (2–3 line integration) and fixed device-specific crashes.',
    ],
    stack: ['Kotlin', 'Compose', 'KMP', 'Hilt', 'Room', 'Ktor', 'WorkManager'],
  },
];

// Whole years since the earliest role began — the "N+ years" recruiters filter on first. Derived, so
// it can't go stale in the copy. The site is static, so this is evaluated at build time and ticks
// over on the first deploy after each anniversary rather than on the day.
const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;
const careerStart = Math.min(...experience.map((job) => Date.parse(`${job.start}-01`)));
export const yearsOfExperience = Math.floor((Date.now() - careerStart) / YEAR_MS);

export const education = {
  school: 'Vellore Institute of Technology, Bhopal',
  degree: 'B.Tech, Computer Science and Engineering',
  detail: 'CGPA 8.3 / 10.0',
  period: 'July 2019 — June 2023',
};

// Order is display order. The `featured` ones lead: they're the only cards on the home page, they
// get their own write-up page at /projects/<slug> (and a sitemap entry), and their cards link there
// rather than straight off-site — the write-up keeps a recruiter on this domain and gives a crawler
// something to index. Everything else is a plain card that links to GitHub.
//
// Write-up claims are checked against each repo's code, not its README: where the two disagree (a
// README promising a module that doesn't exist), the code wins. `status` says plainly what isn't
// built yet — an interviewer will open the repo, and the page shouldn't have promised more.
export const projects = [
  {
    slug: 'multi-user-canvas',
    featured: true,
    title: 'Multi-User Canvas',
    blurb: 'A real-time collaborative drawing app — join a room by code and sketch together with live strokes, cursors and chat over Firebase, plus host lock/kick controls and PNG export.',
    stack: ['Compose', 'Realtime DB', 'Firestore', 'Hilt'],
    href: 'https://github.com/casper2341/GuriMultiUserCanvas',
    writeup: {
      updated: '2026-11-27',
      problem: "Drawing together on phones means every stroke, cursor and chat message has to reach everyone in the room a moment after it's drawn — without one person's undo erasing someone else's work, and without a stranger defacing a room they weren't invited to.",
      built: [
        'Rooms joined by a short code, generated and checked against Firestore for collisions before it is handed out.',
        'Strokes stream through Firebase Realtime Database as child added / changed / removed events, wrapped in callbackFlow so the canvas is a single Flow of state.',
        "Per-user undo and redo. Undo soft-deletes a stroke rather than removing it, so one person's undo never touches anyone else's drawing.",
        'Live cursors for every participant, and chat inside the room.',
        "Host controls — lock the canvas, kick a participant, end the session — enforced in Firebase security rules, not just hidden behind the host's buttons.",
        'Freehand, line, rectangle, oval and text tools; export renders every stroke to a PNG and uploads it to Firebase Storage.',
      ],
      architecture: 'A multi-module Gradle build: feature modules for auth, rooms and the canvas sit on core modules for UI, data, network and models, and dependencies only flow one way. Hilt wires it together. Firestore holds the slower-moving room and participant records; Realtime Database carries the high-frequency traffic — strokes, cursors and chat.',
      status: 'In active development — rooms, drawing, chat and host controls are built.',
    },
  },
  {
    slug: 'viral-vault',
    featured: true,
    title: 'Viral Vault',
    blurb: 'Connects viral content to market moves — finds brands mentioned in trending YouTube videos, maps them to stock tickers and shows live prices alongside a viral score.',
    stack: ['Compose', 'Retrofit', 'YouTube API', 'StateFlow'],
    href: 'https://github.com/casper2341/ViralVault',
    writeup: {
      updated: '2026-11-27',
      problem: 'Viral moments move markets — a brand blowing up in a video, a product going viral in a review — but seeing that connection as it happens means cross-referencing YouTube trends with a stock ticker by hand.',
      built: [
        'Pulls trending videos from the YouTube Data API and detects brand mentions in their titles and descriptions.',
        'Maps each brand to its stock ticker and fetches live price, change and volume from Alpha Vantage.',
        'Ranks videos with a viral score — views × engagement × a time-decay factor, with comments weighted double — so a fresh video people are talking about outranks an old one with more raw views.',
        'A Compose and Material 3 UI with a hand-picked light/dark palette, and Navigation Compose across six screens.',
      ],
      architecture: 'Retrofit and OkHttp on Coroutines, with ViewModels exposing StateFlow UI state. Screens currently call a shared Retrofit provider directly; a repository layer, Room for the watchlist and Hilt are the next step.',
      status: 'The trending feed and stock details are live. Search, the watchlist and the prediction game are scaffolded screens.',
    },
  },
  {
    slug: 'genai-resume-reviewer',
    featured: true,
    title: 'GenAI Resume Reviewer',
    blurb: 'Hands a resume PDF straight to Gemini through Firebase AI Logic and streams the feedback into a Compose UI — with the model and prompt swappable from Remote Config, no release needed.',
    stack: ['Gemini', 'Firebase AI', 'Compose', 'Remote Config'],
    href: 'https://github.com/casper2341/GuriResumeRewrite',
    writeup: {
      updated: '2026-11-27',
      problem: "Generic resume advice is easy to find; feedback on your own resume isn't. And with an LLM behind the app, tuning the prompt or moving to a newer model shouldn't need a Play Store release.",
      built: [
        'Picks a PDF with the system file picker and sends its bytes to Gemini as inline multimodal input — the model reads the document itself, with no on-device text extraction.',
        'Streams the answer with generateContentStream, so feedback appears as it is written instead of after a long spinner.',
        'Reads the model name and the prompt from Firebase Remote Config, so either can change for every user without shipping an update.',
        'A Compose and Material 3 UI driven by a single StateFlow of screen state.',
      ],
      architecture: 'MVVM: one ViewModel owns the Firebase AI Logic model (Google AI backend) and exposes a StateFlow; a small typed wrapper over Remote Config reads both plain-string and JSON-encoded parameters. Min SDK 24.',
    },
  },
  {
    slug: 'doctor-patient-appointments',
    featured: true,
    title: 'Doctor–Patient Appointments',
    blurb: 'Appointment booking with separate doctor and patient experiences — availability, browsing, date booking and status tracking — on Compose, Firebase and Hilt.',
    stack: ['Compose', 'Firebase', 'Hilt', 'MVVM'],
    href: 'https://github.com/casper2341/GuriDocPat',
    writeup: {
      updated: '2026-11-27',
      problem: "Booking a doctor shouldn't take a phone call and a paper diary. Doctors need a way to publish when they're free; patients need to see it and book a slot in a few taps.",
      built: [
        'A role chosen at sign-up, then separate doctor and patient dashboards, each with its own navigation graph and bottom bar.',
        'Doctors set their availability; patients browse doctors, open a profile, pick a date and book.',
        'Bookings are stored with a status that starts as pending, and doctors and patients each see their own appointment list.',
        'Firebase Authentication for sign-in, and Cloud Firestore for users, availability and appointments.',
      ],
      architecture: 'Feature packages — auth, appointments, availability, profile and both dashboards — each split into presentation and ViewModel layers, with repositories behind interfaces and Hilt for injection throughout.',
    },
  },
  {
    title: 'This Website',
    blurb: 'This portfolio and its travel atlas — one Next.js 16 app on two domains, with world and India maps projected to SVG on the server and no UI kit or map library.',
    stack: ['Next.js', 'React', 'd3-geo', 'SVG'],
    href: 'https://github.com/casper2341/gurdeepsaini',
  },
  // The rest, strongest first. Every blurb here was checked against the repo's code (Nov 2026) —
  // several older ones promised features the code doesn't have. GuriMoviesTMDB and GuriWorkManager
  // are left off: both are still the empty "Hello Android" starter, and a card for them would send
  // a recruiter to a blank repo.
  {
    title: 'Slate Board',
    blurb: 'A drawing canvas for kids in Compose — colours, brush sizes, undo and redo on an MVI state machine, and saving to the gallery through MediaStore.',
    stack: ['Compose', 'MVI', 'Canvas', 'MediaStore'],
    href: 'https://github.com/casper2341/Slate_Board',
  },
  {
    title: 'Movies, Clean Architecture',
    blurb: "TMDB's popular movies and their details, in clean-architecture layers — API, repository, use cases, ViewModels — wired by a hand-written service locator instead of a DI framework.",
    stack: ['Compose', 'Retrofit', 'Use cases', 'Coil'],
    href: 'https://github.com/casper2341/GuriServiceLocator',
  },
  {
    title: 'Quizzy',
    blurb: 'A Compose quiz on clean architecture — questions stored in Room behind a repository and a use case, streak tracking, and Navigation Compose from splash to final score.',
    stack: ['Compose', 'Room', 'Navigation', 'Clean Arch'],
    href: 'https://github.com/casper2341/GuriQuizzy',
  },
  {
    title: 'Finance Manager',
    blurb: 'A personal finance tracker in Compose — log transactions, browse history and manage categories, each screen on its own state/event contract — plus a Google Sheets API reader.',
    stack: ['Compose', 'MVI', 'Retrofit', 'Sheets API'],
    href: 'https://github.com/casper2341/GuriFinanceManager',
  },
  {
    title: 'Video Call App',
    blurb: 'Video calling built on the Stream Video SDK — a connect screen and a Compose call screen — with Koin for DI and Firebase Remote Config.',
    stack: ['Compose', 'Stream SDK', 'Koin', 'Remote Config'],
    href: 'https://github.com/casper2341/GuriVidCall',
  },
  {
    title: 'Room + Compose CRUD',
    blurb: 'Add, edit and delete records in a Room database from a Compose UI, through a ViewModel driven by event intents and a single UI state.',
    stack: ['Compose', 'Room', 'MVI'],
    href: 'https://github.com/casper2341/GuriRoom',
  },
  {
    title: 'Firestore Notes',
    blurb: 'A notes app on Cloud Firestore — add, edit and delete notes from Compose, through an event-driven ViewModel.',
    stack: ['Compose', 'Firestore', 'Coroutines'],
    href: 'https://github.com/casper2341/GuriFireStore',
  },
  {
    title: 'Firebase Sign-In',
    blurb: 'Google One Tap sign-in with Firebase Authentication in Compose — sign in, see your profile, sign out.',
    stack: ['Compose', 'Firebase Auth', 'One Tap'],
    href: 'https://github.com/casper2341/GuriFirebaseSignIn',
  },
  {
    title: 'Remote Config Demo',
    blurb: 'Feature flags and remote-driven UI using Firebase Remote Config, with typed reads of string, boolean and number values in Compose.',
    stack: ['Compose', 'Remote Config'],
    href: 'https://github.com/casper2341/GuriRemoteConfig',
  },
  {
    title: 'Dynamic App Icon',
    blurb: 'Switches the launcher icon at runtime by toggling activity-aliases, with the choice driven by Firebase Remote Config.',
    stack: ['Kotlin', 'activity-alias', 'Remote Config'],
    href: 'https://github.com/casper2341/GuriDynamicIcon',
  },
  {
    title: 'Background Downloads',
    blurb: 'Downloads that need no storage permission — a WorkManager job waits for a network connection, then hands the file to the system DownloadManager, which saves it to Downloads and notifies on completion.',
    stack: ['Kotlin', 'WorkManager', 'DownloadManager'],
    href: 'https://github.com/casper2341/GuriDownload',
  },
  {
    title: 'Compose Shapes',
    blurb: 'Shapes drawn with the Compose Canvas API — a circle, a rectangle and a Path-built triangle so far — from a list to a detail screen via Navigation Compose.',
    stack: ['Compose', 'Canvas', 'Navigation'],
    href: 'https://github.com/casper2341/GuriCanvas',
  },
  {
    title: 'Weather App',
    blurb: 'Current weather for where you are — the OpenWeather API over Retrofit, the fused location provider, and a Compose UI.',
    stack: ['Compose', 'Retrofit', 'Location'],
    href: 'https://github.com/casper2341/WeatherApp',
  },
  {
    title: '7 Minute Workout',
    blurb: 'A guided 12-exercise workout with countdown timers and spoken cues, a BMI calculator, and workout history saved in Room.',
    stack: ['Kotlin', 'Room', 'TextToSpeech'],
    href: 'https://github.com/casper2341/7MinWorkOut',
  },
  {
    title: 'Employee Records',
    blurb: 'An employee list on Room with Coroutines and RecyclerView — add, edit and delete, on XML views.',
    stack: ['Kotlin', 'Room', 'RecyclerView'],
    href: 'https://github.com/casper2341/Room',
  },
  {
    title: 'Quiz App (2022)',
    blurb: 'An early quiz app on XML views — multiple-choice questions and a result screen.',
    stack: ['Kotlin', 'XML'],
    href: 'https://github.com/casper2341/Quizzyy',
  },
  {
    title: 'CalSi',
    blurb: 'A clean, simple calculator app built in Kotlin.',
    stack: ['Kotlin', 'XML'],
    href: 'https://github.com/casper2341/CalSi',
  },
  {
    title: "Let's Connect",
    blurb: 'A social Q&A app in Java — ask and answer questions, post photos and videos, and chat — on Firebase Auth, Firestore, Realtime Database and Storage, with ExoPlayer for video.',
    stack: ['Java', 'Firebase', 'ExoPlayer'],
    href: 'https://github.com/casper2341/Let-s-Connect',
  },
  {
    title: 'Ethereum Crowdfunding',
    blurb: 'A crowdfunding dapp — a Solidity campaign factory where contributors vote to approve each spending request — with a Next.js front end over web3.',
    stack: ['Solidity', 'web3.js', 'Next.js'],
    href: 'https://github.com/casper2341/BlockChain_Project',
  },
];

export const featuredProjects = projects.filter((project) => project.featured);

// A featured project without a slug would render a card linking to /projects/undefined; without a
// write-up, a page with nothing on it. Fail the build instead, the way travel.js does for its data.
for (const project of featuredProjects) {
  if (!project.slug || !project.writeup) {
    throw new Error(`profile.js: featured project "${project.title}" needs both a slug and a writeup`);
  }
}

export const getProject = (slug) => featuredProjects.find((project) => project.slug === slug);
