import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
    getAuth,
    GoogleAuthProvider,
    browserLocalPersistence,
    browserSessionPersistence,
    onAuthStateChanged,
    setPersistence,
    signInWithPopup,
    signOut
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
    getFirestore,
    collection,
    doc,
    getDoc,
    getDocFromServer,
    getDocs,
    setDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    writeBatch,
    updateDoc,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

// Existing EmailJS configuration preserved from script.js.
// NOTE: If you create a dedicated customer confirmation template in EmailJS
// (with "To Email" set to {{to_email}}), paste its template ID below.
const EMAILJS_PUBLIC_KEY = 'K-6Oe9Ojj8g5Sk73b';
const EMAILJS_SERVICE_ID = 'service_o4o2gtq';
const EMAILJS_ADMIN_TEMPLATE_ID = 'template_agkp122';
const EMAILJS_CUSTOMER_TEMPLATE_ID = 'template_kmkrdjq';
const ADMIN_EMAIL = 'hussainllc11@gmail.com';
const WHATSAPP_NUMBER = '923126838112';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const OperationType = {
    CREATE: 'create',
    UPDATE: 'update',
    DELETE: 'delete',
    LIST: 'list',
    GET: 'get',
    WRITE: 'write'
};

// Verified services mapped to firestore.rules allowed category IDs.
// Entries with `firestoreId` share an underlying allowed Firestore ID while keeping distinct UI options.
const SERVICE_CATEGORIES = [
    {
        id: 'fullstack-web',
        group: 'Web & Software',
        title: 'Full-Stack Web Development',
        icon: 'fas fa-layer-group',
        keywords: 'react nextjs node mongodb mysql firebase web app dashboard portal mvp',
        shortDesc: 'End-to-end web apps built with React, Next.js, Node.js, MongoDB, MySQL, and Firebase.',
        dynamicType: 'fullstack',
        options: [
            { title: 'New Web Application', desc: 'Architecture, UI, backend API, and database planning.' },
            { title: 'Custom Dashboard / Portal', desc: 'Admin panels, analytics views, and user management.' },
            { title: 'MVP Planning & Scoping', desc: 'Turn an idea into a clear roadmap and technical plan.' },
            { title: 'Existing App Upgrade', desc: 'Refactor features, improve performance, or fix bugs.' }
        ]
    },
    {
        id: 'frontend-dev',
        group: 'Web & Software',
        title: 'Frontend Development',
        icon: 'fas fa-desktop',
        keywords: 'ui ux html css javascript react nextjs tailwind bootstrap responsive wordpress',
        shortDesc: 'Responsive interfaces with React, Next.js, JavaScript, Tailwind, and Bootstrap.',
        options: [
            { title: 'Responsive Website UI', desc: 'Mobile-friendly pages designed for clarity and speed.' },
            { title: 'Landing Page Redesign', desc: 'Modern layouts focused on readability and mobile UX.' },
            { title: 'WordPress Customization', desc: 'Theme setup, layout improvements, and site updates.' },
            { title: 'UI Refinement & Audit', desc: 'Spacing, readability, navigation, and responsiveness fixes.' }
        ]
    },
    {
        id: 'backend-api',
        group: 'Web & Software',
        title: 'Backend & API Development',
        icon: 'fas fa-server',
        keywords: 'api rest nodejs express database mongodb mysql firebase auth security server',
        shortDesc: 'Node.js, Express, REST APIs, authentication, SQL/MySQL, MongoDB, and Firebase setups.',
        options: [
            { title: 'REST API Design & Build', desc: 'Clean endpoints, validation, and third-party connections.' },
            { title: 'Database Architecture', desc: 'MongoDB, MySQL, or Firestore schema and query design.' },
            { title: 'Authentication & Role Access', desc: 'Secure sign-in flows and admin/user permissions.' },
            { title: 'Performance & Bug Fixing', desc: 'Debug backend issues and optimize API reliability.' }
        ]
    },
    {
        id: 'ecommerce-dev',
        group: 'Web & Software',
        title: 'E-commerce Development',
        icon: 'fas fa-shopping-bag',
        keywords: 'online store shop cart catalog checkout woocommerce ecommerce product',
        shortDesc: 'Online stores with product catalogs, carts, responsive layouts, and order flows.',
        options: [
            { title: 'New Online Store', desc: 'Custom storefront built with React/Node.js or WordPress.' },
            { title: 'Product Catalog & Filters', desc: 'Clean browsing, search, and category organization.' },
            { title: 'Store Redesign & Conversion', desc: 'Improve layout, mobile shopping UX, and trust cues.' },
            { title: 'Store Maintenance & Support', desc: 'Updates, product uploads, and speed improvements.' }
        ]
    },
    {
        id: 'amazon-wholesale',
        group: 'Amazon & E-Commerce',
        title: 'Amazon Wholesale',
        icon: 'fas fa-boxes-stacked',
        keywords: 'amazon fba wholesale helium 10 keepa jungle scout sourcing catalog seller',
        shortDesc: 'Guidance grounded in Amazon seller research, catalog checks, and Helium 10 / Keepa / Jungle Scout.',
        dynamicType: 'amazon-wholesale',
        options: [
            { title: 'Wholesale Readiness Review', desc: 'Evaluate goals, workflow, and research tools needed.' },
            { title: 'Product Evaluation Criteria', desc: 'Check sales velocity, pricing history, and competition.' },
            { title: 'Competitor & Keepa Analysis', desc: 'Read price trends, Buy Box behavior, and stock cues.' },
            { title: 'Listing & Catalog Support', desc: 'Review seller requirements and listing quality basics.' }
        ]
    },
    {
        id: 'amazon-startup',
        group: 'Amazon & E-Commerce',
        title: 'Amazon Business Setup',
        icon: 'fas fa-rocket',
        keywords: 'amazon launch startup seller account beginners fba product research keywords',
        shortDesc: 'Practical step-by-step orientation for new Amazon sellers based on VA & e-commerce work.',
        options: [
            { title: 'First-Time Seller Roadmap', desc: 'Understand key stages from research to launch.' },
            { title: 'Tool Stack Walkthrough', desc: 'How to use Helium 10, Jungle Scout, and Keepa effectively.' },
            { title: 'Listing & Keyword Fundamentals', desc: 'Structure titles, bullets, and search terms clearly.' },
            { title: 'Avoiding Common Mistakes', desc: 'Spot risky niches, weak margins, and research gaps.' }
        ]
    },
    {
        id: 'social-media-marketing',
        group: 'Digital Marketing',
        title: 'Social Media Marketing',
        icon: 'fas fa-share-nodes',
        keywords: 'social media facebook instagram content calendar branding engagement growth',
        shortDesc: 'Social media account management, content strategy, posting workflows, and audience engagement.',
        options: [
            { title: 'Content Calendar Planning', desc: 'Consistent posting themes tailored to your audience.' },
            { title: 'Profile & Bio Optimization', desc: 'Clear positioning, links, and calls to action.' },
            { title: 'Facebook & Instagram Strategy', desc: 'Pair organic content with structured promotional planning.' },
            { title: 'Reporting & Review Setup', desc: 'Track reach, clicks, and enquiries clearly.' }
        ]
    },
    {
        id: 'digital-marketing',
        group: 'Digital Marketing',
        title: 'Digital Marketing Consultation',
        icon: 'fas fa-bullhorn',
        keywords: 'digital marketing online growth campaign ads analytics seo search console',
        shortDesc: 'Campaign planning, brand development, online presence, and e-commerce growth solutions.',
        dynamicType: 'digital-marketing',
        options: [
            { title: 'Digital Campaign Planning', desc: 'Map channels, goals, and realistic rollout stages.' },
            { title: 'Social Media & Content Strategy', desc: 'Build cohesive messaging across active platforms.' },
            { title: 'E-commerce Growth Review', desc: 'Align storefront pages, products, and online promotion.' },
            { title: 'Website & Social Integration', desc: 'Connect traffic sources cleanly to enquiry flows.' }
        ]
    },
    {
        id: 'ai-agent-dev',
        group: 'AI & Automation',
        title: 'AI Agents & Automation',
        icon: 'fas fa-robot',
        keywords: 'ai agent gemini automation chatbot workflow assistant integration api',
        shortDesc: 'Custom web assistants, Gemini AI agents, and workflow automation connected to real app flows.',
        dynamicType: 'ai-agent',
        options: [
            { title: 'Website AI Assistant', desc: 'Interactive Q&A, lead capture, or guided support widget.' },
            { title: 'Task-Focused Gemini Agent', desc: 'Structured prompt flows using Google Gemini API.' },
            { title: 'Workflow & API Automation', desc: 'Automate intake summaries, notifications, and handoffs.' },
            { title: 'Prototype & Feasibility Call', desc: 'Scope capabilities, limits, and API usage cleanly.' }
        ]
    },
    {
        id: '3d-web-dev',
        firestoreId: 'frontend-dev',
        group: 'Web & Software',
        title: '3D Web Development',
        icon: 'fas fa-cube',
        keywords: '3d webgl threejs interactive animation portfolio showcase studio',
        shortDesc: 'Interactive Three.js scenes, spatial camera motion, and 3D product/portfolio showcases.',
        defaultFocus: 'Interactive 3D / WebGL Experience',
        options: [
            { title: 'Interactive 3D / WebGL Experience', desc: 'Three.js scenes and engaging visual product showcases.' },
            { title: '3D Hero / Portfolio Studio', desc: 'Lightweight WebGL focal scenes with mobile fallbacks.' },
            { title: 'Product Viewer Integration', desc: 'Orbit controls, lighting, and responsive canvas framing.' },
            { title: '3D Performance Optimization', desc: 'Improve frame rates and mobile responsiveness.' }
        ]
    },
    {
        id: 'general-consultation',
        group: 'Advisory',
        title: 'General Consultation',
        icon: 'fas fa-compass',
        keywords: 'general advice business technology roadmap planning second opinion strategy',
        shortDesc: 'Broad planning across websites, online stores, digital marketing, e-commerce, and AI tools.',
        options: [
            { title: 'Website & Growth Roadmap', desc: 'Decide what to build and promote first.' },
            { title: 'Tech Stack Selection', desc: 'Pick practical tools for your budget and goals.' },
            { title: 'Multi-Channel Strategy', desc: 'Connect web, social media, and e-commerce.' },
            { title: 'Project Second Opinion', desc: 'Review a current site, quote, or technical plan.' }
        ]
    }
];

const DYNAMIC_FIELD_CONFIG = {
    fullstack: {
        heading: 'Full-Stack Project Details',
        hint: 'Help me prepare technical recommendations for your build.',
        fields: [
            { key: 'websiteRequirements', label: 'Website requirements', type: 'textarea', maxLength: 600, placeholder: 'Describe the pages, user roles, or goals for the web application...' },
            { key: 'keyFeatures', label: 'Key features needed', type: 'textarea', maxLength: 600, placeholder: 'e.g., Login, booking calendar, payments, dashboard, search, uploads...' },
            { key: 'technicalPreferences', label: 'Technical preferences', type: 'input', maxLength: 400, placeholder: 'e.g., React, Next.js, Node.js, MongoDB, MySQL, Firebase, WordPress, or Open to advice' }
        ]
    },
    'amazon-wholesale': {
        heading: 'Amazon Wholesale Details',
        hint: 'Share your current focus so the consultation stays practical.',
        fields: [
            { key: 'businessGoals', label: 'Business goals', type: 'textarea', maxLength: 600, placeholder: 'What targets or milestones are you working toward?' },
            { key: 'businessStage', label: 'Current business stage', type: 'select', maxLength: 200, options: ['', 'Researching / Just starting', 'Seller account created', 'Active seller looking to grow', 'Managing an existing catalog'] },
            { key: 'marketplaceInterests', label: 'Marketplace interests', type: 'input', maxLength: 300, placeholder: 'e.g., Amazon US, UK, Canada, Germany, UAE' }
        ]
    },
    'digital-marketing': {
        heading: 'Digital Marketing Details',
        hint: 'Tell me where you want to reach customers and measure results.',
        fields: [
            { key: 'targetPlatforms', label: 'Target platforms', type: 'input', maxLength: 300, placeholder: 'e.g., Google Ads, Facebook, Instagram, SEO / Search Console' },
            { key: 'businessType', label: 'Business type', type: 'input', maxLength: 200, placeholder: 'e.g., E-commerce store, local service, SaaS, agency, personal brand' },
            { key: 'marketingObjectives', label: 'Marketing objectives', type: 'textarea', maxLength: 600, placeholder: 'e.g., More website visits, enquiries, bookings, online orders, brand awareness...' }
        ]
    },
    'ai-agent': {
        heading: 'AI Agent Details',
        hint: 'Outline what you want the assistant or agent to accomplish.',
        fields: [
            { key: 'agentPurpose', label: 'Intended agent purpose', type: 'textarea', maxLength: 600, placeholder: 'Who will use the agent and what problem should it solve?' },
            { key: 'expectedTasks', label: 'Expected tasks', type: 'textarea', maxLength: 600, placeholder: 'e.g., Answer FAQs, qualify enquiries, summarize docs, draft replies...' },
            { key: 'desiredIntegrations', label: 'Desired integrations', type: 'input', maxLength: 400, placeholder: 'e.g., Website chat, Gemini API, Email, Firestore, CRM, WhatsApp' }
        ]
    }
};

const FIELD_LABELS = {
    websiteRequirements: 'Website requirements',
    keyFeatures: 'Key features',
    technicalPreferences: 'Technical preferences',
    businessGoals: 'Business goals',
    businessStage: 'Business stage',
    marketplaceInterests: 'Marketplace interests',
    targetPlatforms: 'Target platforms',
    businessType: 'Business type',
    marketingObjectives: 'Marketing objectives',
    agentPurpose: 'Agent purpose',
    expectedTasks: 'Expected tasks',
    desiredIntegrations: 'Desired integrations'
};

const TIME_SLOTS = [
    { hhmm: '1000', label: '10:00 AM PKT' },
    { hhmm: '1100', label: '11:00 AM PKT' },
    { hhmm: '1200', label: '12:00 PM PKT' },
    { hhmm: '1400', label: '02:00 PM PKT' },
    { hhmm: '1500', label: '03:00 PM PKT' },
    { hhmm: '1600', label: '04:00 PM PKT' },
    { hhmm: '1700', label: '05:00 PM PKT' },
    { hhmm: '1900', label: '07:00 PM PKT' },
    { hhmm: '2000', label: '08:00 PM PKT' },
    { hhmm: '2100', label: '09:00 PM PKT' }
];

const BUDGET_RANGES = [
    '',
    'Consultation only / Not sure yet',
    'Under $250',
    '$250 – $500',
    '$500 – $1,000',
    '$1,000 – $2,500',
    '$2,500+'
];

const MEETING_OPTIONS = [
    {
        value: 'Google Meet Video Call',
        label: 'Google Meet',
        badge: 'Video Call',
        icon: 'fas fa-video',
        desc: 'Live screen-sharing video call with a calendar invite link.'
    },
    {
        value: 'Zoom Video Call',
        label: 'Zoom',
        badge: 'Video Call',
        icon: 'fas fa-laptop-code',
        desc: 'Scheduled Zoom meeting ideal for walkthroughs and demos.'
    },
    {
        value: 'WhatsApp Voice / Video Call',
        label: 'Phone Call',
        badge: 'Voice / WhatsApp',
        icon: 'fas fa-phone-volume',
        desc: 'Direct phone or WhatsApp voice/video call for quick talks.'
    },
    {
        value: 'Email Async Consultation',
        label: 'Email Consultation',
        badge: 'Async Written',
        icon: 'fas fa-envelope-open-text',
        desc: 'Written recommendations and action plan sent straight to your inbox.'
    }
];

const MEETING_TYPES = MEETING_OPTIONS.map((m) => m.value);

const COUNTRY_OPTIONS = [
    'Pakistan',
    'Afghanistan',
    'United Arab Emirates',
    'Saudi Arabia',
    'United Kingdom',
    'United States',
    'Canada',
    'Germany',
    'Australia',
    'Qatar',
    'Kuwait',
    'Oman',
    'Bahrain',
    'Turkey',
    'Malaysia',
    'India',
    'Netherlands',
    'France',
    'Sweden',
    'Norway',
    'Italy',
    'Spain',
    'Singapore',
    'New Zealand',
    'Ireland',
    'Other'
];

const STEP_LABELS = [
    'Service',
    'Meeting',
    'Calendar',
    'Details',
    'Confirm'
];

let db = null;
let auth = null;
let googleProvider = null;
let firebaseReady = false;
let firebaseInitPromise = null;
let currentUser = null;
let isCurrentUserAdmin = false;
let authReady = false;
const slotCache = new Map();
let activeDropdownCloseFn = null;
let adminLoadPromise = null;
let adminNoticeTimer = null;

const state = {
    step: 1,
    categoryId: '',
    selectedOptions: [],
    meetingType: MEETING_OPTIONS[0].value,
    date: '',
    timeSlot: '',
    slotHhmm: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    calMonth: new Date().getMonth(),
    calYear: new Date().getFullYear(),
    bookedHhmm: new Set(),
    loadingSlots: false,
    slotError: '',
    fullName: '',
    email: '',
    country: '',
    phone: '',
    companyName: '',
    budgetRange: '',
    description: '',
    additionalRequirements: '',
    categoryDetails: {},
    showCategoryExtras: false,
    fieldErrors: {},
    error: '',
    submitting: false,
    confirmation: null,
    copyNotice: '',
    adminTab: 'bookings',
    adminBookings: [],
    adminMessages: [],
    adminLoading: false,
    adminHasLoaded: false,
    adminLastLoadedAt: null,
    adminSigningIn: false,
    adminBusyIds: new Set(),
    adminNotice: '',
    adminError: '',
    adminEmailRelayWarning: '',
    smtpConfigured: false,
    adminCategoryFilter: 'all',
    adminStatusFilter: 'all',
    adminSearch: ''
};

// Safe DOM helper (never uses innerHTML for untrusted data)
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getSelectedCategory() {
    return SERVICE_CATEGORIES.find((c) => c.id === state.categoryId) || null;
}

function getMeetingOption(value) {
    return MEETING_OPTIONS.find((m) => m.value === value) || MEETING_OPTIONS[0];
}

function toDateStr(year, monthIndex, day) {
    return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function todayStr() {
    const now = new Date();
    return toDateStr(now.getFullYear(), now.getMonth(), now.getDate());
}

function formatReadableDate(dateStr) {
    if (!dateStr) return 'Not selected';
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatShortDate(dateStr) {
    if (!dateStr) return 'Not selected';
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

// Converts PKT (UTC+5, no DST) slot time into the visitor's detected timezone
function formatLocalTimeForSlot(dateStr, hhmm, visitorTz) {
    if (!dateStr || !hhmm || !visitorTz) return '';
    if (visitorTz === 'Asia/Karachi') return '';
    try {
        const [y, m, d] = dateStr.split('-').map(Number);
        const hh = Number(hhmm.slice(0, 2));
        const mm = Number(hhmm.slice(2, 4));
        const utcDate = new Date(Date.UTC(y, m - 1, d, hh - 5, mm, 0));
        const localTime = new Intl.DateTimeFormat('en-US', {
            timeZone: visitorTz,
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        }).format(utcDate);
        const localDay = new Intl.DateTimeFormat('en-CA', {
            timeZone: visitorTz,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(utcDate);
        const dayHint = localDay > dateStr ? ' (+1 day)' : localDay < dateStr ? ' (-1 day)' : '';
        const tzShort = new Intl.DateTimeFormat('en-US', {
            timeZone: visitorTz,
            timeZoneName: 'short'
        }).formatToParts(utcDate).find((p) => p.type === 'timeZoneName')?.value || '';
        return `≈ ${localTime}${tzShort ? ' ' + tzShort : ''}${dayHint}`;
    } catch (_err) {
        return '';
    }
}

function buildCompositeDescription() {
    const base = state.description.trim();
    const extras = [];
    if (state.country.trim()) extras.push(`Country: ${state.country.trim()}`);
    if (state.phone.trim()) extras.push(`Phone / WhatsApp: ${state.phone.trim()}`);
    if (state.additionalRequirements.trim()) extras.push(`Additional Requirements: ${state.additionalRequirements.trim()}`);
    if (!extras.length) return base.slice(0, 2000);
    const suffix = `\n\n--- Client Info ---\n${extras.join('\n')}`;
    const maxBase = Math.max(10, 2000 - suffix.length);
    return (base.slice(0, maxBase) + suffix).slice(0, 2000);
}

function formatTimestamp(ts) {
    if (!ts) return 'Just now';
    try {
        const dt = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
        return dt.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    } catch (_err) {
        return '—';
    }
}

function handleFirestoreError(error, operationType, path) {
    const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
            userId: auth?.currentUser?.uid || null,
            email: auth?.currentUser?.email || null,
            emailVerified: auth?.currentUser?.emailVerified ?? null,
            isAnonymous: auth?.currentUser?.isAnonymous ?? null,
            tenantId: auth?.currentUser?.tenantId || null,
            providerInfo: auth?.currentUser?.providerData?.map((p) => ({
                providerId: p.providerId || null,
                email: p.email || null
            })) || []
        },
        operationType,
        path
    };
    console.error('Firestore Error:', JSON.stringify(errInfo));
    return new Error(JSON.stringify(errInfo));
}

async function testConnection() {
    try {
        await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error) {
        if (error instanceof Error && error.message.toLowerCase().includes('the client is offline')) {
            console.error('Please check your Firebase configuration.');
        }
    }
}

function isEmbeddedInIframe() {
    try {
        return window.self !== window.top;
    } catch (_err) {
        return true;
    }
}

function getFullTabAdminUrl() {
    try {
        const url = new URL(window.location.href);
        url.searchParams.set('admin', '1');
        url.hash = 'booking';
        return url.toString();
    } catch (_err) {
        return '?admin=1#booking';
    }
}

function showAdminNotice(message) {
    state.adminNotice = message;
    if (adminNoticeTimer) clearTimeout(adminNoticeTimer);
    adminNoticeTimer = setTimeout(() => {
        state.adminNotice = '';
        const modal = document.getElementById('bookingAdminModal');
        if (modal && modal.classList.contains('is-open') && isCurrentUserAdmin) {
            renderAdminModalBody();
        }
    }, 3200);
}

function ensureFirebase() {
    if (firebaseInitPromise) return firebaseInitPromise;
    firebaseInitPromise = (async () => {
        try {
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
            let res;
            try {
                res = await fetch('/firebase-applet-config.json', {
                    cache: 'no-store',
                    signal: controller?.signal
                });
            } finally {
                if (timer) clearTimeout(timer);
            }
            if (!res.ok) throw new Error('Firebase config file unavailable.');
            const cfg = await res.json();
            const app = getApps().length ? getApp() : initializeApp(cfg);
            db = getFirestore(app, cfg.firestoreDatabaseId);
            auth = getAuth(app);

            // Persist admin login across page refreshes (graceful fallback if storage is blocked)
            setPersistence(auth, browserLocalPersistence).catch(() => {
                setPersistence(auth, browserSessionPersistence).catch(() => {});
            });

            googleProvider = new GoogleAuthProvider();
            googleProvider.setCustomParameters({
                prompt: 'select_account',
                login_hint: ADMIN_EMAIL
            });
            firebaseReady = true;
            testConnection();

            onAuthStateChanged(auth, async (user) => {
                currentUser = user;
                isCurrentUserAdmin = false;
                if (user) {
                    const userEmail = String(user.email || '').trim().toLowerCase();
                    if (userEmail === ADMIN_EMAIL.toLowerCase() && user.emailVerified === true) {
                        isCurrentUserAdmin = true;
                    } else {
                        try {
                            const adminDoc = await getDoc(doc(db, 'admins', user.uid));
                            if (adminDoc.exists()) isCurrentUserAdmin = true;
                        } catch (_err) {
                            isCurrentUserAdmin = false;
                        }
                    }
                }
                authReady = true;
                state.adminSigningIn = false;
                const modal = document.getElementById('bookingAdminModal');
                if (modal && modal.classList.contains('is-open')) {
                    if (isCurrentUserAdmin) {
                        await loadAdminData({ silent: state.adminHasLoaded });
                    } else {
                        renderAdminModalBody();
                    }
                }
            });
            return true;
        } catch (error) {
            console.error('Failed to initialize Firebase:', error);
            firebaseReady = false;
            authReady = true;
            // Clear cached promise so subsequent retries can succeed cleanly
            firebaseInitPromise = null;
            return false;
        }
    })();
    return firebaseInitPromise;
}

function generateId(prefix, dateStr) {
    const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')
        ? dateStr.replace(/-/g, '')
        : todayStr().replace(/-/g, '');
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const bytes = new Uint8Array(4);
        crypto.getRandomValues(bytes);
        code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
    } else {
        for (let i = 0; i < 4; i++) {
            code += alphabet[Math.floor(Math.random() * alphabet.length)];
        }
    }
    const label = prefix === 'bk' ? 'BH' : prefix.toUpperCase();
    return `${label}-${cleanDate}-${code}`;
}

// Instant cache-first fetch with silent background refresh
async function fetchBookedSlotsForDate(dateStr, { force = false, silent = false } = {}) {
    if (!dateStr) return;

    const cached = slotCache.get(dateStr);
    if (cached && !force) {
        state.bookedHhmm = new Set(cached);
        if (state.slotHhmm && cached.has(state.slotHhmm)) {
            state.slotHhmm = '';
            state.timeSlot = '';
        }
        state.loadingSlots = false;
        state.slotError = '';
        if (!silent) renderBookingCard();
        // Refresh silently in background so user never waits
        fetchBookedSlotsForDate(dateStr, { force: true, silent: true });
        return;
    }

    if (!silent) {
        state.loadingSlots = true;
        state.slotError = '';
        renderBookingCard();
    }

    await ensureFirebase();
    if (!firebaseReady || !db) {
        if (!silent) {
            state.loadingSlots = false;
            state.slotError = 'Live calendar database is temporarily unavailable. Please try again.';
            renderBookingCard();
        }
        return;
    }

    try {
        const q = query(
            collection(db, 'bookedSlots'),
            where('date', '==', dateStr),
            where('status', '==', 'reserved'),
            limit(20)
        );
        const snap = await getDocs(q);
        const taken = new Set();
        snap.forEach((docSnap) => {
            const parts = docSnap.id.split('__');
            if (parts.length === 2) taken.add(parts[1]);
        });
        slotCache.set(dateStr, taken);
        if (state.date === dateStr) {
            state.bookedHhmm = new Set(taken);
            if (state.slotHhmm && taken.has(state.slotHhmm)) {
                state.slotHhmm = '';
                state.timeSlot = '';
            }
        }
        state.slotError = '';
    } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'bookedSlots');
        if (!silent && state.date === dateStr) {
            state.slotError = 'Could not load live slot availability. Please refresh.';
        }
    } finally {
        if (!silent) state.loadingSlots = false;
        if (state.step === 3 && state.date === dateStr) renderBookingCard();
    }
}

function sanitizeCategoryDetails(category) {
    const out = {};
    if (!category || !category.dynamicType) return out;
    const cfg = DYNAMIC_FIELD_CONFIG[category.dynamicType];
    if (!cfg) return out;
    cfg.fields.forEach((f) => {
        const raw = (state.categoryDetails[f.key] || '').trim();
        if (raw) out[f.key] = raw.slice(0, f.maxLength);
    });
    return out;
}

function validateStep(stepNum, { collectFieldErrors = false } = {}) {
    if (collectFieldErrors) state.fieldErrors = {};
    if (stepNum === 1) {
        if (!getSelectedCategory()) return 'Please select a service from the dropdown to continue.';
        if (!state.selectedOptions.length) {
            const cat = getSelectedCategory();
            if (cat?.options?.[0]) state.selectedOptions = [cat.defaultFocus || cat.options[0].title];
        }
    }
    if (stepNum === 2) {
        if (!MEETING_TYPES.includes(state.meetingType)) return 'Please choose your preferred meeting format.';
    }
    if (stepNum === 3) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(state.date)) return 'Please pick an available date from the calendar.';
        if (state.date < todayStr()) return 'Please choose today or a future date.';
        if (!state.slotHhmm || !state.timeSlot) return 'Please select an available time slot for your chosen date.';
        if (state.bookedHhmm.has(state.slotHhmm)) return 'That time slot is already booked. Please choose another.';
    }
    if (stepNum === 4) {
        const errs = {};
        const name = state.fullName.trim();
        const email = state.email.trim();
        const country = state.country.trim();
        const desc = state.description.trim();
        const phone = state.phone.trim();

        if (name.length < 2 || name.length > 120) errs.fullName = 'Enter your full name (2–120 characters).';
        if (!EMAIL_REGEX.test(email) || email.length > 160) errs.email = 'Enter a valid email address for your confirmation.';
        if (country.length < 2 || country.length > 80) errs.country = 'Select or enter your country.';
        if (phone && !/^[+\d\s()\-]{6,24}$/.test(phone)) errs.phone = 'Enter a valid phone number or leave blank.';
        if (desc.length < 10 || desc.length > 1500) errs.description = 'Describe your project or goals (at least 10 characters).';

        if (collectFieldErrors) state.fieldErrors = errs;
        const firstMsg = Object.values(errs)[0];
        if (firstMsg) return firstMsg;
    }
    return '';
}

function goToStep(target, { skipScroll = false } = {}) {
    if (activeDropdownCloseFn) {
        activeDropdownCloseFn();
        activeDropdownCloseFn = null;
    }
    state.error = '';
    if (target > state.step) {
        for (let s = state.step; s < target; s++) {
            const err = validateStep(s, { collectFieldErrors: s === 4 });
            if (err) {
                state.error = err;
                state.step = s;
                renderBookingCard({ animate: false });
                return;
            }
        }
    }
    state.fieldErrors = {};
    state.step = target;
    renderBookingCard({ animate: true });
    if (target === 3 && state.date) {
        fetchBookedSlotsForDate(state.date);
    }
    if (!skipScroll) {
        const card = document.getElementById('bookingCardRoot');
        if (card) {
            const rect = card.getBoundingClientRect();
            if (rect.top < 0 || rect.top > window.innerHeight * 0.45) {
                card.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }
}

// Structured plain-text receipt (shared by Email, Copy, WhatsApp, mailto, .ics)
function buildPlainBookingReceipt(bookingId, payload) {
    const options = (payload.consultationOptions || []).join(', ');
    const dynLines = Object.entries(payload.categoryDetails || {})
        .map(([k, v]) => `- ${FIELD_LABELS[k] || k}: ${v}`)
        .join('\n');
    const meetingMeta = getMeetingOption(payload.meetingType);

    return [
        `CONSULTATION BOOKING CONFIRMATION`,
        `========================================`,
        `Reference ID: ${bookingId}`,
        `Status: Slot Reserved (Pending Final Confirmation)`,
        ``,
        `CLIENT DETAILS`,
        `Name: ${payload.fullName}`,
        `Email: ${payload.email}`,
        payload.country ? `Country: ${payload.country}` : '',
        payload.phone ? `Phone / WhatsApp: ${payload.phone}` : '',
        `Company: ${payload.companyName || 'Not provided'}`,
        ``,
        `BOOKING SLOT DETAILS`,
        `Service: ${payload.serviceCategoryTitle}`,
        `Consultation Focus: ${options}`,
        `Meeting Preference: ${meetingMeta.label} (${payload.meetingType})`,
        `Date: ${formatReadableDate(payload.date)} (${payload.date})`,
        `Time Slot: ${payload.timeSlot}`,
        payload.localTimeLabel ? `Visitor Local Time: ${payload.localTimeLabel}` : '',
        `Visitor Timezone: ${payload.timezone}`,
        `Budget Range: ${payload.budgetRange || 'Not specified'}`,
        ``,
        `PROJECT / BUSINESS BRIEF`,
        payload.rawDescription || payload.description,
        payload.additionalRequirements ? `\nADDITIONAL REQUIREMENTS\n${payload.additionalRequirements}` : '',
        dynLines ? `\nCATEGORY-SPECIFIC DETAILS\n${dynLines}` : '',
        ``,
        `----------------------------------------`,
        `Bacha Hussain | https://bachahussain.me`,
        `WhatsApp: +${WHATSAPP_NUMBER} | Email: ${ADMIN_EMAIL}`
    ].filter(Boolean).join('\n');
}

function buildHtmlBookingReceipt(bookingId, payload) {
    const dynRows = Object.entries(payload.categoryDetails || {})
        .map(([k, v]) => `<tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">${escapeHtml(FIELD_LABELS[k] || k)}</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(v)}</td></tr>`)
        .join('');
    const meetingMeta = getMeetingOption(payload.meetingType);

    return `
<div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
  <div style="background:#0f172a;color:#f8fafc;padding:20px 24px;">
    <p style="margin:0 0 4px;font-size:12px;color:#fbbf24;text-transform:uppercase;letter-spacing:1px;">Consultation Booking Confirmation</p>
    <h2 style="margin:0;font-size:20px;">${escapeHtml(payload.serviceCategoryTitle)}</h2>
    <p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">Reference ID: <strong>${escapeHtml(bookingId)}</strong></p>
  </div>
  <div style="padding:20px 24px;background:#ffffff;">
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Client Name</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(payload.fullName)}</strong></td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Client Email</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.email)}</td></tr>
      ${payload.country ? `<tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Country</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.country)}</td></tr>` : ''}
      ${payload.phone ? `<tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Phone / WhatsApp</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.phone)}</td></tr>` : ''}
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Company</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.companyName || 'Not provided')}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Date</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(formatReadableDate(payload.date))}</strong></td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Time Slot</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(payload.timeSlot)}</strong>${payload.localTimeLabel ? ` (${escapeHtml(payload.localTimeLabel)})` : ''}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Meeting Preference</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(meetingMeta.label)}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Consultation Focus</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml((payload.consultationOptions || []).join(', '))}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Budget Range</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(payload.budgetRange || 'Not specified')}</td></tr>
      ${dynRows}
    </table>
    <div style="margin-top:16px;padding:12px 14px;background:#f8fafc;border-radius:8px;font-size:13px;color:#334155;">
      <strong>Project / Business Brief:</strong><br>${escapeHtml(payload.rawDescription || payload.description).replace(/\n/g, '<br>')}
      ${payload.additionalRequirements ? `<br><br><strong>Additional Requirements:</strong><br>${escapeHtml(payload.additionalRequirements).replace(/\n/g, '<br>')}` : ''}
    </div>
  </div>
</div>`.trim();
}

function sendEmailWithTimeout(templateId, params, timeoutMs = 7000) {
    if (typeof window.emailjs === 'undefined' || !window.emailjs.send) {
        return Promise.resolve({ ok: false, code: 'SDK_MISSING', message: 'Email service script did not load.' });
    }
    window.emailjs.init(EMAILJS_PUBLIC_KEY);
    return Promise.race([
        window.emailjs.send(EMAILJS_SERVICE_ID, templateId, params)
            .then(() => ({ ok: true }))
            .catch((error) => {
                const text = String(error?.text || error?.message || '');
                const status = Number(error?.status || 0);
                const needsReconnect = status === 412 || text.toLowerCase().includes('invalid grant');
                return {
                    ok: false,
                    code: needsReconnect ? 'GMAIL_RECONNECT_REQUIRED' : 'EMAILJS_ERROR',
                    message: needsReconnect
                        ? 'Email relay needs Gmail reconnection in EmailJS.'
                        : (text || 'Email delivery failed.')
                };
            }),
        new Promise((resolve) => setTimeout(() => resolve({ ok: false, code: 'TIMEOUT', message: 'Email relay timed out.' }), timeoutMs))
    ]);
}

async function postJsonWithTimeout(url, payload, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return { ok: false, code: data.code || `HTTP_${res.status}`, error: data.error || '' };
        return data;
    } catch (_err) {
        return { ok: false, code: 'NETWORK_ERROR' };
    } finally {
        clearTimeout(timer);
    }
}

async function dispatchBookingEmails(bookingId, payload, slotHhmm) {
    const readableDate = formatReadableDate(payload.date);
    const labeledDetails = {};
    Object.entries(payload.categoryDetails || {}).forEach(([k, v]) => {
        labeledDetails[FIELD_LABELS[k] || k] = v;
    });

    // 1. Prefer free Gmail SMTP backend (branded HTML + .ics attachment, ZERO EmailJS branding)
    const smtpRes = await postJsonWithTimeout('/api/send-booking-email', {
        bookingId,
        fullName: payload.fullName,
        email: payload.email,
        companyName: payload.companyName,
        serviceCategoryTitle: payload.serviceCategoryTitle,
        consultationOptions: payload.consultationOptions,
        description: payload.description,
        date: payload.date,
        slotHhmm,
        timeSlot: payload.timeSlot,
        readableDate,
        timezone: payload.timezone,
        meetingType: payload.meetingType,
        budgetRange: payload.budgetRange,
        categoryDetails: labeledDetails
    });

    if (smtpRes.ok) {
        return { ok: true, provider: smtpRes.provider || 'server_email', customerSent: true };
    }

    // 2. Automatic fallback to EmailJS if Gmail SMTP secrets are not configured yet
    const plain = buildPlainBookingReceipt(bookingId, payload);
    const html = buildHtmlBookingReceipt(bookingId, payload);
    const options = (payload.consultationOptions || []).join(', ');
    const dynText = Object.entries(labeledDetails)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n');

    const params = {
        to_email: payload.email,
        to_name: payload.fullName,
        reply_to: payload.email,
        user_name: payload.fullName,
        user_email: payload.email,
        title: `Booking Confirmed: ${payload.serviceCategoryTitle} (${payload.date} · ${payload.timeSlot})`,
        message: plain,
        html_message: html,
        time: new Date().toLocaleString(),
        booking_id: bookingId,
        service_category: payload.serviceCategoryTitle,
        consultation_options: options,
        booking_date: readableDate,
        booking_time: payload.timeSlot,
        timezone: payload.timezone,
        meeting_type: payload.meetingType,
        budget_range: payload.budgetRange || 'Not specified',
        company_name: payload.companyName || 'Not provided',
        project_description: payload.description,
        category_details: dynText || 'None provided'
    };

    const [adminRes, custRes] = await Promise.all([
        sendEmailWithTimeout(EMAILJS_ADMIN_TEMPLATE_ID, params),
        EMAILJS_CUSTOMER_TEMPLATE_ID
            ? sendEmailWithTimeout(EMAILJS_CUSTOMER_TEMPLATE_ID, params)
            : Promise.resolve({ ok: false })
    ]);
    const customerSent = Boolean(custRes && custRes.ok);

    if (adminRes.code === 'GMAIL_RECONNECT_REQUIRED' || custRes?.code === 'GMAIL_RECONNECT_REQUIRED') {
        state.adminEmailRelayWarning = 'EmailJS returned 412 (Gmail_API: Invalid grant). Set GMAIL_USER and GMAIL_APP_PASSWORD in Secrets for free unbranded Gmail SMTP.';
    }

    return { ...adminRes, provider: 'emailjs', customerSent };
}

async function dispatchContactEmail(contactPayload) {
    const smtpRes = await postJsonWithTimeout('/api/send-contact-email', contactPayload);
    if (smtpRes.ok) return { ok: true, provider: 'gmail_smtp' };
    return sendEmailWithTimeout(EMAILJS_ADMIN_TEMPLATE_ID, {
        user_name: contactPayload.fullName,
        user_email: contactPayload.email,
        reply_to: contactPayload.email,
        to_email: contactPayload.email,
        title: contactPayload.subject,
        message: contactPayload.message,
        time: new Date().toLocaleString()
    });
}

// RFC 5545 Calendar Invite (.ics) converter (PKT UTC+5 -> UTC)
function downloadCalendarInvite(c) {
    const [y, m, d] = c.date.split('-').map(Number);
    const hh = Number(c.slotHhmm.slice(0, 2));
    const mm = Number(c.slotHhmm.slice(2, 4));
    const startUtc = new Date(Date.UTC(y, m - 1, d, hh - 5, mm, 0));
    const endUtc = new Date(startUtc.getTime() + 45 * 60 * 1000);
    const fmt = (dt) => dt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const escIcs = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

    const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Bacha Hussain//Consultation Booking//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${c.bookingId}@bachahussain.me`,
        `DTSTAMP:${fmt(new Date())}`,
        `DTSTART:${fmt(startUtc)}`,
        `DTEND:${fmt(endUtc)}`,
        `SUMMARY:${escIcs(`Consultation: ${c.serviceCategoryTitle}`)}`,
        `DESCRIPTION:${escIcs(c.plainReceipt)}`,
        `LOCATION:${escIcs(c.meetingType)}`,
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bacha-hussain-booking-${c.date}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

async function submitBooking() {
    state.error = '';
    for (let s = 1; s <= 4; s++) {
        const err = validateStep(s, { collectFieldErrors: s === 4 });
        if (err) {
            state.error = err;
            state.step = s;
            renderBookingCard({ animate: false });
            return;
        }
    }

    await ensureFirebase();
    if (!firebaseReady || !db) {
        state.error = 'The booking database is not connected right now, so your appointment has NOT been saved. Please refresh and try again.';
        renderBookingCard({ animate: false });
        return;
    }

    const category = getSelectedCategory();
    const bookingId = generateId('bk', state.date);
    const slotHhmm = state.slotHhmm;
    const slotKey = `${state.date}__${slotHhmm}`;
    const localTimeLabel = formatLocalTimeForSlot(state.date, slotHhmm, state.timezone);
    const rawDescription = state.description.trim();
    const compositeDescription = buildCompositeDescription();
    const firestoreCategoryId = category.firestoreId || category.id;
    const safeOptions = (state.selectedOptions.length ? state.selectedOptions : [category.defaultFocus || category.options[0].title])
        .slice(0, 8)
        .map((o) => o.slice(0, 120));

    // Strict firestore.rules hasOnly([...]) compatible payload
    const bookingData = {
        serviceCategoryId: firestoreCategoryId,
        serviceCategoryTitle: category.title.slice(0, 100),
        consultationOptions: safeOptions,
        fullName: state.fullName.trim().slice(0, 120),
        email: state.email.trim().slice(0, 160),
        companyName: state.companyName.trim().slice(0, 120),
        description: compositeDescription,
        budgetRange: state.budgetRange.trim().slice(0, 80),
        meetingType: state.meetingType,
        categoryDetails: sanitizeCategoryDetails(category),
        date: state.date,
        timeSlot: state.timeSlot.slice(0, 30),
        timezone: state.timezone.slice(0, 64),
        slotKey,
        status: 'pending',
        emailStatus: 'pending',
        adminNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };

    const slotData = {
        date: state.date,
        timeSlot: state.timeSlot.slice(0, 30),
        status: 'reserved',
        bookingId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };

    state.submitting = true;
    renderBookingCard({ animate: false });

    try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'bookings', bookingId), bookingData);
        batch.set(doc(db, 'bookedSlots', slotKey), slotData);
        await batch.commit();
    } catch (error) {
        const wrapped = handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
        state.submitting = false;
        const msg = wrapped.message.toLowerCase();
        if (msg.includes('permission') || msg.includes('already exists')) {
            state.error = 'That time slot may have just been booked. Please select another open slot.';
            await fetchBookedSlotsForDate(state.date, { force: true });
            state.step = 3;
        } else {
            state.error = 'Could not save your booking right now, so your slot is NOT confirmed yet. Please check your connection and try again.';
        }
        renderBookingCard({ animate: false });
        return;
    }

    // Update local slot cache immediately so it shows Booked on re-entry
    const cachedSet = slotCache.get(state.date) || new Set();
    cachedSet.add(slotHhmm);
    slotCache.set(state.date, cachedSet);

    const receiptPayload = {
        ...bookingData,
        country: state.country.trim(),
        phone: state.phone.trim(),
        rawDescription,
        additionalRequirements: state.additionalRequirements.trim(),
        localTimeLabel
    };
    const plainReceipt = buildPlainBookingReceipt(bookingId, receiptPayload);

    // Show confirmation screen INSTANTLY without blocking on SMTP/EmailJS
    state.submitting = false;
    state.copyNotice = '';
    state.confirmation = {
        bookingId,
        slotHhmm,
        serviceCategoryTitle: bookingData.serviceCategoryTitle,
        consultationOptions: bookingData.consultationOptions,
        fullName: bookingData.fullName,
        email: bookingData.email,
        country: receiptPayload.country,
        phone: receiptPayload.phone,
        companyName: bookingData.companyName,
        date: bookingData.date,
        timeSlot: bookingData.timeSlot,
        localTimeLabel,
        timezone: bookingData.timezone,
        meetingType: bookingData.meetingType,
        budgetRange: bookingData.budgetRange,
        description: rawDescription,
        additionalRequirements: receiptPayload.additionalRequirements,
        categoryDetails: bookingData.categoryDetails,
        plainReceipt,
        emailState: 'pending',
        emailMessage: 'Sending confirmation email with calendar invite...'
    };
    renderBookingCard({ animate: true });

    // Dispatch emails asynchronously (Gmail SMTP first, EmailJS fallback)
    dispatchBookingEmails(bookingId, receiptPayload, slotHhmm).then((res) => {
        if (!state.confirmation || state.confirmation.bookingId !== bookingId) return;
        if (res.ok) {
            state.confirmation.emailState = 'sent';
            if (res.provider === 'brevo' || res.provider === 'gmail_smtp' || res.provider === 'server_email') {
                state.confirmation.emailMessage = `Confirmation email with calendar invite (.ics) sent to ${bookingData.email}.`;
            } else {
                state.confirmation.emailMessage = EMAILJS_CUSTOMER_TEMPLATE_ID && res.customerSent
                    ? `Confirmation email sent to ${bookingData.email} and Bacha Hussain.`
                    : `Notification email sent. Download the .ics invite or copy your summary below for your records.`;
            }
        } else {
            state.confirmation.emailState = 'warning';
            state.confirmation.emailMessage = 'Your booking IS confirmed and your slot is reserved, though automatic email could not be delivered right now. Use the buttons below to save your calendar invite or receipt.';
        }
        renderBookingCard({ animate: false });
    });
}

function resetBookingWizard() {
    state.step = 1;
    state.categoryId = '';
    state.selectedOptions = [];
    state.meetingType = MEETING_OPTIONS[0].value;
    state.date = '';
    state.timeSlot = '';
    state.slotHhmm = '';
    state.bookedHhmm = new Set();
    state.slotError = '';
    state.fullName = '';
    state.email = '';
    state.country = '';
    state.phone = '';
    state.companyName = '';
    state.budgetRange = '';
    state.description = '';
    state.additionalRequirements = '';
    state.categoryDetails = {};
    state.showCategoryExtras = false;
    state.fieldErrors = {};
    state.error = '';
    state.copyNotice = '';
    state.confirmation = null;
    renderBookingCard({ animate: true });
}

// -------------------------------------------------------------------
// Rendering: 5-Step Premium Dropdown Booking Experience
// -------------------------------------------------------------------
function renderStepper() {
    const wrap = el('div', 'booking-stepper-wrap');
    const track = el('div', 'booking-progress-track');
    const fill = el('div', 'booking-progress-fill');
    const pct = ((state.step - 1) / (STEP_LABELS.length - 1)) * 100;
    fill.style.width = `${pct}%`;
    track.appendChild(fill);

    const nav = el('div', 'booking-stepper');
    nav.setAttribute('role', 'tablist');
    nav.setAttribute('aria-label', 'Booking progress');

    STEP_LABELS.forEach((label, idx) => {
        const num = idx + 1;
        const btn = el('button', 'booking-step-item');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        const isActive = num === state.step;
        const isComplete = num < state.step;
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        if (isActive) btn.classList.add('is-active');
        if (isComplete) {
            btn.classList.add('is-complete', 'is-reachable');
            btn.addEventListener('click', () => goToStep(num));
        }
        const badge = el('span', 'booking-step-num');
        if (isComplete) badge.appendChild(el('i', 'fas fa-check'));
        else badge.textContent = String(num);
        btn.append(badge, el('span', 'booking-step-label', label));
        nav.appendChild(btn);
    });

    const stepMeta = el('div', 'booking-stepper-meta');
    stepMeta.append(
        el('span', 'booking-step-counter', `Step ${state.step} of ${STEP_LABELS.length}`),
        el('span', 'booking-step-current-name', STEP_LABELS[state.step - 1])
    );

    wrap.append(stepMeta, track, nav);
    return wrap;
}

// Reusable animated searchable dropdown (handles keyboard nav, outside click, smooth transition)
function createSearchableDropdown({
    id,
    placeholder,
    searchPlaceholder,
    items,
    selectedValue,
    allowCustom = false,
    onSelect,
    renderTriggerContent,
    renderItemContent,
    matchItem
}) {
    const root = el('div', 'bk-dropdown');
    root.id = id;

    const trigger = el('button', 'bk-dropdown-trigger');
    trigger.type = 'button';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const triggerInner = el('div', 'bk-dropdown-value');
    const chevron = el('span', 'bk-dropdown-chevron');
    chevron.appendChild(el('i', 'fas fa-chevron-down'));
    trigger.append(triggerInner, chevron);

    const panel = el('div', 'bk-dropdown-panel');
    panel.setAttribute('role', 'listbox');

    const searchWrap = el('div', 'bk-dropdown-search-wrap');
    const searchIcon = el('i', 'fas fa-search bk-dropdown-search-icon');
    const searchInput = el('input', 'bk-dropdown-search');
    searchInput.type = 'text';
    searchInput.placeholder = searchPlaceholder || 'Type to search...';
    searchInput.autocomplete = 'off';
    const clearSearchBtn = el('button', 'bk-dropdown-clear', '');
    clearSearchBtn.type = 'button';
    clearSearchBtn.setAttribute('aria-label', 'Clear search');
    clearSearchBtn.appendChild(el('i', 'fas fa-times'));
    clearSearchBtn.style.display = 'none';
    searchWrap.append(searchIcon, searchInput, clearSearchBtn);

    const listEl = el('div', 'bk-dropdown-list');
    panel.append(searchWrap, listEl);
    root.append(trigger, panel);

    let isOpen = false;
    let activeIdx = -1;
    let visibleItems = [...items];

    function updateTrigger() {
        triggerInner.textContent = '';
        const selected = items.find((item) => item.value === selectedValue) || (selectedValue && allowCustom ? { value: selectedValue, label: selectedValue } : null);
        if (selected) {
            trigger.classList.add('has-value');
            triggerInner.appendChild(renderTriggerContent(selected));
        } else {
            trigger.classList.remove('has-value');
            triggerInner.appendChild(el('span', 'bk-dropdown-placeholder', placeholder));
        }
    }

    function close() {
        if (!isOpen) return;
        isOpen = false;
        root.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        activeIdx = -1;
        if (activeDropdownCloseFn === close) activeDropdownCloseFn = null;
    }

    function open() {
        if (activeDropdownCloseFn && activeDropdownCloseFn !== close) activeDropdownCloseFn();
        isOpen = true;
        root.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        activeDropdownCloseFn = close;
        renderList(searchInput.value);
        setTimeout(() => {
            try { searchInput.focus({ preventScroll: true }); } catch (_e) { searchInput.focus(); }
        }, 40);
    }

    function pick(val) {
        selectedValue = val;
        updateTrigger();
        close();
        if (typeof onSelect === 'function') onSelect(val);
    }

    function highlightActive() {
        const nodes = listEl.querySelectorAll('.bk-dropdown-option');
        nodes.forEach((n, i) => {
            n.classList.toggle('is-focused', i === activeIdx);
            if (i === activeIdx) n.scrollIntoView({ block: 'nearest' });
        });
    }

    function renderList(rawQuery) {
        const q = String(rawQuery || '').trim().toLowerCase();
        clearSearchBtn.style.display = q ? 'inline-flex' : 'none';
        listEl.textContent = '';
        visibleItems = items.filter((item) => !q || matchItem(item, q));
        activeIdx = -1;

        if (!visibleItems.length) {
            if (allowCustom && q.length >= 2) {
                const customOpt = el('button', 'bk-dropdown-option');
                customOpt.type = 'button';
                customOpt.append(el('span', '', `Use "${rawQuery.trim()}"`), el('i', 'fas fa-plus bk-opt-check'));
                customOpt.addEventListener('click', () => pick(rawQuery.trim()));
                listEl.appendChild(customOpt);
            } else {
                listEl.appendChild(el('div', 'bk-dropdown-empty', 'No matching options found.'));
            }
            return;
        }

        visibleItems.forEach((item) => {
            const btn = el('button', 'bk-dropdown-option');
            btn.type = 'button';
            btn.setAttribute('role', 'option');
            const isSel = item.value === selectedValue;
            btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
            if (isSel) btn.classList.add('is-selected');
            btn.appendChild(renderItemContent(item, isSel));
            btn.addEventListener('click', () => pick(item.value));
            listEl.appendChild(btn);
        });
    }

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isOpen) close();
        else open();
    });

    panel.addEventListener('click', (e) => e.stopPropagation());

    searchInput.addEventListener('input', (e) => renderList(e.target.value));
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        renderList('');
        searchInput.focus();
    });

    function onKeyDown(e) {
        if (!isOpen) {
            if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
                if (document.activeElement === trigger) {
                    e.preventDefault();
                    open();
                }
            }
            return;
        }
        if (e.key === 'Escape') {
            e.preventDefault();
            close();
            trigger.focus();
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!visibleItems.length) return;
            activeIdx = (activeIdx + 1) % visibleItems.length;
            highlightActive();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!visibleItems.length) return;
            activeIdx = activeIdx <= 0 ? visibleItems.length - 1 : activeIdx - 1;
            highlightActive();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (activeIdx >= 0 && visibleItems[activeIdx]) {
                pick(visibleItems[activeIdx].value);
            } else if (visibleItems.length === 1) {
                pick(visibleItems[0].value);
            } else if (allowCustom && searchInput.value.trim().length >= 2) {
                pick(searchInput.value.trim());
            }
        }
    }

    trigger.addEventListener('keydown', onKeyDown);
    searchInput.addEventListener('keydown', onKeyDown);

    updateTrigger();
    renderList('');

    return { root, close, open };
}

function renderStep1(wrap) {
    const head = el('div', 'booking-panel-head');
    head.append(
        el('span', 'booking-step-kicker', 'Step 1 · Service Selection'),
        el('h3', '', 'What can I help you build or grow?'),
        el('p', '', 'Search and pick a service from the menu below to tailor your consultation.')
    );
    wrap.appendChild(head);

    const dropdownItems = SERVICE_CATEGORIES.map((cat) => ({
        value: cat.id,
        label: cat.title,
        group: cat.group,
        icon: cat.icon,
        desc: cat.shortDesc,
        keywords: cat.keywords || ''
    }));

    const serviceField = el('div', 'booking-field booking-service-field');
    const lbl = el('label', '', 'Select Service ');
    lbl.appendChild(el('span', 'booking-req', '*'));
    serviceField.appendChild(lbl);

    const dd = createSearchableDropdown({
        id: 'serviceSearchDropdown',
        placeholder: 'Search or select a service...',
        searchPlaceholder: 'Search services (e.g. Full-Stack, Amazon, Social Media, 3D)...',
        items: dropdownItems,
        selectedValue: state.categoryId,
        onSelect: (val) => {
            const nextCat = SERVICE_CATEGORIES.find((c) => c.id === val);
            if (state.categoryId !== val) {
                state.categoryId = val;
                state.selectedOptions = nextCat ? [nextCat.defaultFocus || nextCat.options[0].title] : [];
                state.categoryDetails = {};
                state.showCategoryExtras = false;
            }
            state.error = '';
            renderBookingCard({ animate: false });
        },
        matchItem: (item, q) =>
            item.label.toLowerCase().includes(q) ||
            item.group.toLowerCase().includes(q) ||
            item.desc.toLowerCase().includes(q) ||
            item.keywords.toLowerCase().includes(q),
        renderTriggerContent: (item) => {
            const row = el('div', 'bk-trigger-service');
            const ic = el('span', 'bk-service-ic');
            ic.appendChild(el('i', item.icon));
            const txt = el('div', 'bk-trigger-text');
            txt.append(el('strong', '', item.label), el('span', '', item.group));
            row.append(ic, txt);
            return row;
        },
        renderItemContent: (item, isSel) => {
            const row = el('div', 'bk-option-service');
            const ic = el('span', 'bk-service-ic');
            ic.appendChild(el('i', item.icon));
            const txt = el('div', 'bk-option-service-text');
            const top = el('div', 'bk-option-service-top');
            top.append(el('strong', '', item.label), el('span', 'bk-option-tag', item.group));
            txt.append(top, el('small', '', item.desc));
            row.append(ic, txt);
            if (isSel) row.appendChild(el('i', 'fas fa-check bk-opt-check'));
            return row;
        }
    });

    serviceField.appendChild(dd.root);
    wrap.appendChild(serviceField);

    const selectedCat = getSelectedCategory();
    if (selectedCat) {
        const preview = el('div', 'bk-service-preview');
        const pHead = el('div', 'bk-service-preview-head');
        const pIcon = el('span', 'bk-service-ic is-lg');
        pIcon.appendChild(el('i', selectedCat.icon));
        const pInfo = el('div', 'bk-service-preview-copy');
        pInfo.append(
            el('span', 'bk-preview-group', selectedCat.group),
            el('h4', '', selectedCat.title),
            el('p', '', selectedCat.shortDesc)
        );
        pHead.append(pIcon, pInfo);
        preview.appendChild(pHead);

        const focusWrap = el('div', 'bk-focus-section');
        focusWrap.appendChild(el('span', 'bk-focus-label', 'Optional: pick specific focus topics (up to 4)'));
        const chips = el('div', 'bk-focus-chips');
        selectedCat.options.forEach((opt) => {
            const active = state.selectedOptions.includes(opt.title);
            const chip = el('button', 'bk-focus-chip' + (active ? ' is-active' : ''));
            chip.type = 'button';
            chip.setAttribute('aria-pressed', active ? 'true' : 'false');
            chip.append(el('i', active ? 'fas fa-check' : 'fas fa-plus'), ' ', opt.title);
            chip.addEventListener('click', () => {
                if (active) {
                    if (state.selectedOptions.length > 1) {
                        state.selectedOptions = state.selectedOptions.filter((t) => t !== opt.title);
                    }
                } else if (state.selectedOptions.length < 4) {
                    state.selectedOptions = [...state.selectedOptions, opt.title];
                }
                renderBookingCard({ animate: false });
            });
            chips.appendChild(chip);
        });
        focusWrap.appendChild(chips);
        preview.appendChild(focusWrap);
        wrap.appendChild(preview);
    } else {
        const quickWrap = el('div', 'bk-quick-picks');
        quickWrap.appendChild(el('span', 'bk-focus-label', 'Popular consultations'));
        const quickRow = el('div', 'bk-focus-chips');
        ['fullstack-web', 'amazon-wholesale', 'social-media-marketing', 'ai-agent-dev', '3d-web-dev'].forEach((id) => {
            const cat = SERVICE_CATEGORIES.find((c) => c.id === id);
            if (!cat) return;
            const btn = el('button', 'bk-quick-chip');
            btn.type = 'button';
            btn.append(el('i', cat.icon), ' ', cat.title);
            btn.addEventListener('click', () => {
                state.categoryId = cat.id;
                state.selectedOptions = [cat.defaultFocus || cat.options[0].title];
                state.categoryDetails = {};
                state.error = '';
                renderBookingCard({ animate: false });
            });
            quickRow.appendChild(btn);
        });
        quickWrap.appendChild(quickRow);
        wrap.appendChild(quickWrap);
    }
}

function renderStep2(wrap) {
    const selectedCat = getSelectedCategory();
    const head = el('div', 'booking-panel-head');
    head.append(
        el('span', 'booking-step-kicker', 'Step 2 · Meeting Preference'),
        el('h3', '', 'How would you like to connect?'),
        el('p', '', `Choose your preferred format for ${selectedCat ? selectedCat.title : 'this consultation'}.`)
    );
    wrap.appendChild(head);

    const grid = el('div', 'bk-meeting-grid');
    MEETING_OPTIONS.forEach((opt) => {
        const isSel = state.meetingType === opt.value;
        const card = el('button', 'bk-meeting-card' + (isSel ? ' is-selected' : ''));
        card.type = 'button';
        card.setAttribute('aria-pressed', isSel ? 'true' : 'false');

        const top = el('div', 'bk-meeting-top');
        const ic = el('span', 'bk-meeting-icon');
        ic.appendChild(el('i', opt.icon));
        const radio = el('span', 'bk-meeting-radio');
        if (isSel) radio.appendChild(el('i', 'fas fa-check'));
        top.append(ic, radio);

        const body = el('div', 'bk-meeting-copy');
        body.append(
            el('div', 'bk-meeting-title-row', opt.label),
            el('span', 'bk-meeting-badge', opt.badge),
            el('p', '', opt.desc)
        );
        card.append(top, body);

        card.addEventListener('click', () => {
            state.meetingType = opt.value;
            state.error = '';
            renderBookingCard({ animate: false });
        });
        grid.appendChild(card);
    });
    wrap.appendChild(grid);
}

function renderStep3(wrap) {
    const head = el('div', 'booking-panel-head');
    head.append(
        el('span', 'booking-step-kicker', 'Step 3 · Date & Time'),
        el('h3', '', 'Pick an available date & time slot'),
        el('p', '', 'Availability syncs live with Firestore to prevent double bookings. Sundays are closed.')
    );
    wrap.appendChild(head);

    const layout = el('div', 'bk-schedule-grid');

    // Left panel: Interactive Calendar
    const cal = el('div', 'booking-calendar-wrap');
    const nav = el('div', 'booking-cal-nav');

    const now = new Date();
    const isCurrentMonth = state.calYear === now.getFullYear() && state.calMonth === now.getMonth();

    const prevBtn = el('button', 'booking-cal-btn');
    prevBtn.type = 'button';
    prevBtn.disabled = isCurrentMonth;
    prevBtn.setAttribute('aria-label', 'Previous month');
    prevBtn.appendChild(el('i', 'fas fa-chevron-left'));
    prevBtn.addEventListener('click', () => {
        if (state.calMonth === 0) {
            state.calMonth = 11;
            state.calYear -= 1;
        } else {
            state.calMonth -= 1;
        }
        renderBookingCard({ animate: false });
    });

    const monthName = new Date(state.calYear, state.calMonth, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });

    const nextBtn = el('button', 'booking-cal-btn');
    nextBtn.type = 'button';
    nextBtn.setAttribute('aria-label', 'Next month');
    nextBtn.appendChild(el('i', 'fas fa-chevron-right'));
    nextBtn.addEventListener('click', () => {
        if (state.calMonth === 11) {
            state.calMonth = 0;
            state.calYear += 1;
        } else {
            state.calMonth += 1;
        }
        renderBookingCard({ animate: false });
    });

    nav.append(prevBtn, el('span', 'booking-cal-month', monthName), nextBtn);
    cal.appendChild(nav);

    const weekdays = el('div', 'booking-cal-weekdays');
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((wd) => weekdays.appendChild(el('span', '', wd)));
    cal.appendChild(weekdays);

    const daysGrid = el('div', 'booking-cal-days');
    const firstDayIdx = new Date(state.calYear, state.calMonth, 1).getDay();
    const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
    const today = todayStr();

    for (let i = 0; i < firstDayIdx; i++) {
        daysGrid.appendChild(el('span', 'booking-cal-day is-empty'));
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dStr = toDateStr(state.calYear, state.calMonth, day);
        const btn = el('button', 'booking-cal-day', String(day));
        btn.type = 'button';
        const isPast = dStr < today;
        const isSun = new Date(state.calYear, state.calMonth, day).getDay() === 0;
        btn.disabled = isPast || isSun;
        if (dStr === today) btn.classList.add('is-today');
        if (dStr === state.date) btn.classList.add('is-selected');
        btn.setAttribute('aria-label', `${formatReadableDate(dStr)}${isSun ? ' (Closed)' : isPast ? ' (Past)' : ''}`);
        btn.addEventListener('click', () => {
            if (state.date !== dStr) {
                state.date = dStr;
                state.slotHhmm = '';
                state.timeSlot = '';
                state.error = '';
                fetchBookedSlotsForDate(dStr);
                return;
            }
            state.error = '';
            renderBookingCard({ animate: false });
        });
        daysGrid.appendChild(btn);
    }

    cal.appendChild(daysGrid);

    const legend = el('div', 'booking-cal-legend');
    const l1 = el('span', 'bk-legend-item');
    l1.append(el('span', 'bk-legend-dot is-today'), 'Today');
    const l2 = el('span', 'bk-legend-item');
    l2.append(el('span', 'bk-legend-dot is-sel'), 'Selected');
    const l3 = el('span', 'bk-legend-item');
    l3.append(el('span', 'bk-legend-dot is-off'), 'Unavailable');
    legend.append(l1, l2, l3);
    cal.appendChild(legend);

    // Right panel: Live Time Slots
    const slotPanel = el('div', 'bk-slots-panel');
    const tzBar = el('div', 'bk-tz-bar');
    tzBar.append(
        el('i', 'fas fa-globe'),
        el('span', '', `Your timezone: ${state.timezone}`)
    );

    if (!state.date) {
        const empty = el('div', 'bk-slots-empty');
        empty.append(
            el('i', 'fas fa-calendar-day'),
            el('h4', '', 'Select a date first'),
            el('p', '', 'Available 45-minute consultation slots will appear here immediately.')
        );
        slotPanel.append(tzBar, empty);
    } else {
        const meta = el('div', 'booking-slots-meta');
        const metaInfo = el('div', 'bk-meta-date');
        metaInfo.append(
            el('strong', '', formatShortDate(state.date)),
            el('span', '', 'Base time: PKT (UTC+5)')
        );
        const refreshBtn = el('button', 'bk-refresh-btn');
        refreshBtn.type = 'button';
        refreshBtn.setAttribute('aria-label', 'Refresh live availability');
        refreshBtn.append(el('i', `fas fa-rotate-right${state.loadingSlots ? ' fa-spin' : ''}`), ' Refresh');
        refreshBtn.addEventListener('click', () => fetchBookedSlotsForDate(state.date, { force: true }));
        meta.append(metaInfo, refreshBtn);

        slotPanel.append(tzBar, meta);

        if (state.slotError) {
            const err = el('div', 'booking-alert is-error bk-slot-alert');
            err.append(el('i', 'fas fa-circle-exclamation'), ` ${state.slotError}`);
            slotPanel.appendChild(err);
        }

        const grid = el('div', 'booking-slots-grid');
        let openCount = 0;
        TIME_SLOTS.forEach((slot) => {
            const taken = state.bookedHhmm.has(slot.hhmm);
            if (!taken) openCount += 1;
            const localHint = formatLocalTimeForSlot(state.date, slot.hhmm, state.timezone);
            const btn = el('button', 'booking-slot-btn');
            btn.type = 'button';
            btn.disabled = taken;
            if (state.slotHhmm === slot.hhmm && !taken) btn.classList.add('is-selected');
            btn.append(
                el('span', 'bk-slot-time', slot.label),
                localHint ? el('span', 'bk-slot-local', localHint) : null,
                el('small', '', taken ? 'Booked' : 'Available')
            );
            // Filter out null child safely
            if (!localHint) {
                btn.textContent = '';
                btn.append(el('span', 'bk-slot-time', slot.label), el('small', '', taken ? 'Booked' : 'Available'));
            }
            btn.addEventListener('click', () => {
                state.slotHhmm = slot.hhmm;
                state.timeSlot = slot.label;
                state.error = '';
                renderBookingCard({ animate: false });
            });
            grid.appendChild(btn);
        });
        slotPanel.appendChild(grid);

        const footText = state.loadingSlots
            ? 'Checking live reservations...'
            : `${openCount} of ${TIME_SLOTS.length} slots open for ${formatShortDate(state.date)}`;
        slotPanel.appendChild(el('p', 'booking-step-hint', footText));
    }

    layout.append(cal, slotPanel);
    wrap.appendChild(layout);
}

function makeField(labelText, required, control, { isFull = false, errorKey = '', hint = '' } = {}) {
    const f = el('div', 'booking-field' + (isFull ? ' is-full' : '') + (errorKey && state.fieldErrors[errorKey] ? ' has-error' : ''));
    const lbl = el('label');
    lbl.append(labelText, ' ');
    lbl.append(el('span', required ? 'booking-req' : 'booking-opt', required ? '*' : '(optional)'));
    f.append(lbl, control);
    if (errorKey && state.fieldErrors[errorKey]) {
        const msg = el('span', 'bk-field-error');
        msg.setAttribute('role', 'alert');
        msg.append(el('i', 'fas fa-circle-exclamation'), ' ', state.fieldErrors[errorKey]);
        f.appendChild(msg);
    } else if (hint) {
        f.appendChild(el('span', 'bk-field-hint', hint));
    }
    return f;
}

function clearFieldError(key, fieldEl) {
    if (!state.fieldErrors[key]) return;
    delete state.fieldErrors[key];
    if (fieldEl) {
        fieldEl.classList.remove('has-error');
        const errNode = fieldEl.querySelector('.bk-field-error');
        if (errNode) errNode.remove();
    }
}

function renderStep4(wrap) {
    const category = getSelectedCategory();
    const head = el('div', 'booking-panel-head');
    head.append(
        el('span', 'booking-step-kicker', 'Step 4 · Client Information'),
        el('h3', '', 'Tell me about you & your project'),
        el('p', '', 'Your confirmation and calendar invite will be sent to the email address you enter below.')
    );
    wrap.appendChild(head);

    const grid = el('div', 'booking-form-grid');

    // Full Name
    const nameInput = el('input', 'booking-input');
    nameInput.type = 'text';
    nameInput.maxLength = 120;
    nameInput.autocomplete = 'name';
    nameInput.placeholder = 'e.g. Muhammad Ali';
    nameInput.value = state.fullName;
    const nameField = makeField('Full Name', true, nameInput, { errorKey: 'fullName' });
    nameInput.addEventListener('input', (e) => {
        state.fullName = e.target.value;
        clearFieldError('fullName', nameField);
    });
    grid.appendChild(nameField);

    // Email Address
    const emailInput = el('input', 'booking-input');
    emailInput.type = 'email';
    emailInput.maxLength = 160;
    emailInput.autocomplete = 'email';
    emailInput.placeholder = 'you@example.com';
    emailInput.value = state.email;
    const emailField = makeField('Email Address', true, emailInput, { errorKey: 'email' });
    emailInput.addEventListener('input', (e) => {
        state.email = e.target.value;
        clearFieldError('email', emailField);
    });
    grid.appendChild(emailField);

    // Country (searchable dropdown)
    const countryDd = createSearchableDropdown({
        id: 'countrySearchDropdown',
        placeholder: 'Select your country...',
        searchPlaceholder: 'Search country or type your own...',
        items: COUNTRY_OPTIONS.map((c) => ({ value: c, label: c })),
        selectedValue: state.country,
        allowCustom: true,
        onSelect: (val) => {
            state.country = val;
            clearFieldError('country', countryField);
        },
        matchItem: (item, q) => item.label.toLowerCase().includes(q),
        renderTriggerContent: (item) => el('span', 'bk-simple-selected', item.label),
        renderItemContent: (item, isSel) => {
            const row = el('div', 'bk-simple-opt');
            row.appendChild(el('span', '', item.label));
            if (isSel) row.appendChild(el('i', 'fas fa-check bk-opt-check'));
            return row;
        }
    });
    const countryField = makeField('Country', true, countryDd.root, { errorKey: 'country' });
    grid.appendChild(countryField);

    // Phone Number (optional)
    const phoneInput = el('input', 'booking-input');
    phoneInput.type = 'tel';
    phoneInput.maxLength = 24;
    phoneInput.autocomplete = 'tel';
    phoneInput.placeholder = '+92 300 1234567';
    phoneInput.value = state.phone;
    const phoneField = makeField('Phone Number', false, phoneInput, { errorKey: 'phone', hint: 'Helpful for Phone / WhatsApp calls.' });
    phoneInput.addEventListener('input', (e) => {
        state.phone = e.target.value;
        clearFieldError('phone', phoneField);
    });
    grid.appendChild(phoneField);

    // Project Budget (optional custom dropdown)
    const budgetItems = BUDGET_RANGES.filter(Boolean).map((b) => ({ value: b, label: b }));
    const budgetDd = createSearchableDropdown({
        id: 'budgetDropdown',
        placeholder: 'Select estimated budget (optional)...',
        searchPlaceholder: 'Filter budget ranges...',
        items: budgetItems,
        selectedValue: state.budgetRange,
        onSelect: (val) => { state.budgetRange = val; },
        matchItem: (item, q) => item.label.toLowerCase().includes(q),
        renderTriggerContent: (item) => el('span', 'bk-simple-selected', item.label),
        renderItemContent: (item, isSel) => {
            const row = el('div', 'bk-simple-opt');
            row.appendChild(el('span', '', item.label));
            if (isSel) row.appendChild(el('i', 'fas fa-check bk-opt-check'));
            return row;
        }
    });
    grid.appendChild(makeField('Project Budget', false, budgetDd.root));

    // Company / Brand (optional)
    const companyInput = el('input', 'booking-input');
    companyInput.type = 'text';
    companyInput.maxLength = 120;
    companyInput.autocomplete = 'organization';
    companyInput.placeholder = 'Company, store, or brand name';
    companyInput.value = state.companyName;
    companyInput.addEventListener('input', (e) => { state.companyName = e.target.value; });
    grid.appendChild(makeField('Company / Brand', false, companyInput));

    // Project Description (required)
    const descInput = el('textarea', 'booking-textarea');
    descInput.maxLength = 1500;
    descInput.placeholder = 'Briefly describe your project, goals, or questions (minimum 10 characters)...';
    descInput.value = state.description;
    const counter = el('span', 'bk-char-count', `${state.description.trim().length} / 1500`);
    const descField = makeField('Project Description', true, descInput, { isFull: true, errorKey: 'description' });
    descField.appendChild(counter);
    descInput.addEventListener('input', (e) => {
        state.description = e.target.value;
        counter.textContent = `${state.description.trim().length} / 1500`;
        clearFieldError('description', descField);
    });
    grid.appendChild(descField);

    // Additional Requirements (optional)
    const reqInput = el('textarea', 'booking-textarea bk-textarea-sm');
    reqInput.maxLength = 400;
    reqInput.placeholder = 'Links, timeline preferences, reference websites, or anything else to prepare...';
    reqInput.value = state.additionalRequirements;
    reqInput.addEventListener('input', (e) => { state.additionalRequirements = e.target.value; });
    grid.appendChild(makeField('Additional Requirements', false, reqInput, { isFull: true }));

    wrap.appendChild(grid);

    // Optional collapsible category-specific prompts (keeps form clean!)
    const dynKey = category?.dynamicType;
    if (dynKey && DYNAMIC_FIELD_CONFIG[dynKey]) {
        const cfg = DYNAMIC_FIELD_CONFIG[dynKey];
        const toggleWrap = el('div', 'bk-extras-wrap');
        const toggleBtn = el('button', 'bk-extras-toggle' + (state.showCategoryExtras ? ' is-open' : ''));
        toggleBtn.type = 'button';
        toggleBtn.setAttribute('aria-expanded', state.showCategoryExtras ? 'true' : 'false');
        toggleBtn.append(
            el('span', '', `${cfg.heading} (optional)`),
            el('i', 'fas fa-chevron-down')
        );
        toggleBtn.addEventListener('click', () => {
            state.showCategoryExtras = !state.showCategoryExtras;
            renderBookingCard({ animate: false });
        });
        toggleWrap.appendChild(toggleBtn);

        if (state.showCategoryExtras) {
            const dynBox = el('div', 'booking-dynamic-box');
            dynBox.appendChild(el('p', 'booking-dynamic-hint', cfg.hint));
            const dynGrid = el('div', 'booking-form-grid');
            cfg.fields.forEach((f) => {
                let control;
                if (f.type === 'textarea') {
                    control = el('textarea', 'booking-textarea bk-textarea-sm');
                    control.maxLength = f.maxLength;
                    control.placeholder = f.placeholder || '';
                    control.value = state.categoryDetails[f.key] || '';
                    control.addEventListener('input', (e) => { state.categoryDetails[f.key] = e.target.value; });
                } else if (f.type === 'select') {
                    control = el('select', 'booking-select');
                    f.options.forEach((o) => {
                        const opt = el('option', '', o || 'Select current stage');
                        opt.value = o;
                        if ((state.categoryDetails[f.key] || '') === o) opt.selected = true;
                        control.appendChild(opt);
                    });
                    control.addEventListener('change', (e) => { state.categoryDetails[f.key] = e.target.value; });
                } else {
                    control = el('input', 'booking-input');
                    control.type = 'text';
                    control.maxLength = f.maxLength;
                    control.placeholder = f.placeholder || '';
                    control.value = state.categoryDetails[f.key] || '';
                    control.addEventListener('input', (e) => { state.categoryDetails[f.key] = e.target.value; });
                }
                dynGrid.appendChild(makeField(f.label, false, control, { isFull: f.type === 'textarea' }));
            });
            dynBox.appendChild(dynGrid);
            toggleWrap.appendChild(dynBox);
        }
        wrap.appendChild(toggleWrap);
    }

    const privacy = el('p', 'booking-privacy-note');
    privacy.append(el('i', 'fas fa-shield-halved'), ' No payment or password required—only details needed to prepare your consultation.');
    wrap.appendChild(privacy);
}

function addReviewRow(dl, label, value) {
    const row = el('div', 'booking-review-row');
    row.append(el('dt', '', label), el('dd', '', value || 'Not provided'));
    dl.appendChild(row);
}

function makeEditBtn(stepNum, label) {
    const b = el('button', 'bk-edit-step-btn');
    b.type = 'button';
    b.append(el('i', 'fas fa-pen'), ` ${label}`);
    b.addEventListener('click', () => goToStep(stepNum));
    return b;
}

function renderStep5(wrap) {
    const category = getSelectedCategory();
    const meetingMeta = getMeetingOption(state.meetingType);
    const localTimeLabel = formatLocalTimeForSlot(state.date, state.slotHhmm, state.timezone);

    const head = el('div', 'booking-panel-head');
    head.append(
        el('span', 'booking-step-kicker', 'Step 5 · Review & Confirm'),
        el('h3', '', 'Review your booking details'),
        el('p', '', 'Check everything below and click Confirm Appointment to reserve your live slot and receive email confirmation.')
    );
    wrap.appendChild(head);

    const heroStrip = el('div', 'bk-review-hero');
    const heroLeft = el('div', 'bk-review-hero-main');
    const ic = el('span', 'bk-service-ic is-lg');
    ic.appendChild(el('i', category?.icon || 'fas fa-calendar-check'));
    const hText = el('div');
    hText.append(
        el('span', 'bk-preview-group', meetingMeta.label),
        el('h4', '', category?.title || ''),
        el('p', '', `${formatReadableDate(state.date)} · ${state.timeSlot}${localTimeLabel ? ` (${localTimeLabel})` : ''}`)
    );
    heroLeft.append(ic, hText);
    heroStrip.append(heroLeft, makeEditBtn(3, 'Change Time'));
    wrap.appendChild(heroStrip);

    const grid = el('div', 'booking-review-grid');

    const block1 = el('div', 'booking-review-block');
    const b1Head = el('div', 'bk-review-block-head');
    b1Head.append(el('h4', '', 'Service & Meeting'), makeEditBtn(1, 'Edit'));
    const dl1 = el('dl', 'booking-review-dl');
    addReviewRow(dl1, 'Service', category?.title || '');
    addReviewRow(dl1, 'Focus Topics', state.selectedOptions.join(', ') || category?.options?.[0]?.title || '');
    addReviewRow(dl1, 'Meeting Type', `${meetingMeta.label} (${meetingMeta.badge})`);
    addReviewRow(dl1, 'Date', formatReadableDate(state.date));
    addReviewRow(dl1, 'Time Slot', `${state.timeSlot}${localTimeLabel ? ` · ${localTimeLabel}` : ''}`);
    addReviewRow(dl1, 'Your Timezone', state.timezone);
    block1.append(b1Head, dl1);

    const block2 = el('div', 'booking-review-block');
    const b2Head = el('div', 'bk-review-block-head');
    b2Head.append(el('h4', '', 'Client Details'), makeEditBtn(4, 'Edit'));
    const dl2 = el('dl', 'booking-review-dl');
    addReviewRow(dl2, 'Full Name', state.fullName.trim());
    addReviewRow(dl2, 'Email', state.email.trim());
    addReviewRow(dl2, 'Country', state.country.trim());
    if (state.phone.trim()) addReviewRow(dl2, 'Phone / WhatsApp', state.phone.trim());
    if (state.companyName.trim()) addReviewRow(dl2, 'Company', state.companyName.trim());
    addReviewRow(dl2, 'Budget Range', state.budgetRange || 'Not specified');
    block2.append(b2Head, dl2);

    const block3 = el('div', 'booking-review-block is-full');
    const b3Head = el('div', 'bk-review-block-head');
    b3Head.append(el('h4', '', 'Project Brief'), makeEditBtn(4, 'Edit'));
    const dl3 = el('dl', 'booking-review-dl');
    addReviewRow(dl3, 'Description', state.description.trim());
    if (state.additionalRequirements.trim()) addReviewRow(dl3, 'Additional Notes', state.additionalRequirements.trim());
    Object.entries(sanitizeCategoryDetails(category)).forEach(([k, v]) => addReviewRow(dl3, FIELD_LABELS[k] || k, v));
    block3.append(b3Head, dl3);

    grid.append(block1, block2, block3);
    wrap.appendChild(grid);
}

function renderConfirmation(wrap) {
    const c = state.confirmation;
    const meetingMeta = getMeetingOption(c.meetingType);
    const box = el('div', 'booking-confirmation-card');
    const icon = el('div', 'booking-confirmation-icon');
    icon.appendChild(el('i', 'fas fa-check'));

    const refBtn = el('button', 'booking-confirmation-ref');
    refBtn.type = 'button';
    refBtn.title = 'Click to copy Booking ID';
    refBtn.append(
        el('span', 'booking-ref-label', 'Booking ID'),
        el('strong', 'booking-ref-code', c.bookingId),
        el('i', 'fas fa-copy booking-ref-copy')
    );
    refBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(c.bookingId);
            state.copyNotice = `Booking ID ${c.bookingId} copied!`;
        } catch (_err) {
            state.copyNotice = `Booking ID: ${c.bookingId}`;
        }
        renderBookingCard({ animate: false });
    });

    box.append(
        icon,
        el('h3', '', 'Appointment Confirmed'),
        el('p', 'bk-confirm-sub', 'Your consultation slot is locked live in the schedule. Save or share your summary below.'),
        refBtn
    );

    const emailBanner = el('div', `booking-email-banner is-${c.emailState === 'sent' ? 'success' : c.emailState === 'pending' ? 'pending' : 'warning'}`);
    const emailIcon = c.emailState === 'sent'
        ? 'fas fa-envelope-circle-check'
        : c.emailState === 'pending'
            ? 'fas fa-circle-notch fa-spin'
            : 'fas fa-circle-info';
    emailBanner.append(el('i', emailIcon), el('span', '', c.emailMessage));
    box.appendChild(emailBanner);

    const summary = el('div', 'booking-confirmation-summary');
    const dl = el('dl', 'booking-review-dl');
    addReviewRow(dl, 'Full Name', c.fullName);
    addReviewRow(dl, 'Email', c.email);
    if (c.country) addReviewRow(dl, 'Country', c.country);
    if (c.phone) addReviewRow(dl, 'Phone / WhatsApp', c.phone);
    if (c.companyName) addReviewRow(dl, 'Company', c.companyName);
    addReviewRow(dl, 'Service', c.serviceCategoryTitle);
    addReviewRow(dl, 'Focus Topics', c.consultationOptions.join(', '));
    addReviewRow(dl, 'Meeting Type', `${meetingMeta.label} (${meetingMeta.badge})`);
    addReviewRow(dl, 'Date', formatReadableDate(c.date));
    addReviewRow(dl, 'Time Slot', `${c.timeSlot}${c.localTimeLabel ? ` · ${c.localTimeLabel}` : ''}`);
    addReviewRow(dl, 'Your Timezone', c.timezone);
    addReviewRow(dl, 'Budget Range', c.budgetRange || 'Not specified');
    addReviewRow(dl, 'Description', c.description);
    if (c.additionalRequirements) addReviewRow(dl, 'Additional Notes', c.additionalRequirements);
    Object.entries(c.categoryDetails || {}).forEach(([k, v]) => addReviewRow(dl, FIELD_LABELS[k] || k, v));
    summary.appendChild(dl);
    box.appendChild(summary);

    const actions = el('div', 'booking-confirmation-actions');

    const icsBtn = el('button', 'booking-btn-primary');
    icsBtn.type = 'button';
    icsBtn.append(el('i', 'fas fa-calendar-plus'), ' Download Calendar (.ics)');
    icsBtn.addEventListener('click', () => downloadCalendarInvite(c));

    const copyBtn = el('button', 'booking-btn-secondary');
    copyBtn.type = 'button';
    copyBtn.append(el('i', 'fas fa-copy'), ' Copy Receipt');
    copyBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(c.plainReceipt);
            state.copyNotice = 'Receipt copied to clipboard!';
        } catch (_err) {
            state.copyNotice = 'Select and copy the summary above if clipboard access is blocked.';
        }
        renderBookingCard({ animate: false });
    });

    const waBtn = el('a', 'booking-btn-secondary');
    waBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(c.plainReceipt)}`;
    waBtn.target = '_blank';
    waBtn.rel = 'noopener noreferrer';
    waBtn.append(el('i', 'fab fa-whatsapp'), ' Send on WhatsApp');

    const mailBtn = el('a', 'booking-btn-secondary');
    mailBtn.href = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(`Booking ${c.bookingId}: ${c.serviceCategoryTitle}`)}&body=${encodeURIComponent(c.plainReceipt)}`;
    mailBtn.append(el('i', 'fas fa-envelope'), ' Email Copy');

    actions.append(icsBtn, copyBtn, waBtn, mailBtn);
    box.appendChild(actions);

    if (state.copyNotice) {
        box.appendChild(el('p', 'booking-step-hint', state.copyNotice));
    }

    const newWrap = el('div', 'bk-new-booking-wrap');
    const newBtn = el('button', 'booking-btn-secondary', 'Book Another Consultation');
    newBtn.type = 'button';
    newBtn.addEventListener('click', resetBookingWizard);
    newWrap.appendChild(newBtn);
    box.appendChild(newWrap);

    wrap.appendChild(box);
}

function renderBookingCard({ animate = false } = {}) {
    const root = document.getElementById('bookingCardRoot');
    if (!root) return;
    if (activeDropdownCloseFn) {
        activeDropdownCloseFn();
        activeDropdownCloseFn = null;
    }
    root.textContent = '';

    if (state.confirmation) {
        const confirmWrap = el('div', animate ? 'booking-step-body is-entering' : 'booking-step-body');
        renderConfirmation(confirmWrap);
        root.appendChild(confirmWrap);
        return;
    }

    root.appendChild(renderStepper());

    const body = el('div', 'booking-step-body' + (animate ? ' is-entering' : ''));
    if (state.step === 1) renderStep1(body);
    else if (state.step === 2) renderStep2(body);
    else if (state.step === 3) renderStep3(body);
    else if (state.step === 4) renderStep4(body);
    else if (state.step === 5) renderStep5(body);
    root.appendChild(body);

    if (state.error) {
        const alert = el('div', 'booking-alert is-error');
        alert.setAttribute('role', 'alert');
        alert.append(el('i', 'fas fa-triangle-exclamation'), ` ${state.error}`);
        root.appendChild(alert);
    }

    const footer = el('div', 'booking-nav-footer');
    const backBtn = el('button', 'booking-btn-secondary');
    backBtn.type = 'button';
    backBtn.disabled = state.step === 1 || state.submitting;
    backBtn.append(el('i', 'fas fa-arrow-left'), ' Back');
    backBtn.addEventListener('click', () => goToStep(state.step - 1));

    const nextBtn = el('button', 'booking-btn-primary');
    nextBtn.type = 'button';
    nextBtn.disabled = state.submitting;

    if (state.step < 5) {
        nextBtn.append(state.step === 4 ? 'Review Booking ' : 'Continue ', el('i', 'fas fa-arrow-right'));
        nextBtn.addEventListener('click', () => goToStep(state.step + 1));
    } else if (state.submitting) {
        nextBtn.append(el('i', 'fas fa-circle-notch fa-spin'), ' Confirming Slot...');
    } else {
        nextBtn.append(el('i', 'fas fa-calendar-check'), ' Confirm Appointment');
        nextBtn.addEventListener('click', submitBooking);
    }

    footer.append(backBtn, nextBtn);
    root.appendChild(footer);
}

// -------------------------------------------------------------------
// Bottom Contact Form (#portfolio-contact-form): Firestore + EmailJS
// -------------------------------------------------------------------
function wireContactForm() {
    const form = document.getElementById('portfolio-contact-form');
    const statusBox = document.getElementById('form-status');
    const submitBtn = document.getElementById('submit-btn');
    if (!form || !submitBtn || !statusBox) return;

    form.dataset.managedByBooking = 'true';
    const originalBtnText = submitBtn.textContent || 'Send Message';

    let noteEl = document.getElementById('contact-inline-note');
    if (!noteEl) {
        noteEl = el('div', 'contact-inline-note');
        noteEl.id = 'contact-inline-note';
        form.appendChild(noteEl);
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        noteEl.textContent = '';

        const fullName = (form.user_name?.value || '').trim().slice(0, 120);
        const email = (form.user_email?.value || '').trim().slice(0, 160);
        const subject = (form.title?.value || '').trim().slice(0, 180);
        const message = (form.message?.value || '').trim().slice(0, 3000);

        if (fullName.length < 2 || !EMAIL_REGEX.test(email) || subject.length < 2 || message.length < 5) {
            statusBox.textContent = 'Please complete all fields with a valid email address.';
            statusBox.className = 'status-message error visible';
            statusBox.style.display = 'block';
            return;
        }

        const timeInput = document.getElementById('contact-time');
        if (timeInput) timeInput.value = new Date().toLocaleString();

        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
        statusBox.style.display = 'none';

        let savedToDb = false;
        const msgId = generateId('msg');

        await ensureFirebase();
        if (firebaseReady && db) {
            try {
                await setDoc(doc(db, 'contactMessages', msgId), {
                    fullName,
                    email,
                    subject,
                    message,
                    status: 'new',
                    emailStatus: 'pending',
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
                savedToDb = true;
            } catch (error) {
                handleFirestoreError(error, OperationType.CREATE, `contactMessages/${msgId}`);
            }
        }

        if (savedToDb) {
            // Instant success UX — message is safely persisted in Firestore inbox!
            submitBtn.textContent = 'Message Sent!';
            submitBtn.style.background = '#10b981';
            statusBox.textContent = 'Thank you! Your message has been received and saved directly to Bacha’s inbox.';
            statusBox.className = 'status-message success visible';
            statusBox.style.display = 'block';
            form.reset();

            setTimeout(() => {
                submitBtn.textContent = originalBtnText;
                submitBtn.style.background = '';
                submitBtn.disabled = false;
            }, 3500);

            // Try free Gmail SMTP first, EmailJS fallback
            dispatchContactEmail({ fullName, email, subject, message }).then((emailRes) => {
                if (emailRes.ok) {
                    noteEl.textContent = 'Email notification delivered as well.';
                } else {
                    if (emailRes.code === 'GMAIL_RECONNECT_REQUIRED') {
                        state.adminEmailRelayWarning = 'Configure GMAIL_USER and GMAIL_APP_PASSWORD in Secrets for free unbranded Gmail SMTP.';
                    }
                    noteEl.textContent = '';
                    const waLink = el('a', '', 'message on WhatsApp');
                    waLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Bacha, I sent a message on your website about: ${subject}`)}`;
                    waLink.target = '_blank';
                    waLink.rel = 'noopener noreferrer';
                    noteEl.append('Saved safely to inbox (instant email alert is currently paused). Need a faster reply? You can also ', waLink, '.');
                }
            });
            return;
        }

        // Fallback if Firestore wasn't reachable — try SMTP/EmailJS directly
        const emailRes = await dispatchContactEmail({ fullName, email, subject, message });

        if (emailRes.ok) {
            submitBtn.textContent = 'Message Sent!';
            submitBtn.style.background = '#10b981';
            statusBox.textContent = 'Thank you! Your message has been emailed to Bacha.';
            statusBox.className = 'status-message success visible';
            statusBox.style.display = 'block';
            form.reset();
        } else {
            submitBtn.textContent = 'Try WhatsApp or Email';
            submitBtn.style.background = '#d97706';
            statusBox.textContent = 'Could not reach the server right now. Please reach out directly via WhatsApp or email.';
            statusBox.className = 'status-message error visible';
            statusBox.style.display = 'block';
        }

        setTimeout(() => {
            submitBtn.textContent = originalBtnText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
        }, 4000);
    });
}

// -------------------------------------------------------------------
// Admin Dashboard (Consultations + Contact Messages)
// -------------------------------------------------------------------
function openAdminModal() {
    const modal = document.getElementById('bookingAdminModal');
    if (!modal) return;
    state.adminError = '';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Render instantly from cached state (never blocks opening)
    renderAdminModalBody();

    fetch('/api/email-status')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
            if (data && typeof data.configured === 'boolean' && state.smtpConfigured !== data.configured) {
                state.smtpConfigured = data.configured;
                if (isCurrentUserAdmin && modal.classList.contains('is-open')) renderAdminModalBody();
            }
        })
        .catch(() => {});

    // Safety fallback so auth state never spins indefinitely
    setTimeout(() => {
        if (!authReady) {
            authReady = true;
            if (modal.classList.contains('is-open')) renderAdminModalBody();
        }
    }, 4500);

    ensureFirebase().then((ok) => {
        if (!modal.classList.contains('is-open')) return;
        if (!ok && !firebaseReady) {
            state.adminError = 'Could not connect to the booking authentication service. Check your connection and retry.';
            renderAdminModalBody();
            return;
        }
        if (isCurrentUserAdmin) loadAdminData({ silent: state.adminHasLoaded });
        else renderAdminModalBody();
    });
}

function closeAdminModal() {
    const modal = document.getElementById('bookingAdminModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    state.adminSigningIn = false;
}

function handleAdminSignIn() {
    if (state.adminSigningIn) return;
    if (!firebaseReady || !auth || !googleProvider) {
        state.adminError = 'Connecting to authentication service… Please wait a moment and click Sign in again.';
        ensureFirebase().then(() => {
            if (firebaseReady) state.adminError = '';
            renderAdminModalBody();
        });
        renderAdminModalBody();
        return;
    }

    state.adminSigningIn = true;
    state.adminError = '';
    renderAdminModalBody();

    // Call signInWithPopup synchronously inside the click gesture so browsers allow it.
    let popupPromise;
    try {
        popupPromise = signInWithPopup(auth, googleProvider);
    } catch (syncError) {
        state.adminSigningIn = false;
        state.adminError = syncError instanceof Error ? syncError.message : 'Unable to start Google Sign-In.';
        renderAdminModalBody();
        return;
    }

    popupPromise
        .then(() => {
            state.adminSigningIn = false;
            state.adminError = '';
        })
        .catch((error) => {
            state.adminSigningIn = false;
            const code = error?.code || '';
            const host = window.location.hostname || 'this domain';

            if (code === 'auth/cancelled-popup-request') {
                // Usually caused by a second click while a popup is opening — don't alarm the user
                state.adminError = '';
            } else if (code === 'auth/popup-blocked') {
                state.adminError = 'Your browser blocked the Google Sign-In popup. Allow popups for this site or use "Open Admin in New Tab" below.';
            } else if (code === 'auth/popup-closed-by-user') {
                state.adminError = isEmbeddedInIframe()
                    ? 'The sign-in popup closed early inside the embedded preview. Click "Open Admin in New Tab" below for reliable one-click login.'
                    : 'Sign-in window was closed before completing login. Click Sign in with Google to try again.';
            } else if (code === 'auth/unauthorized-domain') {
                state.adminError = `Domain "${host}" is not yet authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.`;
            } else if (code === 'auth/network-request-failed') {
                state.adminError = 'Network issue while contacting Google Sign-In. Check your internet connection and retry.';
            } else if (code === 'auth/operation-not-allowed') {
                state.adminError = 'Google Sign-In is not enabled for this Firebase project yet. Enable it under Authentication → Sign-in method.';
            } else {
                state.adminError = error instanceof Error ? error.message : 'Sign-in failed. Please try again.';
            }
            renderAdminModalBody();
        });
}

async function handleAdminSignOut() {
    if (!auth) return;
    try {
        await signOut(auth);
    } catch (error) {
        state.adminError = 'Could not sign out cleanly. Please refresh the page.';
    }
    state.adminBookings = [];
    state.adminMessages = [];
    state.adminHasLoaded = false;
    state.adminLastLoadedAt = null;
    state.adminNotice = '';
    state.adminError = '';
    renderAdminModalBody();
}

function loadAdminData({ silent = false } = {}) {
    if (!isCurrentUserAdmin || !db) {
        renderAdminModalBody();
        return Promise.resolve();
    }
    // Deduplicate concurrent fetches so auth listener + modal open never double-query
    if (adminLoadPromise) return adminLoadPromise;

    if (!silent) {
        state.adminLoading = true;
        state.adminError = '';
        renderAdminModalBody();
    }

    adminLoadPromise = (async () => {
        try {
            const [bookingsSnap, messagesSnap] = await Promise.all([
                getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(100))),
                getDocs(query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(100)))
            ]);
            state.adminBookings = bookingsSnap.docs.map((d) => ({ id: d.id, ...(d.data() || {}) }));
            state.adminMessages = messagesSnap.docs.map((d) => ({ id: d.id, ...(d.data() || {}) }));
            state.adminHasLoaded = true;
            state.adminLastLoadedAt = new Date();
            state.adminError = '';
        } catch (error) {
            handleFirestoreError(error, OperationType.LIST, 'bookings/contactMessages');
            const msg = String(error?.message || '').toLowerCase();
            state.adminError = msg.includes('permission')
                ? 'Permission denied while reading admin records. Confirm you are signed in with hussainllc11@gmail.com.'
                : msg.includes('quota')
                    ? 'Daily Firestore free-tier quota exceeded. It resets at midnight Pacific time.'
                    : 'Could not load admin records from Firestore. Click Refresh to try again.';
        } finally {
            state.adminLoading = false;
            adminLoadPromise = null;
            const modal = document.getElementById('bookingAdminModal');
            if (modal && modal.classList.contains('is-open')) renderAdminModalBody();
        }
    })();

    return adminLoadPromise;
}

async function saveAdminBookingUpdate(booking, nextStatus, nextEmailStatus, nextNotes) {
    if (!isCurrentUserAdmin || !db || state.adminBusyIds.has(booking.id)) return;
    state.adminError = '';
    state.adminBusyIds.add(booking.id);
    renderAdminBookingsList();

    const ref = doc(db, 'bookings', booking.id);
    const cleanNotes = String(nextNotes || '').trim().slice(0, 1000);
    let slotReleased = false;

    try {
        if (nextStatus === 'cancelled' && booking.slotKey) {
            const batch = writeBatch(db);
            batch.update(ref, {
                status: nextStatus,
                emailStatus: nextEmailStatus,
                adminNotes: cleanNotes,
                updatedAt: serverTimestamp()
            });
            try {
                const slotRef = doc(db, 'bookedSlots', booking.slotKey);
                const slotSnap = await getDoc(slotRef);
                if (slotSnap.exists() && slotSnap.data().bookingId === booking.id) {
                    batch.delete(slotRef);
                    slotReleased = true;
                }
            } catch (_slotErr) {
                // Still save booking status even if slot lock was already removed
            }
            await batch.commit();
            if (booking.date) slotCache.delete(booking.date);
        } else {
            await updateDoc(ref, {
                status: nextStatus,
                emailStatus: nextEmailStatus,
                adminNotes: cleanNotes,
                updatedAt: serverTimestamp()
            });
        }

        // Optimistic local update (instant, zero full-list refetch flash!)
        state.adminBookings = state.adminBookings.map((item) =>
            item.id === booking.id
                ? { ...item, status: nextStatus, emailStatus: nextEmailStatus, adminNotes: cleanNotes, updatedAt: new Date() }
                : item
        );
        showAdminNotice(slotReleased ? `Booking ${booking.id} cancelled & time slot released.` : `Saved updates for ${booking.id}.`);
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
        state.adminError = 'Failed to update booking status. Please try again.';
    } finally {
        state.adminBusyIds.delete(booking.id);
        renderAdminModalBody();
    }
}

async function deleteBookingAndReleaseSlot(booking) {
    if (!isCurrentUserAdmin || !db || state.adminBusyIds.has(booking.id)) return;
    state.adminError = '';
    state.adminBusyIds.add(booking.id);
    renderAdminBookingsList();

    try {
        const batch = writeBatch(db);
        batch.delete(doc(db, 'bookings', booking.id));
        if (booking.slotKey) {
            try {
                const slotRef = doc(db, 'bookedSlots', booking.slotKey);
                const slotSnap = await getDoc(slotRef);
                if (slotSnap.exists() && slotSnap.data().bookingId === booking.id) {
                    batch.delete(slotRef);
                }
            } catch (_slotErr) {
                // Continue deleting the booking doc cleanly
            }
        }
        await batch.commit();
        if (booking.date) slotCache.delete(booking.date);
        state.adminBookings = state.adminBookings.filter((item) => item.id !== booking.id);
        showAdminNotice(`Deleted booking ${booking.id} and released its slot.`);
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `bookings/${booking.id}`);
        state.adminError = 'Could not delete booking and release its time slot.';
    } finally {
        state.adminBusyIds.delete(booking.id);
        renderAdminModalBody();
    }
}

async function updateContactMessageStatus(msg, nextStatus) {
    if (!isCurrentUserAdmin || !db || state.adminBusyIds.has(msg.id)) return;
    state.adminError = '';
    state.adminBusyIds.add(msg.id);
    renderAdminModalBody();

    try {
        await updateDoc(doc(db, 'contactMessages', msg.id), {
            status: nextStatus,
            emailStatus: msg.emailStatus || 'pending',
            updatedAt: serverTimestamp()
        });
        state.adminMessages = state.adminMessages.map((item) =>
            item.id === msg.id ? { ...item, status: nextStatus, updatedAt: new Date() } : item
        );
        showAdminNotice(`Message marked as ${nextStatus}.`);
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${msg.id}`);
        state.adminError = 'Failed to update message status.';
    } finally {
        state.adminBusyIds.delete(msg.id);
        renderAdminModalBody();
    }
}

async function deleteContactMessage(msg) {
    if (!isCurrentUserAdmin || !db || state.adminBusyIds.has(msg.id)) return;
    state.adminError = '';
    state.adminBusyIds.add(msg.id);
    renderAdminModalBody();

    try {
        await deleteDoc(doc(db, 'contactMessages', msg.id));
        state.adminMessages = state.adminMessages.filter((item) => item.id !== msg.id);
        showAdminNotice('Contact message deleted.');
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `contactMessages/${msg.id}`);
        state.adminError = 'Failed to delete contact message.';
    } finally {
        state.adminBusyIds.delete(msg.id);
        renderAdminModalBody();
    }
}

function renderAdminModalBody() {
    const body = document.getElementById('adminModalBody');
    const signOutBtn = document.getElementById('adminSignOutBtn');
    if (!body) return;
    body.textContent = '';

    if (signOutBtn) signOutBtn.style.display = currentUser ? 'inline-flex' : 'none';

    if (!authReady) {
        const loading = el('div', 'admin-empty admin-loading-state');
        loading.append(
            el('i', 'fas fa-circle-notch fa-spin admin-spinner-lg'),
            el('p', '', 'Connecting to authentication service…')
        );
        body.appendChild(loading);
        return;
    }

    if (!currentUser) {
        const inIframe = isEmbeddedInIframe();
        const gate = el('div', 'admin-auth-gate');
        gate.append(
            el('i', 'fas fa-lock admin-gate-icon'),
            el('h4', '', 'Administrator Sign-In Required'),
            el('p', '', `Sign in with your authorized Google account (${ADMIN_EMAIL}) to manage consultation bookings and contact form messages.`)
        );

        const actions = el('div', 'admin-auth-actions');
        const btn = el('button', 'booking-btn-primary');
        btn.type = 'button';
        btn.disabled = state.adminSigningIn;
        if (state.adminSigningIn) {
            btn.append(el('i', 'fas fa-circle-notch fa-spin'), ' Opening Google Sign-In...');
        } else {
            btn.append(el('i', 'fab fa-google'), ' Sign in with Google');
        }
        btn.addEventListener('click', handleAdminSignIn);
        actions.appendChild(btn);

        // Provide reliable full-tab link when inside an iframe or after a popup error
        if (inIframe || state.adminError) {
            const tabLink = el('a', 'booking-btn-secondary admin-fulltab-link');
            tabLink.href = getFullTabAdminUrl();
            tabLink.target = '_blank';
            tabLink.rel = 'noopener noreferrer';
            tabLink.append(el('i', 'fas fa-arrow-up-right-from-square'), ' Open Admin in New Tab');
            actions.appendChild(tabLink);
        }

        gate.appendChild(actions);

        if (inIframe && !state.adminError) {
            gate.appendChild(el('p', 'admin-iframe-tip', 'Tip: If your browser blocks sign-in popups inside this preview, use "Open Admin in New Tab" for instant login.'));
        }

        if (state.adminError) {
            const errBox = el('div', 'booking-alert is-error admin-gate-alert');
            errBox.setAttribute('role', 'alert');
            errBox.append(el('i', 'fas fa-circle-exclamation'), el('span', '', state.adminError));
            gate.appendChild(errBox);
        }
        body.appendChild(gate);
        return;
    }

    if (!isCurrentUserAdmin) {
        const gate = el('div', 'admin-auth-gate');
        gate.append(
            el('i', 'fas fa-user-shield admin-gate-icon'),
            el('h4', '', 'Access Restricted'),
            el('p', '', `Signed in as ${currentUser.email || 'unknown user'}. Only the authorized administrator account (${ADMIN_EMAIL}) can access private bookings and messages.`)
        );
        const btn = el('button', 'booking-btn-secondary', 'Switch Account / Sign Out');
        btn.type = 'button';
        btn.addEventListener('click', handleAdminSignOut);
        gate.appendChild(btn);
        body.appendChild(gate);
        return;
    }

    // Email provider status bar
    const relay = el('div', 'admin-relay-notice' + (state.smtpConfigured ? ' is-active' : ''));
    const relayText = el('span');
    relayText.append(
        el('strong', '', state.smtpConfigured ? 'Email Service Active: ' : 'Email Delivery: '),
        state.smtpConfigured
            ? 'Branded HTML confirmations with calendar invites (.ics) are live.'
            : (state.adminEmailRelayWarning || 'Running in fallback mode. Configure GMAIL_USER and GMAIL_APP_PASSWORD in Secrets for direct branded emails.')
    );
    relay.append(el('i', state.smtpConfigured ? 'fas fa-circle-check' : 'fas fa-circle-info'), relayText);
    if (state.adminLastLoadedAt) {
        relay.appendChild(el('span', 'admin-sync-time', `Synced ${state.adminLastLoadedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`));
    }
    body.appendChild(relay);

    if (state.adminNotice) {
        const ok = el('div', 'booking-alert is-success admin-inline-alert');
        ok.append(el('i', 'fas fa-check-circle'), el('span', '', state.adminNotice));
        body.appendChild(ok);
    }

    if (state.adminError) {
        const err = el('div', 'booking-alert is-error admin-inline-alert');
        err.setAttribute('role', 'alert');
        err.append(el('i', 'fas fa-triangle-exclamation'), el('span', '', state.adminError));
        body.appendChild(err);
    }

    // Tabs
    const tabs = el('div', 'admin-tabs');
    const bookingsTab = el('button', 'admin-tab-btn' + (state.adminTab === 'bookings' ? ' is-active' : ''));
    bookingsTab.type = 'button';
    bookingsTab.append('Consultations ', el('span', 'admin-tab-count', String(state.adminBookings.length)));
    bookingsTab.addEventListener('click', () => {
        state.adminTab = 'bookings';
        renderAdminModalBody();
    });

    const newMsgCount = state.adminMessages.filter((m) => m.status === 'new').length;
    const msgsTab = el('button', 'admin-tab-btn' + (state.adminTab === 'messages' ? ' is-active' : ''));
    msgsTab.type = 'button';
    msgsTab.append('Contact Messages ', el('span', 'admin-tab-count', `${newMsgCount}/${state.adminMessages.length}`));
    msgsTab.addEventListener('click', () => {
        state.adminTab = 'messages';
        renderAdminModalBody();
    });

    const topRefreshBtn = el('button', 'booking-btn-secondary admin-top-refresh');
    topRefreshBtn.type = 'button';
    topRefreshBtn.disabled = state.adminLoading;
    topRefreshBtn.append(el('i', `fas fa-rotate-right${state.adminLoading ? ' fa-spin' : ''}`), state.adminLoading ? ' Syncing…' : ' Sync');
    topRefreshBtn.addEventListener('click', () => loadAdminData({ silent: state.adminHasLoaded }));

    tabs.append(bookingsTab, msgsTab, topRefreshBtn);
    body.appendChild(tabs);

    if (state.adminTab === 'messages') {
        renderAdminMessagesTab(body);
        return;
    }

    // Consultations KPI Row
    const all = state.adminBookings;
    const kpiRow = el('div', 'admin-kpi-row');
    [
        ['Total Bookings', all.length],
        ['Pending', all.filter((b) => b.status === 'pending').length],
        ['Confirmed', all.filter((b) => b.status === 'confirmed').length],
        ['Completed', all.filter((b) => b.status === 'completed').length]
    ].forEach(([label, val]) => {
        const k = el('div', 'admin-kpi-card');
        k.append(el('span', '', label), el('strong', '', String(val)));
        kpiRow.appendChild(k);
    });
    body.appendChild(kpiRow);

    const filters = el('div', 'admin-filter-bar');
    const searchInput = el('input', 'booking-input');
    searchInput.type = 'search';
    searchInput.placeholder = 'Search client, email, company, or ref...';
    searchInput.value = state.adminSearch;
    searchInput.addEventListener('input', (e) => {
        state.adminSearch = e.target.value;
        renderAdminBookingsList();
    });

    const catSelect = el('select', 'booking-select');
    const allCatOpt = el('option', '', 'All Service Categories');
    allCatOpt.value = 'all';
    catSelect.appendChild(allCatOpt);
    const seenAdminCats = new Set();
    SERVICE_CATEGORIES.forEach((cat) => {
        const val = cat.firestoreId || cat.id;
        if (seenAdminCats.has(val)) return;
        seenAdminCats.add(val);
        const o = el('option', '', cat.firestoreId ? 'Frontend / 3D Web Development' : cat.title);
        o.value = val;
        if (state.adminCategoryFilter === val) o.selected = true;
        catSelect.appendChild(o);
    });
    catSelect.addEventListener('change', (e) => {
        state.adminCategoryFilter = e.target.value;
        renderAdminBookingsList();
    });

    const statusSelect = el('select', 'booking-select');
    [['all', 'All Statuses'], ['pending', 'Pending'], ['confirmed', 'Confirmed'], ['completed', 'Completed'], ['cancelled', 'Cancelled']].forEach(([v, l]) => {
        const o = el('option', '', l);
        o.value = v;
        if (state.adminStatusFilter === v) o.selected = true;
        statusSelect.appendChild(o);
    });
    statusSelect.addEventListener('change', (e) => {
        state.adminStatusFilter = e.target.value;
        renderAdminBookingsList();
    });

    const clearBtn = el('button', 'booking-btn-secondary', 'Clear');
    clearBtn.type = 'button';
    clearBtn.addEventListener('click', () => {
        state.adminSearch = '';
        state.adminCategoryFilter = 'all';
        state.adminStatusFilter = 'all';
        renderAdminModalBody();
    });

    filters.append(searchInput, catSelect, statusSelect, clearBtn);
    body.appendChild(filters);

    const listWrap = el('div', 'admin-bookings-list');
    listWrap.id = 'adminBookingsListWrap';
    body.appendChild(listWrap);

    renderAdminBookingsList();
}

function renderAdminMessagesTab(body) {
    if (state.adminLoading && !state.adminMessages.length) {
        const loading = el('div', 'admin-empty admin-loading-state');
        loading.append(el('i', 'fas fa-circle-notch fa-spin admin-spinner-lg'), el('p', '', 'Loading contact messages…'));
        body.appendChild(loading);
        return;
    }
    if (!state.adminMessages.length) {
        body.appendChild(el('div', 'admin-empty', 'No contact form messages saved yet.'));
        return;
    }
    const list = el('div', 'admin-bookings-list');
    state.adminMessages.forEach((m) => {
        const busy = state.adminBusyIds.has(m.id);
        const item = el('article', 'admin-booking-item' + (busy ? ' is-busy' : ''));
        const top = el('div', 'admin-booking-top');
        const heading = el('div');
        heading.append(
            el('h4', 'admin-booking-title', m.subject || 'Contact Message'),
            el('div', 'admin-booking-sub', `${m.fullName || 'Visitor'} · ${m.email || '—'} · ${formatTimestamp(m.createdAt)}`)
        );
        const badge = el('span', `admin-status-badge status-${m.status === 'replied' ? 'confirmed' : m.status === 'read' ? 'completed' : 'pending'}`, String(m.status || 'new').toUpperCase());
        top.append(heading, badge);
        item.append(top, el('p', 'admin-booking-desc', m.message || ''));

        const ctrl = el('div', 'admin-msg-controls');
        const statusSel = el('select', 'booking-select');
        statusSel.disabled = busy;
        ['new', 'read', 'replied'].forEach((s) => {
            const o = el('option', '', `Status: ${s}`);
            o.value = s;
            if (m.status === s) o.selected = true;
            statusSel.appendChild(o);
        });
        const saveBtn = el('button', 'booking-btn-primary', busy ? 'Saving…' : 'Update Status');
        saveBtn.type = 'button';
        saveBtn.disabled = busy;
        saveBtn.style.padding = '10px 16px';
        saveBtn.addEventListener('click', () => updateContactMessageStatus(m, statusSel.value));

        const delBtn = el('button', 'booking-btn-danger', 'Delete');
        delBtn.type = 'button';
        delBtn.disabled = busy;
        delBtn.style.padding = '10px 14px';
        delBtn.addEventListener('click', () => deleteContactMessage(m));

        ctrl.append(statusSel, saveBtn, delBtn);
        item.appendChild(ctrl);
        list.appendChild(item);
    });
    body.appendChild(list);
}

function renderAdminBookingsList() {
    const wrap = document.getElementById('adminBookingsListWrap');
    if (!wrap) return;
    wrap.textContent = '';

    if (state.adminLoading && !state.adminBookings.length) {
        const loading = el('div', 'admin-empty admin-loading-state');
        loading.append(el('i', 'fas fa-circle-notch fa-spin admin-spinner-lg'), el('p', '', 'Loading bookings…'));
        wrap.appendChild(loading);
        return;
    }

    const q = String(state.adminSearch || '').trim().toLowerCase();
    const filtered = state.adminBookings.filter((b) => {
        if (state.adminCategoryFilter !== 'all' && b.serviceCategoryId !== state.adminCategoryFilter) return false;
        if (state.adminStatusFilter !== 'all' && b.status !== state.adminStatusFilter) return false;
        if (q) {
            const hay = `${b.id || ''} ${b.fullName || ''} ${b.email || ''} ${b.companyName || ''} ${b.serviceCategoryTitle || ''} ${b.description || ''}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    if (!filtered.length) {
        wrap.appendChild(el('div', 'admin-empty', state.adminBookings.length ? 'No bookings match the selected filters.' : 'No consultation bookings yet.'));
        return;
    }

    filtered.forEach((b) => {
        const busy = state.adminBusyIds.has(b.id);
        const item = el('article', 'admin-booking-item' + (busy ? ' is-busy' : ''));
        const top = el('div', 'admin-booking-top');
        const heading = el('div');
        heading.append(
            el('h4', 'admin-booking-title', `${b.fullName || 'Client'} — ${b.email || '—'}`),
            el('div', 'admin-booking-sub', `Ref: ${b.id}${b.companyName ? ` · ${b.companyName}` : ''}`)
        );
        const badges = el('div', 'admin-badges');
        const statusVal = String(b.status || 'pending');
        badges.append(
            el('span', 'admin-cat-badge', b.serviceCategoryTitle || b.serviceCategoryId || 'Consultation'),
            el('span', `admin-status-badge status-${statusVal}`, statusVal.toUpperCase())
        );
        top.append(heading, badges);
        item.appendChild(top);

        const meta = el('div', 'admin-booking-meta');
        meta.append(
            el('div', '', `Date: ${b.date || '—'} · ${b.timeSlot || '—'}`),
            el('div', '', `Meeting: ${b.meetingType || '—'}`),
            el('div', '', `Budget: ${b.budgetRange || 'Not specified'}`)
        );
        item.appendChild(meta);

        if (Array.isArray(b.consultationOptions) && b.consultationOptions.length) {
            item.appendChild(el('div', 'admin-booking-sub', `Focus: ${b.consultationOptions.join(', ')}`));
        }
        item.appendChild(el('p', 'admin-booking-desc', b.description || ''));

        const dynEntries = Object.entries(b.categoryDetails || {});
        if (dynEntries.length) {
            const dynBox = el('div', 'admin-dynamic-summary');
            dynEntries.forEach(([k, v]) => {
                const line = el('div');
                line.append(el('strong', '', `${FIELD_LABELS[k] || k}: `), String(v));
                dynBox.appendChild(line);
            });
            item.appendChild(dynBox);
        }

        const ctrl = el('div', 'admin-controls-row');
        const statusSel = el('select', 'booking-select');
        statusSel.disabled = busy;
        ['pending', 'confirmed', 'completed', 'cancelled'].forEach((s) => {
            const o = el('option', '', `Status: ${s}`);
            o.value = s;
            if (b.status === s) o.selected = true;
            statusSel.appendChild(o);
        });
        const emailSel = el('select', 'booking-select');
        emailSel.disabled = busy;
        [['pending', 'Email: pending'], ['sent', 'Email: sent'], ['failed', 'Email: failed']].forEach(([v, l]) => {
            const o = el('option', '', l);
            o.value = v;
            if (b.emailStatus === v) o.selected = true;
            emailSel.appendChild(o);
        });
        const notesInput = el('input', 'booking-input');
        notesInput.type = 'text';
        notesInput.disabled = busy;
        notesInput.maxLength = 1000;
        notesInput.placeholder = 'Admin notes (meeting link, follow-up)...';
        notesInput.value = b.adminNotes || '';

        const saveBtn = el('button', 'booking-btn-primary', busy ? 'Saving…' : 'Save');
        saveBtn.type = 'button';
        saveBtn.disabled = busy;
        saveBtn.style.padding = '10px 16px';
        saveBtn.addEventListener('click', () => saveAdminBookingUpdate(b, statusSel.value, emailSel.value, notesInput.value));

        const delBtn = el('button', 'booking-btn-danger', 'Delete & Free Slot');
        delBtn.type = 'button';
        delBtn.disabled = busy;
        delBtn.style.padding = '10px 14px';
        delBtn.addEventListener('click', () => deleteBookingAndReleaseSlot(b));

        ctrl.append(statusSel, emailSel, notesInput, saveBtn, delBtn);
        item.appendChild(ctrl);
        wrap.appendChild(item);
    });
}

function wireEvents() {
    document.getElementById('openBookingAdminBtn')?.addEventListener('click', openAdminModal);
    document.getElementById('closeBookingAdminBtn')?.addEventListener('click', closeAdminModal);
    document.getElementById('bookingAdminBackdrop')?.addEventListener('click', closeAdminModal);
    document.getElementById('adminSignOutBtn')?.addEventListener('click', handleAdminSignOut);

    document.addEventListener('click', () => {
        if (activeDropdownCloseFn) {
            activeDropdownCloseFn();
            activeDropdownCloseFn = null;
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (activeDropdownCloseFn) {
                activeDropdownCloseFn();
                activeDropdownCloseFn = null;
                return;
            }
            const modal = document.getElementById('bookingAdminModal');
            if (modal && modal.classList.contains('is-open')) closeAdminModal();
        }
    });
}

function applyBookingQueryPreset() {
    try {
        const params = new URLSearchParams(window.location.search);
        const requestedId = (params.get('book') || '').trim();
        if (!requestedId) return;
        const matched = SERVICE_CATEGORIES.find((c) => c.id === requestedId || c.firestoreId === requestedId);
        if (!matched) return;
        state.categoryId = matched.id;
        state.selectedOptions = [matched.defaultFocus || matched.options[0].title];
        state.step = 1;
        if (window.location.hash === '#booking') {
            setTimeout(() => {
                document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 180);
        }
    } catch (_err) {
        // Ignore malformed URLs safely
    }
}

function applyAdminQueryPreset() {
    try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('admin') === '1' || window.location.hash === '#admin') {
            setTimeout(() => openAdminModal(), 120);
        }
    } catch (_err) {
        // Ignore malformed URLs safely
    }
}

document.addEventListener('DOMContentLoaded', () => {
    applyBookingQueryPreset();
    renderBookingCard();
    wireContactForm();
    wireEvents();
    ensureFirebase();
    applyAdminQueryPreset();
});
